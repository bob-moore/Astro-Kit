import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { gzipSync } from 'node:zlib';
const DIST = process.argv[2], PORT = +process.argv[3];
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json', '.txt': 'text/plain', '.xml': 'application/xml' };
createServer(async (q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; try { const b = await readFile(join(DIST, p)); const type = T[extname(p)] ?? 'application/octet-stream'; const text = /html|javascript|css|svg|json|xml|text/.test(type); const h = { 'content-type': type, 'cache-control': 'public, max-age=31536000' }; if (text && /gzip/.test(q.headers['accept-encoding'] || '')) { const z = gzipSync(b); r.writeHead(200, { ...h, 'content-encoding': 'gzip' }); r.end(z); } else { r.writeHead(200, h); r.end(b); } } catch { r.writeHead(404).end('nf'); } }).listen(PORT);
