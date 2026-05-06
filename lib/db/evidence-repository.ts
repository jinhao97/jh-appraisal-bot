import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/database.types';
import { err, ok, type Result } from '@/lib/result';
import type { CoverageStats, Evidence, EvidenceRecord } from '@/lib/types';
import { mapCoverageRow, mapFromDbRow, mapToDbInsert } from './mappers';

const SELECT_COLUMNS =
  'id, user_id, created_at, artifact_type, description, dimensions, level, strength, justification, promotion_signal, promotion_reason, storage_object_path';

export type EvidenceRepository = ReturnType<typeof evidenceRepository>;

export const evidenceRepository = (supabase: SupabaseClient<Database>, userId: string) => ({
  insert: async (entry: Evidence): Promise<Result<string, Error>> => {
    const { data, error } = await supabase
      .from('evidence')
      .insert(mapToDbInsert(entry, userId))
      .select('id')
      .single();
    if (error || !data) return err(new Error(error?.message ?? 'Insert failed'));
    return ok(data.id);
  },

  findAll: async (): Promise<Result<EvidenceRecord[], Error>> => {
    const { data, error } = await supabase
      .from('evidence')
      .select(SELECT_COLUMNS)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) return err(new Error(error.message));
    return ok((data ?? []).map(mapFromDbRow));
  },

  findById: async (id: string): Promise<Result<EvidenceRecord | null, Error>> => {
    const { data, error } = await supabase
      .from('evidence')
      .select(SELECT_COLUMNS)
      .eq('user_id', userId)
      .eq('id', id)
      .maybeSingle();
    if (error) return err(new Error(error.message));
    return ok(data ? mapFromDbRow(data) : null);
  },

  delete: async (id: string): Promise<Result<boolean, Error>> => {
    const { error } = await supabase.from('evidence').delete().eq('user_id', userId).eq('id', id);
    if (error) return err(new Error(error.message));
    return ok(true);
  },

  getCoverage: async (): Promise<Result<CoverageStats[], Error>> => {
    const { data, error } = await supabase.rpc('get_coverage_stats', { p_user_id: userId });
    if (error) return err(new Error(error.message));
    const stats = (data ?? []).map(mapCoverageRow).filter((s): s is CoverageStats => s !== null);
    return ok(stats);
  },
});
