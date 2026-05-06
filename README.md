# Appraisal Bot

Appraisal Bot helps a software engineer collect artifacts, classify them against an L1 to L2 rubric with Grok, store the original evidence in Supabase, and generate a downloadable `appraisal.md` evidence log.

## Stack

- Next.js App Router, TypeScript strict mode, React 19
- Vercel AI SDK with `@ai-sdk/xai` and `grok-4.3`
- Supabase Auth, Postgres, Storage, and Realtime
- Tailwind CSS v4 and local shadcn-style UI primitives
- Vitest for focused unit coverage

## Setup

1. Install dependencies:

```bash
pnpm install
```

2. Copy environment variables:

```bash
cp .env.local.example .env.local
```

3. Create a Supabase project and fill in:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
XAI_API_KEY=
```

4. Apply database and storage migrations:

```bash
supabase link --project-ref <project-ref>
supabase db push
```

5. In Supabase Auth, use password-based email auth. Create your single user in the Supabase dashboard under `Authentication` → `Users`, set a password, and make sure the user is confirmed. The app signs in with `signInWithPassword`, so normal login does not send email.

6. Run the app:

```bash
pnpm dev
```

Open `http://localhost:3000`, sign in with that email and password, then drop a PDF, DOCX, EML, TXT, or image into the chat.

## Local Supabase

For local development and tests that need a database:

```bash
supabase start
supabase db reset
supabase gen types typescript --local > lib/database.types.ts
```

To load sample evidence, replace `USER_ID_HERE` in `supabase/seed.sql` with your local auth user id, then run:

```bash
psql "$DATABASE_URL" -f supabase/seed.sql
```

## Architecture

```text
Browser
  | email/password auth, chat, uploads, realtime
  v
Next.js App Router
  |-- Server Components: auth-required shell
  |-- Route Handlers: chat, upload, evidence, markdown, signed URLs
  |-- Client Components: chat UI, evidence dashboard, markdown preview
  v
Supabase
  |-- Auth: user session and RLS identity
  |-- Postgres: public.evidence + coverage RPC
  |-- Storage: private artifacts bucket
  |-- Realtime: evidence table changes
  v
xAI Grok via Vercel AI SDK
  |-- streamText
  |-- logEvidence, requestClarification, getProgressSummary tools
```

## Commands

```bash
pnpm lint
pnpm test
pnpm build
pnpm exec prettier --check .
```

## Extending the Rubric

The shipped rubric is hardcoded for L1 to L2 in `lib/rubric.ts`, and the evidence schema is in `lib/types.ts`. To support L2 to L3 later, add the new dimension and level definitions to the system prompt, update `LEVELS` and any Supabase enum migrations, regenerate `lib/database.types.ts`, then add migration and mapper tests.

## Swapping Models

The model is selected in `app/api/chat/route.ts`:

```ts
const GROK_MODEL = 'grok-4.3';
```

To use another xAI model, change that constant. To use another AI SDK provider, install the provider package, replace the model factory import, and keep the existing `streamText` tools contract intact.

## Security Notes

- `SUPABASE_SERVICE_ROLE_KEY` is only imported by server-only admin code.
- User-scoped reads and writes use the RLS-respecting Supabase server client.
- Stored artifacts are private and served through short-lived signed URLs.
- File size and MIME type are validated server-side before upload parsing.
