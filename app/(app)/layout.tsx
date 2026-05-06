import { redirect } from 'next/navigation';
import { UserMenu } from '@/components/auth/user-menu';
import { createServerClient } from '@/lib/supabase/server';

export default async function AppLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/sign-in');

  return (
    <div className="bg-background flex h-dvh min-h-0 flex-col overflow-hidden">
      <header className="border-border flex shrink-0 items-center justify-between border-b px-6 py-3">
        <div className="flex items-center gap-2">
          <span className="font-mono text-base font-semibold tracking-tight">Appraisal Bot</span>
          <span className="text-muted text-xs">L1 → L2</span>
        </div>
        <UserMenu email={user.email ?? ''} />
      </header>
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">{children}</div>
    </div>
  );
}
