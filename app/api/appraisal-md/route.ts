import { NextResponse } from 'next/server';
import { getAuthContext } from '@/lib/auth';
import { evidenceRepository } from '@/lib/db/evidence-repository';
import { generateAppraisalMarkdown } from '@/lib/markdown-gen';

export const runtime = 'nodejs';

export async function GET(req: Request) {
  const ctx = await getAuthContext();
  if (!ctx) return new Response('Unauthorized', { status: 401 });

  const repo = evidenceRepository(ctx.supabase, ctx.user.id);
  const [entriesResult, coverageResult] = await Promise.all([repo.findAll(), repo.getCoverage()]);

  if (!entriesResult.ok) {
    return NextResponse.json({ error: entriesResult.error.message }, { status: 500 });
  }

  const markdown = generateAppraisalMarkdown({
    entries: entriesResult.value,
    coverage: coverageResult.ok ? coverageResult.value : [],
  });

  const wantsDownload = new URL(req.url).searchParams.get('download') === '1';
  if (wantsDownload) {
    return new Response(markdown, {
      headers: {
        'Content-Type': 'text/markdown; charset=utf-8',
        'Content-Disposition': 'attachment; filename="appraisal.md"',
      },
    });
  }

  return NextResponse.json({ markdown });
}
