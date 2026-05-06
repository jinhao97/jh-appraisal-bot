import 'server-only';
import type { User } from '@supabase/supabase-js';
import { createServerClient } from '@/lib/supabase/server';
import { err, ok, type Result } from '@/lib/result';

/**
 * Returns the authenticated user, or an Err result. Use at the top of every
 * Route Handler / Server Action that touches user data.
 */
export const getAuthenticatedUser = async (): Promise<Result<User, Response>> => {
  const supabase = await createServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) {
    return err(new Response('Unauthorized', { status: 401 }));
  }
  return ok(user);
};

/**
 * Convenience: returns both the authenticated user and the Supabase client
 * (RLS-respecting) for use in Route Handlers.
 */
export const getAuthContext = async () => {
  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  return { supabase, user };
};
