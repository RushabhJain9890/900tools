export * from './types.js';
export * from './categories.js';
export * from './catalog.js';

import { LIVE_TOOLS } from './catalog.js';
import type { ToolDefinition } from './types.js';

export function getLiveTools(): ToolDefinition[] {
  return LIVE_TOOLS.filter((t) => t.status === 'live');
}

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  const direct = LIVE_TOOLS.find((t) => t.slug === slug);
  if (direct) return direct;

  // Smart alias fallback:
  // e.g. "audio-merger" -> "merger" (audio), "video-merger" -> "merge" (video), "pdf-merger" -> "merge-pdf"
  const aliases: Record<string, string> = {
    'audio-merger': 'merger',
    'audio-merge': 'merger',
    'video-merger': 'merge',
    'video-merge': 'merge',
    'pdf-merger': 'merge-pdf',
    'pdf-merge': 'merge-pdf',
    'file-joiner': 'joiner',
    'color-picker': 'color-picker',
    'color-palette': 'color-palette',
    'eyedropper': 'color-picker',
    'image-color-picker': 'color-picker',
    'hex-to-rgb': 'color-picker',
    'rgb-to-hex': 'color-picker',
    'color-converter': 'color-picker',
    'color-studio': 'color-picker',
    'palette-generator': 'color-palette',
    'base64-encode': 'base64',
    'base64-decode': 'base64',
  };
  if (aliases[slug]) {
    const aliasTool = LIVE_TOOLS.find((t) => t.slug === aliases[slug]);
    if (aliasTool) return aliasTool;
  }

  const stripped = slug.replace(/^(audio|video|pdf|image|file)-/, '');
  return LIVE_TOOLS.find((t) => t.slug === stripped);
}

export function getToolsByCategory(categorySlug: string): ToolDefinition[] {
  return LIVE_TOOLS.filter((t) => t.category === categorySlug && t.status === 'live');
}

export function getToolsByCollection(collectionSlug: string): ToolDefinition[] {
  return LIVE_TOOLS.filter((t) => (t.collections ?? []).includes(collectionSlug) && t.status === 'live');
}

export function searchLiveTools(query: string): ToolDefinition[] {
  const q = query.trim().toLowerCase();
  if (!q) return getLiveTools();
  return getLiveTools().filter(
    (t) =>
      t.name.toLowerCase().includes(q) ||
      t.shortDescription.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q) ||
      (t.keywords ?? []).some((k) => k.toLowerCase().includes(q))
  );
}
