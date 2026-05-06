import 'server-only';
import { STORAGE_BUCKET } from '@/lib/constants';

const FILENAME_INVALID = /[^a-zA-Z0-9._-]/g;

/**
 * Strip path traversal and unsafe characters from a user-provided filename.
 * Output is safe to append after a trusted folder prefix.
 */
export const sanitizeFilename = (name: string): string => {
  const base = name.split(/[\\/]/).pop() ?? 'file';
  const cleaned = base.replace(FILENAME_INVALID, '_').slice(0, 200);
  return cleaned.length > 0 ? cleaned : 'file';
};

export const buildArtifactPath = (userId: string, evidenceId: string, filename: string): string =>
  `${userId}/${evidenceId}/${sanitizeFilename(filename)}`;

export const ARTIFACTS_BUCKET = STORAGE_BUCKET;
