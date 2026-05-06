import type { Dimension, Strength, PromotionSignal } from './types';

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_IMAGE_DIMENSION_PX = 2048;
export const SIGNED_URL_TTL_SECONDS = 60;
export const STORAGE_BUCKET = 'artifacts';

export const ACCEPTED_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'message/rfc822',
] as const;

export const ACCEPTED_EXTENSIONS = [
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.pdf',
  '.docx',
  '.txt',
  '.eml',
] as const;

export const DIMENSION_COLORS: Record<Dimension, string> = {
  'Craft & Execution': 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  Ownership: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  'Strategic Alignment': 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  'Culture & Org Influence': 'bg-purple-500/15 text-purple-300 border-purple-500/30',
};

export const STRENGTH_COLORS: Record<Strength, string> = {
  Strong: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Moderate: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Weak: 'bg-red-500/15 text-red-300 border-red-500/30',
};

export const PROMOTION_SIGNAL_COLORS: Record<PromotionSignal, string> = {
  Yes: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Partial: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  No: 'bg-red-500/15 text-red-300 border-red-500/30',
};

export const EXAMPLE_PROMPTS = [
  "Here's a PR I shipped last sprint that touched 3 services — does it count toward L2 craft?",
  'I led the post-mortem for our auth outage last month. What dimension does that map to?',
  "What's my appraisal so far? What's missing?",
  "Here's an email where my tech lead asked me to reprioritize work mid-sprint based on customer impact.",
] as const;

export const TARGET_LEVEL = 'L2' as const;
export const CURRENT_LEVEL = 'L1' as const;
