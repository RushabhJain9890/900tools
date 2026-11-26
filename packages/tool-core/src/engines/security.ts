import type { ToolResult } from '../types.js';

export async function hashText(input: string, algorithm: 'SHA-1' | 'SHA-256' | 'SHA-384' | 'SHA-512' = 'SHA-256'): Promise<ToolResult> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest(algorithm, bytes);
  const hex = Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return { ok: true, output: hex, data: { algorithm, hex, length: hex.length } };
}

export async function hmacText(input: string, secret: string, algorithm: 'SHA-256' | 'SHA-512' = 'SHA-256'): Promise<ToolResult> {
  if (!secret) return { ok: false, error: 'Please provide a secret key for HMAC.' };
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: algorithm }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(input));
  const hex = Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return { ok: true, output: hex, data: { algorithm, hex } };
}

export function generatePassword(length = 16, opts: { upper?: boolean; lower?: boolean; digits?: boolean; symbols?: boolean } = {}): ToolResult {
  const len = Math.min(Math.max(4, Math.floor(length)), 128);
  let charset = '';
  if (opts.lower ?? true) charset += 'abcdefghijkmnopqrstuvwxyz';
  if (opts.upper ?? true) charset += 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  if (opts.digits ?? true) charset += '23456789';
  if (opts.symbols ?? true) charset += '!@#$%^&*()-_=+[]{}';
  if (!charset) return { ok: false, error: 'Select at least one character class.' };

  const randomValues = new Uint32Array(len);
  crypto.getRandomValues(randomValues);
  let pwd = '';
  for (let i = 0; i < len; i++) {
    pwd += charset[randomValues[i]! % charset.length];
  }
  const entropyBits = Math.round(len * Math.log2(charset.length));
  return { ok: true, output: pwd, data: { length: len, entropyBits } };
}

export function analyzePasswordStrength(password: string): ToolResult {
  if (!password) return { ok: false, error: 'Enter a password to analyze.' };
  let pool = 0;
  if (/[a-z]/.test(password)) pool += 26;
  if (/[A-Z]/.test(password)) pool += 26;
  if (/[0-9]/.test(password)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(password)) pool += 32;
  const entropy = Math.round(password.length * Math.log2(Math.max(pool, 1)));
  let rating = 'Weak';
  if (entropy >= 80) rating = 'Very Strong';
  else if (entropy >= 60) rating = 'Strong';
  else if (entropy >= 40) rating = 'Moderate';
  const output = `Strength: ${rating}\nLength: ${password.length} characters\nEstimated Entropy: ~${entropy} bits\nCharacter Pool Size: ${pool}`;
  return { ok: true, output, data: { rating, entropy, length: password.length, pool } };
}
