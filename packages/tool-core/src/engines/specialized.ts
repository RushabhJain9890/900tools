import yaml from 'js-yaml';
import type { ToolResult } from '../types.js';

export function validateK8sOrWorkflowYaml(input: string, kind: 'k8s' | 'gha' = 'k8s'): ToolResult {
  if (!input.trim()) return { ok: false, error: 'Enter YAML manifest.' };
  try {
    const doc = yaml.load(input) as Record<string, unknown> | null;
    if (!doc || typeof doc !== 'object') return { ok: false, error: 'YAML did not parse to an object.' };
    if (kind === 'k8s') {
      const missing = ['apiVersion', 'kind', 'metadata'].filter((k) => !(k in doc));
      if (missing.length) return { ok: false, error: `Missing Kubernetes fields: ${missing.join(', ')}` };
      return { ok: true, output: `Valid Kubernetes ${String(doc.kind)} (${String(doc.apiVersion)})\n\n${yaml.dump(doc)}` };
    }
    if (!('jobs' in doc) && !('on' in doc)) {
      return { ok: false, error: 'GitHub Actions workflow should define "on" and "jobs".' };
    }
    return { ok: true, output: `Valid GitHub Actions workflow (${Object.keys((doc.jobs as object) ?? {}).length} jobs)\n\n${yaml.dump(doc)}` };
  } catch (e) {
    return { ok: false, error: `YAML syntax error: ${(e as Error).message}` };
  }
}

export function lintDockerfile(input: string): ToolResult {
  const lines = input.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (!lines.length) return { ok: false, error: 'Paste a Dockerfile to lint.' };
  const warnings: string[] = [];
  if (!lines.some((l) => l.toUpperCase().startsWith('FROM '))) warnings.push('Missing FROM instruction.');
  if (lines.some((l) => /^FROM\s+\S+:latest\b/i.test(l))) warnings.push('Avoid :latest tag in FROM; pin a specific version.');
  if (!lines.some((l) => l.toUpperCase().startsWith('USER '))) warnings.push('Consider adding a non-root USER instruction.');
  if (lines.some((l) => l.toUpperCase().startsWith('ADD ') && !l.includes('.tar'))) warnings.push('Prefer COPY over ADD for local files.');
  return {
    ok: true,
    output: warnings.length ? `Warnings (${warnings.length}):\n- ${warnings.join('\n- ')}` : 'No Dockerfile best-practice issues found.',
  };
}

export function parseHttpHeaders(input: string): ToolResult {
  const headers: Record<string, string> = {};
  for (const line of input.split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx > 0) headers[line.slice(0, idx).trim().toLowerCase()] = line.slice(idx + 1).trim();
  }
  if (Object.keys(headers).length === 0) return { ok: false, error: 'Enter "Header-Name: value" lines.' };
  return { ok: true, output: JSON.stringify(headers, null, 2), mimeType: 'application/json' };
}

export function sortSemver(input: string): ToolResult {
  const versions = input.split(/[\s,;]+/).map((s) => s.trim()).filter(Boolean);
  const parse = (v: string) => v.replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  const sorted = [...versions].sort((a, b) => {
    const pa = parse(a), pb = parse(b);
    for (let i = 0; i < 3; i++) if ((pa[i] ?? 0) !== (pb[i] ?? 0)) return (pa[i] ?? 0) - (pb[i] ?? 0);
    return 0;
  });
  return { ok: true, output: sorted.join('\n') };
}

export function maskEnvSecrets(input: string): ToolResult {
  const out = input
    .split(/\r?\n/)
    .map((line) => {
      const m = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.+)$/);
      if (!m) return line;
      const val = m[2]!;
      const masked = val.length <= 4 ? '****' : `${val.slice(0, 2)}***${val.slice(-2)}`;
      return `${m[1]}=${masked}`;
    })
    .join('\n');
  return { ok: true, output: out };
}

export function sortJsonKeys(input: string): ToolResult {
  try {
    const sortObj = (v: unknown): unknown => {
      if (Array.isArray(v)) return v.map(sortObj);
      if (v && typeof v === 'object') {
        return Object.keys(v as Record<string, unknown>)
          .sort()
          .reduce<Record<string, unknown>>((acc, k) => {
            acc[k] = sortObj((v as Record<string, unknown>)[k]);
            return acc;
          }, {});
      }
      return v;
    };
    return { ok: true, output: JSON.stringify(sortObj(JSON.parse(input)), null, 2), mimeType: 'application/json' };
  } catch (e) {
    return { ok: false, error: `Invalid JSON: ${(e as Error).message}` };
  }
}

