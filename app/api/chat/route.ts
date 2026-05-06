import { convertToModelMessages, stepCountIs, streamText, tool, type UIMessage } from 'ai';
import { xai } from '@ai-sdk/xai';
import { z } from 'zod';
import { getAuthContext } from '@/lib/auth';
import { evidenceRepository } from '@/lib/db/evidence-repository';
import { SYSTEM_PROMPT } from '@/lib/rubric';
import { ClarificationSchema, EvidenceSchema } from '@/lib/types';

export const runtime = 'nodejs';
export const maxDuration = 60;

const RequestSchema = z.object({
  messages: z.array(z.unknown()).min(1),
});

const GROK_MODEL = 'grok-4.3';

export async function POST(req: Request) {
  const ctx = await getAuthContext();
  if (!ctx) return new Response('Unauthorized', { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = RequestSchema.safeParse(body);
  if (!parsed.success) return new Response('Invalid request', { status: 400 });

  const messages = parsed.data.messages as UIMessage[];
  const modelMessages = await convertToModelMessages(messages);
  const repo = evidenceRepository(ctx.supabase, ctx.user.id);

  const result = streamText({
    model: xai(GROK_MODEL),
    system: SYSTEM_PROMPT,
    messages: modelMessages,
    stopWhen: stepCountIs(5),
    tools: {
      logEvidence: tool({
        description:
          'Log a piece of evidence after assessing it against the rubric. ONLY call once you have enough information to confidently assess all required fields.',
        inputSchema: EvidenceSchema,
        execute: async (entry) => {
          const result = await repo.insert(entry);
          if (!result.ok) {
            return {
              success: false as const,
              error: 'Failed to log evidence. Tell the user something went wrong.',
            };
          }
          return {
            success: true as const,
            id: result.value,
            message:
              'Evidence logged. Briefly acknowledge it to the user and call out any obvious gaps.',
          };
        },
      }),

      requestClarification: tool({
        description:
          'Ask the user a clarifying question when evidence is ambiguous. Use when individual contribution is unclear, scope is missing, independence vs guidance is unclear, business impact is missing, or timeline is ambiguous.',
        inputSchema: ClarificationSchema,
        execute: async ({ question, reason }) => ({
          asked: question,
          reason,
          message: 'Pose the question to the user and wait for their answer before logging.',
        }),
      }),

      getProgressSummary: tool({
        description:
          'Retrieve all previously logged evidence to summarize promotion progress and identify gaps. Call when the user asks about progress, status, or what evidence is missing.',
        inputSchema: z.object({}),
        execute: async () => {
          const [entriesResult, coverageResult] = await Promise.all([
            repo.findAll(),
            repo.getCoverage(),
          ]);
          if (!entriesResult.ok) {
            return { entries: [], coverage: [], total: 0, error: entriesResult.error.message };
          }
          return {
            entries: entriesResult.value.map((e) => ({
              id: e.id,
              createdAt: e.createdAt,
              description: e.description,
              dimensions: e.dimensions,
              level: e.level,
              strength: e.strength,
              promotionSignal: e.promotionSignal,
            })),
            coverage: coverageResult.ok ? coverageResult.value : [],
            total: entriesResult.value.length,
          };
        },
      }),
    },
  });

  return result.toUIMessageStreamResponse();
}
