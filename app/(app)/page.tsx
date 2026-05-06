import { redirect } from 'next/navigation';
import { AppShell } from '@/components/app/app-shell';
import { createServerClient } from '@/lib/supabase/server';

export default async function HomePage() {
  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/sign-in');

  return <AppShell userId={user.id} />;
}
