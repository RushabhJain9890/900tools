import type { ToolResult } from '../types.js';

function parseCsvRow(line: string, delimiter = ','): string[] {
  const cells: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]!;
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      cells.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  cells.push(cur);
  return cells;
}

export function csvToJson(input: string, delimiter = ','): ToolResult {
  const lines = input.trim().split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return { ok: false, error: 'CSV must include a header row and at least one data row.' };
  const headers = parseCsvRow(lines[0]!, delimiter).map((h) => h.trim());
  const rows = lines.slice(1).map((line) => {
    const vals = parseCsvRow(line, delimiter);
    const obj: Record<string, string> = {};
    headers.forEach((h, i) => {
      obj[h || `col_${i + 1}`] = vals[i] ?? '';
    });
    return obj;
  });
  return { ok: true, output: JSON.stringify(rows, null, 2), mimeType: 'application/json', fileName: 'data.json', data: { rowCount: rows.length } };
}

export function jsonToCsv(input: string): ToolResult {
  if (!input.trim()) return { ok: false, error: 'Enter a JSON array of objects.' };
  try {
    const parsed = JSON.parse(input);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return { ok: false, error: 'JSON must be a non-empty array of objects.' };
    }
    const headers = Array.from(new Set(parsed.flatMap((r) => (r && typeof r === 'object' ? Object.keys(r) : []))));
    const escapeCell = (v: unknown) => {
      const s = v === null || v === undefined ? '' : String(v);
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const lines = [
      headers.map(escapeCell).join(','),
      ...parsed.map((row) => headers.map((h) => escapeCell((row as Record<string, unknown>)[h])).join(',')),
    ];
    return { ok: true, output: lines.join('\n'), mimeType: 'text/csv', fileName: 'export.csv', data: { rowCount: parsed.length } };
  } catch (e) {
    return { ok: false, error: `Invalid JSON: ${(e as Error).message}` };
  }
}
