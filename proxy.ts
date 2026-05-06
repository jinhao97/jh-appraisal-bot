// Next 16 renamed `middleware.ts` → `proxy.ts`. The exported function is
// `proxy` (or default). See node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/proxy.md
import type { NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';

export const proxy = async (request: NextRequest) => updateSession(request);

export const config = {
  matcher: [
    // Run on every path except static assets and image optimisation
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
};
