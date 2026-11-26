import yaml from 'js-yaml';
import type { ToolResult } from '../types.js';

export function formatJson(input: string, indent = 2): ToolResult {
  if (!input.trim()) return { ok: false, error: 'Please enter JSON input.' };
  try {
    const parsed = JSON.parse(input);
    return { ok: true, output: JSON.stringify(parsed, null, indent), mimeType: 'application/json', fileName: 'formatted.json' };
  } catch (e) {
    return { ok: false, error: `Invalid JSON: ${(e as Error).message}` };
  }
}

export function minifyJson(input: string): ToolResult {
  return formatJson(input, 0);
}

export function jsonToYaml(input: string): ToolResult {
  if (!input.trim()) return { ok: false, error: 'Please enter JSON input.' };
  try {
    const parsed = JSON.parse(input);
    const out = yaml.dump(parsed, { indent: 2, lineWidth: 100 });
    return { ok: true, output: out, mimeType: 'text/yaml', fileName: 'converted.yaml' };
  } catch (e) {
    return { ok: false, error: `Invalid JSON: ${(e as Error).message}` };
  }
}

export function yamlToJson(input: string): ToolResult {
  if (!input.trim()) return { ok: false, error: 'Please enter YAML input.' };
  try {
    const parsed = yaml.load(input);
    return { ok: true, output: JSON.stringify(parsed, null, 2), mimeType: 'application/json', fileName: 'converted.json' };
  } catch (e) {
    return { ok: false, error: `Invalid YAML: ${(e as Error).message}` };
  }
}

export function jsonToTypeScript(input: string, rootName = 'RootObject'): ToolResult {
  if (!input.trim()) return { ok: false, error: 'Please enter JSON input.' };
  try {
    const parsed = JSON.parse(input);
    const interfaces: string[] = [];
    const seen = new Set<string>();

    function inferType(val: unknown, name: string): string {
      if (val === null) return 'null';
      if (Array.isArray(val)) {
        if (val.length === 0) return 'unknown[]';
        const elemTypes = Array.from(new Set(val.map((v) => inferType(v, `${name}Item`))));
        return elemTypes.length === 1 ? `${elemTypes[0]}[]` : `(${elemTypes.join(' | ')})[]`;
      }
      if (typeof val === 'object') {
        const ifaceName = name.replace(/[^a-zA-Z0-9]/g, '') || 'Item';
        if (!seen.has(ifaceName)) {
          seen.add(ifaceName);
          const entries = Object.entries(val as Record<string, unknown>);
          const lines = entries.map(([k, v]) => {
            const safeKey = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k) ? k : JSON.stringify(k);
            const childName = ifaceName + k.charAt(0).toUpperCase() + k.slice(1);
            return `  ${safeKey}: ${inferType(v, childName)};`;
          });
          interfaces.push(`export interface ${ifaceName} {\n${lines.join('\n')}\n}`);
        }
        return ifaceName;
      }
      return typeof val;
    }

    const rootType = inferType(parsed, rootName);
    const out = interfaces.length > 0 ? interfaces.reverse().join('\n\n') : `export type ${rootName} = ${rootType};`;
    return { ok: true, output: out, mimeType: 'text/typescript', fileName: 'types.ts' };
  } catch (e) {
    return { ok: false, error: `Invalid JSON: ${(e as Error).message}` };
  }
}

