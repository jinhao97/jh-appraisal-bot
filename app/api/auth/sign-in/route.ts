import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createServerClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';

const SignInSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
  next: z.string().optional(),
});

const safeRedirectPath = (value: string | undefined) => {
  if (!value || !value.startsWith('/') || value.startsWith('//')) return '/';
  return value;
};

const wantsJson = (request: Request) =>
  request.headers.get('accept')?.includes('application/json') ?? false;

export async function POST(request: Request) {
  const formData = await request.formData().catch(() => null);
  const parsed = SignInSchema.safeParse({
    email: formData?.get('email'),
    password: formData?.get('password'),
    next: formData?.get('next') || undefined,
  });

  const redirectTo = safeRedirectPath(parsed.success ? parsed.data.next : undefined);

  if (!parsed.success) {
    if (wantsJson(request)) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 400 });
    }
    return NextResponse.redirect(
      new URL('/sign-in?message=Invalid email or password.', request.url),
      { status: 303 },
    );
  }

  const supabase = await createServerClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    if (wantsJson(request)) {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    return NextResponse.redirect(
      new URL('/sign-in?message=Could not sign in. Check your credentials.', request.url),
      { status: 303 },
    );
  }

  if (wantsJson(request)) {
    return NextResponse.json({ ok: true, redirectTo });
  }

  return NextResponse.redirect(new URL(redirectTo, request.url), { status: 303 });
}
