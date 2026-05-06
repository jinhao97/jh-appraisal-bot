import { createBrowserClient } from '@supabase/ssr';
import type { Database } from '@/lib/database.types';
import type { PublicEnv } from '@/lib/public-env';

declare global {
  interface Window {
    __APPRAISAL_BOT_ENV__?: PublicEnv;
  }
}

let browserClient: ReturnType<typeof createBrowserClient<Database>> | undefined;

const getBrowserPublicEnv = (): PublicEnv => ({
  supabaseUrl:
    window.__APPRAISAL_BOT_ENV__?.supabaseUrl ?? process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
  supabaseAnonKey:
    window.__APPRAISAL_BOT_ENV__?.supabaseAnonKey ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    '',
});

/**
 * Browser-side Supabase client. Singleton — reuses the same instance across
 * Client Component renders so realtime subscriptions are not duplicated.
 */
export const createClient = () => {
  if (!browserClient) {
    const env = getBrowserPublicEnv();
    browserClient = createBrowserClient<Database>(env.supabaseUrl, env.supabaseAnonKey);
  }
  return browserClient;
};
