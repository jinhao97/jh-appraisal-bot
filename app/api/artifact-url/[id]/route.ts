import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { getAuthContext } from '@/lib/auth';
import { SIGNED_URL_TTL_SECONDS } from '@/lib/constants';
import { evidenceRepository } from '@/lib/db/evidence-repository';
import { ARTIFACTS_BUCKET } from '@/lib/storage';

export const runtime = 'nodejs';

const ParamsSchema = z.object({ id: z.uuid() });

export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = await getAuthContext();
  if (!auth) return new Response('Unauthorized', { status: 401 });

  const params = ParamsSchema.safeParse(await ctx.params);
  if (!params.success) return new Response('Invalid id', { status: 400 });

  const repo = evidenceRepository(auth.supabase, auth.user.id);
  const found = await repo.findById(params.data.id);
  if (!found.ok) return NextResponse.json({ error: found.error.message }, { status: 500 });
  if (!found.value || !found.value.storageObjectPath) {
    return new Response('No artifact', { status: 404 });
  }

  const { data, error } = await auth.supabase.storage
    .from(ARTIFACTS_BUCKET)
    .createSignedUrl(found.value.storageObjectPath, SIGNED_URL_TTL_SECONDS);
  if (error || !data) {
    return NextResponse.json({ error: error?.message ?? 'Sign failed' }, { status: 500 });
  }

  return NextResponse.json({ url: data.signedUrl, expiresIn: SIGNED_URL_TTL_SECONDS });
}
