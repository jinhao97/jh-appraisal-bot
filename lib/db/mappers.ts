import type { Database } from '@/lib/database.types';
import type { CoverageStats, Dimension, Evidence, EvidenceRecord } from '@/lib/types';
import { DIMENSIONS } from '@/lib/types';

type EvidenceRow = Database['public']['Tables']['evidence']['Row'];
type EvidenceInsert = Database['public']['Tables']['evidence']['Insert'];

export const mapToDbInsert = (entry: Evidence, userId: string): Omit<EvidenceInsert, 'id'> => ({
  user_id: userId,
  artifact_type: entry.artifactType,
  description: entry.description,
  dimensions: entry.dimensions,
  level: entry.level,
  strength: entry.strength,
  justification: entry.justification,
  promotion_signal: entry.promotionSignal,
  promotion_reason: entry.promotionReason,
  storage_object_path: entry.storageObjectPath ?? null,
});

const isDimension = (value: unknown): value is Dimension =>
  typeof value === 'string' && (DIMENSIONS as readonly string[]).includes(value);

export const mapFromDbRow = (row: EvidenceRow): EvidenceRecord => {
  const rawDimensions = Array.isArray(row.dimensions) ? row.dimensions : [];
  const dimensions = rawDimensions.filter(isDimension);

  return {
    id: row.id,
    userId: row.user_id,
    createdAt: row.created_at,
    artifactType: row.artifact_type,
    description: row.description,
    dimensions,
    level: row.level,
    strength: row.strength,
    justification: row.justification,
    promotionSignal: row.promotion_signal,
    promotionReason: row.promotion_reason,
    storageObjectPath: row.storage_object_path ?? undefined,
  };
};

export const mapCoverageRow = (row: {
  dimension: string;
  total_count: number;
  strong_count: number;
  moderate_count: number;
  weak_count: number;
}): CoverageStats | null => {
  if (!isDimension(row.dimension)) return null;
  return {
    dimension: row.dimension,
    totalCount: Number(row.total_count),
    strongCount: Number(row.strong_count),
    moderateCount: Number(row.moderate_count),
    weakCount: Number(row.weak_count),
  };
};
