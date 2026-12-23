// 평면 배치도 만들기 (골조 단면선 + 배치 데이터 → SVG · HTML · PNG)
// 사용: node tools/plan1212.mjs          → generated/rev1212/plan/ 에 plan-B1.svg · plan-F1.svg · index.html · PNG
//       node tools/plan1212.mjs raw      → 좌표 눈금만 얹은 골조 단면 (배치 전 확인용)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const RAW = process.argv[2] === 'raw';
const sec = JSON.parse(fs.readFileSync(path.join(root, 'work', 'rev1212', 'section.json'), 'utf8'));
const outDir = path.join(root, 'generated', 'rev1212', 'plan');
fs.mkdirSync(outDir, { recursive: true });
const data = RAW ? null : await import(pathToFileURL(path.join(root, 'src', 'rev1212', 'plan-data.mjs')).href + '?t=' + Date.now());

const VIEW = {
  B1: { x0: -1.4, x1: 24.6, y0: 26.5, y1: 37.0, s: 72, title: 'B1 상상케이브 — 평면 배치(안)' },
  F1: { x0: -1.4, x1: 24.9, y0: 10.5, y1: 36.9, s: 50, title: '1F 컬쳐고멧 — 평면 배치(안)' },
};
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const escA = (t) => esc(t).replace(/"/g, '&quot;');
const f = (n) => (+n).toFixed(1);

function planSvg(lv, { legendNumbers = true } = {}) {
  const V = VIEW[lv], W = (V.x1 - V.x0) * V.s, H = (V.y1 - V.y0) * V.s;
  const X = (x) => (x - V.x0) * V.s, Y = (y) => (V.y1 - y) * V.s, S = (m) => m * V.s;
  const o = [];
  o.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f(W)} ${f(H)}" width="${f(W)}" height="${f(H)}" font-family="Pretendard, 'Malgun Gothic', sans-serif" data-lv="${lv}" data-x0="${V.x0}" data-y1="${V.y1}" data-s="${V.s}">`);
  o.push(`<rect width="100%" height="100%" fill="#fbfaf7"/>`);
  // 모눈 1 m
  const grid = [];
  for (let x = Math.ceil(V.x0); x <= V.x1; x++) grid.push(`M${f(X(x))} 0V${f(H)}`);
  for (let y = Math.ceil(V.y0); y <= V.y1; y++) grid.push(`M0 ${f(Y(y))}H${f(W)}`);
  o.push(`<path d="${grid.join('')}" stroke="#e9e6df" stroke-width="1" fill="none"/>`);
  if (RAW) {
    for (let x = Math.ceil(V.x0); x <= V.x1; x++) o.push(`<text x="${f(X(x))}" y="12" font-size="11" text-anchor="middle" fill="#c33">${x}</text><text x="${f(X(x))}" y="${f(H - 4)}" font-size="11" text-anchor="middle" fill="#c33">${x}</text>`);
    for (let y = Math.ceil(V.y0); y <= V.y1; y++) o.push(`<text x="3" y="${f(Y(y) + 4)}" font-size="11" fill="#c33">${y}</text><text x="${f(W - 3)}" y="${f(Y(y) + 4)}" font-size="11" text-anchor="end" fill="#c33">${y}</text>`);
  }
  const defs = [`<pattern id="hatch-${lv}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="#9a968c" stroke-width="1"/></pattern>`];
  o.push(`<defs>${defs.join('')}</defs>`);

  const E = data ? data[lv] : null;
  const shape = (sh, attrs) => {
    if (sh.rect) { const [x0, y0, x1, y1] = sh.rect; const rx = sh.r ? ` rx="${f(S(sh.r))}"` : ''; return `<rect x="${f(X(Math.min(x0, x1)))}" y="${f(Y(Math.max(y0, y1)))}" width="${f(S(Math.abs(x1 - x0)))}" height="${f(S(Math.abs(y1 - y0)))}"${rx} ${attrs}/>`; }
    if (sh.circle) { const [x, y, r] = sh.circle; return `<circle cx="${f(X(x))}" cy="${f(Y(y))}" r="${f(S(r))}" ${attrs}/>`; }
    if (sh.poly) return `<polygon points="${sh.poly.map(([x, y]) => `${f(X(x))},${f(Y(y))}`).join(' ')}" ${attrs}/>`;
    if (sh.line && sh.wm) return `<polyline points="${sh.line.map(([x, y]) => `${f(X(x))},${f(Y(y))}`).join(' ')}" fill="none" stroke="${sh.color}" stroke-width="${f(S(sh.wm))}" stroke-linejoin="round"/>`;
    if (sh.line) return `<polyline points="${sh.line.map(([x, y]) => `${f(X(x))},${f(Y(y))}`).join(' ')}" ${attrs.replace(/fill="[^"]*"/, 'fill="none"')}/>`;
    if (sh.sector) { // [cx, cy, r0, r1, a0deg, a1deg]
      const [cx, cy, r0, r1, a0, a1] = sh.sector, R = Math.PI / 180;
      const p = (r, a) => `${f(X(cx + r * Math.cos(a * R)))} ${f(Y(cy + r * Math.sin(a * R)))}`;
      const big = Math.abs(a1 - a0) > 180 ? 1 : 0;
      return `<path d="M${p(r1, a0)}A${f(S(r1))} ${f(S(r1))} 0 ${big} 0 ${p(r1, a1)}L${p(r0, a1)}A${f(S(r0))} ${f(S(r0))} 0 ${big} 1 ${p(r0, a0)}Z" ${attrs}/>`;
    }
    if (sh.stadium) { const [x0, y0, x1, y1] = sh.stadium; const r = Math.min(Math.abs(x1 - x0), Math.abs(y1 - y0)) / 2; return `<rect x="${f(X(x0))}" y="${f(Y(y1))}" width="${f(S(x1 - x0))}" height="${f(S(y1 - y0))}" rx="${f(S(r))}" ${attrs}/>`; }
    return '';
  };
  // 구역 바탕
  if (E) for (const z of E.zones || []) o.push(shape(z.shape, `fill="${z.fill}" fill-opacity="${z.op ?? 0.5}" stroke="none"`));
  // 계단 디딤선 (B1: 2.1 m 아래는 실선, 위는 점선 / 1F: 보이드 아래로 보이는 계단)
  {
    const lo = [], hi = [];
    for (const [a, b, c, d, k, h] of sec.stair || []) {
      if (k === 'g') continue;
      const p = `M${f(X(a))} ${f(Y(b))}L${f(X(c))} ${f(Y(d))}`;
      if (lv === 'B1') (h <= -3.3 ? lo : hi).push(p); else lo.push(p);
    }
    o.push(`<path d="${hi.join('')}" stroke="#c9c5ba" stroke-width="0.8" stroke-dasharray="3 3" fill="none"/>`);
    o.push(`<path d="${lo.join('')}" stroke="${lv === 'B1' ? '#8d897f' : '#b5b1a6'}" stroke-width="0.9" fill="none"/>`);
  }
  // 골조 단면
  const seg = { w: [], g: [], s: [] };
  for (const [a, b, c, d, k] of sec[lv]) seg[k].push(`M${f(X(a))} ${f(Y(b))}L${f(X(c))} ${f(Y(d))}`);
  o.push(`<path d="${seg.s.join('')}" stroke="#a9a59b" stroke-width="1" fill="none"/>`);
  o.push(`<path d="${seg.w.join('')}" stroke="#1d1d1f" stroke-width="1.7" fill="none" stroke-linecap="round"/>`);
  o.push(`<path d="${seg.g.join('')}" stroke="#2f8fd8" stroke-width="2.4" fill="none" stroke-linecap="round"/>`);
  for (const c of sec.columns) {
    if (!c.levels.includes(lv)) continue;
    o.push(`<rect x="${f(X(c.x - c.w / 2))}" y="${f(Y(c.y + c.d / 2))}" width="${f(S(c.w))}" height="${f(S(c.d))}" fill="#1d1d1f"/>`);
  }
  if (E) {
    const CAT = data.CAT;
    // 요소
    for (const e of E.items) {
      const c = CAT[e.cat] || CAT.keep;
      const attrs = `fill="${e.fill ?? c.fill}" fill-opacity="${e.op ?? c.op ?? 1}" stroke="${e.stroke ?? c.stroke}" stroke-width="${e.sw ?? 1.3}"${e.dash ? ` stroke-dasharray="${e.dash}"` : ''}`;
      o.push(`<g class="it"${e.no ? ` data-no="${e.no}" data-name="${escA(e.name)}"` : ''}>`);
      for (const sh of e.shapes) o.push(shape(sh, sh.style ? sh.style : attrs));
      o.push('</g>');
    }
    // 빛이 나는 자리
    for (const [x, y] of E.lamps || []) o.push(`<circle cx="${f(X(x))}" cy="${f(Y(y))}" r="${f(S(0.26))}" fill="#ffd24d" fill-opacity="0.28"/><circle cx="${f(X(x))}" cy="${f(Y(y))}" r="${f(Math.max(3, S(0.07)))}" fill="#ffd24d" stroke="#a87b00" stroke-width="0.8"/>`);
    // 치수
    for (const d of E.dims || []) {
      const [x0, y0, x1, y1] = d.at, mx = (X(x0) + X(x1)) / 2, my = (Y(y0) + Y(y1)) / 2;
      o.push(`<line x1="${f(X(x0))}" y1="${f(Y(y0))}" x2="${f(X(x1))}" y2="${f(Y(y1))}" stroke="#d2321e" stroke-width="1.4" marker-start="url(#tick)" marker-end="url(#tick)"/>`);
      const horiz = Math.abs(X(x1) - X(x0)) > Math.abs(Y(y1) - Y(y0));
      for (const [px, py] of [[X(x0), Y(y0)], [X(x1), Y(y1)]]) o.push(horiz ? `<line x1="${f(px)}" y1="${f(py - 5)}" x2="${f(px)}" y2="${f(py + 5)}" stroke="#d2321e" stroke-width="1.4"/>` : `<line x1="${f(px - 5)}" y1="${f(py)}" x2="${f(px + 5)}" y2="${f(py)}" stroke="#d2321e" stroke-width="1.4"/>`);
      const [ox, oy] = d.off || (horiz ? [0, -7] : [8, 4]);
      o.push(`<text x="${f(mx + ox)}" y="${f(my + oy)}" font-size="${d.fs || 12.5}" font-weight="700" fill="#d2321e" text-anchor="${horiz ? 'middle' : 'start'}" paint-order="stroke" stroke="#fbfaf7" stroke-width="3.5">${esc(d.t)}</text>`);
    }
    // 글자 (구역 이름 등)
    for (const t of E.texts || []) o.push(`<text x="${f(X(t.at[0]))}" y="${f(Y(t.at[1]))}" font-size="${t.fs || 13}" font-weight="${t.w || 700}" fill="${t.fill || '#16161a'}" text-anchor="${t.anchor || 'middle'}" paint-order="stroke" stroke="#fbfaf7" stroke-width="${t.halo ?? 4}"${t.rot ? ` transform="rotate(${t.rot} ${f(X(t.at[0]))} ${f(Y(t.at[1]))})"` : ''}${t.ls ? ` letter-spacing="${t.ls}"` : ''}>${esc(t.t)}</text>`);
    // 번호표
    if (legendNumbers) for (const e of E.items) {
      if (!e.no || !e.tag) continue;
      const c = CAT[e.cat] || CAT.keep, [tx, ty] = e.tag;
      if (e.lead) o.push(`<line x1="${f(X(tx))}" y1="${f(Y(ty))}" x2="${f(X(e.lead[0]))}" y2="${f(Y(e.lead[1]))}" stroke="#16161a" stroke-width="0.9"/>`);
      o.push(`<g class="tg" data-no="${e.no}" data-name="${escA(e.name)}" data-x="${tx.toFixed(2)}" data-y="${ty.toFixed(2)}">`);
      o.push(`<circle cx="${f(X(tx))}" cy="${f(Y(ty))}" r="10.5" fill="${c.tag}" stroke="#fff" stroke-width="1.8"/>`);
      o.push(`<text x="${f(X(tx))}" y="${f(Y(ty) + 4.2)}" font-size="11.5" font-weight="800" fill="#fff" text-anchor="middle">${e.no}</text></g>`);
    }
    // 방위 · 축척
    const [nx, ny] = E.north ? [X(E.north[0]), Y(E.north[1])] : [W - 40, 52];
    o.push(`<path d="M${nx} ${ny - 30}L${nx - 10} ${ny}L${nx} ${ny - 7}L${nx + 10} ${ny}Z" fill="#16161a"/><text x="${nx}" y="${ny + 16}" font-size="13" font-weight="800" text-anchor="middle">N</text>`);
    const sx = W - 60 - S(5), sy = H - 22;
    o.push(`<rect x="${f(sx)}" y="${f(sy - 6)}" width="${f(S(5))}" height="6" fill="#16161a"/><text x="${f(sx)}" y="${f(sy + 14)}" font-size="11">0</text><text x="${f(sx + S(5))}" y="${f(sy + 14)}" font-size="11" text-anchor="middle">5 m</text><text x="${f(sx - 8)}" y="${f(sy)}" font-size="11" text-anchor="end" fill="#666">모눈 한 칸 = 1 m</text>`);
  }
  o.push('</svg>');
  return o.join('\n');
}

