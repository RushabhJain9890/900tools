import type { ToolResult } from '../types.js';

export function generateJsonLd(type: 'WebApplication' | 'Article' | 'FAQPage' | 'Organization', name: string, url: string, description: string): ToolResult {
  if (!name.trim()) return { ok: false, error: 'Name/Title is required for JSON-LD.' };
  const payload = {
    '@context': 'https://schema.org',
    '@type': type,
    name: name.trim(),
    url: url.trim() || 'https://tools.anantgrow.com',
    description: description.trim(),
  };
  const out = `<script type="application/ld+json">\n${JSON.stringify(payload, null, 2)}\n</script>`;
  return { ok: true, output: out, mimeType: 'application/ld+json', fileName: 'schema.jsonld' };
}

export function generateXmlSitemap(urlsInput: string): ToolResult {
  const urls = urlsInput
    .split(/\r?\n/)
    .map((u) => u.trim())
    .filter((u) => /^https?:\/\//i.test(u));
  if (urls.length === 0) return { ok: false, error: 'Enter at least one valid http/https URL (one per line).' };
  const today = new Date().toISOString().slice(0, 10);
  const items = urls
    .map((u) => `  <url>\n    <loc>${u.replace(/&/g, '&amp;')}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>0.8</priority>\n  </url>`)
    .join('\n');
  const out = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</urlset>`;
  return { ok: true, output: out, mimeType: 'application/xml', fileName: 'sitemap.xml', data: { count: urls.length } };
}

export function lintRobotsTxt(robotsTxt: string, testPath = '/'): ToolResult {
  const lines = robotsTxt.split(/\r?\n/).map((l) => l.trim());
  const disallows = lines.filter((l) => /^Disallow:/i.test(l)).map((l) => l.split(':')[1]?.trim() ?? '');
  const allows = lines.filter((l) => /^Allow:/i.test(l)).map((l) => l.split(':')[1]?.trim() ?? '');
  const blocked = disallows.some((d) => d && testPath.startsWith(d)) && !allows.some((a) => a && testPath.startsWith(a));
  return {
    ok: true,
    output: `Path Tested: ${testPath}\nResult: ${blocked ? 'BLOCKED by Disallow' : 'ALLOWED'}\nDisallow Rules: ${disallows.length} | Allow Rules: ${allows.length}`,
    data: { blocked, disallows, allows },
  };
}

export function buildSpfDmarc(domain: string, includeHosts = '_spf.google.com', policy: 'none' | 'quarantine' | 'reject' = 'quarantine'): ToolResult {
  const d = domain.trim() || 'example.com';
  const includes = includeHosts.split(/[\s,]+/).filter(Boolean).map((h) => `include:${h}`).join(' ');
  const spf = `v=spf1 ${includes} ~all`;
  const dmarc = `v=DMARC1; p=${policy}; rua=mailto:dmarc@${d}`;
  return {
    ok: true,
    output: `TXT @ (${d}):\n${spf}\n\nTXT _dmarc.${d}:\n${dmarc}`,
    data: { spf, dmarc },
  };
}

export function analyzeKeywordDensity(text: string): ToolResult {
  const words = text.toLowerCase().match(/[a-z0-9]{3,}/g) ?? [];
  if (words.length === 0) return { ok: false, error: 'Enter text with at least a few words.' };
  const counts = new Map<string, number>();
  for (const w of words) counts.set(w, (counts.get(w) ?? 0) + 1);
  const top = Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)
    .map(([w, c]) => `${w}: ${c} (${((c / words.length) * 100).toFixed(1)}%)`);
  return { ok: true, output: `Total Indexed Words (>=3 chars): ${words.length}\n\nTop Keywords:\n${top.join('\n')}` };
}
