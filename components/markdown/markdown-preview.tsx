'use client';

import { Clipboard, Download, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

export const MarkdownPreview = () => {
  const [markdown, setMarkdown] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/appraisal-md', { cache: 'no-store' });
      if (!res.ok) throw new Error(`Fetch failed: ${res.status}`);
      const json = (await res.json()) as { markdown: string };
      setMarkdown(json.markdown);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load markdown';
      setError(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void refresh();
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [refresh]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(markdown);
    toast.success('Copied appraisal.md');
  };

  const handleDownload = () => {
    window.location.href = '/api/appraisal-md?download=1';
  };

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-mono text-lg font-semibold">appraisal.md</h2>
          <p className="text-muted text-sm">Generated from your logged evidence.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => void refresh()}>
            <RefreshCw size={14} />
            Refresh
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void handleCopy()}
            disabled={!markdown}
          >
            <Clipboard size={14} />
            Copy
          </Button>
          <Button type="button" size="sm" onClick={handleDownload} disabled={!markdown}>
            <Download size={14} />
            Download
          </Button>
        </div>
      </div>

      {error ? (
        <div className="border-border bg-surface rounded-md border p-4 text-sm text-red-300">
          {error}
        </div>
      ) : null}

      <article className="border-border bg-surface min-h-96 overflow-x-auto rounded-md border p-4">
        {isLoading && !markdown ? (
          <div className="text-muted text-sm">Loading markdown…</div>
        ) : markdown ? (
          <div className="markdown-body">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{markdown}</ReactMarkdown>
          </div>
        ) : (
          <div className="text-muted text-sm">No markdown available yet.</div>
        )}
      </article>
    </main>
  );
};
