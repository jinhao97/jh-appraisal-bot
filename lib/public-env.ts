export type PublicEnv = {
  supabaseUrl: string;
  supabaseAnonKey: string;
};

export const getPublicEnv = (): PublicEnv => ({
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '',
});

export const PUBLIC_ENV_SCRIPT_ID = '__APPRAISAL_BOT_ENV__';