export function jsonToZod(input: string, schemaName = 'RootSchema'): ToolResult {
  if (!input.trim()) return { ok: false, error: 'Please enter JSON input.' };
  try {
    const parsed = JSON.parse(input);
    function toZod(val: unknown, depth = 0): string {
      if (val === null) return 'z.null()';
      if (Array.isArray(val)) {
        if (val.length === 0) return 'z.array(z.unknown())';
        return `z.array(${toZod(val[0], depth)})`;
      }
      if (typeof val === 'object') {
        const pad = '  '.repeat(depth + 1);
        const closePad = '  '.repeat(depth);
        const lines = Object.entries(val as Record<string, unknown>).map(([k, v]) => {
          const safeKey = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k) ? k : JSON.stringify(k);
          return `${pad}${safeKey}: ${toZod(v, depth + 1)},`;
        });
        return `z.object({\n${lines.join('\n')}\n${closePad}})`;
      }
      if (typeof val === 'string') return 'z.string()';
      if (typeof val === 'number') return Number.isInteger(val) ? 'z.number().int()' : 'z.number()';
      if (typeof val === 'boolean') return 'z.boolean()';
      return 'z.unknown()';
    }
    const out = `import { z } from 'zod';\n\nexport const ${schemaName} = ${toZod(parsed)};\n\nexport type ${schemaName.replace(/Schema$/, '')} = z.infer<typeof ${schemaName}>;`;
    return { ok: true, output: out, mimeType: 'text/typescript', fileName: 'schema.ts' };
  } catch (e) {
    return { ok: false, error: `Invalid JSON: ${(e as Error).message}` };
  }
}

