'use client';

import { useCallback, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { useEvidence } from '@/hooks/use-evidence';
import { useRealtimeEvidence } from '@/hooks/use-realtime-evidence';
import { DIMENSIONS } from '@/lib/types';
import { CoverageCard } from './coverage-card';
import { EvidenceCard } from './evidence-card';
import { EvidenceFilters, type EvidenceFiltersValue } from './evidence-filters';

export const EvidenceDashboard = ({ userId, isActive }: { userId: string; isActive: boolean }) => {
  const { entries, coverage, isLoading, error, refresh } = useEvidence();
  const [filters, setFilters] = useState<EvidenceFiltersValue>({
    dimension: 'all',
    strength: 'all',
  });

  const handleRealtimeChange = useCallback(() => {
    toast.success('Evidence updated');
    void refresh();
  }, [refresh]);

  useRealtimeEvidence(userId, handleRealtimeChange, isActive);

  const coverageByDimension = useMemo(
    () => new Map(coverage.map((stats) => [stats.dimension, stats])),
    [coverage],
  );

  const filteredEntries = useMemo(
    () =>
      entries.filter((entry) => {
        const matchesDimension =
          filters.dimension === 'all' || entry.dimensions.includes(filters.dimension);
        const matchesStrength = filters.strength === 'all' || entry.strength === filters.strength;
        return matchesDimension && matchesStrength;
      }),
    [entries, filters],
  );

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6">
      <section className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        {DIMENSIONS.map((dimension) => (
          <CoverageCard
            key={dimension}
            dimension={dimension}
            stats={coverageByDimension.get(dimension)}
          />
        ))}
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-mono text-lg font-semibold">Evidence</h2>
            <p className="text-muted text-sm">{entries.length} entries logged</p>
          </div>
          <EvidenceFilters value={filters} onChange={setFilters} />
        </div>

        {error ? (
          <div className="border-border bg-surface rounded-md border p-4 text-sm text-red-300">
            {error}
          </div>
        ) : null}

        {isLoading ? (
          <div className="grid gap-3">
            {Array.from({ length: 3 }, (_, index) => (
              <div
                key={index}
                className="bg-surface border-border h-32 animate-pulse rounded-md border"
              />
            ))}
          </div>
        ) : filteredEntries.length > 0 ? (
          <div className="grid gap-3">
            {filteredEntries.map((entry) => (
              <EvidenceCard key={entry.id} entry={entry} onDeleted={refresh} />
            ))}
          </div>
        ) : (
          <div className="border-border bg-surface text-muted rounded-md border p-8 text-center text-sm">
            No evidence matches the current filters.
          </div>
        )}
      </section>
    </main>
  );
};
