import type { CoverageStats, Dimension, EvidenceRecord } from './types';
import { DIMENSIONS } from './types';

const formatDate = (iso: string) => iso.slice(0, 10);

const dimensionsList = (dims: readonly Dimension[]) => dims.join(', ');

const truncateForTable = (text: string, max = 60) =>
  text.length > max ? `${text.slice(0, max - 1)}…` : text;

const escapePipes = (text: string) => text.replace(/\|/g, '\\|');

const summaryRow = (entry: EvidenceRecord, index: number) =>
  `| ${index + 1} | ${formatDate(entry.createdAt)} | ${escapePipes(
    truncateForTable(entry.description),
  )} | ${dimensionsList(entry.dimensions)} | ${entry.level} | ${entry.strength} | ${
    entry.promotionSignal
  } |`;

const coverageLine = (stats: CoverageStats) => {
  const parts: string[] = [`${stats.totalCount} entries`];
  const breakdown: string[] = [];
  if (stats.strongCount > 0) breakdown.push(`${stats.strongCount} strong`);
  if (stats.moderateCount > 0) breakdown.push(`${stats.moderateCount} moderate`);
  if (stats.weakCount > 0) breakdown.push(`${stats.weakCount} weak`);
  if (breakdown.length) parts.push(`(${breakdown.join(', ')})`);
  if (stats.totalCount === 0 || (stats.totalCount === 1 && stats.weakCount === 1)) {
    parts.push('⚠️ thin coverage');
  }
  return `- **${stats.dimension}**: ${parts.join(' ')}`;
};

const findGapRecommendations = (byDimension: Map<Dimension, CoverageStats>): readonly string[] => {
  const recs: string[] = [];
  for (const dim of DIMENSIONS) {
    const stats = byDimension.get(dim);
    if (!stats || stats.totalCount === 0) {
      recs.push(`No evidence yet for **${dim}**. Try to find one concrete artifact this week.`);
      continue;
    }
    if (stats.strongCount === 0) {
      recs.push(
        `**${dim}** has no Strong evidence. Look for a recent artifact with clear individual contribution and measurable outcome.`,
      );
    }
  }
  return recs;
};

const detailedEntry = (
  entry: EvidenceRecord,
  index: number,
) => `### Entry ${index + 1} — ${entry.artifactType}
**Date:** ${formatDate(entry.createdAt)}
**Description:** ${entry.description}
**Dimensions:** ${dimensionsList(entry.dimensions)}
**Level:** ${entry.level}
**Strength:** ${entry.strength}
**Justification:** ${entry.justification}
**Promotion Signal:** ${entry.promotionSignal} — ${entry.promotionReason}`;

export const generateAppraisalMarkdown = ({
  entries,
  coverage,
  generatedAt = new Date(),
}: {
  entries: readonly EvidenceRecord[];
  coverage: readonly CoverageStats[];
  generatedAt?: Date;
}): string => {
  const generatedDate = generatedAt.toISOString().slice(0, 10);
  const total = entries.length;

  if (total === 0) {
    return `# Appraisal Evidence Log — L1 → L2 Promotion

Generated: ${generatedDate}
Total entries: 0

No evidence logged yet. Drop an artifact into the chat to get started.
`;
  }

  const byDimension = new Map<Dimension, CoverageStats>();
  for (const stats of coverage) byDimension.set(stats.dimension, stats);

  const summaryTable = [
    '| # | Date | Artifact | Dimensions | Level | Strength | Promotion Signal |',
    '|---|------|----------|------------|-------|----------|------------------|',
    ...entries.map(summaryRow),
  ].join('\n');

  const coverageBlock = DIMENSIONS.map((dim) =>
    coverageLine(
      byDimension.get(dim) ?? {
        dimension: dim,
        totalCount: 0,
        strongCount: 0,
        moderateCount: 0,
        weakCount: 0,
      },
    ),
  ).join('\n');

  const recommendations = findGapRecommendations(byDimension);
  const gapBlock = recommendations.length
    ? recommendations.map((r) => `- ${r}`).join('\n')
    : '- Coverage looks reasonably balanced. Keep adding Strong entries where you can.';

  const detailedBlock = entries.map(detailedEntry).join('\n\n');

  return `# Appraisal Evidence Log — L1 → L2 Promotion

Generated: ${generatedDate}
Total entries: ${total}

## Summary Table

${summaryTable}

## Coverage Analysis

${coverageBlock}

## Gap Recommendations

${gapBlock}

## Detailed Entries

${detailedBlock}
`;
};
