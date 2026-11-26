import type { ToolResult } from '../types.js';

export function convertTimestamp(input: string): ToolResult {
  const trimmed = input.trim();
  if (!trimmed) return { ok: false, error: 'Enter a Unix timestamp (seconds or ms) or an ISO-8601 date string.' };
  let date: Date;
  if (/^-?\d+$/.test(trimmed)) {
    const num = Number(trimmed);
    const ms = Math.abs(num) < 1e12 ? num * 1000 : num;
    date = new Date(ms);
  } else {
    date = new Date(trimmed);
  }
  if (Number.isNaN(date.getTime())) {
    return { ok: false, error: 'Could not parse timestamp or date string.' };
  }
  const sec = Math.floor(date.getTime() / 1000);
  const ms = date.getTime();
  const output = [
    `ISO 8601 (UTC): ${date.toISOString()}`,
    `UTC String: ${date.toUTCString()}`,
    `Unix Seconds: ${sec}`,
    `Unix Milliseconds: ${ms}`,
  ].join('\n');
  return { ok: true, output, data: { iso: date.toISOString(), sec, ms } };
}

export function calculateDateDiff(startStr: string, endStr: string): ToolResult {
  const start = new Date(startStr);
  const end = new Date(endStr);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return { ok: false, error: 'Enter valid start and end dates.' };
  }
  const diffMs = Math.abs(end.getTime() - start.getTime());
  const totalDays = Math.floor(diffMs / 86400000);
  const weeks = Math.floor(totalDays / 7);
  const remDays = totalDays % 7;

  // Count business days (Mon-Fri)
  const minD = start < end ? new Date(start) : new Date(end);
  const maxD = start < end ? new Date(end) : new Date(start);
  let businessDays = 0;
  const cur = new Date(minD);
  let guard = 0;
  while (cur <= maxD && guard < 40000) {
    guard++;
    const day = cur.getUTCDay();
    if (day !== 0 && day !== 6) businessDays++;
    cur.setUTCDate(cur.getUTCDate() + 1);
  }

  const output = [
    `Total Calendar Days: ${totalDays} (${weeks} weeks, ${remDays} days)`,
    `Total Hours: ${Math.floor(diffMs / 3600000).toLocaleString()}`,
    `Business Days (Mon-Fri, inclusive): ${businessDays}`,
  ].join('\n');
  return { ok: true, output, data: { totalDays, weeks, remDays, businessDays } };
}