const shots = [];
if (RAW) {
  for (const lv of ['B1', 'F1']) { const p = path.join(outDir, `raw-${lv}.html`); fs.writeFileSync(p, `<body style="margin:0">${planSvg(lv)}</body>`); shots.push([p, path.join(outDir, `raw-${lv}.png`), VIEW[lv]]); }
} else {
  for (const lv of ['B1', 'F1']) fs.writeFileSync(path.join(outDir, `plan-${lv}.svg`), planSvg(lv));
  // 검토 모드(평면에 표시 → 복사)를 시트 끝에 붙인다
  const review = fs.readFileSync(path.join(root, 'tools', 'plan1212-review.html'), 'utf8');
  const html = data.sheet({ B1: planSvg('B1'), F1: planSvg('F1') }).replace('</body>', () => review + '\n</body>');
  fs.writeFileSync(path.join(outDir, 'index.html'), html);
  for (const lv of ['B1', 'F1']) { const p = path.join(outDir, `_png-${lv}.html`); fs.writeFileSync(p, `<body style="margin:0">${planSvg(lv)}</body>`); shots.push([p, path.join(outDir, `plan-${lv}.png`), VIEW[lv]]); }
}
const browser = await puppeteer.launch({ executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', headless: 'new', args: ['--no-sandbox'] });
const page = await browser.newPage();
for (const [src, out, V] of shots) {
  const w = Math.round((V.x1 - V.x0) * V.s), h = Math.round((V.y1 - V.y0) * V.s);
  await page.setViewport({ width: w, height: h, deviceScaleFactor: RAW ? 1 : 1.5 });
  await page.goto(pathToFileURL(src).href, { waitUntil: 'load' });
  await page.screenshot({ path: out });
  console.log('saved', out, w + '×' + h);
  if (!RAW) fs.unlinkSync(src);
}
await browser.close();
