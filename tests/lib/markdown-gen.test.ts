import { describe, expect, it } from 'vitest';
import { generateAppraisalMarkdown } from '@/lib/markdown-gen';
import type { CoverageStats, EvidenceRecord } from '@/lib/types';

const entry: EvidenceRecord = {
  id: '4f0b2b86-a79d-4e39-8c42-f4ac3f7a6ed1',
  userId: '9a861db6-4c89-4a14-a081-e1f0b3097f5f',
  createdAt: '2026-05-01T10:00:00.000Z',
  artifactType: 'description',
  description: 'Refactored authentication across three services',
  dimensions: ['Craft & Execution', 'Ownership'],
  level: 'L2',
  strength: 'Strong',
  justification:
    'Delivered a cross-component change with expanded tests and post-deploy monitoring.',
  promotionSignal: 'Yes',
  promotionReason: 'Shows end-to-end ownership and multi-component delivery.',
};

const coverage: CoverageStats[] = [
  {
    dimension: 'Craft & Execution',
    totalCount: 1,
    strongCount: 1,
    moderateCount: 0,
    weakCount: 0,
  },
  {
    dimension: 'Ownership',
    totalCount: 1,
    strongCount: 1,
    moderateCount: 0,
    weakCount: 0,
  },
];

describe('generateAppraisalMarkdown', () => {
  it('renders the required sections and summary row', () => {
    const markdown = generateAppraisalMarkdown({
      entries: [entry],
      coverage,
      generatedAt: new Date('2026-05-06T00:00:00.000Z'),
    });

    expect(markdown).toContain('# Appraisal Evidence Log');
    expect(markdown).toContain('Generated: 2026-05-06');
    expect(markdown).toContain(
      '| 1 | 2026-05-01 | Refactored authentication across three services |',
    );
    expect(markdown).toContain('## Coverage Analysis');
    expect(markdown).toContain('### Entry 1 — description');
  });

  it('renders an empty-state document', () => {
    const markdown = generateAppraisalMarkdown({
      entries: [],
      coverage: [],
      generatedAt: new Date('2026-05-06T00:00:00.000Z'),
    });

    expect(markdown).toContain('Total entries: 0');
    expect(markdown).toContain('No evidence logged yet');
  });
});
