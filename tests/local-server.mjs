// A small stand-in for Vercel: runs middleware.js on each request, follows
// its rewrite, and serves files from the repository. Used by the tests and
// for trying the routing locally:  npm run serve, then
//   curl -A "GPTBot/1.1" localhost:4321/
//   curl -H "Accept: text/markdown" localhost:4321/

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';
import middleware, { config } from '../middleware.js';
import { ROOT } from '../scripts/lib.mjs';

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

export async function handle(request) {
  let url = new URL(request.url);
  let version = 'human';
  if (config.matcher.includes(url.pathname)) {
    const res = await middleware(request);
    const to = res?.headers.get('x-middleware-rewrite');
    if (to) { url = new URL(to); version = res.headers.get('x-site-version'); }
  }
  let path = url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname;
  path = normalize(path).replace(/^(\.\.[/\\])+/, '');
  try {
    const body = await readFile(join(ROOT, path));
    return new Response(body, { status: 200, headers: {
      'content-type': TYPES[extname(path)] || 'application/octet-stream',
      'vary': 'Accept, User-Agent', 'x-site-version': version,
    } });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const port = Number(process.env.PORT || 4321);
  createServer(async (req, res) => {
    const r = await handle(new Request(`http://localhost:${port}${req.url}`, { headers: req.headers }));
    res.writeHead(r.status, Object.fromEntries(r.headers));
    res.end(Buffer.from(await r.arrayBuffer()));
  }).listen(port, () => console.log(`http://localhost:${port}`));
}
