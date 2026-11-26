import type { ToolResult } from '../types.js';

export function countTextStats(input: string): ToolResult {
  const chars = input.length;
  const charsNoSpaces = input.replace(/\s/g, '').length;
  const words = input.trim() ? input.trim().split(/\s+/).length : 0;
  const lines = input ? input.split(/\r?\n/).length : 0;
  const sentences = input.trim() ? input.split(/[.!?]+/).filter((s) => s.trim().length > 0).length : 0;
  const paragraphs = input.trim() ? input.split(/\r?\n\s*\r?\n/).filter((p) => p.trim().length > 0).length : 0;
  const readingMinutes = Math.max(0, Math.ceil(words / 200));
  const speakingMinutes = Math.max(0, Math.ceil(words / 130));

  const output = [
    `Words: ${words}`,
    `Characters (with spaces): ${chars}`,
    `Characters (no spaces): ${charsNoSpaces}`,
    `Sentences: ${sentences}`,
    `Paragraphs: ${paragraphs}`,
    `Lines: ${lines}`,
    `Estimated Reading Time: ~${readingMinutes} min`,
    `Estimated Speaking Time: ~${speakingMinutes} min`,
  ].join('\n');

  return {
    ok: true,
    output,
    data: { words, chars, charsNoSpaces, sentences, paragraphs, lines, readingMinutes, speakingMinutes },
  };
}

export type TextCaseMode = 'upper' | 'lower' | 'title' | 'sentence' | 'camel' | 'snake' | 'kebab' | 'pascal';

export function convertCase(input: string, mode: TextCaseMode = 'title'): ToolResult {
  const words = input
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_\-]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  let out = input;
  switch (mode) {
    case 'upper':
      out = input.toUpperCase();
      break;
    case 'lower':
      out = input.toLowerCase();
      break;
    case 'title':
      out = input.replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
      break;
    case 'sentence':
      out = input.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g, (c) => c.toUpperCase());
      break;
    case 'camel':
      out = words.map((w, i) => (i === 0 ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())).join('');
      break;
    case 'pascal':
      out = words.map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join('');
      break;
    case 'snake':
      out = words.map((w) => w.toLowerCase()).join('_');
      break;
    case 'kebab':
      out = words.map((w) => w.toLowerCase()).join('-');
      break;
  }
  return { ok: true, output: out };
}

export function generateSlug(input: string, separator = '-'): ToolResult {
  const slug = input
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, separator)
    .replace(new RegExp(`^\\${separator}+|\\${separator}+$`, 'g'), '');
  return { ok: true, output: slug };
}

export function cleanSortDedupeLines(
  input: string,
  opts: { sort?: 'none' | 'asc' | 'desc'; dedupe?: boolean; trim?: boolean; removeEmpty?: boolean } = {}
): ToolResult {
  let lines = input.split(/\r?\n/);
  if (opts.trim ?? true) lines = lines.map((l) => l.trim());
  if (opts.removeEmpty ?? true) lines = lines.filter((l) => l.length > 0);
  if (opts.dedupe ?? true) lines = Array.from(new Set(lines));
  if (opts.sort === 'asc') lines.sort((a, b) => a.localeCompare(b));
  if (opts.sort === 'desc') lines.sort((a, b) => b.localeCompare(a));
  return { ok: true, output: lines.join('\n'), data: { lineCount: lines.length } };
}

export function diffLines(textA: string, textB: string): ToolResult {
  const a = textA.split(/\r?\n/);
  const b = textB.split(/\r?\n/);
  const setA = new Set(a);
  const setB = new Set(b);
  const out: string[] = [];
  let added = 0;
  let removed = 0;
  const maxLen = Math.max(a.length, b.length);
  for (let i = 0; i < maxLen; i++) {
    const la = a[i];
    const lb = b[i];
    if (la === lb && la !== undefined) {
      out.push(`  ${la}`);
    } else {
      if (la !== undefined && !setB.has(la)) {
        out.push(`- ${la}`);
        removed++;
      } else if (la !== undefined) {
        out.push(`~ ${la}`);
      }
      if (lb !== undefined && !setA.has(lb)) {
        out.push(`+ ${lb}`);
        added++;
      }
    }
  }
  return { ok: true, output: out.join('\n'), data: { added, removed } };
}
