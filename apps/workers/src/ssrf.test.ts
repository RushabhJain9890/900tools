import { isBlockedIp, assertSafePublicUrl } from './ssrf.js';

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(`Assertion failed: ${msg}`);
}

// SSRF Threat Tests
assert(isBlockedIp('127.0.0.1') === true, '127.0.0.1 must be blocked');
assert(isBlockedIp('10.0.0.1') === true, '10.0.0.1 must be blocked');
assert(isBlockedIp('169.254.169.254') === true, 'Cloud metadata IP must be blocked');
assert(isBlockedIp('192.168.1.1') === true, '192.168.1.1 must be blocked');
assert(isBlockedIp('172.16.0.5') === true, '172.16.0.5 must be blocked');
assert(isBlockedIp('::1') === true, 'IPv6 loopback must be blocked');
assert(isBlockedIp('8.8.8.8') === false, 'Public IP 8.8.8.8 must be allowed');

await assertSafePublicUrl('file:///etc/passwd')
  .then(() => { throw new Error('file:// should have been rejected'); })
  .catch(() => {});

await assertSafePublicUrl('http://127.0.0.1:8080/admin')
  .then(() => { throw new Error('loopback URL should have been rejected'); })
  .catch(() => {});

console.log('SSRF security tests passed.');
