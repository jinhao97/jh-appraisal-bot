'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export const SignInForm = ({ next }: { next?: string }) => {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState<'idle' | 'signing-in' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setStatus('signing-in');
    setErrorMessage(null);

    const formData = new FormData();
    formData.set('email', email);
    formData.set('password', password);
    if (next) formData.set('next', next);

    const response = await fetch('/api/auth/sign-in', {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: formData,
    });

    const result = (await response.json().catch(() => ({}))) as {
      error?: string;
      redirectTo?: string;
    };

    if (!response.ok) {
      setStatus('error');
      setErrorMessage(result.error ?? 'Could not sign in. Check your credentials.');
      return;
    }

    router.replace(result.redirectTo ?? next ?? '/');
    router.refresh();
  };

  return (
    <form
      method="post"
      action="/api/auth/sign-in"
      onSubmit={handleSubmit}
      className="flex flex-col gap-3"
    >
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <label htmlFor="email" className="text-muted text-xs tracking-wide uppercase">
        Email
      </label>
      <Input
        id="email"
        name="email"
        type="email"
        placeholder="you@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        autoComplete="email"
        autoFocus
      />
      <label htmlFor="password" className="text-muted text-xs tracking-wide uppercase">
        Password
      </label>
      <Input
        id="password"
        name="password"
        type="password"
        placeholder="Your Supabase user password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        autoComplete="current-password"
      />
      <Button type="submit" disabled={status === 'signing-in'}>
        {status === 'signing-in' ? 'Signing in…' : 'Sign in'}
      </Button>
      {errorMessage && (
        <p className="text-xs text-red-400" role="alert">
          {errorMessage}
        </p>
      )}
    </form>
  );
};
