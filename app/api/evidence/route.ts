import { NextResponse } from 'next/server';
import { getAuthContext } from '@/lib/auth';
import { evidenceRepository } from '@/lib/db/evidence-repository';

export const runtime = 'nodejs';

export async function GET() {
  const ctx = await getAuthContext();
  if (!ctx) return new Response('Unauthorized', { status: 401 });

  const repo = evidenceRepository(ctx.supabase, ctx.user.id);
  const [entriesResult, coverageResult] = await Promise.all([repo.findAll(), repo.getCoverage()]);

  if (!entriesResult.ok) {
    return NextResponse.json({ error: entriesResult.error.message }, { status: 500 });
  }

  return NextResponse.json({
    entries: entriesResult.value,
    coverage: coverageResult.ok ? coverageResult.value : [],
  });
}
