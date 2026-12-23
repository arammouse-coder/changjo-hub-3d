// 앵글 잡기 페이지 — 평면도에서 카메라를 옮기고 돌린다. node tools/angle1212.mjs [port=5214]
// 저장: work/rev1212/angles.json (자동) · 「이 앵글로 확정」 → work/rev1212/angles-done.json
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), PORT = +process.argv[2] || 5214;
const W = path.join(root, 'work/rev1212'), DOC = path.join(root, 'generated/rev1212/doc'), PLAN = path.join(root, 'generated/rev1212/plan');
const cutsSrc = fs.readFileSync(path.join(root, 'src/rev1212/cuts.js'), 'utf8').replace("'./bare.mjs'", () => JSON.stringify(new URL('../src/rev1212/bare.mjs', import.meta.url).href)); // data: 안에서는 상대 경로를 못 읽는다
const { CUTS } = await import('data:text/javascript;base64,' + Buffer.from(cutsSrc).toString('base64'));
const FL = { B1: -5.4, F1: 0 };
const conv = (id, title, p, t, fov) => { // three 좌표 → 모델 좌표 상태
  const fl = id.startsWith('b1') ? 'B1' : 'F1', dx = t[0] - p[0], dy = -(t[2] - p[2]), L = Math.hypot(dx, dy);
  return { id, fl, title: title.replace(/^(B1|1F) /, ''), x: p[0], y: -p[2], h: p[1] - FL[fl], a: Math.atan2(dy, dx), tilt: (t[1] - p[1]) / L, fov, keep: true };
};
const M = (id, p, t, fov) => conv(id, '', [p[0], FL[id.startsWith('b1') ? 'B1' : 'F1'] + p[2], -p[1]], [t[0], FL[id.startsWith('b1') ? 'B1' : 'F1'] + t[2], -t[1]], fov); // [x, y, 높이]
const SUG = { // 겹치는 컷의 추천 앵글 — drop 은 「빼도 되는 컷」
  f1_entry: M('f1_entry', [22.9, 31.0, 1.55], [12, 31.2, 1.2], 66), f1_hall_w: 'drop', f1_videobar: 'drop', f1_bar_diag: 'drop',
  f1_digital: M('f1_digital', [10.8, 34.4, 1.55], [17.2, 29.6, 1.1], 64), f1_curation: M('f1_curation', [17.4, 31.0, 1.5], [21.6, 35.2, 1.15], 60),
  f1_table: M('f1_table', [12.6, 34.5, 1.55], [8.6, 29.4, 0.7], 60), f1_stair: M('f1_stair', [9.0, 34.8, 1.6], [4.6, 33.7, -0.4], 70),
  f1_window: M('f1_window', [11.4, 19.3, 1.55], [8.0, 14.4, 0.8], 64), f1_winrow: M('f1_winrow', [3.0, 14.3, 1.5], [10.5, 11.7, 0.9], 66),
  b1_north: M('b1_north', [9.4, 33.5, 1.45], [14.2, 35.7, 0.9], 64), b1_hall: 'drop',
};
const NEW = [
  { ...M('f1_stair_light', [8.1, 28.5, 2.2], [2.6, 33.2, -1.4], 78), title: '계단실 — 색이 드는 통창 (새 컷)', isNew: true },
  { ...M('b1_stair_up', [9.6, 32.9, 1.5], [4.6, 34.9, 1.7], 70), title: 'B1 에서 올려다본 계단 · 바닥 선 (새 컷)', isNew: true },
];
const cuts = [...CUTS.filter((c) => c.pos && !/_s[123]$/.test(c.id)).map((c) => conv(c.id, c.title, c.pos, c.target, c.fov)), ...NEW];
const VIEW = { B1: { x0: -1.4, x1: 24.6, y0: 26.5, y1: 37.0, s: 72 }, F1: { x0: -1.4, x1: 24.9, y0: 10.5, y1: 36.9, s: 50 } };
const page = () => {
  let saved = null; try { saved = JSON.parse(fs.readFileSync(path.join(W, 'angles.json'), 'utf8')); } catch { /* 처음 */ }
  const svg = (lv) => fs.readFileSync(path.join(PLAN, `plan-${lv}.svg`), 'utf8');
  return fs.readFileSync(path.join(root, 'tools/angle1212.html'), 'utf8')
    .replace('/*DATA*/', () => `const CUTS=${JSON.stringify(cuts)},SUG=${JSON.stringify(SUG)},VIEW=${JSON.stringify(VIEW)},SAVED=${JSON.stringify(saved)};`)
    .replace('<!--B1-->', () => svg('B1')).replace('<!--F1-->', () => svg('F1'));
};
http.createServer((q, r) => {
  const u = new URL(q.url, 'http://x'), send = (t, b) => { r.writeHead(200, { 'content-type': t, 'cache-control': 'no-store' }); r.end(b); };
  if (q.method === 'POST' && (u.pathname === '/save' || u.pathname === '/done')) {
    const b = []; q.on('data', (c) => b.push(c)); q.on('end', () => {
      try { const j = JSON.stringify(JSON.parse(Buffer.concat(b).toString('utf8')), null, 1); fs.writeFileSync(path.join(W, 'angles.json'), j); if (u.pathname === '/done') fs.writeFileSync(path.join(W, 'angles-done.json'), j); send('application/json', '{"ok":true}'); }
      catch { r.writeHead(400); r.end(); }
    }); return;
  }
  if (u.pathname === '/') return send('text/html; charset=utf-8', page());
  if (u.pathname === '/view') return send('text/html; charset=utf-8', fs.readFileSync(path.join(DOC, '상상케이브_컬쳐고멧_3D_10차.html')));
  const m = u.pathname.match(/^\/img\/([a-z0-9_]+)\.jpg$/i), f = m && path.join(DOC, 'img', m[1] + '_img.jpg');
  if (f && fs.existsSync(f)) return send('image/jpeg', fs.readFileSync(f));
  r.writeHead(404); r.end();
}).listen(PORT, '127.0.0.1', () => console.log('앵글 잡기 http://localhost:' + PORT));
