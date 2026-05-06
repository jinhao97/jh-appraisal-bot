'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/client';

export const UserMenu = ({ email }: { email: string }) => {
  const router = useRouter();

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace('/sign-in');
    router.refresh();
  };

  return (
    <div className="flex items-center gap-3">
      <span className="text-muted hidden text-xs sm:inline" aria-label="Signed in as">
        {email}
      </span>
      <Button variant="ghost" size="sm" onClick={handleSignOut}>
        Sign out
      </Button>
    </div>
  );
};
