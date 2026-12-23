// 2F 굿즈 추가 안 앵글 잡기 페이지. node angle-goods.mjs [port=5215]
// 저장: angles.json(자동) · 「이 앵글로 확정」 → angles-done.json
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
const W = path.dirname(fileURLToPath(import.meta.url)), S = path.join(W, 'site'), PORT = +process.argv[2] || 5215;
const layout = () => { const r = createRequire(import.meta.url), f = path.join(S, 'layout.js'); delete r.cache[f]; r(f); return globalThis.GL; };
const cut = (id, title, p, t, fov) => { const dx = t[0] - p[0], dy = t[1] - p[1]; return { id, title, x: p[0], y: p[1], h: p[2], a: Math.atan2(dy, dx), tilt: (t[2] - p[2]) / Math.hypot(dx, dy), fov, keep: true }; };
// 처음 놓아 두는 카메라(제안) — [u, v, 높이] → 보는 점
const CUTS = [
  cut('g_all', '전경', [33.2, 7.0, 1.55], [17.0, 4.6, 1.15], 66),
  cut('g_wall', '전시벽 · 인포데스크', [20.1, 7.9, 1.5], [16.5, 3.6, 1.2], 64),
  cut('g_make', '작업대 · 장비존', [26.2, 8.3, 1.55], [36.5, 4.9, 1.05], 66),
  cut('g_out', '복도에서 본 폴딩도어', [36.8, 11.2, 1.55], [27.5, 5.2, 1.15], 70),
  cut('g_photo', '포토존 · 이용 안내', [40.6, 5.6, 1.5], [47.0, 2.9, 1.2], 66),
];
const VIEW = { x0: 15.2, x1: 50.1, y0: -0.9, y1: 12.0, s: 46 };
const plan = () => {
  const L = layout(), X = (u) => ((u - VIEW.x0) * VIEW.s).toFixed(1), Y = (v) => ((VIEW.y1 - v) * VIEW.s).toFixed(1), o = [];
  const R = ([a, b, c, d], st) => o.push(`<rect x="${X(a)}" y="${Y(d)}" width="${((b - a) * VIEW.s).toFixed(1)}" height="${((d - c) * VIEW.s).toFixed(1)}" ${st}/>`);
  const t = (u, v, s, z = 13, c = '#3a3833') => o.push(`<text x="${X(u)}" y="${Y(v)}" font-size="${z}" font-weight="700" fill="${c}" text-anchor="middle">${s}</text>`);
  R([15.79, 47.0, -0.5, 9.17], 'fill="#fff"'); R([15.79, 49.7, 9.17, 11.6], 'fill="#f0ede6"');
  const seg = JSON.parse(fs.readFileSync(path.join(W, 'slice.json'), 'utf8')).filter((q) => (/wall|struct|frame/.test(q[4]) || !q[4]) && !(Math.max(q[1], q[3]) > 7.3 && Math.max(q[1], q[3]) < 9.45 && Math.min(q[0], q[2]) > 16.1 && Math.max(q[0], q[2]) < 46.9));
  o.push(`<path d="${seg.map((q) => `M${X(q[0])} ${Y(q[1])}L${X(q[2])} ${Y(q[3])}`).join('')}" stroke="#4a4741" stroke-width="1.3" fill="none"/>`);
  const F = 'fill="#efe6d2" stroke="#6f6b62" stroke-width="1.2"', w = L.peg; R([w.u0, w.u0 + .07, w.v0, w.v0 + w.n * w.bay], F); R([L.back.u0, L.back.u1, L.back.v0, L.back.v1], F); R([L.guide.u - .05, L.guide.u, L.guide.v0, L.guide.v1], F);
  for (const b of [[23.4, 24.0, 3.65, 4.25], [31.35, 31.84, 3.72, 4.18], [31.4, 31.79, 7.72, 8.08], [39.27, 39.72, 7.72, 8.08]]) R(b, 'fill="#d9d5cc" stroke="#4a4741" stroke-width="1.3"');
  R([16.0, 47.0, 9.13, 9.21], 'fill="#8fa9bd"'); R([46.95, 47.1, 4.27, 6.45], 'fill="#4a4741"'); R([46.95, 47.1, 7.35, 9.19], 'fill="#4a4741"'); R([47.1, 49.7, 9.04, 9.19], 'fill="#4a4741"');
  t(16.9, 9.45, '전시벽', 13); t(48.4, 8.75, '창고'); t(31.5, 9.45, '폴딩도어'); t(28, 10.9, '복도', 15, '#8a8578');
  return `<svg>${o.join('')}</svg>`;
};
// 가구가 겹치면 안 되는 곳(벽 · 기둥 · 창)
const FIX = [[23.4, 24.0, 3.65, 4.25], [31.35, 31.84, 3.72, 4.18], [31.4, 31.79, 7.72, 8.08], [39.27, 39.72, 7.72, 8.08], [23.36, 24.02, -.5, .42], [27.34, 28.0, -.5, .42], [31.28, 31.94, -.5, .42], [39.2, 39.86, -.5, .42], [28.2, 31.07, -.5, 2.0], [46.95, 47.1, 4.27, 6.45], [46.95, 47.1, 7.35, 9.19], [14, 16.16, -2, 10], [14, 50, -2, -.42], [14, 50, 9.1, 10], [46.95, 50, -2, 4.3], [49.68, 51, -2, 10]];
const PLACE = path.join(W, 'place.json'), place = () => { try { return JSON.parse(fs.readFileSync(PLACE, 'utf8')); } catch { return {}; } };
const page = () => { let saved = null; try { saved = JSON.parse(fs.readFileSync(path.join(W, 'angles.json'), 'utf8')); } catch { /* 처음 */ }
  return fs.readFileSync(path.join(W, 'angle-goods.html'), 'utf8').replace('/*DATA*/', () => `const CUTS=${JSON.stringify(CUTS)},VIEW=${JSON.stringify(VIEW)},SAVED=${JSON.stringify(saved)},ITEMS=${JSON.stringify(layout().items)},FIX=${JSON.stringify(FIX)},PLACE0=${JSON.stringify(place())};`).replace('<!--PLAN-->', plan); };
