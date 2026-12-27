/*
 * Shows the finished website from dist/ on this computer.
 *   npm run serve            http://localhost:8080
 *   PORT=9000 npm run serve
 */
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';
import { createGzip } from 'node:zlib';

const root = resolve(process.env.DIST ?? 'dist');
const port = Number(process.env.PORT ?? 8080);
const base = (process.env.BASE_PATH ?? '').replace(/\/$/, '');
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.webp': 'image/webp',
  '.wasm': 'application/wasm',
};

if (!existsSync(join(root, 'index.html'))) {
  console.error('There is no finished website yet. Run "npm run build:web" first.');
  process.exit(1);
}

createServer((req, res) => {
  let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (base && path.startsWith(base)) path = path.slice(base.length) || '/';
  let file = join(root, normalize(path));
  if (!file.startsWith(root) || !existsSync(file) || statSync(file).isDirectory()) {
    // Pages inside the app have no file of their own. Missing files with an extension are real mistakes.
    if (extname(path) && !path.includes(':')) return void res.writeHead(404).end('Not found');
    file = join(root, 'index.html');
  }
  const type = TYPES[extname(file)] ?? 'application/octet-stream';
  const zip = /text|json|javascript|font/.test(type) && /gzip/.test(req.headers['accept-encoding'] ?? '');
  res.writeHead(200, { 'content-type': type, 'cache-control': 'no-cache', ...(zip && { 'content-encoding': 'gzip' }) });
  const stream = createReadStream(file);
  (zip ? stream.pipe(createGzip()) : stream).pipe(res);
}).listen(port, () => console.log(`Open http://localhost:${port}${base}`));
