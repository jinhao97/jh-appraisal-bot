'use client';

import { DefaultChatTransport, type FileUIPart } from 'ai';
import { useChat } from '@ai-sdk/react';
import { MessageSquarePlus, Send, Square, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { EXAMPLE_PROMPTS } from '@/lib/constants';
import { useFileUpload, type UploadedArtifact } from '@/hooks/use-file-upload';
import { FileDropzone } from './file-dropzone';
import { MessageBubble } from './message-bubble';
import { ThinkingIndicator } from './thinking-indicator';

const transport = new DefaultChatTransport({ api: '/api/chat' });

const buildAttachmentPreamble = (artifacts: readonly UploadedArtifact[]): string => {
  if (artifacts.length === 0) return '';
  const blocks = artifacts.map((a) => {
    const header = `[Attached ${a.mediaType.startsWith('image/') ? 'image' : 'file'}: ${a.filename} · storage path: ${a.storageObjectPath}]`;
    if (a.text) return `${header}\n${a.text}`;
    return header;
  });
  return `${blocks.join('\n\n')}\n\n`;
};

export const ChatInterface = () => {
  const { messages, sendMessage, setMessages, status, stop, error } = useChat({ transport });
  const [input, setInput] = useState('');
  const [attached, setAttached] = useState<UploadedArtifact[]>([]);
  const { upload, isUploading } = useFileUpload();
  const scrollAnchor = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const handleNewChat = useCallback(() => {
    if (status === 'submitted' || status === 'streaming') stop();
    setMessages([]);
    setInput('');
    setAttached([]);
    inputRef.current?.focus();
  }, [setMessages, status, stop]);

  useEffect(() => {
    scrollAnchor.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, status]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'o') {
        e.preventDefault();
        handleNewChat();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleNewChat]);

  useEffect(() => {
    if (error) toast.error(error.message);
  }, [error]);

  const isBusy = status === 'submitted' || status === 'streaming' || isUploading;
  const lastMessage = messages.at(-1);
  const shouldShowThinking =
    status === 'submitted' ||
    (status === 'streaming' &&
      (!lastMessage ||
        lastMessage.role === 'user' ||
        !lastMessage.parts.some(
          (part) =>
            (part.type === 'text' && part.text.trim().length > 0) || part.type.startsWith('tool-'),
        )));

  const handleDrop = async (files: File[]) => {
    for (const file of files) {
      const artifact = await upload(file);
      if (artifact) {
        setAttached((prev) => [...prev, artifact]);
        toast.success(`${file.name} uploaded`);
      } else {
        toast.error(`Failed to upload ${file.name}`);
      }
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = input.trim();
    if (!trimmed && attached.length === 0) return;

    const preamble = buildAttachmentPreamble(attached);
    const text = preamble + (trimmed || 'Please assess the attached evidence.');

    const fileParts: FileUIPart[] = attached
      .filter((a) => a.mediaType.startsWith('image/') && a.imageBase64)
      .map((a) => ({
        type: 'file',
        mediaType: a.mediaType,
        filename: a.filename,
        url: `data:${a.mediaType};base64,${a.imageBase64}`,
      }));

    setInput('');
    setAttached([]);

    if (fileParts.length > 0) {
      await sendMessage({ text, files: fileParts });
    } else {
      await sendMessage({ text });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleSubmit();
    }
  };

  const isEmpty = messages.length === 0;

  const examples = useMemo(() => EXAMPLE_PROMPTS, []);

  return (
    <div className="bg-background flex h-full min-h-0 flex-col overflow-hidden">
      <div className="border-border bg-background/95 supports-[backdrop-filter]:bg-background/80 flex shrink-0 items-center justify-between border-b px-4 py-2 backdrop-blur">
        <div>
          <h2 className="font-mono text-sm font-semibold">Chat</h2>
          <p className="text-muted text-xs">Evidence assessment workspace</p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={handleNewChat}>
          <MessageSquarePlus size={14} />
          New chat
        </Button>
      </div>
      <div className="min-h-0 flex-1 scroll-pb-32 overflow-y-auto overscroll-contain px-4 py-6">
        {isEmpty ? (
          <div className="mx-auto flex min-h-full max-w-2xl flex-col items-center justify-center gap-6 pb-4 text-center">
            <div>
              <h2 className="font-mono text-xl font-semibold">Start collecting evidence</h2>
              <p className="text-muted mt-2 text-sm">
                Drop a PR description, an email, a doc, an image, or just describe something you
                did. I&apos;ll classify it against the L1→L2 rubric.
              </p>
            </div>
            <FileDropzone onDrop={handleDrop} disabled={isBusy} />
            <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2">
              {examples.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => setInput(prompt)}
                  className="border-border bg-surface hover:bg-surface-2 text-muted hover:text-foreground rounded-md border px-3 py-2 text-left text-xs transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mx-auto flex max-w-3xl flex-col gap-4">
            {messages.map((m) => (
              <MessageBubble key={m.id} message={m} />
            ))}
            {shouldShowThinking ? <ThinkingIndicator /> : null}
            <div ref={scrollAnchor} />
          </div>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="border-border bg-background/95 supports-[backdrop-filter]:bg-background/80 shrink-0 border-t px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur"
      >
        <div className="mx-auto max-w-3xl">
          {attached.length > 0 && (
            <div className="mb-2 flex flex-wrap gap-1.5">
              {attached.map((a, i) => (
                <span
                  key={`${a.storageObjectPath}-${i}`}
                  className="border-border bg-surface inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-xs"
                >
                  📎 {a.filename}
                  <button
                    type="button"
                    aria-label={`Remove ${a.filename}`}
                    onClick={() => setAttached((p) => p.filter((_, idx) => idx !== i))}
                    className="hover:text-accent"
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>
          )}
          <div className="border-border bg-surface flex items-end gap-2 rounded-lg border p-2 shadow-lg shadow-black/20">
            <FileDropzone onDrop={handleDrop} disabled={isBusy} compact />
            <Textarea
              ref={inputRef}
              rows={2}
              placeholder="Describe an artifact or paste content… (Cmd+K to focus, Enter to send)"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isBusy && status !== 'streaming'}
              aria-label="Message input"
              className="max-h-40 min-h-10 resize-none border-0 bg-transparent px-1 py-2 shadow-none focus-visible:ring-0"
            />
            {status === 'streaming' ? (
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => stop()}
                aria-label="Stop response"
              >
                <Square size={14} />
              </Button>
            ) : (
              <Button
                type="submit"
                size="icon"
                disabled={isBusy || (input.trim().length === 0 && attached.length === 0)}
                aria-label="Send message"
              >
                <Send size={14} />
              </Button>
            )}
          </div>
          {isUploading && <p className="text-muted mt-2 text-xs">Uploading attachment…</p>}
        </div>
      </form>
    </div>
  );
};
