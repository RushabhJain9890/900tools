import type { ToolResult } from '../types.js';

export function ndjsonToCsv(input: string): ToolResult {
  const lines = input.trim().split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length === 0) return { ok: false, error: 'Enter newline-delimited JSON objects.' };
  const objs: Array<Record<string, unknown>> = [];
  for (const l of lines) {
    try {
      const parsed = JSON.parse(l);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) objs.push(parsed);
    } catch {
      return { ok: false, error: `Invalid JSON line: ${l.slice(0, 60)}` };
    }
  }
  const headers = Array.from(new Set(objs.flatMap((o) => Object.keys(o))));
  const esc = (v: unknown) => {
    const s = v === null || v === undefined ? '' : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = [
    headers.map(esc).join(','),
    ...objs.map((o) => headers.map((h) => esc(o[h])).join(',')),
  ].join('\n');
  return { ok: true, output: csv, mimeType: 'text/csv', fileName: 'export.csv', data: { rows: objs.length } };
}

export function detectMagicBytes(bytes: Uint8Array): ToolResult {
  if (bytes.length < 4) return { ok: false, error: 'File too small to inspect magic bytes.' };
  const hex = Array.from(bytes.slice(0, 12)).map((b) => b.toString(16).padStart(2, '0')).join(' ');
  let detected = 'Unknown / Binary or Plain Text';
  if (bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46) detected = 'application/pdf (%PDF)';
  else if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) detected = 'image/png';
  else if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) detected = 'image/jpeg';
  else if (bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04) detected = 'application/zip (or DOCX/XLSX/JAR)';
  else if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46) detected = 'image/gif';
  else if (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46) detected = 'RIFF (WebP / WAV / AVI)';
  return { ok: true, output: `Detected Signature: ${detected}\nLeading Bytes (hex): ${hex}`, data: { detected, hex } };
}