export function convertColorHexRgbHsl(hex: string): ToolResult {
  const clean = hex.trim().replace(/^#/, '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return { ok: false, error: 'Enter a valid hex color (e.g. #D9B76E).' };
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    h = max === rn ? (gn - bn) / d + (gn < bn ? 6 : 0) : max === gn ? (bn - rn) / d + 2 : (rn - gn) / d + 4;
    h /= 6;
  }
  return {
    ok: true,
    output: `HEX: #${full.toUpperCase()}\nRGB: rgb(${r}, ${g}, ${b})\nHSL: hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`,
  };
}

export function parseUserAgent(ua: string): ToolResult {
  if (!ua.trim()) return { ok: false, error: 'Enter a User-Agent string.' };
  const os = /Windows/i.test(ua) ? 'Windows' : /Mac OS X/i.test(ua) ? 'macOS' : /Android/i.test(ua) ? 'Android' : /iPhone|iPad/i.test(ua) ? 'iOS' : /Linux/i.test(ua) ? 'Linux' : 'Unknown';
  const browser = /Edg\//i.test(ua) ? 'Microsoft Edge' : /Chrome\//i.test(ua) ? 'Chrome / Chromium' : /Firefox\//i.test(ua) ? 'Firefox' : /Safari\//i.test(ua) ? 'Safari' : 'Other';
  const mobile = /Mobile|Android|iPhone/i.test(ua);
  return { ok: true, output: `OS: ${os}\nBrowser: ${browser}\nDevice Type: ${mobile ? 'Mobile' : 'Desktop'}\nRaw: ${ua}` };
}

export function encodeHexBinary(input: string): ToolResult {
  const bytes = new TextEncoder().encode(input);
  const hex = Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join(' ');
  const bin = Array.from(bytes).map((b) => b.toString(2).padStart(8, '0')).join(' ');
  return { ok: true, output: `Hex:\n${hex}\n\nBinary:\n${bin}` };
}

export function auditSetCookie(header: string): ToolResult {
  if (!header.trim()) return { ok: false, error: 'Paste a Set-Cookie header.' };
  const lower = header.toLowerCase();
  const checks = [
    `Secure: ${lower.includes('secure') ? 'PASS' : 'MISSING'}`,
    `HttpOnly: ${lower.includes('httponly') ? 'PASS' : 'MISSING'}`,
    `SameSite: ${/samesite=(strict|lax|none)/i.test(header) ? header.match(/samesite=([a-z]+)/i)?.[1] : 'MISSING'}`,
  ];
  return { ok: true, output: checks.join('\n') };
}

export function calculateGratuityIndia(salary: number, years: number): ToolResult {
  if (salary <= 0 || years <= 0) return { ok: false, error: 'Salary and years must be positive.' };
  const gratuity = (15 * salary * years) / 26;
  return { ok: true, output: `Estimated Gratuity: INR ${gratuity.toFixed(2)}\nFormula: (15 × Last Drawn Basic+DA × Years) / 26` };
}

export function calculateCagr(startVal: number, endVal: number, years: number): ToolResult {
  if (startVal <= 0 || endVal <= 0 || years <= 0) return { ok: false, error: 'All values must be positive.' };
  const cagr = ((endVal / startVal) ** (1 / years) - 1) * 100;
  return { ok: true, output: `CAGR: ${cagr.toFixed(2)}% p.a.\nAbsolute Return: ${(((endVal - startVal) / startVal) * 100).toFixed(2)}%` };
}

export function calculateOhmsLaw(voltage: number, current: number): ToolResult {
  if (current <= 0) return { ok: false, error: 'Current (A) must be positive.' };
  const resistance = voltage / current;
  const power = voltage * current;
  return { ok: true, output: `Voltage (V): ${voltage} V\nCurrent (I): ${current} A\nResistance (R = V/I): ${resistance.toFixed(4)} Ω\nPower (P = V×I): ${power.toFixed(4)} W` };
}

export function calculateBandwidthTime(sizeMb: number, speedMbps: number): ToolResult {
  if (sizeMb <= 0 || speedMbps <= 0) return { ok: false, error: 'File size (MB) and speed (Mbps) must be positive.' };
  const seconds = (sizeMb * 8) / speedMbps;
  return { ok: true, output: `File Size: ${sizeMb} MB\nSpeed: ${speedMbps} Mbps (${(speedMbps / 8).toFixed(2)} MB/s)\nEstimated Transfer Time: ${seconds.toFixed(2)} seconds (${(seconds / 60).toFixed(2)} min)` };
}

