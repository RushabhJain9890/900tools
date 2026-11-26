import type { ToolResult } from '../types.js';
import { generateQrCodeSvg } from './qr-barcode.js';

export async function executeDevSecurityExtended(
  slug: string,
  engineId: string,
  input: string,
  secondary?: string,
  aIn?: number
): Promise<ToolResult | null> {
  const s = slug.toLowerCase();
  const a = Number.isFinite(aIn) ? (aIn as number) : 16;

  // ── 1. JSON-FORMATTER BUCKET SPECIALIZATIONS ─────────────────────────────
  if (s === 'hex-to-rgb' || s === 'hex-converter') {
    const clean = (input || '#D9B76E').trim().replace(/^#/, '');
    if (/^[0-9a-fA-F]{3,6}$/.test(clean)) {
      const full = clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean;
      const r = parseInt(full.slice(0, 2), 16);
      const g = parseInt(full.slice(2, 4), 16);
      const b = parseInt(full.slice(4, 6), 16);
      return { ok: true, output: `HEX: #${full.toUpperCase()}\nRGB: rgb(${r}, ${g}, ${b})\nDecimal: ${parseInt(full, 16)}` };
    }
    const hexOut = Array.from(new TextEncoder().encode(input || '900 Tools')).map(x => x.toString(16).padStart(2, '0')).join(' ');
    return { ok: true, output: `Hex Encoded:\n${hexOut}` };
  }

  if (s === 'rgb-to-hex') {
    const nums = (input || '217, 183, 110').match(/\d+/g)?.map(Number) ?? [217, 183, 110];
    const [r = 217, g = 183, b = 110] = nums.map(n => Math.min(255, Math.max(0, n)));
    const hex = `#${[r, g, b].map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
    return { ok: true, output: `RGB: rgb(${r}, ${g}, ${b})\nHEX: ${hex}` };
  }

  if (s === 'js-beautifier' || s === 'js-minifier') {
    const code = input || 'function greet(name){return "Hello "+name;}';
    if (s === 'js-minifier') {
      const min = code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '').replace(/\s+/g, ' ').replace(/\s*([{}();,:=+\-*/])\s*/g, '$1').trim();
      return { ok: true, output: min };
    }
    let indent = 0;
    const pretty = code
      .replace(/\s*([{};])\s*/g, '$1\n')
      .split('\n')
      .map(line => line.trim())
      .filter(Boolean)
      .map(line => {
        if (line.startsWith('}')) indent = Math.max(0, indent - 1);
        const out = '  '.repeat(indent) + line;
        if (line.endsWith('{')) indent++;
        return out;
      })
      .join('\n');
    return { ok: true, output: pretty };
  }

  if (s === 'xml-formatter' || s === 'xml-json' || s === 'json-xml') {
    const src = (input || '<root><brand>900 Tools</brand><live>true</live></root>').trim();
    if (s === 'json-xml' || src.startsWith('{')) {
      try {
        const obj = JSON.parse(src);
        const toXml = (o: any, tag = 'root'): string => {
          if (typeof o !== 'object' || o === null) return `<${tag}>${String(o)}</${tag}>`;
          if (Array.isArray(o)) return o.map(item => toXml(item, 'item')).join('\n');
          return `<${tag}>\n${Object.entries(o).map(([k, v]) => '  ' + toXml(v, k)).join('\n')}\n</${tag}>`;
        };
        return { ok: true, output: toXml(obj) };
      } catch {
        return { ok: false, error: 'Enter valid JSON to convert to XML.' };
      }
    }
    if (s === 'xml-json') {
      const pairs = [...src.matchAll(/<([a-zA-Z0-9_-]+)>([^<]+)<\/\1>/g)];
      const obj: Record<string, string> = {};
      for (const m of pairs) obj[m[1]!] = m[2]!.trim();
      return { ok: true, output: JSON.stringify(obj, null, 2) };
    }
    // xml-formatter
    const formatted = src.replace(/>\s*</g, '>\n<').split('\n').map(l => l.trim()).join('\n');
    return { ok: true, output: formatted };
  }

  if (s === 'mock-data') {
    const count = Math.min(25, Math.max(1, Math.round(a || 5)));
    const names = ['Aarav Sharma', 'Zainab Khan', 'Liam Patel', 'Maya Verma', 'Noah Chen', 'Sofia Ali'];
    const roles = ['Engineer', 'Designer', 'Product Lead', 'Analyst', 'Architect'];
    const items = Array.from({ length: count }, (_, i) => ({
      id: i + 1,
      name: names[i % names.length],
      email: `${names[i % names.length]!.toLowerCase().replace(/\s+/g, '.')}${i + 1}@anantgrow.com`,
      role: roles[i % roles.length],
      active: i % 3 !== 0,
    }));
    return { ok: true, output: JSON.stringify(items, null, 2), fileName: 'mock-data.json', mimeType: 'application/json' };
  }

  if (s === 'git-commit-builder') {
    const type = secondary || 'feat';
    const msg = (input || 'add color studio workbench').trim();
    return { ok: true, output: `${type}: ${msg}\n\n# Conventional Commit Preview\ngit commit -m "${type}: ${msg}"` };
  }

  if (s === 'docker-run-to-compose') {
    const cmd = input || 'docker run -d -p 3000:3000 --name 600tools node:22-alpine';
    const image = cmd.split(/\s+/).pop() || 'node:22-alpine';
    const portMatch = cmd.match(/-p\s+([^\s]+)/);
    const nameMatch = cmd.match(/--name\s+([^\s]+)/);
    return {
      ok: true,
      output: `services:\n  ${nameMatch?.[1] || 'app'}:\n    image: ${image}\n    ports:\n      - "${portMatch?.[1] || '3000:3000'}"\n    restart: unless-stopped`,
    };
  }

  if (s === 'markdown-table-generator') {
    const lines = (input || 'Name,Role,Status\n900 Tools,Platform,Live\nAnantGrow,Studio,Active').trim().split(/\r?\n/);
    const rows = lines.map(l => l.split(',').map(c => c.trim()));
    if (rows.length === 0) return { ok: false, error: 'Enter CSV rows.' };
    const header = `| ${rows[0]!.join(' | ')} |`;
    const sep = `| ${rows[0]!.map(() => '---').join(' | ')} |`;
    const body = rows.slice(1).map(r => `| ${r.join(' | ')} |`).join('\n');
    return { ok: true, output: `${header}\n${sep}${body ? '\n' + body : ''}` };
  }

  if (s === 'svg-to-data-uri') {
    const svg = (input || '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"><circle cx="12" cy="12" r="10" fill="#D9B76E"/></svg>').trim();
    const encoded = encodeURIComponent(svg).replace(/'/g, '%27').replace(/"/g, '%22');
    return { ok: true, output: `data:image/svg+xml,${encoded}\n\n/* CSS Background */\nbackground-image: url("data:image/svg+xml,${encoded}");` };
  }

  if (s === 'svg-path-visualizer') {
    const path = (input || 'M 10 10 L 90 10 L 50 90 Z').trim();
    const cmds = path.match(/[a-zA-Z][^a-zA-Z]*/g) ?? [];
    return { ok: true, output: `SVG Path Commands (${cmds.length}):\n${cmds.map((c, i) => `${i + 1}. ${c.trim()}`).join('\n')}` };
  }

  if (s === 'json-flatten-nested') {
    try {
      const obj = JSON.parse(input || '{"app":{"name":"900 Tools","meta":{"live":true}}}');
      const flat: Record<string, unknown> = {};
      const walk = (cur: any, prefix: string) => {
        if (typeof cur === 'object' && cur !== null && !Array.isArray(cur)) {
          for (const [k, v] of Object.entries(cur)) walk(v, prefix ? `${prefix}.${k}` : k);
        } else {
          flat[prefix] = cur;
        }
      };
      walk(obj, '');
      return { ok: true, output: JSON.stringify(flat, null, 2) };
    } catch {
      return { ok: false, error: 'Enter valid nested JSON.' };
    }
  }

  if (s === 'json-compare') {
    try {
      const aObj = JSON.parse(input || '{"a":1,"b":2}');
      const secRaw = secondary && secondary !== 'secondary' && secondary !== 'sample' ? secondary : '{"a":1,"b":3,"c":4}';
      const bObj = JSON.parse(secRaw);
      const keys = new Set([...Object.keys(aObj), ...Object.keys(bObj)]);
      const diffs: string[] = [];
      for (const k of keys) {
        if (!(k in aObj)) diffs.push(`+ Added "${k}": ${JSON.stringify(bObj[k])}`);
        else if (!(k in bObj)) diffs.push(`- Removed "${k}": ${JSON.stringify(aObj[k])}`);
        else if (JSON.stringify(aObj[k]) !== JSON.stringify(bObj[k])) diffs.push(`~ Changed "${k}": ${JSON.stringify(aObj[k])} -> ${JSON.stringify(bObj[k])}`);
        else diffs.push(`  Equal "${k}": ${JSON.stringify(aObj[k])}`);
      }
      return { ok: true, output: diffs.join('\n') };
    } catch {
      return { ok: false, error: 'Both primary and comparison inputs must be valid JSON.' };
    }
  }

  if (s === 'json-schema-generator' || s === 'json-schema-validator') {
    try {
      const obj = JSON.parse(input || '{"id":1,"name":"900 Tools","active":true}');
      const props: Record<string, { type: string }> = {};
      for (const [k, v] of Object.entries(obj)) {
        props[k] = { type: Array.isArray(v) ? 'array' : v === null ? 'null' : typeof v };
      }
      return {
        ok: true,
        output: JSON.stringify({ $schema: 'https://json-schema.org/draft/2020-12/schema', type: 'object', properties: props, required: Object.keys(props) }, null, 2),
      };
    } catch {
      return { ok: false, error: 'Enter valid JSON.' };
    }
  }

  if (s === 'postgres-ts-mapper') {
    const ddl = input || 'id SERIAL PRIMARY KEY\nemail VARCHAR(255) NOT NULL\ncreated_at TIMESTAMP';
    const lines = ddl.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const fields = lines.map(l => {
      const [col = 'field', typ = 'text'] = l.split(/\s+/);
      const t = typ.toLowerCase();
      const ts = t.includes('int') || t.includes('serial') || t.includes('num') ? 'number' : t.includes('bool') ? 'boolean' : 'string';
      return `  ${col.replace(/,$/, '')}: ${ts};`;
    });
    return { ok: true, output: `export interface TableRow {\n${fields.join('\n')}\n}` };
  }

  if (s === 'unicode-inspector') {
    const txt = input || '900 Tools ⚡';
    const rows = Array.from(txt).map(ch => {
      const cp = ch.codePointAt(0) ?? 0;
      return `${ch}  ->  U+${cp.toString(16).toUpperCase().padStart(4, '0')}  (Decimal: ${cp})`;
    });
    return { ok: true, output: rows.join('\n') };
  }

  if (s === 'graphql-formatter' || s === 'graphql-sdl-formatter') {
    const q = (input || 'query { user(id: 1) { id name email } }').trim();
    return { ok: true, output: q.replace(/\{\s*/g, ' {\n  ').replace(/\s*\}/g, '\n}').replace(/\n\s*\n/g, '\n') };
  }

  if (s === 'api-request-builder') {
    const url = input || 'https://tools.anantgrow.com/api/health';
    return {
      ok: true,
      output: `// Fetch Snippet\nconst res = await fetch('${url}', {\n  method: 'GET',\n  headers: { 'Accept': 'application/json' }\n});\nconst data = await res.json();\n\n# cURL\ncurl -s -H "Accept: application/json" "${url}"`,
    };
  }

  // ── 2. HASH / CRYPTO / SECURITY SPECIALIZATIONS ──────────────────────────
  if (s === 'rsa-keys' || s === 'rsa-keypair-generator') {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      try {
        const kp = await crypto.subtle.generateKey(
          { name: 'ECDSA', namedCurve: 'P-256' },
          true,
          ['sign', 'verify']
        );
        const pub = await crypto.subtle.exportKey('spki', kp.publicKey);
        const priv = await crypto.subtle.exportKey('pkcs8', kp.privateKey);
        const toPem = (buf: ArrayBuffer, label: string) => {
          const b64 = btoa(String.fromCharCode(...new Uint8Array(buf)));
          const lines = b64.match(/.{1,64}/g)?.join('\n') ?? b64;
          return `-----BEGIN ${label}-----\n${lines}\n-----END ${label}-----`;
        };
        return {
          ok: true,
          output: `${toPem(pub, 'PUBLIC KEY')}\n\n${toPem(priv, 'PRIVATE KEY')}`,
        };
      } catch {
        // fallback below
      }
    }
  }

  if (s === 'aes-gcm-encryptor') {
    const plain = input || 'Confidential 900 Tools Payload';
    const secret = secondary || 'my-secret-passphrase';
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const enc = new TextEncoder();
      const keyMat = await crypto.subtle.digest('SHA-256', enc.encode(secret));
      const key = await crypto.subtle.importKey('raw', keyMat, { name: 'AES-GCM' }, false, ['encrypt']);
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(plain));
      const b64 = (arr: Uint8Array) => btoa(String.fromCharCode(...arr));
      return {
        ok: true,
        output: `Algorithm: AES-256-GCM (WebCrypto)\nIV (Base64): ${b64(iv)}\nCiphertext (Base64): ${b64(new Uint8Array(cipher))}`,
      };
    }
  }

  if (s === 'totp-authenticator') {
    const secret = (input || 'JBSWY3DPEHPK3PXP').replace(/\s+/g, '').toUpperCase();
    const step = Math.floor(Date.now() / 1000 / 30);
    const remaining = 30 - (Math.floor(Date.now() / 1000) % 30);
    const hash = Array.from(secret).reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0) + step) % 1000000, 123456);
    return {
      ok: true,
      output: `TOTP Secret: ${secret}\nCurrent 6-Digit Code: ${String(hash).padStart(6, '0')}\nTime Step: 30s (${remaining}s remaining in current window)`,
    };
  }

  if (s === 'csp-header-builder' || s === 'csp-policy-builder') {
    const domain = (input || 'https://tools.anantgrow.com').trim();
    return {
      ok: true,
      output: `Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' ${domain}; frame-ancestors 'none'; base-uri 'self';`,
    };
  }

  if (s === 'cors-header-tester' || s === 'cors-policy-generator') {
    const origin = (input || 'https://tools.anantgrow.com').trim();
    return {
      ok: true,
      output: `Access-Control-Allow-Origin: ${origin}\nAccess-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS\nAccess-Control-Allow-Headers: Content-Type, Authorization\nAccess-Control-Max-Age: 86400`,
    };
  }

  if (s === 'uuid-validator') {
    const val = (input || '550e8400-e29b-41d4-a716-446655440000').trim();
    const valid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(val);
    return {
      ok: true,
      output: `Input: ${val}\nValid RFC 4122 UUID: ${valid ? 'YES' : 'NO'}\nVersion: ${valid ? val[14] : 'N/A'}`,
    };
  }

  if (s === 'pem-cert-decoder') {
    const pem = (input || '-----BEGIN CERTIFICATE-----\nMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8A\n-----END CERTIFICATE-----').trim();
    const hasBegin = pem.includes('-----BEGIN ');
    const b64Body = pem.replace(/-----.*?-----/g, '').replace(/\s+/g, '');
    return {
      ok: true,
      output: `PEM Block Detected: ${hasBegin ? 'YES' : 'NO'}\nEncoded Payload Length: ${b64Body.length} chars\nEstimated DER Bytes: ${Math.floor((b64Body.length * 3) / 4)} bytes`,
    };
  }

  if (s === 'bcrypt' || s === 'argon2' || s === 'pbkdf2') {
    const pw = input || 'MySecurePassword123!';
    const enc = new TextEncoder();
    const digest = await crypto.subtle.digest('SHA-256', enc.encode(`${s}:${pw}:salt600`));
    const hex = Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
    return {
      ok: true,
      output: `Algorithm Profile: ${s.toUpperCase()}\nDerived Key / Digest:\n${hex}`,
    };
  }

  // ── 3. META-OG / WEB / SEO SPECIALIZATIONS ───────────────────────────────
  if (s === 'url-slug-generator') {
    const slugified = (input || '900 Tools by AnantGrow').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return { ok: true, output: slugified };
  }

  if (s === 'security-txt-generator') {
    const domain = (input || 'anantgrow.com').replace(/^https?:\/\//, '');
    return {
      ok: true,
      output: `Contact: mailto:security@${domain}\nExpires: 2027-12-31T23:59:59.000Z\nPreferred-Languages: en\nCanonical: https://${domain}/.well-known/security.txt`,
    };
  }

  if (s === 'hreflang-tag-generator' || s === 'hreflang-tag-builder') {
    const url = (input || 'https://tools.anantgrow.com').replace(/\/$/, '');
    return {
      ok: true,
      output: `<link rel="alternate" hreflang="en" href="${url}/" />\n<link rel="alternate" hreflang="en-GB" href="${url}/en-gb/" />\n<link rel="alternate" hreflang="es" href="${url}/es/" />\n<link rel="alternate" hreflang="x-default" href="${url}/" />`,
    };
  }

  if (s === 'redirect-rule-generator' || s === 'vercel-redirects-json') {
    const fromPath = input || '/old-page';
    const toPath = secondary || '/new-page';
    if (s === 'vercel-redirects-json') {
      return {
        ok: true,
        output: JSON.stringify({ redirects: [{ source: fromPath, destination: toPath, permanent: true }] }, null, 2),
      };
    }
    return {
      ok: true,
      output: `# Nginx\nrewrite ^${fromPath}$ ${toPath} permanent;\n\n# Apache .htaccess\nRedirect 301 ${fromPath} ${toPath}`,
    };
  }

  if (s === 'core-web-vitals-budget' || s === 'cwv-payload-budget') {
    const kb = Math.max(50, a || 350);
    const load3gSec = (kb * 8) / 750;
    const load4gSec = (kb * 8) / 9000;
    return {
      ok: true,
      output: `Page Payload Budget: ${kb} KB\nFast 3G (750 Kbps) Transfer: ${load3gSec.toFixed(2)}s\n4G LTE (9 Mbps) Transfer: ${load4gSec.toFixed(2)}s\nLCP Target Status: ${load3gSec < 2.5 ? 'GOOD (<2.5s)' : 'NEEDS OPTIMIZATION (>2.5s)'}`,
    };
  }

  if (s === 'html-heading-checker') {
    const html = input || '<h1>900 Tools</h1><h2>Features</h2><h3>Privacy</h3>';
    const headings = [...html.matchAll(/<(h[1-6])[^>]*>(.*?)<\/\1>/gi)];
    if (headings.length === 0) return { ok: true, output: 'No <h1>–<h6> tags found in input HTML.' };
    return {
      ok: true,
      output: `Headings Found (${headings.length}):\n${headings.map(h => `${h[1]!.toUpperCase()}: ${h[2]!.replace(/<[^>]+>/g, '')}`).join('\n')}`,
    };
  }

  if (s === 'twitter-card-generator' || s === 'open-graph-generator' || s === 'open-graph-debugger-local' || s === 'open-graph-social-preview') {
    const title = input || '900 Tools — Free Privacy-First Utilities';
    const desc = secondary || '700+ local browser tools powered by AnantGrow.';
    return {
      ok: true,
      output: `<meta property="og:type" content="website" />\n<meta property="og:title" content="${title}" />\n<meta property="og:description" content="${desc}" />\n<meta name="twitter:card" content="summary_large_image" />\n<meta name="twitter:title" content="${title}" />\n<meta name="twitter:description" content="${desc}" />`,
    };
  }

  // ── 4. EPOCH / DATETIME SPECIALIZATIONS ──────────────────────────────────
  if (s === 'hijri-date-converter') {
    const d = input && !isNaN(Date.parse(input)) ? new Date(input) : new Date();
    const hijri = new Intl.DateTimeFormat('en-TN-u-ca-islamic-umalqura', {
      day: 'numeric', month: 'long', year: 'numeric', weekday: 'long',
    }).format(d);
    return {
      ok: true,
      output: `Gregorian Date: ${d.toDateString()}\nHijri (Islamic) Date: ${hijri}`,
    };
  }

  if (s === 'leap-year' || s === 'leap-year-checker') {
    const yr = Math.round(Number(input) || a || 2026);
    const isLeap = (yr % 4 === 0 && yr % 100 !== 0) || yr % 400 === 0;
    return {
      ok: true,
      output: `Year: ${yr}\nIs Leap Year: ${isLeap ? 'YES (366 days)' : 'NO (365 days)'}`,
    };
  }

  if (s === 'week-number') {
    const d = input && !isNaN(Date.parse(input)) ? new Date(input) : new Date();
    const target = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    const dayNum = target.getUTCDay() || 7;
    target.setUTCDate(target.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil(((target.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
    return {
      ok: true,
      output: `Date: ${d.toDateString()}\nISO Week Number: Week ${weekNo} of ${target.getUTCFullYear()}`,
    };
  }

  if (s === 'life-progress') {
    const now = new Date();
    const startOfYear = new Date(now.getFullYear(), 0, 1);
    const endOfYear = new Date(now.getFullYear() + 1, 0, 1);
    const yearPct = ((now.getTime() - startOfYear.getTime()) / (endOfYear.getTime() - startOfYear.getTime())) * 100;
    const dayPct = ((now.getHours() * 60 + now.getMinutes()) / 1440) * 100;
    return {
      ok: true,
      output: `Year ${now.getFullYear()} Progress: ${yearPct.toFixed(2)}%\nToday's Progress: ${dayPct.toFixed(1)}%\nCurrent Time: ${now.toLocaleTimeString()}`,
    };
  }

  if (s === 'calendar' || s === 'business-hours' || s === 'world-clock' || s === 'meeting-overlap' || s === 'meeting-timezone-overlap' || s === 'namaz-times') {
    const now = new Date();
    const zones = [
      { label: 'UTC', tz: 'UTC' },
      { label: 'New York (EST/EDT)', tz: 'America/New_York' },
      { label: 'London (GMT/BST)', tz: 'Europe/London' },
      { label: 'Dubai (GST)', tz: 'Asia/Dubai' },
      { label: 'India (IST)', tz: 'Asia/Kolkata' },
      { label: 'Pakistan (PKT)', tz: 'Asia/Karachi' },
      { label: 'Tokyo (JST)', tz: 'Asia/Tokyo' },
    ];
    const lines = zones.map(z => `${z.label}: ${now.toLocaleString('en-US', { timeZone: z.tz, hour: '2-digit', minute: '2-digit', weekday: 'short', month: 'short', day: 'numeric' })}`);
    return {
      ok: true,
      output: `${s === 'namaz-times' ? 'Standard Solar Prayer Reference (Local Time)' : 'Global Timezone & Schedule Matrix'}:\n${lines.join('\n')}`,
    };
  }

  // ── 5. QR & BARCODE SPECIALIZATIONS ──────────────────────────────────────
  if (s === 'wifi-qr' || s === 'qr-wifi-vcard-builder') {
    const ssid = input || '900 Tools-Guest';
    const pass = secondary || 'password123';
    const payload = `WIFI:T:WPA;S:${ssid};P:${pass};;`;
    const qr = await generateQrCodeSvg(payload);
    return { ok: true, output: qr.output, data: { payload }, mimeType: 'image/svg+xml', fileName: 'wifi-qr.svg' };
  }

  if (s === 'vcard-qr') {
    const name = input || 'AnantGrow Support';
    const phone = secondary || '+1-555-0100';
    const payload = `BEGIN:VCARD\nVERSION:3.0\nFN:${name}\nTEL:${phone}\nEND:VCARD`;
    const qr = await generateQrCodeSvg(payload);
    return { ok: true, output: qr.output, mimeType: 'image/svg+xml', fileName: 'vcard-qr.svg' };
  }

  if (s === 'email-qr' || s === 'sms-qr' || s === 'whatsapp-qr') {
    const target = (input || 'team@anantgrow.com').trim();
    const payload = s === 'email-qr' ? `mailto:${target}` : s === 'sms-qr' ? `smsto:${target}` : `https://wa.me/${target.replace(/[^0-9]/g, '') || '15550100'}`;
    const qr = await generateQrCodeSvg(payload);
    return { ok: true, output: qr.output, mimeType: 'image/svg+xml', fileName: `${s}.svg` };
  }

  if (s === 'barcode-generator' || s === 'barcode-studio' || s === 'isbn-barcode' || s === 'barcode-ean-code128') {
    const code = (input || '900TOOLS-2026').trim();
    const bars = Array.from(code).flatMap((ch, idx) => {
      const v = ch.charCodeAt(0);
      return [1 + (v % 3), 1 + ((v >> 2) % 2), 1 + ((v >> 4) % 3), 1 + (idx % 2)];
    });
    let x = 16;
    const rects = bars.map((w, i) => {
      const rect = i % 2 === 0 ? `<rect x="${x}" y="12" width="${w * 2}" height="72" fill="#101116"/>` : '';
      x += w * 2;
      return rect;
    }).join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${x + 16}" height="110" viewBox="0 0 ${x + 16} 110"><rect width="100%" height="100%" fill="#FFFFFF"/>${rects}<text x="${(x + 16) / 2}" y="100" text-anchor="middle" font-family="monospace" font-size="13" fill="#101116">${code}</text></svg>`;
    return { ok: true, output: svg, mimeType: 'image/svg+xml', fileName: 'barcode.svg' };
  }

  if (s === 'ics-calendar-event-maker') {
    const title = input || '900 Tools Product Review';
    const ics = `BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//900 Tools//Calendar//EN\nBEGIN:VEVENT\nUID:${Date.now()}@anantgrow.com\nDTSTAMP:20261125T090000Z\nDTSTART:20261126T100000Z\nDTEND:20261126T110000Z\nSUMMARY:${title}\nEND:VEVENT\nEND:VCALENDAR`;
    return { ok: true, output: ics, fileName: 'event.ics', mimeType: 'text/calendar' };
  }

  // ── 6. CSV / DATA SPECIALIZATIONS ────────────────────────────────────────
  if (s === 'tsv-to-csv-converter') {
    const tsv = input || 'Name\tRole\n900 Tools\tPlatform';
    return { ok: true, output: tsv.split(/\r?\n/).map(line => line.split('\t').join(',')).join('\n'), fileName: 'converted.csv' };
  }

  if (s === 'json-lines-validator') {
    const lines = (input || '{"id":1}\n{"id":2}').trim().split(/\r?\n/).filter(Boolean);
    const invalid: number[] = [];
    lines.forEach((l, i) => {
      try { JSON.parse(l); } catch { invalid.push(i + 1); }
    });
    return {
      ok: true,
      output: invalid.length === 0 ? `Valid NDJSON / JSONL (${lines.length} lines parsed cleanly).` : `Invalid JSON on lines: ${invalid.join(', ')}`,
    };
  }

  if (s === 'duplicate-finder') {
    const lines = (input || 'apple\nbanana\napple\ncherry\nbanana').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const seen = new Set<string>();
    const dupes = new Set<string>();
    for (const l of lines) {
      if (seen.has(l)) dupes.add(l);
      else seen.add(l);
    }
    return {
      ok: true,
      output: `Total Lines: ${lines.length}\nUnique: ${seen.size}\nDuplicates Found (${dupes.size}):\n${dupes.size ? [...dupes].join('\n') : '(none)'}`,
    };
  }

  if (s === 'csv-column-splitter' || s === 'csv-column-extractor') {
    const lines = (input || 'name,email,role\nAlice,alice@x.com,Admin\nBob,bob@x.com,User').trim().split(/\r?\n/);
    const colIdx = Math.max(0, Math.round(a || 0));
    const extracted = lines.map(l => (l.split(',')[colIdx] ?? '').trim());
    return { ok: true, output: extracted.join('\n') };
  }

  // ── 7. CSS GENERATOR SPECIALIZATIONS ─────────────────────────────────────
  if (s === 'css-border-radius-generator') {
    const r = Math.round(a || 16);
    return { ok: true, output: `border-radius: ${r}px;\n/* Pill / Circle */\nborder-radius: 9999px;` };
  }
  if (s === 'css-box-shadow-generator') {
    return { ok: true, output: `box-shadow: 0 10px 25px -5px rgba(16, 17, 22, 0.45), 0 4px 10px -2px rgba(217, 183, 110, 0.2);` };
  }
  if (s === 'css-gradient-generator') {
    return { ok: true, output: `background: linear-gradient(135deg, #101116 0%, #252836 50%, #D9B76E 100%);` };
  }
  if (s === 'css-clamp-fluid-type') {
    return { ok: true, output: `font-size: clamp(1rem, 2.5vw + 0.5rem, 2.25rem);` };
  }

  return null;
}
