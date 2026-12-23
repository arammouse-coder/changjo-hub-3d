import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const R = path.resolve('share'), MT = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8' };
http.createServer((q, s) => { const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(R, u === '/' ? 'index.html' : u); if (!f.startsWith(R)) { s.writeHead(403); return s.end(); }
  fs.readFile(f, (e, d) => { s.writeHead(e ? 404 : 200, { 'content-type': MT[path.extname(f)] || 'application/octet-stream' }); s.end(e ? '' : d); }); }).listen(5217, '127.0.0.1', () => console.log('share http://localhost:5217/'));
