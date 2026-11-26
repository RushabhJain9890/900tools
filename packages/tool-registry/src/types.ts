import { z } from 'zod';

export const ToolExecutionModeSchema = z.enum([
  'on-device',
  'cloud',
  'external-data',
]);
export type ToolExecutionMode = z.infer<typeof ToolExecutionModeSchema>;

export const ToolStatusSchema = z.enum([
  'not-started',
  'implementing',
  'blocked',
  'tested',
  'live',
]);
export type ToolStatus = z.infer<typeof ToolStatusSchema>;

export const ToolFaqSchema = z.object({
  question: z.string().min(1),
  answer: z.string().min(1),
});

export const ToolDefinitionSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  name: z.string().min(1),
  category: z.string().min(1),
  shortDescription: z.string().min(1),
  description: z.string().min(1),
  keywords: z.array(z.string()).default([]),
  executionMode: ToolExecutionModeSchema,
  privacyDisclosure: z.string().min(1),
  status: ToolStatusSchema,
  blockedReason: z.string().optional(),
  engineId: z.string().min(1),
  inputLabel: z.string().default('Input'),
  outputLabel: z.string().default('Output'),
  limits: z.string().default('Runs locally in browser memory.'),
  popular: z.boolean().default(false),
  collections: z.array(z.string()).default([]),
  relatedSlugs: z.array(z.string()).default([]),
  faqs: z.array(ToolFaqSchema).default([]),
  testId: z.string().optional(),
});

export type ToolDefinition = z.input<typeof ToolDefinitionSchema>;

export interface CategoryMeta {
  slug: string;
  name: string;
  description: string;
  icon: string;
}

export interface CollectionMeta {
  slug: string;
  name: string;
  description: string;
  badge: string;
}
