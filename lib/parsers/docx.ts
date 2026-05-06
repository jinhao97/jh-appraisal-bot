import 'server-only';
import { err, ok, type Result } from '@/lib/result';

export const parseDocx = async (buffer: Buffer): Promise<Result<string, Error>> => {
  try {
    const mammoth = await import('mammoth');
    const result = await mammoth.extractRawText({ buffer });
    return ok(result.value.trim());
  } catch (error) {
    return err(error instanceof Error ? error : new Error('DOCX parse failed'));
  }
};