export function base64Encode(input: string): ToolResult {
  try {
    const bytes = new TextEncoder().encode(input);
    let bin = '';
    for (const b of bytes) bin += String.fromCharCode(b);
    return { ok: true, output: btoa(bin) };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

export function base64Decode(input: string): ToolResult {
  if (!input.trim()) return { ok: false, error: 'Please enter Base64 text to decode.' };
  try {
    const clean = input.trim().replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(clean);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return { ok: true, output: new TextDecoder().decode(bytes) };
  } catch {
    return { ok: false, error: 'Invalid Base64 input.' };
  }
}

export function urlEncode(input: string): ToolResult {
  return { ok: true, output: encodeURIComponent(input) };
}

export function urlDecode(input: string): ToolResult {
  try {
    return { ok: true, output: decodeURIComponent(input) };
  } catch {
    return { ok: false, error: 'Malformed URL-encoded string.' };
  }
}

export function htmlEscape(input: string): ToolResult {
  const map: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return { ok: true, output: input.replace(/[&<>"']/g, (c) => map[c] ?? c) };
}

export function htmlUnescape(input: string): ToolResult {
  const map: Record<string, string> = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&#x27;': "'" };
  return { ok: true, output: input.replace(/&(amp|lt|gt|quot|#39|#x27);/g, (m) => map[m] ?? m) };
}

export function decodeJwt(token: string): ToolResult {
  const parts = token.trim().split('.');
  if (parts.length < 2 || parts.length > 3) {
    return { ok: false, error: 'JWT must have 2 or 3 dot-separated segments.' };
  }
  try {
    const dec = (seg: string) => {
      const b64 = seg.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(seg.length / 4) * 4, '=');
      return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))));
    };
    const header = dec(parts[0] ?? '');
    const payload = dec(parts[1] ?? '');
    const exp = typeof payload.exp === 'number' ? new Date(payload.exp * 1000).toISOString() : null;
    const isExpired = typeof payload.exp === 'number' ? payload.exp * 1000 < Date.now() : false;
    return {
      ok: true,
      output: JSON.stringify({ header, payload, signaturePresent: Boolean(parts[2]), expiresAt: exp, isExpired }, null, 2),
      data: { header, payload, expiresAt: exp, isExpired },
      warnings: ['Signature is NOT verified by decoding alone. Never paste production secrets into untrusted websites.'],
    };
  } catch {
    return { ok: false, error: 'Unable to decode JWT header or payload.' };
  }
}

export function generateUuids(count = 5): ToolResult {
  const safeCount = Math.min(Math.max(1, Math.floor(count)), 500);
  const list: string[] = [];
  for (let i = 0; i < safeCount; i++) {
    list.push(crypto.randomUUID());
  }
  return { ok: true, output: list.join('\n'), data: { count: safeCount, uuids: list } };
}

export function testRegex(pattern: string, flags: string, text: string): ToolResult {
  if (!pattern) return { ok: false, error: 'Please enter a regular expression pattern.' };
  try {
    const safeFlags = flags.includes('g') ? flags : `${flags}g`;
    const re = new RegExp(pattern, safeFlags);
    const matches: Array<{ match: string; index: number; groups: string[] }> = [];
    let m: RegExpExecArray | null;
    let guard = 0;
    while ((m = re.exec(text)) !== null && guard < 1000) {
      guard++;
      matches.push({ match: m[0], index: m.index, groups: m.slice(1) });
      if (m[0] === '') re.lastIndex++;
    }
    return {
      ok: true,
      output: matches.length
        ? matches.map((item, i) => `#${i + 1} [${item.index}]: ${JSON.stringify(item.match)}${item.groups.length ? ` | groups=${JSON.stringify(item.groups)}` : ''}`).join('\n')
        : 'No matches found.',
      data: { count: matches.length, matches },
    };
  } catch (e) {
    return { ok: false, error: `Invalid regex: ${(e as Error).message}` };
  }
}

export function calculateChmod(octalInput: string): ToolResult {
  const clean = octalInput.trim();
  if (!/^[0-7]{3,4}$/.test(clean)) {
    return { ok: false, error: 'Enter a 3-digit or 4-digit octal mode (e.g. 755 or 0644).' };
  }
  const digits = clean.slice(-3).split('').map(Number);
  const sym = (d: number) => `${d & 4 ? 'r' : '-'}${d & 2 ? 'w' : '-'}${d & 1 ? 'x' : '-'}`;
  const symbolic = digits.map(sym).join('');
  return {
    ok: true,
    output: `Octal: ${clean}\nSymbolic: -${symbolic}\nOwner: ${sym(digits[0] ?? 0)} | Group: ${sym(digits[1] ?? 0)} | Public: ${sym(digits[2] ?? 0)}`,
    data: { octal: clean, symbolic: `-${symbolic}` },
  };
}

export function calculateCidr(cidrInput: string): ToolResult {
  const match = cidrInput.trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\/(\d{1,2})$/);
  if (!match) return { ok: false, error: 'Enter IPv4 CIDR notation (e.g. 192.168.1.0/24).' };
  const octets = [Number(match[1]), Number(match[2]), Number(match[3]), Number(match[4])];
  const prefix = Number(match[5]);
  if (octets.some((o) => o < 0 || o > 255) || prefix < 0 || prefix > 32) {
    return { ok: false, error: 'IPv4 octets must be 0-255 and prefix 0-32.' };
  }
  const ipInt = (((octets[0]! << 24) | (octets[1]! << 16) | (octets[2]! << 8) | octets[3]!) >>> 0);
  const mask = prefix === 0 ? 0 : ((0xffffffff << (32 - prefix)) >>> 0);
  const network = (ipInt & mask) >>> 0;
  const broadcast = (network | (~mask >>> 0)) >>> 0;
  const totalHosts = 2 ** (32 - prefix);
  const usableHosts = prefix >= 31 ? (prefix === 32 ? 1 : 2) : totalHosts - 2;
  const toIp = (n: number) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
  const firstUsable = prefix >= 31 ? network : (network + 1) >>> 0;
  const lastUsable = prefix >= 31 ? broadcast : (broadcast - 1) >>> 0;
  const out = [
    `CIDR: ${toIp(network)}/${prefix}`,
    `Subnet Mask: ${toIp(mask)}`,
    `Network Address: ${toIp(network)}`,
    `Broadcast Address: ${toIp(broadcast)}`,
    `Usable Range: ${toIp(firstUsable)} - ${toIp(lastUsable)}`,
    `Total Addresses: ${totalHosts.toLocaleString()} (Usable: ${usableHosts.toLocaleString()})`,
  ].join('\n');
  return { ok: true, output: out, data: { network: toIp(network), broadcast: toIp(broadcast), mask: toIp(mask), usableHosts } };
}
