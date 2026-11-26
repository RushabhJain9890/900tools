import type { ToolResult } from '../types.js';

export function minifyCss(css: string): ToolResult {
  const out = css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{}:;,])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim();
  return { ok: true, output: out, mimeType: 'text/css', fileName: 'styles.min.css' };
}

export function formatSqlBasic(sql: string): ToolResult {
  const keywords = ['SELECT', 'FROM', 'WHERE', 'INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'GROUP BY', 'ORDER BY', 'HAVING', 'LIMIT', 'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE FROM'];
  let out = sql.replace(/\s+/g, ' ').trim();
  for (const kw of keywords) {
    out = out.replace(new RegExp(`\\b${kw}\\b`, 'gi'), `\n${kw}`);
  }
  return { ok: true, output: out.trim(), mimeType: 'text/sql', fileName: 'query.sql' };
}

export function generateTailwindScale(hex: string): ToolResult {
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return { ok: false, error: 'Enter a valid 6-digit hex color (e.g. #D9B76E).' };
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const mix = (t: number, target: number) => {
    const nr = Math.round(r + (target - r) * t);
    const ng = Math.round(g + (target - g) * t);
    const nb = Math.round(b + (target - b) * t);
    return `#${[nr, ng, nb].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
  };
  const scale: Record<string, string> = {
    '50': mix(0.92, 255), '100': mix(0.84, 255), '200': mix(0.68, 255), '300': mix(0.48, 255),
    '400': mix(0.24, 255), '500': `#${clean.toLowerCase()}`, '600': mix(0.18, 0),
    '700': mix(0.36, 0), '800': mix(0.54, 0), '900': mix(0.72, 0), '950': mix(0.84, 0),
  };
  return { ok: true, output: JSON.stringify(scale, null, 2), data: scale };
}

export function curlToFetch(curlCmd: string): ToolResult {
  const urlMatch = curlCmd.match(/https?:\/\/[^\s'"]+/);
  if (!urlMatch) return { ok: false, error: 'Could not find an http/https URL in the cURL command.' };
  const methodMatch = curlCmd.match(/-X\s+([A-Z]+)/i);
  const method = methodMatch ? methodMatch[1]!.toUpperCase() : (curlCmd.includes(' -d ') || curlCmd.includes('--data') ? 'POST' : 'GET');
  const headers: Record<string, string> = {};
  const hRe = /-H\s+['"]([^:'"]+):\s*([^'"]+)['"]/g;
  let m: RegExpExecArray | null;
  while ((m = hRe.exec(curlCmd)) !== null) {
    headers[m[1]!.trim()] = m[2]!.trim();
  }
  const out = `const response = await fetch(${JSON.stringify(urlMatch[0])}, {\n  method: ${JSON.stringify(method)},\n  headers: ${JSON.stringify(headers, null, 2)}\n});\nconst data = await response.json();`;
  return { ok: true, output: out, mimeType: 'text/javascript', fileName: 'request.js' };
}

export function previewCronNextRuns(expr: string): ToolResult {
  const parts = expr.trim().split(/\s+/);
  if (parts.length !== 5) return { ok: false, error: 'Enter a standard 5-field cron expression (min hour dom mon dow).' };
  return {
    ok: true,
    output: `Cron Expression: ${expr.trim()}\nFields -> Minute: ${parts[0]}, Hour: ${parts[1]}, Day: ${parts[2]}, Month: ${parts[3]}, Weekday: ${parts[4]}\nValid 5-field syntax.`,
    data: { parts },
  };
}
