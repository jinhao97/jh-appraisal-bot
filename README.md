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
cp .env.example .env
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

## Production Deployment

This app requires a Node.js runtime. Do not deploy it as a static export because it uses authenticated Route Handlers, streaming chat, file uploads, Supabase cookies, and signed artifact URLs.

Set these environment variables on the server or hosting provider:

```bash
NODE_ENV=production
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_SITE_URL=https://your-domain.example
XAI_API_KEY=
DEPLOYMENT_VERSION=<git-sha-or-release-id>
```

Before the first deploy, push the Supabase migrations to the production project:

```bash
supabase link --project-ref <prod-project-ref>
supabase db push
```

In Supabase Auth, create the production user under `Authentication` → `Users`, set a password, and confirm the user. If you later re-enable email links, add your production domain to Auth redirect URLs.

For a standard Node deployment:

```bash
pnpm install --frozen-lockfile
pnpm build
PORT=3000 HOSTNAME=0.0.0.0 pnpm start
```

For a smaller standalone server bundle:

```bash
pnpm install --frozen-lockfile
pnpm build:standalone
PORT=3000 HOSTNAME=0.0.0.0 pnpm start:standalone
```

When self-hosting, put nginx, Caddy, or another reverse proxy in front of the Next.js process, terminate TLS there, set request body limits above the app's 10 MB upload limit, and disable response buffering for `/api/chat` so token streaming works correctly.

## Airbase Container Deployment

Airbase container deployments require a Docker image. Build a linux/amd64 image because Airbase only supports linux/amd64 container images.

Build the image:

```bash
export IMAGE_TAG="$(git rev-parse --short HEAD)"

docker buildx build \
  --platform linux/amd64 \
  -t <registry>/<image-name>:"$IMAGE_TAG" \
  --push \
  .
```

Deploy the pushed image:

```bash
airbase container deploy \
  --project <team-handle>/<project-handle> \
  --image <registry>/<image-name>:"$IMAGE_TAG"
```

Set these runtime environment variables in Airbase for the deployed container:

```bash
NODE_ENV=production
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_SITE_URL=https://appraisal-bot.app.tc1.airbase.sg
SUPABASE_SERVICE_ROLE_KEY=
XAI_API_KEY=
DEPLOYMENT_VERSION=<git-sha-or-release-id>
```

All environment variables are runtime values in Airbase. Do not pass `SUPABASE_SERVICE_ROLE_KEY` or `XAI_API_KEY` as Docker build args.

If the server log says `Your project's URL and Key are required to create a Supabase client`, set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in the Airbase runtime environment, then redeploy. Check `/api/health` after deployment.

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
