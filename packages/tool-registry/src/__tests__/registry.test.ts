import { describe, it, expect } from 'vitest';
import { LIVE_TOOLS, ToolDefinitionSchema, CATEGORIES, getLiveTools } from '../index.js';

    describe('Tool Registry Integrity (600+ Catalog)', () => {
      it('validates all tool definitions against Zod schema with unique IDs and slugs and >= 600 live tools', () => {
        const ids = new Set<string>();
        const slugs = new Set<string>();
        const catSlugs = new Set(CATEGORIES.map((c) => c.slug));

        for (const tool of LIVE_TOOLS) {
          const parsed = ToolDefinitionSchema.safeParse(tool);
          expect(parsed.success, `Invalid schema for ${tool.id}`).toBe(true);
          expect(ids.has(tool.id), `Duplicate ID: ${tool.id}`).toBe(false);
          expect(slugs.has(tool.slug), `Duplicate slug: ${tool.slug}`).toBe(false);
          expect(catSlugs.has(tool.category), `Unknown category: ${tool.category}`).toBe(true);
          ids.add(tool.id);
          slugs.add(tool.slug);
        }
        expect(getLiveTools().length).toBeGreaterThanOrEqual(600);
      });
    });
