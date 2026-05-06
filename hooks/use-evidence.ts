'use client';

import { useCallback, useEffect, useState } from 'react';
import type { CoverageStats, EvidenceRecord } from '@/lib/types';

export type EvidenceState = {
  entries: EvidenceRecord[];
  coverage: CoverageStats[];
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
};

export const useEvidence = (): EvidenceState => {
  const [entries, setEntries] = useState<EvidenceRecord[]>([]);
  const [coverage, setCoverage] = useState<CoverageStats[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/evidence', { cache: 'no-store' });
      if (!res.ok) throw new Error(`Fetch failed: ${res.status}`);
      const json = (await res.json()) as { entries: EvidenceRecord[]; coverage: CoverageStats[] };
      setEntries(json.entries);
      setCoverage(json.coverage);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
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

  return { entries, coverage, isLoading, error, refresh };
};
