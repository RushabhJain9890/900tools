import http from 'node:http';
import { assertSafePublicUrl } from './ssrf.js';

const PORT = Number(process.env.WORKER_PORT ?? 4100);

const server = http.createServer(async (req, res) => {
  if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, service: '600tools-worker' }));
    return;
  }

  if (req.url?.startsWith('/probe?url=')) {
    const target = decodeURIComponent(req.url.slice('/probe?url='.length));
    try {
      const safeUrl = await assertSafePublicUrl(target);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, validatedHost: safeUrl.hostname }));
    } catch (e) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: false, error: (e as Error).message }));
    }
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found' }));
});

server.listen(PORT, () => {
  console.log(`600Tools worker listening on port ${PORT}`);
});
