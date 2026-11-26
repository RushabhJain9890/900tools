import dns from 'node:dns/promises';
import net from 'node:net';

const PRIVATE_V4_RANGES: Array<[number, number]> = [
  [0x00000000, 0x00ffffff], // 0.0.0.0/8
  [0x0a000000, 0x0affffff], // 10.0.0.0/8
  [0x64400000, 0x647fffff], // 100.64.0.0/10 (CGNAT)
  [0x7f000000, 0x7fffffff], // 127.0.0.0/8 (loopback)
  [0xa9fe0000, 0xa9feffff], // 169.254.0.0/16 (link-local / cloud metadata)
  [0xac100000, 0xac1fffff], // 172.16.0.0/12
  [0xc0a80000, 0xc0a8ffff], // 192.168.0.0/16
  [0xe0000000, 0xffffffff], // multicast/reserved
];

function ipv4ToInt(ip: string): number {
  return ip.split('.').reduce((acc, oct) => ((acc << 8) + Number(oct)) >>> 0, 0);
}

export function isBlockedIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const val = ipv4ToInt(ip);
    return PRIVATE_V4_RANGES.some(([start, end]) => val >= start && val <= end);
  }
  if (net.isIPv6(ip)) {
    const norm = ip.toLowerCase();
    return (
      norm === '::1' ||
      norm === '::' ||
      norm.startsWith('fc') ||
      norm.startsWith('fd') ||
      norm.startsWith('fe80') ||
      norm.startsWith('::ffff:127.') ||
      norm.startsWith('::ffff:10.') ||
      norm.startsWith('::ffff:169.254.') ||
      norm.startsWith('::ffff:192.168.')
    );
  }
  return true;
}

export async function assertSafePublicUrl(rawUrl: string): Promise<URL> {
  const url = new URL(rawUrl);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error('Only http and https protocols are permitted.');
  }
  const records = await dns.lookup(url.hostname, { all: true });
  if (records.length === 0) throw new Error('DNS resolution returned no addresses.');
  for (const rec of records) {
    if (isBlockedIp(rec.address)) {
      throw new Error(`Blocked non-public IP address: ${rec.address}`);
    }
  }
  return url;
}
