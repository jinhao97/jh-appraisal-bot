'use client';

import { ExternalLink, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { DIMENSION_COLORS, PROMOTION_SIGNAL_COLORS, STRENGTH_COLORS } from '@/lib/constants';
import type { EvidenceRecord } from '@/lib/types';

const formatDate = (iso: string) =>
  new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date(iso));

export const EvidenceCard = ({
  entry,
  onDeleted,
}: {
  entry: EvidenceRecord;
  onDeleted: () => Promise<void>;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSigning, setIsSigning] = useState(false);

  const handleOpenArtifact = async () => {
    setIsSigning(true);
    try {
      const res = await fetch(`/api/artifact-url/${entry.id}`, { cache: 'no-store' });
      if (!res.ok) throw new Error('Could not create signed artifact URL');
      const json = (await res.json()) as { url: string };
      window.open(json.url, '_blank', 'noopener,noreferrer');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not open artifact');
    } finally {
      setIsSigning(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/evidence/${entry.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(`Delete failed: ${res.status}`);
      toast.success('Evidence deleted');
      setIsOpen(false);
      await onDeleted();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Delete failed');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Card className="rounded-md">
      <details className="group">
        <summary className="flex cursor-pointer list-none flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-muted text-xs">
              {formatDate(entry.createdAt)} · {entry.artifactType}
            </p>
            <h3 className="mt-1 text-sm leading-6 font-semibold">{entry.description}</h3>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <Badge tone="muted">{entry.level}</Badge>
            <Badge className={STRENGTH_COLORS[entry.strength]}>{entry.strength}</Badge>
            <Badge className={PROMOTION_SIGNAL_COLORS[entry.promotionSignal]}>
              {entry.promotionSignal}
            </Badge>
          </div>
        </summary>

        <div className="border-border mt-4 border-t pt-4">
          <div className="flex flex-wrap gap-1.5">
            {entry.dimensions.map((dimension) => (
              <Badge key={dimension} className={DIMENSION_COLORS[dimension]}>
                {dimension}
              </Badge>
            ))}
          </div>
          <p className="mt-4 text-sm leading-6">{entry.justification}</p>
          <p className="text-muted mt-3 text-sm">
            Promotion signal: {entry.promotionSignal} — {entry.promotionReason}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {entry.storageObjectPath ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleOpenArtifact}
                disabled={isSigning}
              >
                <ExternalLink size={14} />
                View artifact
              </Button>
            ) : null}
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
              <DialogTrigger asChild>
                <Button type="button" variant="destructive" size="sm">
                  <Trash2 size={14} />
                  Delete
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogTitle className="font-mono text-lg">Delete evidence?</DialogTitle>
                <DialogDescription className="text-muted mt-2 text-sm">
                  This removes the evidence entry and its stored artifact when one exists.
                </DialogDescription>
                <div className="mt-6 flex justify-end gap-2">
                  <DialogClose asChild>
                    <Button type="button" variant="outline" disabled={isDeleting}>
                      Cancel
                    </Button>
                  </DialogClose>
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={handleDelete}
                    disabled={isDeleting}
                  >
                    Delete
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </details>
    </Card>
  );
};
