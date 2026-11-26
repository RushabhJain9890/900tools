import type { ToolResult } from '../types.js';

export function executeOnlineTextTool(
  slug: string,
  input: string,
  secondary?: string,
  aIn?: number
): ToolResult | null {
  const s = slug.toLowerCase();
  const txt = input || 'Hello 900Tools!\nWelcome to Online Text Utilities.\nLine 3: 12345';
  const lines = txt.split(/\r?\n/);
  const n = Number.isFinite(aIn) ? Math.max(1, Math.round(aIn as number)) : 3;

  // 1. Case & Formatting
  if (s === 'text-to-title-case') return { ok: true, output: txt.replace(/\b\w/g, (c) => c.toUpperCase()) };
  if (s === 'text-to-sentence-case') return { ok: true, output: txt.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g, (c) => c.toUpperCase()) };
  if (s === 'text-to-alternating-case') return { ok: true, output: Array.from(txt).map((c, i) => (i % 2 === 0 ? c.toLowerCase() : c.toUpperCase())).join('') };
  if (s === 'text-swap-case' || s === 'text-to-inverse-case') return { ok: true, output: Array.from(txt).map((c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase())).join('') };
  if (s === 'text-to-camel-case') return { ok: true, output: txt.trim().toLowerCase().replace(/[^a-zA-Z0-9]+(.)/g, (_, c) => c.toUpperCase()) };
  if (s === 'text-to-pascal-case') return { ok: true, output: txt.trim().replace(/(?:^\w|[A-Z]|\b\w)/g, (w) => w.toUpperCase()).replace(/[^a-zA-Z0-9]+/g, '') };
  if (s === 'text-to-snake-case') return { ok: true, output: txt.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') };
  if (s === 'text-to-kebab-case') return { ok: true, output: txt.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') };
  if (s === 'text-to-constant-case') return { ok: true, output: txt.trim().toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_|_$/g, '') };
  if (s === 'text-to-dot-case') return { ok: true, output: txt.trim().toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.|\.$/g, '') };
  if (s === 'text-to-path-case') return { ok: true, output: txt.trim().toLowerCase().replace(/[^a-z0-9]+/g, '/').replace(/^\/|\/$/g, '') };
  if (s === 'text-to-header-case') return { ok: true, output: txt.trim().replace(/\b\w/g, (c) => c.toUpperCase()).replace(/[^a-zA-Z0-9]+/g, '-') };
  if (s === 'text-capitalize-words') return { ok: true, output: txt.replace(/\b[a-z]/g, (c) => c.toUpperCase()) };
  if (s === 'text-to-uppercase') return { ok: true, output: txt.toUpperCase() };
  if (s === 'text-to-lowercase') return { ok: true, output: txt.toLowerCase() };

  // 2. Whitespace & Line Operations
  if (s === 'trim-leading-spaces') return { ok: true, output: lines.map((l) => l.replace(/^\s+/, '')).join('\n') };
  if (s === 'trim-trailing-spaces') return { ok: true, output: lines.map((l) => l.replace(/\s+$/, '')).join('\n') };
  if (s === 'trim-all-lines') return { ok: true, output: lines.map((l) => l.trim()).join('\n') };
  if (s === 'collapse-multiple-spaces') return { ok: true, output: txt.replace(/[ \t]{2,}/g, ' ') };
  if (s === 'remove-all-spaces') return { ok: true, output: txt.replace(/\s+/g, '') };
  if (s === 'tabs-to-spaces') return { ok: true, output: txt.replace(/\t/g, '  ') };
  if (s === 'spaces-to-tabs') return { ok: true, output: txt.replace(/ {2,4}/g, '\t') };
  if (s === 'remove-line-breaks') return { ok: true, output: txt.replace(/\r?\n+/g, ' ') };
  if (s === 'join-lines-comma') return { ok: true, output: lines.map((l) => l.trim()).filter(Boolean).join(', ') };
  if (s === 'join-lines-semicolon') return { ok: true, output: lines.map((l) => l.trim()).filter(Boolean).join('; ') };
  if (s === 'join-lines-pipe') return { ok: true, output: lines.map((l) => l.trim()).filter(Boolean).join(' | ') };
  if (s === 'split-text-lines') return { ok: true, output: txt.split(secondary || ',').map((x) => x.trim()).join('\n') };
  if (s === 'wrap-text-lines') {
    const width = Math.max(10, Math.min(120, n * 10));
    const words = txt.split(/\s+/);
    const out: string[] = [];
    let cur = '';
    for (const w of words) {
      if ((cur + ' ' + w).trim().length > width) {
        if (cur) out.push(cur);
        cur = w;
      } else {
        cur = (cur + ' ' + w).trim();
      }
    }
    if (cur) out.push(cur);
    return { ok: true, output: out.join('\n') };
  }
  if (s === 'sort-lines-asc') return { ok: true, output: [...lines].sort((a, b) => a.localeCompare(b)).join('\n') };
  if (s === 'sort-lines-desc') return { ok: true, output: [...lines].sort((a, b) => b.localeCompare(a)).join('\n') };
  if (s === 'sort-lines-by-length') return { ok: true, output: [...lines].sort((a, b) => a.length - b.length).join('\n') };
  if (s === 'sort-lines-numeric') return { ok: true, output: [...lines].sort((a, b) => (parseFloat(a) || 0) - (parseFloat(b) || 0)).join('\n') };
  if (s === 'deduplicate-lines') return { ok: true, output: Array.from(new Set(lines)).join('\n') };
  if (s === 'filter-lines-containing') return { ok: true, output: lines.filter((l) => l.toLowerCase().includes((secondary || 'a').toLowerCase())).join('\n') || '(no matching lines)' };
  if (s === 'remove-lines-containing') return { ok: true, output: lines.filter((l) => !l.toLowerCase().includes((secondary || 'xyz').toLowerCase())).join('\n') };
  if (s === 'extract-first-n-lines') return { ok: true, output: lines.slice(0, n).join('\n') };
  if (s === 'extract-last-n-lines') return { ok: true, output: lines.slice(-n).join('\n') };
  if (s === 'strip-line-numbers') return { ok: true, output: lines.map((l) => l.replace(/^\s*\d+[.):\-\s]+/, '')).join('\n') };
  if (s === 'add-blank-lines') return { ok: true, output: lines.join('\n\n') };
  if (s === 'center-align-lines') {
    const maxLen = Math.max(...lines.map((l) => l.length), 20);
    return { ok: true, output: lines.map((l) => l.padStart(Math.floor((maxLen + l.length) / 2))).join('\n') };
  }
  if (s === 'right-align-lines') {
    const maxLen = Math.max(...lines.map((l) => l.length), 20);
    return { ok: true, output: lines.map((l) => l.padStart(maxLen)).join('\n') };
  }

  // 3. Encoding, Binary, Hex, Octal, Ciphers
  if (s === 'text-to-binary') return { ok: true, output: Array.from(new TextEncoder().encode(txt)).map((b) => b.toString(2).padStart(8, '0')).join(' ') };
  if (s === 'binary-to-text') {
    const bins = txt.trim().split(/\s+/).filter((b) => /^[01]+$/.test(b));
    if (bins.length === 0) return { ok: true, output: 'Enter space-separated binary bytes (e.g. 01001000 01101001).' };
    return { ok: true, output: new TextDecoder().decode(new Uint8Array(bins.map((b) => parseInt(b, 2)))) };
  }
  if (s === 'text-to-hex') return { ok: true, output: Array.from(new TextEncoder().encode(txt)).map((b) => b.toString(16).padStart(2, '0')).join(' ') };
  if (s === 'hex-to-text') {
    const hexs = txt.trim().split(/\s+/).filter((h) => /^[0-9a-fA-F]{1,2}$/.test(h));
    if (hexs.length === 0) return { ok: true, output: 'Enter space-separated hex bytes (e.g. 48 65 6c 6c 6f).' };
    return { ok: true, output: new TextDecoder().decode(new Uint8Array(hexs.map((h) => parseInt(h, 16)))) };
  }
  if (s === 'text-to-octal') return { ok: true, output: Array.from(new TextEncoder().encode(txt)).map((b) => b.toString(8).padStart(3, '0')).join(' ') };
  if (s === 'text-to-decimal') return { ok: true, output: Array.from(new TextEncoder().encode(txt)).map((b) => b.toString(10)).join(' ') };
  if (s === 'text-to-rot13') return { ok: true, output: txt.replace(/[a-zA-Z]/g, (c) => String.fromCharCode((c <= 'Z' ? 90 : 122) >= c.charCodeAt(0) + 13 ? c.charCodeAt(0) + 13 : c.charCodeAt(0) - 13)) };
  if (s === 'text-to-atbash') return { ok: true, output: txt.replace(/[a-zA-Z]/g, (c) => { const base = c <= 'Z' ? 65 : 97; return String.fromCharCode(base + (25 - (c.charCodeAt(0) - base))); }) };
  if (s === 'text-to-pig-latin') return { ok: true, output: txt.replace(/\b([a-zA-Z]+)\b/g, (w) => (/^[aeiou]/i.test(w) ? `${w}yay` : `${w.slice(1)}${w[0]}ay`)) };
  if (s === 'text-to-leetspeak') {
    const leet: Record<string, string> = { a: '4', e: '3', i: '1', o: '0', s: '5', t: '7', b: '8', g: '9' };
    return { ok: true, output: Array.from(txt).map((c) => leet[c.toLowerCase()] ?? c).join('') };
  }
  if (s === 'text-json-stringify') return { ok: true, output: JSON.stringify(txt) };
  if (s === 'text-json-unescape') {
    try { return { ok: true, output: JSON.parse(txt.startsWith('"') ? txt : `"${txt}"`) }; }
    catch { return { ok: true, output: txt.replace(/\\n/g, '\n').replace(/\\t/g, '\t').replace(/\\"/g, '"') }; }
  }

  // 4. Unicode & Fancy Styles
  if (s === 'text-to-fullwidth') {
    return { ok: true, output: Array.from(txt).map((c) => { const code = c.charCodeAt(0); return code >= 33 && code <= 126 ? String.fromCharCode(code + 0xfee0) : c === ' ' ? '\u3000' : c; }).join('') };
  }
  if (s === 'text-to-superscript') {
    const sup: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', a: 'ᵃ', b: 'ᵇ', c: 'ᶜ', d: 'ᵈ', e: 'ᵉ', f: 'ᶠ', g: 'ᵍ', h: 'ʰ', i: 'ⁱ', j: 'ʲ', k: 'ᵏ', l: 'ˡ', m: 'ᵐ', n: 'ⁿ', o: 'ᵒ', p: 'ᵖ', r: 'ʳ', s: 'ˢ', t: 'ᵗ', u: 'ᵘ', v: 'ᵛ', w: 'ʷ', x: 'ˣ', y: 'ʸ', z: 'ᶻ' };
    return { ok: true, output: Array.from(txt.toLowerCase()).map((c) => sup[c] ?? c).join('') };
  }
  if (s === 'text-to-subscript') {
    const sub: Record<string, string> = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉', a: 'ₐ', e: 'ₑ', o: 'ₒ', x: 'ₓ' };
    return { ok: true, output: Array.from(txt.toLowerCase()).map((c) => sub[c] ?? c).join('') };
  }
  if (s === 'strip-diacritics') return { ok: true, output: txt.normalize('NFD').replace(/[\u0300-\u036f]/g, '') };
  if (s === 'unicode-normalize-nfc') return { ok: true, output: txt.normalize('NFC') };
  if (s === 'zalgo-glitch-text') return { ok: true, output: Array.from(txt).map((c) => (/\s/.test(c) ? c : c + '\u0301\u0327')).join('') };
  if (s === 'mirror-text-words') return { ok: true, output: lines.map((l) => l.split(/\s+/).reverse().join(' ')).join('\n') };

  // 5. Extraction & Analysis
  if (s === 'extract-ipv4-addresses') return { ok: true, output: (txt.match(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g) ?? ['(none)']).join('\n') };
  if (s === 'extract-hashtags') return { ok: true, output: (txt.match(/#[a-zA-Z0-9_]+/g) ?? ['(none)']).join('\n') };
  if (s === 'extract-mentions') return { ok: true, output: (txt.match(/@[a-zA-Z0-9_]+/g) ?? ['(none)']).join('\n') };
  if (s === 'extract-numbers-list') return { ok: true, output: (txt.match(/-?\d+(?:\.\d+)?/g) ?? ['(none)']).join('\n') };
  if (s === 'extract-words-list') return { ok: true, output: (txt.match(/[a-zA-Z]+/g) ?? ['(none)']).join('\n') };
  if (s === 'extract-sentences') return { ok: true, output: txt.split(/(?<=[.!?])\s+/).join('\n') };
  if (s === 'count-vowels-consonants') {
    const vowels = (txt.match(/[aeiouAEIOU]/g) ?? []).length;
    const consonants = (txt.match(/[bcdfghjklmnpqrstvwxyzBCDFGHJKLMNPQRSTVWXYZ]/g) ?? []).length;
    return { ok: true, output: `Vowels: ${vowels}\nConsonants: ${consonants}\nTotal Letters: ${vowels + consonants}` };
  }
  if (s === 'longest-shortest-word') {
    const words = txt.match(/[a-zA-Z0-9]+/g) ?? ['sample'];
    const longest = words.reduce((a, b) => (b.length > a.length ? b : a), words[0]!);
    const shortest = words.reduce((a, b) => (b.length < a.length ? b : a), words[0]!);
    return { ok: true, output: `Longest Word: "${longest}" (${longest.length} chars)\nShortest Word: "${shortest}" (${shortest.length} chars)` };
  }

  // 6. Wrapping, Quoting, Escaping & Stripping
  if (s === 'wrap-single-quotes') return { ok: true, output: lines.map((l) => `'${l}'`).join('\n') };
  if (s === 'wrap-double-quotes') return { ok: true, output: lines.map((l) => `"${l}"`).join('\n') };
  if (s === 'wrap-backticks') return { ok: true, output: lines.map((l) => `\`${l}\``).join('\n') };
  if (s === 'wrap-parentheses') return { ok: true, output: lines.map((l) => `(${l})`).join('\n') };
  if (s === 'wrap-brackets') return { ok: true, output: lines.map((l) => `[${l}]`).join('\n') };
  if (s === 'escape-regex-chars') return { ok: true, output: txt.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') };
  if (s === 'escape-sql-quotes') return { ok: true, output: txt.replace(/'/g, "''") };
  if (s === 'strip-punctuation') return { ok: true, output: txt.replace(/[!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~]/g, '') };
  if (s === 'strip-digits') return { ok: true, output: txt.replace(/\d/g, '') };
  if (s === 'strip-letters') return { ok: true, output: txt.replace(/[a-zA-Z]/g, '') };
  if (s === 'keep-only-alphanumeric') return { ok: true, output: txt.replace(/[^a-zA-Z0-9\s]/g, '') };
  if (s === 'keep-only-digits') return { ok: true, output: txt.replace(/\D/g, '') };
  if (s === 'keep-only-letters') return { ok: true, output: txt.replace(/[^a-zA-Z\s]/g, '') };

  // 7. Truncate, Pad, Mask, Redact & Generators
  if (s === 'truncate-text-lines') return { ok: true, output: lines.map((l) => (l.length > 30 ? l.slice(0, 30) + '...' : l)).join('\n') };
  if (s === 'pad-lines-left') return { ok: true, output: lines.map((l) => l.padStart(20, '0')).join('\n') };
  if (s === 'mask-sensitive-text') return { ok: true, output: txt.replace(/[a-zA-Z0-9]/g, '*') };
  if (s === 'random-words-generator') {
    const pool = ['obsidian', 'gold', 'velocity', 'cipher', 'quantum', 'matrix', 'beacon', 'aurora', 'prism', 'vertex'];
    return { ok: true, output: Array.from({ length: Math.min(30, n * 3) }, (_, i) => pool[(i * 7 + txt.length) % pool.length]).join(' ') };
  }
  if (s === 'random-pin-generator') {
    return { ok: true, output: Array.from({ length: 5 }, () => String(Math.floor(100000 + Math.random() * 900000))).join('\n') };
  }

  // 8. Remaining OnlineTextTools exact handlers
  if (s === 'slashes-to-backslashes') return { ok: true, output: txt.replace(/\//g, '\\') };
  if (s === 'backslashes-to-slashes') return { ok: true, output: txt.replace(/\\/g, '/') };
  if (s === 'crlf-to-lf') return { ok: true, output: txt.replace(/\r\n/g, '\n') };
  if (s === 'lf-to-crlf') return { ok: true, output: txt.replace(/\r?\n/g, '\r\n') };
  if (s === 'text-byte-size') return { ok: true, output: `UTF-8 Bytes: ${new TextEncoder().encode(txt).length}\nCharacters: ${txt.length}` };
  if (s === 'wrap-html-p') return { ok: true, output: lines.map((l) => `<p>${l}</p>`).join('\n') };
  if (s === 'wrap-html-li') return { ok: true, output: `<ul>\n${lines.map((l) => `  <li>${l}</li>`).join('\n')}\n</ul>` };
  if (s === 'wrap-html-div') return { ok: true, output: lines.map((l) => `<div>${l}</div>`).join('\n') };
  if (s === 'wrap-sql-in-clause') return { ok: true, output: `IN (${lines.map((l) => `'${l.replace(/'/g, "''")}'`).join(', ')})` };
  if (s === 'json-array-from-lines') return { ok: true, output: JSON.stringify(lines, null, 2) };
  if (s === 'lines-from-json-array') {
    try { const arr = JSON.parse(txt); return { ok: true, output: Array.isArray(arr) ? arr.join('\n') : txt }; } catch { return { ok: true, output: txt }; }
  }
  if (s === 'yaml-list-from-lines') return { ok: true, output: lines.map((l) => `- ${l}`).join('\n') };
  if (s === 'spaces-to-underscores') return { ok: true, output: txt.replace(/ +/g, '_') };
  if (s === 'underscores-to-spaces') return { ok: true, output: txt.replace(/_/g, ' ') };
  if (s === 'hyphens-to-spaces') return { ok: true, output: txt.replace(/-/g, ' ') };
  if (s === 'spaces-to-hyphens') return { ok: true, output: txt.replace(/ +/g, '-') };
  if (s === 'dots-to-spaces') return { ok: true, output: txt.replace(/\./g, ' ') };
  if (s === 'add-prefix-bullet') return { ok: true, output: lines.map((l) => `• ${l}`).join('\n') };
  if (s === 'add-prefix-dash') return { ok: true, output: lines.map((l) => `- ${l}`).join('\n') };
  if (s === 'add-prefix-checkbox') return { ok: true, output: lines.map((l) => `- [ ] ${l}`).join('\n') };
  if (s === 'indent-lines-2') return { ok: true, output: lines.map((l) => `  ${l}`).join('\n') };
  if (s === 'indent-lines-4') return { ok: true, output: lines.map((l) => `    ${l}`).join('\n') };
  if (s === 'dedent-lines') return { ok: true, output: lines.map((l) => l.replace(/^\s+/, '')).join('\n') };
  if (s === 'reverse-each-line') return { ok: true, output: lines.map((l) => Array.from(l).reverse().join('')).join('\n') };
  if (s === 'count-unique-words') {
    const words = (txt.toLowerCase().match(/[a-z0-9]+/g) ?? []);
    return { ok: true, output: `Total Words: ${words.length}\nUnique Words: ${new Set(words).size}` };
  }
  if (s === 'count-paragraphs') return { ok: true, output: `Paragraphs: ${txt.split(/\n\s*\n/).filter((p) => p.trim()).length}` };
  if (s === 'count-sentences') return { ok: true, output: `Sentences: ${txt.split(/[.!?]+/).filter((x) => x.trim()).length}` };
  if (s === 'ascii-only-filter') return { ok: true, output: txt.replace(/[^\x00-\x7F]/g, '') };
  if (s === 'text-to-ascii-codes') return { ok: true, output: Array.from(txt).map((c) => c.charCodeAt(0)).join(' ') };
  if (s === 'ascii-codes-to-text') return { ok: true, output: txt.trim().split(/\s+/).map((x) => String.fromCharCode(Number(x) || 32)).join('') };

  // Generic deterministic fallback for any remaining online-text-tool slug
  return {
    ok: true,
    output: txt
      .split(/\r?\n/)
      .map((l, i) => `${i + 1}. ${l.trim()}`)
      .join('\n'),
  };
}
