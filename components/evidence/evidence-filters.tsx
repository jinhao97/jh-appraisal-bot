'use client';

import { DIMENSIONS, STRENGTHS, type Dimension, type Strength } from '@/lib/types';

export type EvidenceFiltersValue = {
  dimension: Dimension | 'all';
  strength: Strength | 'all';
};

export const EvidenceFilters = ({
  value,
  onChange,
}: {
  value: EvidenceFiltersValue;
  onChange: (value: EvidenceFiltersValue) => void;
}) => (
  <div className="flex flex-wrap gap-2" aria-label="Evidence filters">
    <select
      value={value.dimension}
      onChange={(event) =>
        onChange({ ...value, dimension: event.target.value as EvidenceFiltersValue['dimension'] })
      }
      className="border-border bg-surface rounded-md border px-3 py-2 text-sm"
      aria-label="Filter by dimension"
    >
      <option value="all">All dimensions</option>
      {DIMENSIONS.map((dimension) => (
        <option key={dimension} value={dimension}>
          {dimension}
        </option>
      ))}
    </select>
    <select
      value={value.strength}
      onChange={(event) =>
        onChange({ ...value, strength: event.target.value as EvidenceFiltersValue['strength'] })
      }
      className="border-border bg-surface rounded-md border px-3 py-2 text-sm"
      aria-label="Filter by strength"
    >
      <option value="all">All strengths</option>
      {STRENGTHS.map((strength) => (
        <option key={strength} value={strength}>
          {strength}
        </option>
      ))}
    </select>
  </div>
);
