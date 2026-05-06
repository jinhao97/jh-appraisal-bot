import { SignInForm } from '@/components/auth/sign-in-form';

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; message?: string }>;
}) {
  const params = await searchParams;
  return (
    <main className="bg-background flex min-h-screen items-center justify-center p-8">
      <div className="border-border bg-surface w-full max-w-md rounded-lg border p-8">
        <h1 className="mb-1 text-2xl font-semibold">Appraisal Bot</h1>
        <p className="text-muted mb-6 text-sm">
          Sign in to start collecting evidence for your appraisal.
        </p>
        <SignInForm next={params.next} />
        {params.message && (
          <p className="text-muted mt-4 text-sm" role="status">
            {params.message}
          </p>
        )}
      </div>
    </main>
  );
}
