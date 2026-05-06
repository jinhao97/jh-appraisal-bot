import { describe, expect, it } from 'vitest';
import { mapCoverageRow, mapFromDbRow, mapToDbInsert } from '@/lib/db/mappers';
import type { Database } from '@/lib/database.types';
import type { Evidence } from '@/lib/types';

describe('evidence mappers', () => {
  it('maps app evidence into a database insert row', () => {
    const entry: Evidence = {
      artifactType: 'pdf',
      description: 'Prepared a rollout plan for the billing migration',
      dimensions: ['Strategic Alignment'],
      level: 'L2',
      strength: 'Moderate',
      justification:
        'Shows business-aware prioritization, though measurable outcome is still light.',
      promotionSignal: 'Partial',
      promotionReason: 'Useful but needs clearer business impact.',
      storageObjectPath: 'user/evidence/file.pdf',
    };

    expect(mapToDbInsert(entry, 'user-1')).toMatchObject({
      user_id: 'user-1',
      artifact_type: 'pdf',
      promotion_signal: 'Partial',
      storage_object_path: 'user/evidence/file.pdf',
    });
  });

  it('drops unknown dimensions when mapping from the database', () => {
    const row: Database['public']['Tables']['evidence']['Row'] = {
      id: 'entry-1',
      user_id: 'user-1',
      created_at: '2026-05-01T00:00:00.000Z',
      artifact_type: 'description',
      description: 'Documented a constructive conflict resolution',
      dimensions: ['Culture & Org Influence', 'Unknown dimension'],
      level: 'Both',
      strength: 'Weak',
      justification: 'The artifact needs clearer detail about the user contribution.',
      promotion_signal: 'No',
      promotion_reason: 'Insufficient specificity.',
      storage_object_path: null,
    };

    expect(mapFromDbRow(row).dimensions).toEqual(['Culture & Org Influence']);
  });

  it('rejects unknown coverage dimensions', () => {
    expect(
      mapCoverageRow({
        dimension: 'Unknown dimension',
        total_count: 1,
        strong_count: 0,
        moderate_count: 1,
        weak_count: 0,
      }),
    ).toBeNull();
  });
});