const TYPE = { '.js': 'text/javascript; charset=utf-8', '.html': 'text/html; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png' };
http.createServer((q, r) => {
  const u = new URL(q.url, 'http://x'), send = (t, b) => { r.writeHead(200, { 'content-type': t, 'cache-control': 'no-store' }); r.end(b); };
  if (q.method === 'POST' && (u.pathname === '/save' || u.pathname === '/done')) { const b = []; q.on('data', (c) => b.push(c)); q.on('end', () => {
    try { const o = JSON.parse(Buffer.concat(b).toString('utf8')), j = JSON.stringify(o, null, 1); if (o.place) fs.writeFileSync(PLACE, JSON.stringify(o.place, null, 1)); fs.writeFileSync(path.join(W, 'angles.json'), j); if (u.pathname === '/done') fs.writeFileSync(path.join(W, 'angles-done.json'), j); send('application/json', '{"ok":true}'); } catch { r.writeHead(400); r.end(); } }); return; }
  if (u.pathname === '/') return send(TYPE['.html'], page());
  if (u.pathname === '/place.js') return send(TYPE['.js'], 'window.PLACE=' + JSON.stringify(place()));
  const f = path.normalize(path.join(S, u.pathname === '/view' ? 'goods.html' : decodeURIComponent(u.pathname)));
  if (f.startsWith(S + path.sep) && fs.existsSync(f) && fs.statSync(f).isFile()) return send(TYPE[path.extname(f)] || 'application/octet-stream', fs.readFileSync(f));
  r.writeHead(404); r.end();
}).listen(PORT, '127.0.0.1', () => console.log('앵글 잡기 http://localhost:' + PORT));
