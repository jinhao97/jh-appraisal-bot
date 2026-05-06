import 'server-only';
import { err, ok, type Result } from '@/lib/result';

export const parseEmail = async (buffer: Buffer): Promise<Result<string, Error>> => {
  try {
    const { simpleParser } = await import('mailparser');
    const parsed = await simpleParser(buffer);
    const from = parsed.from?.text ?? 'unknown';
    const to = Array.isArray(parsed.to)
      ? parsed.to.map((t) => t.text).join(', ')
      : (parsed.to?.text ?? 'unknown');
    const subject = parsed.subject ?? '(no subject)';
    const date = parsed.date?.toISOString() ?? 'unknown';
    const body = (parsed.text ?? parsed.html ?? '').toString().trim();
    const summary = `From: ${from}\nTo: ${to}\nDate: ${date}\nSubject: ${subject}\n\n${body}`;
    return ok(summary);
  } catch (error) {
    return err(error instanceof Error ? error : new Error('Email parse failed'));
  }
};
