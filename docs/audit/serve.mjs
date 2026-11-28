// node docs/audit/serve.mjs [port=8830]  : production-like static server for measurements (gzip for text, long cache for assets, clean URLs).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const root = path.resolve('site'), port = +(process.argv[2] || 8830);
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'application/javascript', '.json': 'application/json', '.xml': 'application/xml', '.txt': 'text/plain', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.avif': 'image/avif', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.woff2': 'font/woff2' };
const gz = new Map();
http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); let f = path.join(root, p);
  if (!f.startsWith(root)) { res.writeHead(403).end(); return; }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  let status = 200; if (!fs.existsSync(f)) { f = path.join(root, '404.html'); status = 404; }
  const ext = path.extname(f), type = mime[ext] || 'application/octet-stream';
  const h = { 'Content-Type': type, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=31536000, immutable' };
  let body = fs.readFileSync(f);
  if (['.html', '.css', '.js', '.json', '.xml', '.svg', '.txt'].includes(ext) && /gzip/.test(req.headers['accept-encoding'] || '')) {
    if (!gz.has(f + body.length)) gz.set(f + body.length, zlib.gzipSync(body, { level: 9 })); body = gz.get(f + body.length); h['Content-Encoding'] = 'gzip';
  }
  h['Content-Length'] = body.length; res.writeHead(status, h); res.end(body);
}).listen(port, () => console.log('serving site on', port));
