'use client';

import { useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

/**
 * Subscribes to Postgres changes on the `evidence` table for the current user
 * and fires `onChange` so the consumer can refetch. Cleans up on unmount.
 */
export const useRealtimeEvidence = (
  userId: string | null,
  onChange: () => void,
  enabled: boolean = true,
) => {
  useEffect(() => {
    if (!enabled || !userId) return;

    const supabase = createClient();
    const channel = supabase
      .channel(`evidence:${userId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'evidence',
          filter: `user_id=eq.${userId}`,
        },
        () => onChange(),
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [userId, onChange, enabled]);
};
