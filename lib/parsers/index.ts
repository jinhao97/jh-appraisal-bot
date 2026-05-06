import 'server-only';
import { err, ok, type Result } from '@/lib/result';
import { parseDocx } from './docx';
import { parseEmail } from './email';
import { parsePdf } from './pdf';

export type ParsedArtifact = {
  /** Plain-text content extracted from the artifact (empty for images). */
  text: string;
  /** Base64-encoded image content for vision-capable models. */
  imageBase64?: string;
  /** Detected media type (e.g. `image/png`). */
  mediaType: string;
};

const MAX_TEXT_CHARS = 20_000;

const truncate = (text: string) =>
  text.length > MAX_TEXT_CHARS ? `${text.slice(0, MAX_TEXT_CHARS)}…[truncated]` : text;

export const parseArtifact = async (file: File): Promise<Result<ParsedArtifact, Error>> => {
  const mediaType = file.type || 'application/octet-stream';
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (mediaType.startsWith('image/')) {
    return ok({
      text: '',
      imageBase64: buffer.toString('base64'),
      mediaType,
    });
  }

  if (mediaType === 'application/pdf') {
    const r = await parsePdf(buffer);
    return r.ok ? ok({ text: truncate(r.value), mediaType }) : err(r.error);
  }

  if (
    mediaType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    file.name.endsWith('.docx')
  ) {
    const r = await parseDocx(buffer);
    return r.ok ? ok({ text: truncate(r.value), mediaType }) : err(r.error);
  }

  if (mediaType === 'message/rfc822' || file.name.endsWith('.eml')) {
    const r = await parseEmail(buffer);
    return r.ok ? ok({ text: truncate(r.value), mediaType }) : err(r.error);
  }

  if (mediaType.startsWith('text/') || file.name.endsWith('.txt')) {
    return ok({ text: truncate(buffer.toString('utf-8')), mediaType });
  }

  return err(new Error(`Unsupported file type: ${mediaType}`));
};
