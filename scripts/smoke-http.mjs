import { spawn } from 'node:child_process';
import http from 'node:http';

const PORT = 3099;
const proc = spawn('npx', ['next', 'start', '-p', String(PORT)], {
  cwd: 'apps/web',
  shell: true,
  stdio: 'pipe',
});

function request(path, headers = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request({ hostname: '127.0.0.1', port: PORT, path, method: 'GET', headers }, (res) => {
      let body = '';
      res.on('data', (c) => (body += c));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body }));
    });
    req.on('error', reject);
    req.end();
  });
}

async function waitReady() {
  for (let i = 0; i < 30; i++) {
    try {
      const r = await request('/');
      if (r.status === 200) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error('Server did not become ready on port 3099');
}

try {
  await waitReady();
  const routes = ['/', '/tools', '/category/developer', '/collections/india-essentials', '/tool/json-formatter', '/tool/gst-calculator', '/tool/qr-code-generator', '/tool/pdf-merge', '/sitemap.xml', '/robots.txt', '/about', '/privacy', '/admin'];
  for (const r of routes) {
    const res = await request(r);
    if (res.status !== 200) throw new Error(`Route ${r} returned ${res.status}`);
    if (r === '/' && !res.body.includes('600Tools')) throw new Error('Home missing 600Tools');
    if (r === '/' && res.headers['x-frame-options'] !== 'DENY') throw new Error('Missing X-Frame-Options: DENY');
    if (r === '/' && res.headers['x-content-type-options'] !== 'nosniff') throw new Error('Missing nosniff');
    console.log(`PASS ${r} -> 200 OK (${res.body.length} bytes)`);
  }

  // Verify 308 redirect from 600tools.com -> tools.anantgrow.com
  const redir = await request('/tool/json-formatter?a=1', { Host: '600tools.com' });
  if (redir.status !== 308 || redir.headers.location !== 'https://tools.anantgrow.com/tool/json-formatter?a=1') {
    throw new Error(`Expected 308 redirect, got ${redir.status} -> ${redir.headers.location}`);
  }
  console.log(`PASS 308 redirect: 600tools.com -> ${redir.headers.location}`);
} finally {
  proc.kill('SIGTERM');
  process.exit(0);
}
