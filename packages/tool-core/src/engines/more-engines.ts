import type { ToolResult } from '../types.js';

export function parseTomlToJson(toml: string): ToolResult {
  if (!toml.trim()) return { ok: false, error: 'Enter TOML input.' };
  const result: Record<string, unknown> = {};
  let current: Record<string, unknown> = result;
  for (const raw of toml.split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, '').trim();
    if (!line) continue;
    const sec = line.match(/^\[([a-zA-Z0-9_.-]+)\]$/);
    if (sec) {
      const key = sec[1]!;
      result[key] = result[key] ?? {};
      current = result[key] as Record<string, unknown>;
      continue;
    }
    const kv = line.match(/^([a-zA-Z0-9_-]+)\s*=\s*(.+)$/);
    if (kv) {
      const k = kv[1]!;
      let v: unknown = kv[2]!.trim();
      if (v === 'true') v = true;
      else if (v === 'false') v = false;
      else if (/^-?\d+(\.\d+)?$/.test(String(v))) v = Number(v);
      else if ((String(v).startsWith('"') && String(v).endsWith('"')) || (String(v).startsWith("'") && String(v).endsWith("'"))) {
        v = String(v).slice(1, -1);
      }
      current[k] = v;
    }
  }
  return { ok: true, output: JSON.stringify(result, null, 2), mimeType: 'application/json', fileName: 'converted.json' };
}

export async function generateSriHash(content: string): Promise<ToolResult> {
  const bytes = new TextEncoder().encode(content);
  const s256 = await crypto.subtle.digest('SHA-256', bytes);
  const s384 = await crypto.subtle.digest('SHA-384', bytes);
  const toB64 = (buf: ArrayBuffer) => {
    let bin = '';
    for (const b of new Uint8Array(buf)) bin += String.fromCharCode(b);
    return btoa(bin);
  };
  return {
    ok: true,
    output: `integrity="sha256-${toB64(s256)}"\nintegrity="sha384-${toB64(s384)}"`,
  };
}

export function bitwiseCalculate(aInput: string, bInput: string): ToolResult {
  const parseNum = (s: string) => {
    const t = s.trim().toLowerCase();
    if (t.startsWith('0x')) return parseInt(t.slice(2), 16);
    if (t.startsWith('0b')) return parseInt(t.slice(2), 2);
    return parseInt(t, 10);
  };
  const a = parseNum(aInput);
  const b = parseNum(bInput);
  if (Number.isNaN(a) || Number.isNaN(b)) return { ok: false, error: 'Enter valid integers (decimal, 0xHEX, or 0bBIN).' };
  return {
    ok: true,
    output: [
      `A = ${a} (0x${(a >>> 0).toString(16).toUpperCase()}, 0b${(a >>> 0).toString(2)})`,
      `B = ${b} (0x${(b >>> 0).toString(16).toUpperCase()}, 0b${(b >>> 0).toString(2)})`,
      `A & B (AND) = ${a & b}`,
      `A | B (OR)  = ${a | b}`,
      `A ^ B (XOR) = ${a ^ b}`,
      `A << 1      = ${a << 1}`,
      `A >> 1      = ${a >> 1}`,
    ].join('\n'),
  };
}

export function lookupHttpStatus(query: string): ToolResult {
  const codes: Record<string, string> = {
    '200': 'OK — Request succeeded.',
    '201': 'Created — Resource created successfully.',
    '204': 'No Content — Succeeded with empty body.',
    '301': 'Moved Permanently — Permanent redirect (may change method).',
    '302': 'Found — Temporary redirect.',
    '304': 'Not Modified — Cached version is still valid.',
    '308': 'Permanent Redirect — Permanent redirect preserving HTTP method.',
    '400': 'Bad Request — Malformed syntax or validation failure.',
    '401': 'Unauthorized — Missing or invalid authentication.',
    '403': 'Forbidden — Authenticated but lacks permission.',
    '404': 'Not Found — Resource does not exist.',
    '409': 'Conflict — State conflict (e.g., duplicate record).',
    '429': 'Too Many Requests — Rate limit exceeded.',
    '500': 'Internal Server Error — Unexpected server failure.',
    '502': 'Bad Gateway — Invalid upstream response.',
    '503': 'Service Unavailable — Server overloaded or in maintenance.',
    '504': 'Gateway Timeout — Upstream timed out.',
  };
  const q = query.trim().toLowerCase();
  const matches = Object.entries(codes).filter(([c, d]) => !q || c.includes(q) || d.toLowerCase().includes(q));
  return { ok: true, output: matches.map(([c, d]) => `${c} — ${d}`).join('\n') || 'No matching HTTP status code.' };
}
