import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { getAuthContext } from '@/lib/auth';
import { ACCEPTED_MIME_TYPES, MAX_FILE_SIZE_BYTES } from '@/lib/constants';
import { parseArtifact } from '@/lib/parsers';
import { ARTIFACTS_BUCKET, buildArtifactPath } from '@/lib/storage';

export const runtime = 'nodejs';
export const maxDuration = 30;

const isAcceptedMime = (mime: string) => (ACCEPTED_MIME_TYPES as readonly string[]).includes(mime);

export async function POST(req: Request) {
  const ctx = await getAuthContext();
  if (!ctx) return new Response('Unauthorized', { status: 401 });

  const formData = await req.formData().catch(() => null);
  const file = formData?.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'Missing file' }, { status: 400 });
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return NextResponse.json({ error: 'File too large' }, { status: 413 });
  }
  if (!isAcceptedMime(file.type)) {
    return NextResponse.json({ error: `Unsupported type: ${file.type}` }, { status: 415 });
  }

  // We allocate an evidence-scoped folder up front; the LLM may later log the
  // evidence with this path, or it may decide the artifact is unrelated and
  // request clarification — in which case the upload still exists for review.
  const evidenceId = randomUUID();
  const storagePath = buildArtifactPath(ctx.user.id, evidenceId, file.name);

  const arrayBuffer = await file.arrayBuffer();
  const { error: uploadError } = await ctx.supabase.storage
    .from(ARTIFACTS_BUCKET)
    .upload(storagePath, arrayBuffer, {
      contentType: file.type,
      upsert: false,
    });
  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }

  const parsed = await parseArtifact(file);
  if (!parsed.ok) {
    return NextResponse.json(
      {
        error: parsed.error.message,
        storageObjectPath: storagePath,
      },
      { status: 422 },
    );
  }

  return NextResponse.json({
    storageObjectPath: storagePath,
    mediaType: parsed.value.mediaType,
    text: parsed.value.text,
    imageBase64: parsed.value.imageBase64,
    filename: file.name,
  });
}
