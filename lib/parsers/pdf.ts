import 'server-only';
import { err, ok, type Result } from '@/lib/result';

export const parsePdf = async (buffer: Buffer): Promise<Result<string, Error>> => {
  let parser: import('pdf-parse').PDFParse | null = null;
  try {
    const { PDFParse } = await import('pdf-parse');
    parser = new PDFParse({ data: buffer });
    const result = await parser.getText();
    return ok(result.text.trim());
  } catch (error) {
    return err(error instanceof Error ? error : new Error('PDF parse failed'));
  } finally {
    await parser?.destroy().catch(() => undefined);
  }
};
