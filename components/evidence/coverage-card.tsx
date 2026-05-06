import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { DIMENSION_COLORS } from '@/lib/constants';
import type { CoverageStats, Dimension } from '@/lib/types';

export const CoverageCard = ({
  dimension,
  stats,
}: {
  dimension: Dimension;
  stats?: CoverageStats;
}) => {
  const totalCount = stats?.totalCount ?? 0;
  const strongCount = stats?.strongCount ?? 0;
  const progress =
    totalCount === 0 ? 0 : Math.min(100, (strongCount / Math.max(3, totalCount)) * 100);

  return (
    <Card className="rounded-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Badge className={DIMENSION_COLORS[dimension]}>{dimension}</Badge>
          <p className="text-muted mt-3 text-xs">
            {totalCount} total · {strongCount} strong
          </p>
        </div>
        <span className="font-mono text-lg font-semibold">{strongCount}</span>
      </div>
      <Progress value={progress} className="mt-4" aria-label={`${dimension} coverage`} />
    </Card>
  );
};
