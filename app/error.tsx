'use client';

import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="bg-background text-foreground flex min-h-screen items-center justify-center p-8">
      <div className="border-border bg-surface w-full max-w-md rounded-lg border p-6 text-center">
        <h1 className="mb-2 text-xl font-semibold">Something went wrong</h1>
        <p className="text-muted mb-4 text-sm">
          {error.message || 'An unexpected error occurred.'}
        </p>
        <button
          onClick={reset}
          className="border-border hover:bg-surface-2 rounded-md border px-4 py-2 text-sm"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
