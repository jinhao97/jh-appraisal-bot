import { z } from 'zod';

export const DIMENSIONS = [
  'Craft & Execution',
  'Ownership',
  'Strategic Alignment',
  'Culture & Org Influence',
] as const;

export const ARTIFACT_TYPES = [
  'email',
  'doc',
  'pdf',
  'image',
  'description',
  'screenshot',
  'other',
] as const;

export const LEVELS = ['L1', 'L2', 'Both'] as const;
export const STRENGTHS = ['Weak', 'Moderate', 'Strong'] as const;
export const PROMOTION_SIGNALS = ['Yes', 'Partial', 'No'] as const;

export type Dimension = (typeof DIMENSIONS)[number];
export type ArtifactType = (typeof ARTIFACT_TYPES)[number];
export type Level = (typeof LEVELS)[number];
export type Strength = (typeof STRENGTHS)[number];
export type PromotionSignal = (typeof PROMOTION_SIGNALS)[number];

export const EvidenceSchema = z.object({
  artifactType: z.enum(ARTIFACT_TYPES),
  description: z
    .string()
    .min(10)
    .max(500)
    .describe('1-2 sentence summary of what the evidence shows'),
  dimensions: z.array(z.enum(DIMENSIONS)).min(1),
  level: z.enum(LEVELS),
  strength: z.enum(STRENGTHS),
  justification: z
    .string()
    .min(20)
    .max(800)
    .describe('2-3 sentences citing specific rubric behaviors'),
  promotionSignal: z.enum(PROMOTION_SIGNALS),
  promotionReason: z.string().min(10).max(300),
  storageObjectPath: z
    .string()
    .optional()
    .describe('Path in Supabase Storage if an artifact was uploaded'),
});

export type Evidence = z.infer<typeof EvidenceSchema>;

export type EvidenceRecord = Evidence & {
  id: string;
  userId: string;
  createdAt: string;
};

export type CoverageStats = {
  dimension: Dimension;
  totalCount: number;
  strongCount: number;
  moderateCount: number;
  weakCount: number;
};

export const ClarificationSchema = z.object({
  question: z.string().min(10),
  reason: z.string().min(10),
});

export type Clarification = z.infer<typeof ClarificationSchema>;
