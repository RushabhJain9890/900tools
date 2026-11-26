import type { ToolResult } from '../types.js';

function relativeLuminance(hex: string): number | null {
  const clean = hex.trim().replace(/^#/, '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  const toLin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
}

export function checkWcagContrast(fgHex: string, bgHex: string): ToolResult {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  if (l1 === null || l2 === null) {
    return { ok: false, error: 'Enter valid 3-digit or 6-digit hex colors (e.g. #F6F0E5 and #101116).' };
  }
  const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  const aaNormal = ratio >= 4.5;
  const aaLarge = ratio >= 3.0;
  const aaaNormal = ratio >= 7.0;
  const output = [
    `Contrast Ratio: ${ratio.toFixed(2)}:1`,
    `WCAG AA Normal Text (>= 4.5:1): ${aaNormal ? 'PASS' : 'FAIL'}`,
    `WCAG AA Large Text (>= 3.0:1): ${aaLarge ? 'PASS' : 'FAIL'}`,
    `WCAG AAA Normal Text (>= 7.0:1): ${aaaNormal ? 'PASS' : 'FAIL'}`,
  ].join('\n');
  return { ok: true, output, data: { ratio: Number(ratio.toFixed(2)), aaNormal, aaLarge, aaaNormal } };
}

export function buildUtmUrl(baseUrl: string, params: { source?: string; medium?: string; campaign?: string; term?: string; content?: string }): ToolResult {
  if (!baseUrl.trim()) return { ok: false, error: 'Enter a destination URL.' };
  try {
    const u = new URL(baseUrl.trim());
    if (params.source) u.searchParams.set('utm_source', params.source.trim());
    if (params.medium) u.searchParams.set('utm_medium', params.medium.trim());
    if (params.campaign) u.searchParams.set('utm_campaign', params.campaign.trim());
    if (params.term) u.searchParams.set('utm_term', params.term.trim());
    if (params.content) u.searchParams.set('utm_content', params.content.trim());
    return { ok: true, output: u.toString() };
  } catch {
    return { ok: false, error: 'Enter a valid URL starting with https:// or http://' };
  }
}

export function generateMetaTags(opts: { title: string; description: string; url: string; image?: string }): ToolResult {
  if (!opts.title.trim()) return { ok: false, error: 'Page title is required.' };
  const esc = (s: string) => s.replace(/"/g, '&quot;');
  const lines = [
    `<title>${esc(opts.title)}</title>`,
    `<meta name="description" content="${esc(opts.description)}" />`,
    `<link rel="canonical" href="${esc(opts.url)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:title" content="${esc(opts.title)}" />`,
    `<meta property="og:description" content="${esc(opts.description)}" />`,
    `<meta property="og:url" content="${esc(opts.url)}" />`,
  ];
  if (opts.image) lines.push(`<meta property="og:image" content="${esc(opts.image)}" />`);
  lines.push(`<meta name="twitter:card" content="summary_large_image" />`);
  return { ok: true, output: lines.join('\n'), mimeType: 'text/html', fileName: 'meta-tags.html' };
}
