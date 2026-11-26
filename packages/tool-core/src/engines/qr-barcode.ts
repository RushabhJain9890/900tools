import QRCode from 'qrcode';
import type { ToolResult } from '../types.js';

export async function generateQrCodeSvg(text: string, opts: { dark?: string; light?: string; width?: number } = {}): Promise<ToolResult> {
  if (!text.trim()) return { ok: false, error: 'Enter text or a URL to encode as QR code.' };
  try {
    const svg = await QRCode.toString(text, {
      type: 'svg',
      width: opts.width ?? 280,
      margin: 2,
      color: {
        dark: opts.dark ?? '#101116',
        light: opts.light ?? '#FFFFFF',
      },
    });
    return { ok: true, output: svg, mimeType: 'image/svg+xml', fileName: 'qrcode.svg' };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

export function buildUpiUri(vpa: string, name: string, amount?: string, note?: string): ToolResult {
  if (!vpa.trim() || !vpa.includes('@')) {
    return { ok: false, error: 'Enter a valid UPI ID (e.g. merchant@okicici).' };
  }
  const params = new URLSearchParams({ pa: vpa.trim(), pn: name.trim() || 'Merchant', cu: 'INR' });
  if (amount && Number(amount) > 0) params.set('am', Number(amount).toFixed(2));
  if (note?.trim()) params.set('tn', note.trim());
  return { ok: true, output: `upi://pay?${params.toString()}` };
}
