import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

export function GET() {
  return NextResponse.json({
    ok: true,
    env: {
      hasSupabaseUrl: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
      hasSupabaseAnonKey: Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
      hasSupabaseServiceRoleKey: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
      hasXaiApiKey: Boolean(process.env.XAI_API_KEY),
      siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? null,
      deploymentVersion: process.env.DEPLOYMENT_VERSION ?? null,
    },
  });
}