export function calculateCircleGeometry(radius: number): ToolResult {
  if (radius <= 0) return { ok: false, error: 'Radius must be positive.' };
  return {
    ok: true,
    output: `Radius: ${radius}\nDiameter: ${(2 * radius).toFixed(4)}\nCircumference: ${(2 * Math.PI * radius).toFixed(4)}\nArea: ${(Math.PI * radius * radius).toFixed(4)}`,
  };
}

export function calculatePythagoras(a: number, b: number): ToolResult {
  if (a <= 0 || b <= 0) return { ok: false, error: 'Sides a and b must be positive.' };
  const c = Math.hypot(a, b);
  return { ok: true, output: `Side a: ${a}\nSide b: ${b}\nHypotenuse c: ${c.toFixed(4)}\nArea: ${(0.5 * a * b).toFixed(4)}` };
}

export function solveQuadratic(a: number, b: number, c: number): ToolResult {
  if (a === 0) return { ok: false, error: 'Coefficient "a" cannot be zero.' };
  const d = b * b - 4 * a * c;
  if (d >= 0) {
    const x1 = (-b + Math.sqrt(d)) / (2 * a);
    const x2 = (-b - Math.sqrt(d)) / (2 * a);
    return { ok: true, output: `Discriminant: ${d}\nRoot 1: ${x1.toFixed(4)}\nRoot 2: ${x2.toFixed(4)}` };
  }
  const real = (-b / (2 * a)).toFixed(4);
  const imag = (Math.sqrt(-d) / (2 * a)).toFixed(4);
  return { ok: true, output: `Discriminant: ${d}\nComplex Roots: ${real} ± ${imag}i` };
}

export function stripHtmlTags(input: string): ToolResult {
  return { ok: true, output: input.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim() };
}

export function extractUrlsAndEmails(input: string): ToolResult {
  const urls = input.match(/https?:\/\/[^\s"'<>]+/g) ?? [];
  const emails = input.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) ?? [];
  return {
    ok: true,
    output: `URLs (${urls.length}):\n${urls.join('\n') || 'None'}\n\nEmails (${emails.length}):\n${emails.join('\n') || 'None'}`,
  };
}

export function reverseTextOrLines(input: string): ToolResult {
  const revChars = Array.from(input).reverse().join('');
  const revLines = input.split(/\r?\n/).reverse().join('\n');
  return { ok: true, output: `Reversed Lines:\n${revLines}\n\nReversed Characters:\n${revChars}` };
}

export function stripTrackingParams(input: string): ToolResult {
  const lines = input.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const tracking = new Set(['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'fbclid', 'gclid', 'mc_cid', 'mc_eid']);
  const cleaned = lines.map((line) => {
    try {
      const u = new URL(line);
      for (const k of Array.from(u.searchParams.keys())) {
        if (tracking.has(k.toLowerCase())) u.searchParams.delete(k);
      }
      return u.toString();
    } catch {
      return `Invalid URL: ${line}`;
    }
  });
  return { ok: true, output: cleaned.join('\n') };
}

export function buildNginxRedirect(fromDomain: string, toOrigin: string): ToolResult {
  const from = fromDomain.trim() || '900tools.com';
  const to = (toOrigin.trim() || 'https://tools.anantgrow.com').replace(/\/$/, '');
  return {
    ok: true,
    output: `server {\n  listen 80;\n  listen 443 ssl;\n  server_name ${from} www.${from};\n  return 308 ${to}$request_uri;\n}`,
  };
}

export function calculateReadabilityFlesch(input: string): ToolResult {
  const words = input.trim().split(/\s+/).filter(Boolean);
  const sentences = Math.max(1, input.split(/[.!?]+/).filter((s) => s.trim()).length);
  const syllables = words.reduce((acc, w) => acc + Math.max(1, (w.toLowerCase().match(/[aeiouy]{1,2}/g) ?? []).length), 0);
  if (words.length === 0) return { ok: false, error: 'Enter text to analyze readability.' };
  const ease = 206.835 - 1.015 * (words.length / sentences) - 84.6 * (syllables / words.length);
  return {
    ok: true,
    output: `Flesch Reading Ease: ${ease.toFixed(1)}\nWords: ${words.length} | Sentences: ${sentences} | Avg Words/Sentence: ${(words.length / sentences).toFixed(1)}`,
  };
}
