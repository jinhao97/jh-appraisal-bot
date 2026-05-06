import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { getAuthContext } from '@/lib/auth';
import { ARTIFACTS_BUCKET } from '@/lib/storage';
import { evidenceRepository } from '@/lib/db/evidence-repository';
import { createAdminClient } from '@/lib/supabase/admin';

export const runtime = 'nodejs';

const ParamsSchema = z.object({ id: z.uuid() });

export async function DELETE(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = await getAuthContext();
  if (!auth) return new Response('Unauthorized', { status: 401 });

  const params = ParamsSchema.safeParse(await ctx.params);
  if (!params.success) return new Response('Invalid id', { status: 400 });

  const repo = evidenceRepository(auth.supabase, auth.user.id);
  const existing = await repo.findById(params.data.id);
  if (!existing.ok) {
    return NextResponse.json({ error: existing.error.message }, { status: 500 });
  }
  if (!existing.value) return new Response('Not found', { status: 404 });

  // Delete the storage object first (best-effort) — service role used because
  // the user already proved ownership via the RLS-respecting findById above.
  if (existing.value.storageObjectPath) {
    const admin = createAdminClient();
    await admin.storage.from(ARTIFACTS_BUCKET).remove([existing.value.storageObjectPath]);
  }

  const deleted = await repo.delete(params.data.id);
  if (!deleted.ok) {
    return NextResponse.json({ error: deleted.error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
