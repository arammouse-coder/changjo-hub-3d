// rev1212 — 1F 컬쳐고멧 「FOOD FOR THOUGHT」 (1차: 자리 · 크기 · 색이 맞는 덩어리)
// 위치는 plan-data.mjs F1.items 를 그대로 읽는다. three: X = x, Z = −y, 1F FL 0
import * as THREE from 'three';
import { glow, add, box, rbox, cyl, planExtrude, sectorShape, rad, books, canvasTex, polyShape, std } from './kit.js';
import { F1, EAST, WIN14 } from './plan-data.mjs';
import { buildFacade } from './facade.js';
import { BARE, BAR_MOVE, WELLS } from './bare.mjs';
import { buildArchF1, NOBAR } from './arch1f.js';
import { buildBar2 } from './bar2.js';
import { buildBlock1215, M1215 } from './block1215.js';
import { M, stadium, stadiumShape, rrShape, slab, sweep, pipe, rnd, mtx, coverMesh, bookColor, CELL, TX, soft, padSweep, waveLoop, openBook, boxesGeo } from './f1-parts.js';

const item = (no) => F1.items.find((e) => e.no === no);
const shapes = (no, key) => item(no).shapes.filter((s) => s[key]).map((s) => s[key]);
const lampsIn = (x0, y0, x1, y1) => F1.lamps.filter(([x, y]) => x >= x0 && x <= x1 && y >= y0 && y <= y1);
const hexOf = (style) => parseInt(/fill="#([0-9a-f]{6})"/i.exec(style)[1], 16);
const rrOf = (poly) => { const [a, b, , d] = poly; return { x: poly.reduce((s, p) => s + p[0], 0) / 4, y: poly.reduce((s, p) => s + p[1], 0) / 4, w: Math.hypot(b[0] - a[0], b[1] - a[1]), h: Math.hypot(d[0] - a[0], d[1] - a[1]), a: Math.atan2(b[1] - a[1], b[0] - a[0]) }; };

export function buildF1(scene, info) {
  let g = new THREE.Group(); g.name = 'F1Interior'; scene.add(g); const base = g;
  const blockers = [], glows = [], lights = [];
  const lamp = (color, base, under = 0x000000) => { const m = glow(color, base, under); glows.push({ mat: m, base, kind: 'lamp' }); return m; };
  const block = (x0, y0, x1, y1) => blockers.push({ x0, x1, z0: -y1, z1: -y0 });
  const rbx = (x0, y0, x1, y1, h0, h1, mat) => box(g, x1 - x0, h1 - h0, y1 - y0, mat, (x0 + x1) / 2, (h0 + h1) / 2, -(y0 + y1) / 2);
  const opal = lamp(0xfff1dc, 1.05, 0xf4efe6);   // 1.8 은 공 꼴이 번져 사라짐 → 공 윤곽이 남는 세기
  const globe = (x, y, h, r = 0.08) => { cyl(g, r * 0.45, 0.05, M.brass(), x, h + 0.025, -y, 16); add(g, new THREE.SphereGeometry(r, 24, 16), opal, x, h + 0.05 + r, -y, false); };
  // 책 · 표지 (한 번에 그린다)
  const R = rnd(1212), bookItems = [], covers = [];
  // 검토 14차: 표지 = 종이 한 장이 아니라 두께 t 의 양장본. n = 표지가 보는 쪽, back = 뒤표지도 붙임, cell = 표지 고정
  const cover = (x, h, y, w, hh, ry, rx = -0.12, { t = 0.02, cell = null, back = false } = {}) => {
    const c = cell ?? Math.floor(R() * 16), m = mtx(x, h + hh / 2, -y, ry, rx), k = t / 2 + 0.001;
    const n = [Math.cos(rx) * Math.sin(ry), -Math.sin(rx), Math.cos(rx) * Math.cos(ry)];
    covers.push({ m, w, h: hh, cell: c });
    if (back) covers.push({ m: m.clone().multiply(mtx(0, 0, -2 * k, Math.PI)), w, h: hh, cell: c });
    bookItems.push({ x: x - n[0] * k, y: h + hh / 2 - n[1] * k, z: -y - n[2] * k, w, h: hh, d: t, ry, rx, color: CELL[c] });
  };
  // 눕힌 책 더미 n 권 (아래가 크다) — 윗면 높이를 돌려준다
  const pile = (x, h, y, n, w = 0.2, ry = 0) => { for (let i = 0; i < n; i++) { const th = 0.024 + R() * 0.016; bookItems.push({ x, y: h + th / 2, z: -y, w: w - i * 0.012, h: th, d: (w - i * 0.012) * 0.74, ry: ry + (R() - 0.5) * 0.3, color: CELL[[1, 4, 5, 7, 11, 13, 8, 3][Math.floor(R() * 8)]] }); h += th; } return h; };
  const gaps = (a, c, holes) => { const out = []; let s = a; for (const [p, q] of holes.filter(([p, q]) => q > a && p < c).sort((p, q) => p[0] - q[0])) { if (p > s + 0.05) out.push([s, p]); s = Math.max(s, q); } if (c > s + 0.05) out.push([s, c]); return out; };
  // 크림 빛 사인 면: 캔버스 그림 → 낮은 발광 재질 (글자가 타지 않게)
  const signMat = (w, h, draw, e = 0.32, o = {}) => { const tx = canvasTex(w, h, draw), m = new THREE.MeshPhysicalMaterial({ specularIntensity: 0.1, map: tx, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: e, roughness: 0.9, ...o }); glows.push({ mat: m, base: e, kind: 'lamp' }); return m; };
  const BOLD = (px) => `700 ${px}px Helvetica, Arial, sans-serif`;
  const face = (cs, sn) => Math.atan2(cs, -sn);   // 모델 방향 (cs, sn) 을 보는 ry
  // 앞보기 표지 한 줄 (x 방향) — face = −1 남쪽(+z)을 봄, +1 북쪽을 봄. yf: 표지 면 y
  const coverRowX = (x0, x1, yf, h, hMax, face, skip = []) => {
    let x = x0 + 0.03 + R() * 0.04;
    while (x < x1 - 0.2) {
      const w = 0.17 + R() * 0.08, hh = Math.min(hMax, w * (1.2 + R() * 0.2));
      if (x + w > x1 - 0.02) break;
      if (!skip.some((s) => Math.abs(s - (x + w / 2)) < 0.18)) cover(x + w / 2, h + 0.004, yf, w, hh, face < 0 ? 0 : Math.PI);
      x += w + 0.04 + R() * 0.08;
    }
  };
  // 앞보기 표지 한 줄 (y 방향) — face = +1 동쪽(+x)을 봄, −1 서쪽을 봄. xf: 표지 면 x
  const coverRowY = (y0, y1, xf, h, hMax, face, skip = []) => {
    let y = y0 + 0.03 + R() * 0.04;
    while (y < y1 - 0.2) {
      const w = 0.17 + R() * 0.08, hh = Math.min(hMax, w * (1.2 + R() * 0.2));
      if (y + w > y1 - 0.02) break;
      if (!skip.some((s) => Math.abs(s - (y + w / 2)) < 0.18)) cover(xf, h + 0.004, y + w / 2, w, hh, face > 0 ? Math.PI / 2 : -Math.PI / 2);
      y += w + 0.04 + R() * 0.08;
    }
  };
  // 책등 한 줄 — x 방향 (s = 책이 들어가는 쪽 y 부호) / y 방향 (s = 들어가는 쪽 x 부호)
  const spineRowX = (x0, x1, yf, h, hMax, dMax, s) => {
    let x = x0 + 0.01;
    while (x < x1 - 0.03) {
      if (R() < 0.05) { x += 0.05 + R() * 0.08; continue; }
      const t = 0.016 + R() * 0.032, bh = Math.min(hMax, 0.17 + R() * 0.14), d = Math.min(dMax, 0.12 + R() * 0.08);
      bookItems.push({ x: x + t / 2, y: h + bh / 2, z: -(yf + s * (d / 2 + 0.008)), w: t, h: bh, d, ry: 0, color: bookColor(R) });
      x += t + 0.0015;
    }
  };
  const spineRowY = (y0, y1, xf, h, hMax, dMax, s) => {
    let y = y0 + 0.01;
    while (y < y1 - 0.03) {
      if (R() < 0.05) { y += 0.05 + R() * 0.08; continue; }
      const t = 0.016 + R() * 0.032, bh = Math.min(hMax, 0.17 + R() * 0.14), d = Math.min(dMax, 0.12 + R() * 0.08);
      bookItems.push({ x: xf + s * (d / 2 + 0.006), y: h + bh / 2, z: -(y + t / 2), w: t, h: bh, d, ry: Math.PI / 2, color: bookColor(R) });
      y += t + 0.0015;
    }
  };

  // ── 비운 층: 바닥 · 천장 · 우물 · 조명 · 디퓨저 · 스프링클러를 설계도면대로 (arch1f.js) ──
  if (BARE) buildArchF1(g, info, glows);
  // ── 바닥: 연마 콘크리트 (L 자 − 계단 보이드) ──
  if (!BARE) {
    const L = info.levels.F1.model, v = info.voids[0];
    const s = new THREE.Shape([[L.x[0], L.y[0]], [L.x[1], L.y[0]], [L.x[1], L.north.y[0]], [L.north.x[1], L.north.y[0]], [L.north.x[1], L.north.y[1]], [L.x[0], L.north.y[1]]].map(([x, y]) => new THREE.Vector2(x, y)));
    s.holes.push(new THREE.Path([[v.minX, -v.maxZ], [v.maxX, -v.maxZ], [v.maxX, -v.minZ], [v.minX, -v.minZ]].map(([x, y]) => new THREE.Vector2(x, y))));
    const fg = new THREE.ShapeGeometry(s); fg.rotateX(-Math.PI / 2);
    add(g, fg, M.floor(), 0, 0.004, 0, false);
  }

  // ── 천장: SKP 평천장(3.5 m) 밑에 매립 직사각 조명판 1,200 × 600 — B1 과 같은 꼴 ──
  // 기둥 칸(x 0 · 7.9 · 15.8 · 23.7)마다 3 열 (칸 서쪽 끝 +1.55, 간격 2.4) × y 12.85 부터 2.0 간격. 남쪽 L 은 유리(17.9) 안쪽만
  if (!BARE) {
    const CH = info.levels.F1.ceiling, PW = 1.2, PD = 0.6, cells = [];
    for (const bx of [0, 7.9, 15.8]) for (let k = 0; k < 3; k++) {
      const x = bx + 1.55 + 2.4 * k;
      for (let y = 12.85; y < 35.5; y += 2.0) if (y >= 27.5 ? x + PW / 2 < 23.6 : x + PW / 2 < 17.75) cells.push([x, y]);
    }
    for (let y = 12.85; y < 27.5; y += 2.0) cells.push([16.85, y]);   // 남쪽 L 동쪽 끝 칸(15.8 ~ 17.9, 폭 2.1)은 가운데 한 열
    if (BARE) { // 우물 자리에는 조명판을 두지 않고, 우물 테두리만 보인다
      const out = cells.filter(([x, y]) => !WELLS.some(([a, b, c, d]) => x + PW / 2 > a && x - PW / 2 < c && y + PD / 2 > b && y - PD / 2 < d)); cells.splice(0, cells.length, ...out);
      const rim = std(0x8f8b83, { roughness: 0.8 }), pan = std(0xf6f3ec, { roughness: 0.9 });
      for (const [a, b, c, d] of WELLS) { rbx(a, b, c, d, CH - 0.012, CH - 0.004, rim); rbx(a + 0.09, b + 0.09, c - 0.09, d - 0.09, CH - 0.02, CH - 0.012, pan); }
    }
    const panelMat = glow(0xfff4e2, 1, 0xdcd7cb); glows.push({ mat: panelMat, base: 1, kind: 'panel' });
    const pg = new THREE.PlaneGeometry(PW, PD); pg.rotateX(Math.PI / 2);
    const tg = new THREE.PlaneGeometry(PW + 0.05, PD + 0.05); tg.rotateX(Math.PI / 2);
    const pim = new THREE.InstancedMesh(pg, panelMat, cells.length), tim = new THREE.InstancedMesh(tg, std(0xbdbab2, { roughness: 0.6, side: THREE.DoubleSide }), cells.length), m4 = new THREE.Matrix4();
    cells.forEach(([x, y], i) => { pim.setMatrixAt(i, m4.makeTranslation(x, CH - 0.012, -y)); tim.setMatrixAt(i, m4.makeTranslation(x, CH - 0.006, -y)); });
    for (const im of [pim, tim]) { im.castShadow = false; im.receiveShadow = false; g.add(im); }
  }

  // ── 비운 층: 콘텐츠바 v2 (bar2.js · work/rev1212/bar-v2/DESIGN.md) + 10차 입구, 나머지는 비운다 ──
  if (BARE) {
    if (!NOBAR) {
      buildBar2(g, { glows, block, cover, pile, bookItems, signMat, BOLD, face, columns: info.columns.filter((c) => c.levels.includes('F1')) });
      buildFacade(g, { cover, pile, lamp, signMat, BOLD, rbx });   // 입구는 10차 룩 그대로
    }
    if (M1215) buildBlock1215(g, glows);
    books(g, bookItems); coverMesh(g, covers);
    const L = (x, y, h, c, i, d, kind) => lights.push({ p: [x, h, -y], c, i, d, kind });
    L(4.0, 13.2, 2.9, 0xfff0dc, 2.2, 14, 'fill'); L(13.5, 13.2, 2.9, 0xfff0dc, 2.2, 14, 'fill'); L(4.0, 21.5, 2.9, 0xfff0dc, 2.2, 14, 'fill'); L(13.5, 21.5, 2.9, 0xfff0dc, 2.2, 14, 'fill'); L(14.0, 31.0, 3.0, 0xfff0dc, 2.4, 14, 'fill');
    for (const [x, y, h] of M1215 ? [[6.3, 17.9, 2.35], [11.2, 17.9, 2.35], [8.735, 13.7, 2.4]] : [[6.3, 16.5, 2.35], [11.2, 16.5, 2.35], [8.735, 14.8, 2.4]]) L(x, y, h, 0xffe2b8, 2.0, 6, 'lamp');
    const lv = info.levels.F1.model, vd = info.voids[0];
    blockers.push({ x0: vd.minX, x1: vd.maxX, z0: vd.minZ, z1: vd.maxZ }); block(lv.x[1], lv.y[0] - 5, lv.north.x[1] + 5, lv.north.y[0]);
    for (const c of info.columns) if (c.levels.includes('F1')) block(c.x - c.w / 2, c.y - c.d / 2, c.x + c.w / 2, c.y + c.d / 2);
    g.traverse((o) => { if (o.isMesh && o.material && o.material.transparent) o.castShadow = false; });
    return { group: g, blockers, glows, lights, bounds: { x0: lv.x[0], x1: lv.north.x[1], z0: -lv.north.y[1], z1: -lv.y[0] } };
  }
  // ── 01 콘텐츠바: 스타디움 고리 (상판 1,050) ──
  const BAR = shapes(1, 'stadium')[0], IN = shapes(1, 'stadium')[1], st = stadium(BAR), dep = IN[1] - BAR[1], TOP = 1.05;
  {
    const pick = shapes(6, 'rect')[0];
    const runs = [[st.east(62), st.north(pick[2])], [st.north(pick[0]), st.L + st.east(-62)]];
    for (const [s0, s1] of runs) {
      add(g, sweep(st, s0, s1, [[0.03, 0.13], [0.03, 0.8], [dep - 0.02, 0.8], [dep - 0.02, 0.13]]), M.steel(), 0, 0, 0);
      add(g, sweep(st, s0, s1, [[0.025, 0.8], [0.025, 1.01], [dep - 0.02, 1.01], [dep - 0.02, 0.8]]), M.red(), 0, 0, 0);
      add(g, sweep(st, s0, s1, [[0, 1.01], [0, TOP], [dep, TOP], [dep, 1.01]]), M.steelTop(), 0, 0, 0);
    }
    // 06 픽업 낮은 상판 760
    const [p0, p1] = [st.north(pick[2]), st.north(pick[0])];
    add(g, sweep(st, p0, p1, [[0.03, 0.13], [0.03, 0.6], [dep - 0.02, 0.6], [dep - 0.02, 0.13]]), M.steel(), 0, 0, 0);
    add(g, sweep(st, p0, p1, [[0.025, 0.6], [0.025, 0.72], [dep - 0.02, 0.72], [dep - 0.02, 0.6]]), M.red(), 0, 0, 0);
    add(g, sweep(st, p0, p1, [[0, 0.72], [0, 0.76], [dep, 0.76], [dep, 0.72]]), M.greySolid(), 0, 0, 0);
    // 걸레받이 빛 (검토 14차): 어두운 굽 · 굽 앞 따뜻한 빛 띠 · 바닥에 번지는 빛 — 고리 전체 한 줄로
    add(g, sweep(st, 0, st.L, [[0.12, 0], [0.12, 0.13], [dep - 0.05, 0.13], [dep - 0.05, 0]]), M.dark(), 0, 0, 0, false);
    add(g, sweep(st, 0, st.L, [[0.116, 0.07], [0.116, 0.128]], { closed: false }), lamp(0xffc98a, 1.5), 0, 0, 0, false);
    const fade = TX.fade().clone(); fade.wrapS = THREE.RepeatWrapping; fade.repeat.set(1, 1 / 0.36); fade.needsUpdate = true;
    const wash = new THREE.MeshBasicMaterial({ color: 0xffc98a, alphaMap: fade, transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide });
    const wm = add(g, sweep(st, 0, st.L, [[-0.24, 0.009], [0.12, 0.009]], { closed: false }), wash, 0, 0, 0, false); wm.receiveShadow = false;
    block(BAR[0], BAR[1], BAR[2], BAR[3]);
  }
  // 10 곡면 유리 쇼케이스 (바 동쪽 끝)
  {
    const s0 = st.east(-62), s1 = st.east(62);
    add(g, sweep(st, s0, s1, [[0.03, 0.13], [0.03, 0.32], [dep - 0.02, 0.32], [dep - 0.02, 0.13]]), M.steel(), 0, 0, 0);
    add(g, sweep(st, s0, s1, [[0.03, 0.32], [0.03, 0.74], [0.045, 0.85], [0.085, 0.94], [0.14, 0.995], [0.2, 1.02]], { closed: false }), M.glass(), 0, 0, 0, false);   // 위가 안으로 굽은 유리
    for (const q of [[[0.026, 0.315], [0.026, 0.335], [0.05, 0.335], [0.05, 0.315]], [[0.185, 1.005], [0.185, 1.03], [0.21, 1.03], [0.21, 1.005]]]) add(g, sweep(st, s0, s1, q), M.charcoal(), 0, 0, 0);   // 가는 검은 테 (아래 · 위)
    for (const dg of [-61.6, 0, 61.6]) { const q = st.at(st.east(dg)), P = (d, h) => [q.x - q.nx * d, h, -(q.y - q.ny * d)]; add(g, pipe([P(0.03, 0.32), P(0.03, 0.74), P(0.085, 0.94), P(0.2, 1.02)], 0.009, { bend: 0.1, radial: 8 }), M.charcoal(), 0, 0, 0); }   // 세로 테 3
    add(g, sweep(st, s0, s1, [[dep - 0.03, 0.32], [dep - 0.03, 1.01]], { closed: false }), M.walnut(), 0, 0, 0);
    add(g, sweep(st, s0, s1, [[0.2, 1.01], [0.2, TOP], [dep, TOP], [dep, 1.01]]), M.steelTop(), 0, 0, 0);
    add(g, sweep(st, s0, s1, [[dep - 0.06, 1.0], [0.22, 1.0]], { closed: false }), lamp(0xffe2b8, 1.4), 0, 0, 0, false);
    for (const h of [0.56, 0.78]) add(g, sweep(st, s0, s1, [[0.05, h], [0.05, h + 0.012], [dep - 0.05, h + 0.012], [dep - 0.05, h]]), M.glass(), 0, 0, 0, false);
    // 검토 14차: 세 단(0.32 · 0.57 · 0.79)에 접시 케이크처럼 놓은 책 — 각도 · 종류 고정
    for (const h of [0.555, 0.775]) add(g, sweep(st, s0, s1, [[0.046, h - 0.004], [0.046, h + 0.016]], { closed: false }), M.steelTop(), 0, 0, 0, false);   // 선반 앞 테
    [[0.32, [-50, -30, -10, 10, 30, 50]], [0.572, [-42, -21, 0, 21, 42]], [0.792, [-50, -30, -10, 10, 30, 50]]].forEach(([h, degs], k) => degs.forEach((dg, i) => {
      const a = rad(dg), cs = Math.cos(a), sn = Math.sin(a), at = (d) => [st.ce + (st.R - d) * cs, st.cy + (st.R - d) * sn];
      if ((i + k) % 2 === 0) { const [x, y] = at(0.22); cyl(g, 0.1, 0.012, M.white(), x, h + 0.03, -y, 32); cyl(g, 0.03, 0.026, M.white(), x, h + 0.013, -y, 16); pile(x, h + 0.036, y, 2 + ((i + k) % 3 === 0 ? 1 : 0), 0.15, face(cs, sn)); }   // 흰 굽 접시 + 책 더미
      else { const [x, y] = at(0.27); cover(x, h + 0.003, y, 0.135, 0.18, face(cs, sn), -0.16, { cell: [1, 4, 5, 7, 13, 11, 10, 15][(i * 3 + k) % 8] }); }              // 표지 세운 책
    }));
    // 「GOURMET」 (고르신 큐레이션 컷): 빨간 관 테 속 빛 원판 7 · 한 글자씩. 동쪽을 본다, 캐노피 밑에 관 2 로 매닮
    const gx = 14.72, gy = st.cy, gh = 1.87, dr = 0.1, W7 = 0.205, hl = W7 * 3 + dr + 0.05, hr = dr + 0.055;
    const gm = signMat(7 * 160, 160, (c, w, h) => { c.fillStyle = '#fff3dc'; c.fillRect(0, 0, w, h); c.fillStyle = '#1c1916'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = BOLD(104); [...'GOURMET'].forEach((ch, i) => c.fillText(ch, i * 160 + 80, 86)); }, 0.42);
    for (let i = 0; i < 7; i++) {
      const y = gy + (i - 3) * W7, dc = cyl(g, dr, 0.05, M.creamTop(), gx, gh, -y, 40, false); dc.rotation.z = Math.PI / 2;
      const cg = new THREE.CircleGeometry(dr - 0.004, 40), uv = cg.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setX(k, (i + uv.getX(k)) / 7);
      add(g, cg, gm, gx + 0.026, gh, -y, false).rotation.y = Math.PI / 2;
    }
    const gp = (dy, dh) => [gx, gh + dh, -(gy + dy)];
    add(g, pipe([gp(0, hr), gp(hl, hr), gp(hl, -hr), gp(-hl, -hr), gp(-hl, hr), gp(0, hr)], 0.018, { bend: 0.13 }), M.red(), 0, 0, 0);
    for (const dy of [-0.5, 0.5]) cyl(g, 0.014, 2.1 - gh - hr, M.red(), gx, (2.1 + gh + hr) / 2, -(gy + dy), 12);
  }
  // 02 바 안 월넛 양면 서가 + 09 포트홀 칸 + 08 주황 라이트박스
  {
    const [x0, y0, x1, y1] = shapes(2, 'rect')[0], P9 = shapes(9, 'rect')[0];
    // 검토 14차: 통짜 덩이 → 진짜 양면 서가 (가운데 등판 · 칸막이 · 선반 5 · 책등 고정)
    const X1 = P9[0], ym = (y0 + y1) / 2, lv = [0.08, 0.48, 0.86, 1.24, 1.62], glowB = lamp(0xffd9a8, 1.0);
    rbx(x0, ym - 0.012, X1, ym + 0.012, 0, 2.0, M.walnutDk()); rbx(x0, y0, X1, y1, 0, 0.08, M.walnut()); rbx(x0, y0, X1, y1, 1.97, 2.0, M.walnut());
    const bays = 6, bw = (X1 - x0) / bays;
    for (let i = 0; i <= bays; i++) { const x = Math.min(X1 - 0.015, Math.max(x0 + 0.015, x0 + bw * i)); rbx(x - 0.015, y0, x + 0.015, y1, 0.08, 1.97, M.walnut()); }
    const boxes8 = item(8).shapes.map((s) => s.line).map(([[a], [b]]) => [a - 0.03, b + 0.03]), gl = lampsIn(x0, y0 + 0.01, X1, y1).map(([x]) => [x - 0.13, x + 0.13]);
    lv.forEach((h, k) => {
      if (k) { rbx(x0, y0, X1, y1, h - 0.022, h, M.walnut()); for (const yy of [y0, y1 - 0.01]) rbx(x0 + 0.03, yy + 0.001, X1 - 0.03, yy + 0.009, h - 0.028, h - 0.022, glowB); }
      const hm = (lv[k + 1] ?? 1.97) - h - 0.05;
      for (let i = 0; i < bays; i++) {
        const p = x0 + bw * i + 0.02, q = x0 + bw * (i + 1) - 0.02;
        for (const [u, w] of gaps(p, q, [...(k === 3 ? [...boxes8, ...gl] : []), ...(k === 4 ? [[10.0, 10.84], ...boxes8] : [])])) spineRowX(u, w, y0 + 0.015, h, hm, 0.15, 1);
        spineRowX(p, q, y1 - 0.015, h, hm, 0.15, -1);
      }
    });
    rbx(P9[0], P9[1], P9[2], P9[3], 0, 2.0, M.walnutDk());
    const nich = lamp(0xffcf8f, 1.1);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) { const c = cyl(g, 0.11, 0.02, nich, P9[0] + (P9[2] - P9[0]) * (i + 0.5) / 3, 0.3 + j * 0.36, -P9[1] + 0.005, 24, false); c.rotation.x = Math.PI / 2;
      const px = P9[0] + (P9[2] - P9[0]) * (i + 0.5) / 3, ph = 0.3 + j * 0.36, tr = add(g, new THREE.TorusGeometry(0.115, 0.01, 10, 32), M.oak(), px, ph, -P9[1] + 0.014, false); tr.receiveShadow = true;
      rbx(px - 0.07, P9[1] - 0.06, px + 0.07, P9[1], ph - 0.085, ph - 0.077, M.oak());                                  // 칸마다 작은 받침 + 책 한 권
      cover(px, ph - 0.077, P9[1] - 0.04, 0.095, 0.135, 0, -0.12, { t: 0.014, cell: [1, 4, 7, 13, 11, 10, 5, 15][(i * 5 + j * 3) % 8] }); }
    for (const [x, y] of lampsIn(x0, y0 + 0.01, P9[0], y1)) globe(x, y0 + 0.1, 1.24);
    // 08 주황 메뉴 라이트박스 (고르신 바 정면 컷): 주황 빛 판 + 검은 글자 장르 · 쪽수 + 가는 줄, 마지막 판 밑에 GOURMET
    const MENU = [[['Essay', '220p'], ['Short Story', '96p'], ['Novel', '384p'], ['Poetry', '120p'], ['Comics', '180p']], [['Webtoon', '150p'], ['Magazine', '64p'], ['Film', '208p'], ['Design', '276p'], ['Cooking', '168p']], [['Art', '240p'], ['Science', '312p'], ['Picture Book', '40p'], ['Travel', '260p']]];
    item(8).shapes.map((s) => s.line).forEach(([[a], [b]], i) => {
      const yy = y0 - 0.03, m = MENU[i % 3];
      rbx(a, yy - 0.03, b, yy + 0.03, 1.16, 1.74, M.walnutDk());
      const mm = signMat(800, 580, (c, w, h) => {
        const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ff9a3c'); gr.addColorStop(0.5, '#ffab58'); gr.addColorStop(1, '#f5802a'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
        c.fillStyle = '#1c1916'; c.textBaseline = 'middle'; c.font = '500 64px Helvetica, Arial, sans-serif';
        m.forEach(([n, pg], j) => { const y = 62 + j * 88; c.textAlign = 'left'; c.fillText(n, 44, y); c.textAlign = 'right'; c.fillText(pg, w - 44, y); c.fillRect(44, y + 40, w - 88, 3); });
        if (i === 2) { c.textAlign = 'center'; c.font = BOLD(136); c.fillText('GOURMET', w / 2, 486, w - 88); }
      }, 0.4);
      add(g, new THREE.PlaneGeometry(b - a - 0.04, 0.54), mm, (a + b) / 2, 1.45, -(yy - 0.032), false);
    });
    { // 주문서 레일: 가는 강관 + 흰 쪽지 14 (자리 고정)
      const [[l0], [l1]] = item(7).shapes.find((s) => s.line).line, ry = y0 - 0.05;
      rbx(l0, ry - 0.008, l1, ry + 0.008, 1.196, 1.212, M.chrome());
      for (let i = 0; i < 14; i++) { const x = l0 + 0.08 + i * ((l1 - l0 - 0.16) / 13), hh = 0.085 + ((i * 5) % 3) * 0.012; rbx(x - 0.034, ry - 0.011, x + 0.034, ry - 0.009, 1.2 - hh, 1.2, M.paper()); for (let j = 0; j < 3; j++) rbx(x - 0.024, ry - 0.0118, x + 0.016, ry - 0.0112, 1.172 - j * 0.02, 1.175 - j * 0.02, M.dark()); }
    }
    // 크림 알약 사인 — 남 「Order Here」 는 빨간 관(x 9.82)에 가리지 않게 동쪽으로 비킴 · 북 「Pick Up Here」 는 관 앞
    const pill = (x, y, h, w, hh, txt, north) => {
      const s = rrShape(-w / 2, -hh / 2, w / 2, hh / 2, hh / 2 - 0.001), gm = new THREE.Group(); gm.position.set(x, h, -y); if (north) gm.rotation.y = Math.PI; g.add(gm);
      add(gm, new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false, curveSegments: 24 }), M.charcoal(), 0, 0, -0.025);
      const pg = new THREE.ShapeGeometry(rrShape(-w / 2 + 0.008, -hh / 2 + 0.008, w / 2 - 0.008, hh / 2 - 0.008, hh / 2 - 0.009), 24), uv = pg.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) / w + 0.5, uv.getY(k) / hh + 0.5);
      add(gm, pg, signMat(1000, Math.round((1000 * hh) / w), (c, W, H) => { c.fillStyle = '#f9edd2'; c.fillRect(0, 0, W, H); c.fillStyle = '#1c1916'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = BOLD(H * 0.58); c.fillText(txt, W / 2, H * 0.53, W * 0.82); }, 0.4), 0, 0, 0.0265, false);
      for (const u of [-w * 0.28, w * 0.28]) cyl(gm, 0.006, 2.1 - h - hh / 2, M.chrome(), u, (2.1 - h + hh / 2) / 2, 0, 10);
    };
    pill(10.42, 22.85, 1.82, 0.74, 0.19, 'Order Here', false);
    pill(9.82, 24.76, 1.82, 0.92, 0.22, 'Pick Up Here', true);
  }
  // 04 버밀리언 강관 포털 3 + 03 메뉴 띠 캐노피
  {
    const C = shapes(3, 'stadium')[0], CI = shapes(3, 'stadium')[1], cs = stadium(C), cw = CI[1] - C[1], H0 = 2.1, H1 = 2.85;
    const lb = new THREE.MeshPhysicalMaterial({ specularIntensity: 0.2, color: 0xeadfc6, emissive: 0xfff1d8, emissiveIntensity: 0.22, roughness: 0.8, side: THREE.DoubleSide });
    glows.push({ mat: lb, base: 0.22, kind: 'lamp' });   // 0.9 는 천장 코브처럼 번져 낮춤
    add(g, sweep(cs, 0, cs.L, [[0, H0], [0, H1], [cw, H1], [cw, H0]]), lb, 0, 0, 0);
    // 검토 14차 (고르신 큐레이션 컷): 극장 간판꼴 — 가로 3 단 · 폭이 제각각인 세로 칸 · 몇 칸에만 낱말 하나. s = 남쪽 직선 서쪽 끝부터 반시계
    // 각 변: [칸 폭 …(m)], {칸 번호: [단(0 위 · 2 아래), 낱말]} — 남 · 동 · 북 · 서 어디서 봐도 3 ~ 4 낱말
    {
      const SIDES = [
        [[0.6, 1.05, 0.85, 1.2, 0.75, 1.1, 0.67, 1.15, 0.5], { 1: [1, 'Starters'], 3: [0, 'Mains'], 5: [2, 'Sides'], 7: [1, 'Desserts'] }],
        [[1.0, 0.55, 1.0, 1.06], { 0: [0, 'Starters'], 2: [0, 'Mains'], 3: [2, 'Sides'] }],
        [[0.7, 1.15, 0.6, 1.2, 0.8, 1.1, 0.72, 1.05, 0.55], { 1: [1, 'Desserts'], 3: [0, 'Specials'], 5: [2, 'To Go'], 7: [1, 'Starters'] }],
        [[1.0, 0.6, 1.0, 1.01], { 0: [2, 'Mains'], 2: [0, 'To Go'], 3: [2, 'Specials'] }],
      ], lens = [cs.Ls, (cs.L - 2 * cs.Ls) / 2, cs.Ls, (cs.L - 2 * cs.Ls) / 2], PM = 420, RW = 106;
      const tex = canvasTex(Math.round(cs.L * PM), RW * 3, (c, w, h) => {
        c.fillStyle = '#f6ead2'; c.fillRect(0, 0, w, h); c.fillStyle = '#161412'; c.textAlign = 'center'; c.textBaseline = 'middle';
        let s = 0;
        SIDES.forEach(([ws, words], k) => {
          const f = lens[k] / ws.reduce((p, q) => p + q, 0);
          ws.forEach((cw0, i) => {
            const x = s * PM, wp = cw0 * f * PM; c.fillRect(x - 3, 0, 6, h);
            if (words[i]) { const [row, word] = words[i], SX = 0.8; c.save(); c.translate(x + wp / 2, RW * (row + 0.5) + 5); c.scale(SX, 1); c.font = BOLD(104); c.fillText(word, 0, 0, (wp * 0.88) / SX); c.restore(); }
            s += cw0 * f;
          });
        });
        for (const y of [RW, RW * 2]) c.fillRect(0, y - 2.5, w, 5);
        c.fillRect(0, 0, w, 5); c.fillRect(0, h - 5, w, 5); c.fillRect(w - 3, 0, 3, h);
      });
      tex.wrapS = THREE.RepeatWrapping; tex.repeat.set(1 / cs.L, 1 / (H1 - H0));
      const tm = new THREE.MeshPhysicalMaterial({ specularIntensity: 0.1, color: 0xf0f0f0, map: tex, emissive: 0xfff1d8, emissiveMap: tex, emissiveIntensity: 0.24, roughness: 0.9, side: THREE.DoubleSide });
      glows.push({ mat: tm, base: 0.24, kind: 'lamp' });
      add(g, sweep(cs, 0, cs.L, [[-0.004, H0], [-0.004, H1]], { closed: false }), tm, 0, 0, 0, false);
    }
    add(g, sweep(cs, 0, cs.L, [[-0.014, H0 - 0.012], [-0.014, H0 + 0.014], [0.03, H0 + 0.014], [0.03, H0 - 0.012]]), M.charcoal(), 0, 0, 0);   // 가는 검은 바깥 테 (아래)
    add(g, sweep(cs, 0, cs.L, [[0.03, H0 - 0.03], [0.03, H0 - 0.001], [cw, H0 - 0.001], [cw, H0 - 0.03]]), M.red(), 0, 0, 0);   // 빨간 밑면
    add(g, sweep(cs, 0, cs.L, [[-0.012, H1 - 0.025], [-0.012, H1 + 0.004], [0.03, H1 + 0.004], [0.03, H1 - 0.025]]), M.charcoal(), 0, 0, 0);
    const pick = shapes(6, 'rect')[0];
    for (const [[x, ya], [, yb]] of item(4).shapes.filter((s) => s.line).map((s) => s.line)) {
      const hb = x > pick[0] && x < pick[2] ? 0.76 : TOP;
      add(g, pipe([[x, TOP, -ya], [x, H0 - 0.04, -ya], [x, H0 - 0.04, -yb], [x, hb, -yb]], 0.04, { bend: 0.22 }), M.red(), 0, 0, 0);
    }
  }
  // 05 버밀리언 스툴 18 · 26 창가 스툴 16 (좌판 750)
  {
    const pts = [...shapes(5, 'circle'), ...shapes(26, 'circle').filter((c) => c[2] < 0.19)]; // 26: r 0.17 = 스툴 (0.2 방석 · 0.25 원탁 제외)
    const seatGeo = new THREE.LatheGeometry([[0, 0], [0.172, 0], [0.18, 0.012], [0.182, 0.028], [0.178, 0.045], [0.164, 0.057], [0.13, 0.063], [0, 0.066]].map(([a, b]) => new THREE.Vector2(a, b)), 40);
    for (const [x, y] of pts) {
      cyl(g, 0.16, 0.02, M.chrome(), x, 0.01, -y, 24);
      cyl(g, 0.026, 0.7, M.chrome(), x, 0.37, -y, 12);
      add(g, seatGeo, M.redVinyl(), x, 0.7, -y); cyl(g, 0.182, 0.028, M.steelTop(), x, 0.687, -y, 40);   // 도톰한 빨간 가죽 방석 + 강철 테
      add(g, new THREE.TorusGeometry(0.13, 0.009, 8, 32), M.chrome(), x, 0.26, -y).rotation.x = Math.PI / 2; for (const t of [0, Math.PI / 2]) box(g, 0.26, 0.01, 0.01, M.chrome(), x, 0.26, -y).rotation.y = t;
    }
  }
  // 07 클로슈 3 (상판 위)
  for (const [x, y, r] of shapes(7, 'circle')) {
    cyl(g, r + 0.02, 0.012, M.white(), x, TOP + 0.012, -y, 40); cyl(g, r * 0.6, 0.008, M.white(), x, TOP + 0.004, -y, 32); pile(x, TOP + 0.018, y, 1, 0.19, 0.2);
    const d = add(g, new THREE.LatheGeometry([[r * 0.95, 0], [r * 0.95, 0.09], [r * 0.86, 0.14], [r * 0.6, 0.175], [0.012, 0.19]].map(([a, b]) => new THREE.Vector2(a, b)), 40), M.glass(), x, TOP + 0.018, -y, false); d.renderOrder = 1;
    add(g, new THREE.SphereGeometry(0.018, 18, 12), M.acryl(), x, TOP + 0.225, -y, false);
  }
  { // 호출 벨 1 + 쪽지 위 책 한 권 (남쪽 카운터 고정 자리)
    const bx = 9.2, by = 22.72; cyl(g, 0.045, 0.012, M.charcoal(), bx, TOP + 0.006, -by, 32);
    const b = add(g, new THREE.SphereGeometry(0.04, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.chrome(), bx, TOP + 0.014, -by); b.scale.y = 0.8; cyl(g, 0.005, 0.02, M.chrome(), bx, TOP + 0.054, -by, 10);
    rbx(10.72, 22.6, 11.0, 22.8, TOP, TOP + 0.002, M.paper()); pile(10.88, TOP + 0.002, 22.7, 1, 0.2, 0.12);
  }

  // ── 12 「Today's Special」 기울인 진열 링 (고르신 큐레이션 컷 그대로, 검토 14차) ──
  // 투명 아크릴 낱장 받침 16 (바깥으로 기욺 · 장마다 책 한 권) + 알루미늄 팔각 틀 · 각 다리 8 + 황동 대 글로브 3 · 밑은 뚫려 기둥이 바닥까지 보인다
  const al = M.alu(), slot = M.dark();
  // T 홈 알루미늄 프로파일 기둥 (한 변 s, 네 면 가운데 어두운 홈)
  const prof = (x, y, h0, h1, s = 0.036) => { rbx(x - s / 2, y - s / 2, x + s / 2, y + s / 2, h0, h1, al); rbx(x - s / 2 - 0.0006, y - 0.004, x + s / 2 + 0.0006, y + 0.004, h0, h1 - 0.004, slot); rbx(x - 0.004, y - s / 2 - 0.0006, x + 0.004, y + s / 2 + 0.0006, h0, h1 - 0.004, slot); };
  {
    const [cx, cy, , r1] = shapes(12, 'sector')[0], RL = 0.64, HL = 0.8, at = (r, dg) => [cx + r * Math.cos(rad(dg)), cy + r * Math.sin(rad(dg))];
    for (let k = 0; k < 8; k++) {                                   // 다리 8 + 팔각 가로대
      const dg = 22.5 + 45 * k, [x, y] = at(RL, dg), [mx, my] = at(RL * Math.cos(rad(22.5)), dg + 22.5);
      const lg = box(g, 0.026, HL, 0.026, al, x, HL / 2, -y); lg.rotation.y = rad(dg);
      cyl(g, 0.018, 0.008, slot, x, 0.004, -y, 16);
      const rl = box(g, 2 * RL * Math.sin(rad(22.5)), 0.026, 0.02, al, mx, HL - 0.013, -my); rl.rotation.y = rad(dg + 22.5 + 90);
    }
    const CE = [4, 13, 5, 1, 11, 10, 7, 12, 2, 8, 15, 0, 9, 3, 4, 13];
    for (let k = 0; k < 16; k++) {                                  // 받침: 하나 걸러 높고 낮게 겹친다
      const dg = 22.5 * k + 11.25, up = k % 2 === 0, r = up ? 0.6 : 0.635, TL = up ? 0.46 : 0.34, hc = up ? 0.945 : 0.895, [x, y] = at(r, dg), ry = face(Math.cos(rad(dg)), Math.sin(rad(dg)));
      const T = new THREE.Group(); T.position.set(x, hc, -y); T.rotation.set(TL, ry, 0, 'YXZ'); g.add(T);   // 로컬 +z = 바깥(낮은 쪽)
      box(T, 0.205, 0.005, 0.29, M.acryl(), 0, 0, 0, false);
      for (const s of [-1, 1]) { const w = box(T, 0.05, 0.004, 0.29, M.acryl(), s * 0.124, 0.014, 0, false); w.rotation.z = s * 0.62; }   // 접어 올린 양옆 날개
      box(T, 0.205, 0.03, 0.005, M.acryl(), 0, 0.014, 0.1425, false); box(T, 0.207, 0.004, 0.007, al, 0, 0.03, 0.1425);                  // 앞 턱 + 은색 모서리
      box(T, 0.02, 0.008, 0.27, al, 0, -0.007, 0);                                                                                        // 밑 받침 살
      const [px, py] = at(RL * 0.95, dg); rbx(px - 0.008, py - 0.008, px + 0.008, py + 0.008, HL - 0.01, hc - (RL * 0.95 - r) * Math.tan(TL) - 0.01, al);
      const n = 0.0295, hh = 0.23, cr = r + n * Math.sin(TL) + 0.018 * Math.cos(TL), [bx, by] = at(cr, dg);
      cover(bx, hc + n * Math.cos(TL) - 0.018 * Math.sin(TL) - hh / 2, by, 0.168, hh, ry, -Math.PI / 2 + TL, { t: 0.024, cell: CE[k] });
    }
    const ir = add(g, new THREE.TorusGeometry(0.4, 0.008, 10, 64), al, cx, 0.95, -cy); ir.rotation.x = Math.PI / 2;                       // 안쪽 고리 (글로브 자리)
    for (let k = 0; k < 4; k++) { const [p, q] = at(0.4, 90 * k + 11.25), [u, w] = at(0.46, 90 * k + 11.25); add(g, pipe([[p, 0.95, -q], [u, 0.98, -w]], 0.005, { radial: 6 }), al, 0, 0, 0); }
    for (const [x, y] of lampsIn(cx - 1, cy - 1, cx + 1, cy + 1)) if (Math.hypot(x - cx, y - cy) > 0.2) { cyl(g, 0.007, 0.15, M.brass(), x, 1.02, -y, 12); cyl(g, 0.026, 0.012, M.brass(), x, 1.1, -y, 20); add(g, new THREE.SphereGeometry(0.085, 28, 18), opal, x, 1.185, -y, false); }
    block(cx - r1, cy - r1, cx + r1, cy + r1);
    // 기둥 라이트박스: 모서리를 사이에 둔 두 짝 — 북동(홀 · 출입문 쪽)과 남서(바 쪽). 보는 쪽에서 왼쪽 「Today's Special」 · 오른쪽 「Tasting」
    const sign = (lines) => signMat(440, 900, (c, w, h) => { c.fillStyle = '#f8ecd4'; c.fillRect(0, 0, w, h); c.fillStyle = '#161412'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = BOLD(108); lines.forEach((s, i) => c.fillText(s, w / 2, h / 2 + (i - (lines.length - 1) / 2) * 122, w - 50)); }, 0.36);
    const tS = sign(['Today’s', 'Special']), tT = sign(['Tasting']), B0 = 1.95, B1 = 2.85, o0 = 0.235, o1 = 0.305, lo = -0.215, hi = 0.225;
    const arrow = signMat(220, 220, (c, w, h) => { c.fillStyle = '#f7f5ef'; c.fillRect(0, 0, w, h); c.strokeStyle = '#161412'; c.lineWidth = 12; c.beginPath(); c.moveTo(w / 2, 45); c.lineTo(w / 2, 170); c.moveTo(w / 2 - 42, 128); c.lineTo(w / 2, 172); c.lineTo(w / 2 + 42, 128); c.stroke(); }, 0.06);
    for (const s of [1, -1]) {                                      // s = 1 북동 · −1 남서 (중심 대칭)
      const R4 = (p, q) => [Math.min(p, q), Math.max(p, q)], fr = (x0, x1, y0, y1) => { const [a, b] = R4(cx + s * x0, cx + s * x1), [c, d] = R4(cy + s * y0, cy + s * y1); rbx(a, c, b, d, B0, B1, al); };
      fr(o0, o1, lo, hi); fr(lo, hi, o0, o1);
      const mid = (lo + hi) / 2, PG = new THREE.PlaneGeometry(hi - lo - 0.03, B1 - B0 - 0.03);
      add(g, PG, tS, cx + s * (o1 + 0.001), (B0 + B1) / 2, -(cy + s * mid), false).rotation.y = (s * Math.PI) / 2;
      add(g, PG, tT, cx + s * mid, (B0 + B1) / 2, -(cy + s * (o1 + 0.001)), false).rotation.y = s > 0 ? Math.PI : 0;
      for (const [x, y] of [[0.225, -0.1], [0.225, 0.1]]) { rbx(...[cx + s * x - 0.012, cy + s * y - 0.012, cx + s * x + 0.012, cy + s * y + 0.012], 2.3, 2.5, al); rbx(cx + s * y - 0.012, cy + s * x - 0.012, cx + s * y + 0.012, cy + s * x + 0.012, 2.3, 2.5, al); }   // 벽 받침
      const P = (x, y, h) => [cx + s * x, h, -(cy + s * y)];          // 흰 꺾인 관: 「Tasting」 밑 → 모서리를 돌아 → 화살표 사인
      add(g, pipe([P(-0.02, 0.27, B0), P(-0.02, 0.27, 1.8), P(0.27, 0.27, 1.8), P(0.27, 0.02, 1.8), P(0.27, 0.02, 1.64)], 0.012, { bend: 0.07, radial: 12 }), M.white(), 0, 0, 0);
      const [a, b] = R4(cx + s * 0.262, cx + s * 0.278); rbx(a, cy + s * 0.02 - 0.11, b, cy + s * 0.02 + 0.11, 1.42, 1.64, M.white());
      add(g, new THREE.PlaneGeometry(0.212, 0.212), arrow, cx + s * 0.2788, 1.53, -(cy + s * 0.02), false).rotation.y = (s * Math.PI) / 2;
    }
  }
  // ── 13 신간 랙 (고르신 큐레이션 컷 그대로, 검토 14차) — 긴 면이 동 · 서를 본다: 자작 A 꼴 기울인 3 단 × 양면 + 아래 유리 윗판 낮은 장 ──
  {
    const [a, b, c, d] = shapes(13, 'rect')[0], cx = (a + c) / 2, HB = 0.78, ym = (b + d) / 2, P = 0.036, bi = M.birch(), h2 = P / 2;
    for (const y of [b + h2, ym, d - h2]) for (const x of [a + h2, c - h2]) { prof(x, y, 0.05, HB); cyl(g, 0.007, 0.04, M.chrome(), x, 0.032, -y, 10); cyl(g, 0.022, 0.012, M.chrome(), x, 0.006, -y, 20); }   // 다리 6 + 높이 조절 발
    for (const h of [0.08, HB - P]) { for (const x of [a, c - P]) rbx(x, b + P, x + P, d - P, h, h + P, al); for (const y of [b, ym - h2, d - P]) rbx(a + P, y, c - P, y + P, h, h + P, al); }
    rbx(a + 0.004, b + 0.004, c - 0.004, d - 0.004, HB, HB + 0.01, M.glass()); rbx(a + P, b + P, c - P, d - P, 0.116, 0.128, bi);
    // 남쪽 반 = 유리 진열 (꽃병 2 · 책 더미 2), 북쪽 반 = 자작 문 (동 · 서 두 짝씩) + 북쪽 마구리
    for (const x of [a + 0.008, c - 0.014]) rbx(x, b + P, x + 0.006, ym - h2, 0.116, HB - P, M.glass()); rbx(a + P, b + 0.008, c - P, b + 0.014, 0.116, HB - P, M.glass());
    rbx(a + P, ym - 0.006, c - P, ym + 0.006, 0.128, HB, bi); rbx(a + P, d - 0.024, c - P, d - 0.01, 0.116, HB - P, bi); rbx(a + P, ym, c - P, d - P, HB - 0.02, HB - 0.006, bi);
    const dm = (ym + d) / 2; for (const x of [a + 0.008, c - 0.022]) { rbx(x, ym + h2 + 0.003, x + 0.014, dm - 0.002, 0.12, HB - P - 0.004, bi); rbx(x, dm + 0.002, x + 0.014, d - P - 0.003, 0.12, HB - P - 0.004, bi); const f = x < cx ? x - 0.001 : x + 0.0145; rbx(f - 0.0005, dm - 0.05, f + 0.001, dm + 0.05, HB - P - 0.034, HB - P - 0.004, slot); }   // 반달 손잡이 홈
    const vase = (x, y, h0, pts, m) => add(g, new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), 32), m, x, h0, -y);
    const t1 = pile(cx + 0.1, 0.128, b + 0.2, 1, 0.22, 0.2), t2 = pile(cx + 0.08, 0.128, b + 0.55, 3, 0.24, -0.1);
    vase(cx + 0.1, b + 0.2, t1, [[0, 0], [0.05, 0], [0.055, 0.1], [0.05, 0.13], [0.018, 0.14], [0.018, 0.17], [0.028, 0.2]], M.charcoal());
    vase(cx + 0.06, b + 0.5, t2, [[0, 0], [0.035, 0], [0.058, 0.05], [0.045, 0.11], [0.015, 0.16], [0.02, 0.2]], M.walnutDk());
    vase(cx - 0.14, b + 0.4, 0.128, [[0, 0], [0.05, 0], [0.085, 0.09], [0.05, 0.2], [0.028, 0.26], [0.04, 0.3]], M.terracotta());
    // A 꼴: 겹 기둥 두 쌍 (1.98 m) · 기울인 자작 판 3 단 · 선반 턱 · 단 밑 빛 줄
    const u0 = b + 0.34, u1 = d - 0.04, TL = Math.atan2(0.12, 0.29), BL = 0.31, sT = Math.sin(TL), cT = Math.cos(TL), led = lamp(0xffd9a0, 1.2);
    for (const y of [u0 + 0.05, u1 - 0.05]) for (const x of [cx - 0.0185, cx + 0.0185]) prof(x, y, HB + 0.01, 1.98);
    const CE = [12, 4, 0, 6, 9, 1, 3, 2, 14, 8, 13, 7, 4, 5, 10, 0, 11, 15];
    [1.0, 1.33, 1.66].forEach((h, k) => [1, -1].forEach((s) => {
      const bd = box(g, 0.012, BL, u1 - u0, bi, cx + s * (0.17 - (BL / 2) * sT), h + (BL / 2) * cT, -(u0 + u1) / 2); bd.rotation.z = s * TL;
      const V = (v0, v1, y0, y1, h0, h1, m) => rbx(Math.min(cx + s * v0, cx + s * v1), y0, Math.max(cx + s * v0, cx + s * v1), y1, h0, h1, m);
      V(0.11, 0.25, u0 - 0.02, u1 + 0.02, h - 0.014, h, bi); V(0.244, 0.25, u0 - 0.02, u1 + 0.02, h, h + 0.012, bi);
      V(0.02, 0.2, u0 + 0.04, u0 + 0.06, h - 0.03, h - 0.014, al); V(0.02, 0.2, u1 - 0.06, u1 - 0.04, h - 0.03, h - 0.014, al);
      V(0.19, 0.205, u0 + 0.08, u1 - 0.08, h - 0.022, h - 0.014, led);
      const n = 0.006 + 0.023, hh = 0.235, up = hh / 2 + 0.008;
      for (let i = 0; i < 6; i++) cover(cx + s * (0.17 - up * sT + n * cT), h + up * cT + n * sT - hh / 2, u0 + 0.1 + (i * (u1 - u0 - 0.2)) / 5, 0.17, hh, (s * Math.PI) / 2, -TL, { t: 0.022, cell: CE[(k * 6 + i + (s < 0 ? 7 : 0)) % 18] });
    }));
    for (const [v, u, n] of [[0.2, 0.42, 3], [0.2, 0.75, 2], [0.2, 1.3, 4], [-0.2, 0.5, 3], [-0.2, 1.15, 2], [-0.05, 0.16, 4]]) pile(cx + v, HB + 0.01, b + u, n, 0.2, Math.PI / 2);
    for (const [x, y] of lampsIn(a, b, c, d)) globe(x, y, HB + 0.01, 0.075);
    block(a, b, c, d);
  }
  // (옛 14 메뉴 월은 검토 6차에서 없앰)
  // 15 · 19 · 27 앰버 책장 — 검토 14차: 셋이 한 집안(finish-r14 amberFamily). 투명 호박색 아크릴 세로판 12 mm(모서리는 진한 불투명 — 꼴이 어디서나 읽힘) + 월넛 선반 18 mm · 뒤판 없음 + 단마다 정해진 책
  // 같은 색 · 앞면만 · 깊이 안 씀 → 겹치는 순서가 바뀌어도 그림이 같다. renderOrder 1 = 골조 유리 뒤에 그림
  const amber = new THREE.MeshStandardMaterial({ name: 'amber', color: 0xe8871e, emissive: 0xf0932a, emissiveIntensity: 0.1, transparent: true, opacity: 0.5, roughness: 0.25, depthWrite: false });
  glows.push({ mat: amber, base: 0.1, kind: 'lamp' });
  const amberEdge = new THREE.MeshStandardMaterial({ color: 0xb85a0c, emissive: 0xc8640e, emissiveIntensity: 0.12, roughness: 0.35 });
  glows.push({ mat: amberEdge, base: 0.12, kind: 'lamp' });
  const ALV = [0.1, 0.55, 1.0, 1.4], AT = 0.012, AE = 0.006, AB = 0.018;   // 선반 윗면 4 단 (15 · 19 · 27 같은 높이)
  // 세로판 n + 1 · 선반 4 + 윗판. 칸 경계 [시작, 끝] 목록을 돌려준다
  const finUnit = (x0, y0, x1, y1, h, alongX, n) => {
    const A0 = alongX ? x0 : y0, A1 = alongX ? x1 : y1, B0 = alongX ? y0 : x0, B1 = alongX ? y1 : x1, pl = [], ed = [], bd = [];
    const put = (l, a0, a1, b0, b1, h0, h1) => l.push(alongX ? [a0, b0, a1, b1, h0, h1] : [b0, a0, b1, a1, h0, h1]);
    for (let i = 0; i <= n; i++) {
      const a = A0 + AT / 2 + ((A1 - A0 - AT) * i) / n;
      put(ed, a - AT / 2, a + AT / 2, B0 + AE, B1 - AE, h + 0.06, h + 0.063); put(pl, a - AT / 2, a + AT / 2, B0 + AE, B1 - AE, 0, h + 0.06);
      for (const b of [B0, B1 - AE]) put(ed, a - AT / 2, a + AT / 2, b, b + AE, 0, h + 0.06);
    }
    for (const s of [...ALV, h]) for (let i = 0; i < n; i++) put(bd, A0 + AT + ((A1 - A0 - AT) * i) / n, A0 + ((A1 - A0 - AT) * (i + 1)) / n, B0 + 0.02, B1 - 0.02, s - AB, s);   // 선반은 세로판 사이에 끼우고 20 들인다 — 세로판이 앞 · 위로 내밀어 호박색이 보인다
    const pm = add(g, boxesGeo(pl), amber, 0, 0, 0, false); pm.renderOrder = 1;
    add(g, boxesGeo(ed), amberEdge, 0, 0, 0); add(g, boxesGeo(bd), M.walnut(), 0, 0, 0);
    block(x0, y0, x1, y1);
    return Array.from({ length: n }, (_, i) => [A0 + AT + ((A1 - A0 - AT) * i) / n, A0 + ((A1 - A0 - AT) * (i + 1)) / n]);
  };
  const DK = [4, 1, 13, 5, 11, 7, 8, 10, 15, 2, 0, 12];   // 앰버 안에서도 읽히는 표지 차례
  { // 15 북쪽 창: 칸(1.3 m)마다 표지 3 + 책등 한 묶음, 셋째 단(1.4)에 글로브
    const [a, b, c, d] = shapes(15, 'rect')[0], gl = lampsIn(a, b - 0.2, c, d + 0.2);
    finUnit(a, b, c, d, 2.0, true, 5).forEach(([p, q], i) => ALV.forEach((h, k) => {
      const flip = (i + k) % 2, holes = k === 3 ? gl.map(([x]) => [x - 0.14, x + 0.14]) : [], sp = flip ? [p + 0.02, p + 0.34] : [q - 0.34, q - 0.02];
      for (const [u, w] of gaps(sp[0], sp[1], holes)) spineRowX(u, w, b + 0.05, h, 0.3, 0.2, 1);
      [0.16, 0.43, 0.7].forEach((o, j) => { const x = flip ? q - o : p + o; if (!holes.some(([m, n]) => x > m - 0.1 && x < n + 0.1)) cover(x, h + 0.002, b + 0.11, 0.2, 0.27, 0, -0.16, { t: 0.024, back: true, cell: DK[(i * 5 + k * 3 + j) % 12] }); });
    }));
    for (const [x, y] of gl) globe(x, y, 1.4);
  }
  // 19 예약석 칸막이: 세 칸 · 양쪽에서 보이는 성긴 책 (세운 몇 권 · 눕힌 잡지 더미 · 표지 한 권 · 빈칸)
  shapes(19, 'rect').forEach(([a, b, c, d], u) => finUnit(a, b, c, d, 1.8, true, 3).forEach(([p, q], i) => ALV.forEach((h, k) => {
    const kind = (i * 2 + k * 3 + u) % 5, xm = (p + q) / 2, ym = (b + d) / 2;
    if (kind === 0) { for (let j = 0; j < 5; j++) { const bh = 0.2 + ((j * 3 + k) % 4) * 0.02; bookItems.push({ x: p + 0.05 + j * 0.036, y: h + bh / 2, z: -ym, w: 0.03, h: bh, d: 0.17, ry: 0, color: CELL[DK[(j * 5 + i + k + u) % 12]] }); } }
    else if (kind === 1) pile(xm, h, ym, 3, 0.28, 0.1);
    else if (kind === 2) cover(xm + 0.06, h + 0.002, ym - 0.01, 0.2, 0.27, 0, -0.16, { t: 0.02, back: true, cell: DK[(i * 4 + k + u * 3) % 12] });
    else if (kind === 3) { pile(p + 0.16, h, ym, 2, 0.24); cover(q - 0.14, h + 0.002, ym, 0.17, 0.23, Math.PI, -0.16, { t: 0.018, back: true, cell: DK[(i + k * 3 + u * 5) % 12] }); }
  })));
  // 27 · 14 양면 쇼윈도 책장 — 등을 맞댄 표지(로비 쪽 · 안쪽) + 짧은 책등 묶음 + 오브제 · 빈칸. out = 로비 쪽 부호(길이의 수직 축)
  const vase = (x, y, h, r, hh, mat) => { const pts = [[0, 0], [r * 0.7, 0], [r, hh * 0.35], [r * 0.85, hh * 0.6], [r * 0.35, hh * 0.82], [r * 0.45, hh]].map(([a, b]) => new THREE.Vector2(a, b)); add(g, new THREE.LatheGeometry(pts, 28), mat, x, h, -y); };
  const showShelf = (a0, a1, b0, b1, alongX, n, out, seed) => {
    const mid = (b0 + b1) / 2, XY = (a, b) => (alongX ? [a, b] : [b, a]), ryO = alongX ? (out > 0 ? Math.PI : 0) : (out * Math.PI) / 2, ryI = ryO + Math.PI;
    const put = (a, h, side, w, hh, c) => { const [x, y] = XY(a, mid + (side > 0 ? out : -out) * 0.045); cover(x, h + 0.002, y, w, hh, side > 0 ? ryO : ryI, -0.13, { t: 0.022, cell: DK[c % 12] }); };
    finUnit(...(alongX ? [a0, b0, a1, b1] : [b0, a0, b1, a1]), 1.8, alongX, n).forEach(([p, q], i) => ALV.forEach((h, k) => {
      const W = q - p, c = i * 5 + k * 3 + seed, kind = (i * 3 + k * 2 + seed) % 4, sg = (i + k) % 2, at = (t) => (sg ? q - t * W : p + t * W);
      if (k === 0) { // 맨 아래: 눕힌 큰 책 · 잡지 더미
        [0.2, 0.52, 0.82].forEach((t, j) => { if ((i + j + seed) % 4 === 3) return; const [x, y] = XY(at(t), mid); pile(x, h, y, 3 + ((c + j) % 3), 0.25, alongX ? 0 : Math.PI / 2); });
        return;
      }
      if (kind === 0) [0.19, 0.5, 0.81].forEach((t, j) => { put(at(t), h, 1, 0.2, 0.27, c + j); put(at(t), h, -1, 0.2, 0.27, c + j + 5); });
      else if (kind === 1) { put(at(0.2), h, 1, 0.21, 0.285, c); put(at(0.2), h, -1, 0.21, 0.285, c + 4); const [x, y] = XY(at(0.68), mid); const t = pile(x, h, y, 3, 0.24, alongX ? 0.1 : Math.PI / 2); vase(x, y, t, 0.045, 0.15, [M.terracotta(), M.white(), M.cobalt()][c % 3]); }
      else if (kind === 2) { [0.2, 0.46].forEach((t, j) => { put(at(t), h, 1, 0.19, 0.26, c + j * 2); put(at(t), h, -1, 0.19, 0.26, c + j * 2 + 3); }); }          // 나머지는 빈칸 — 안이 들여다보인다
      else { const u = sg ? [p + 0.02, p + 0.36] : [q - 0.36, q - 0.02]; if (alongX) spineRowX(u[0], u[1], mid - 0.1, h, 0.3, 0.2, 1); else spineRowY(u[0], u[1], mid - 0.1, h, 0.3, 0.2, 1); put(at(0.22), h, 1, 0.21, 0.285, c + 1); put(at(0.22), h, -1, 0.21, 0.285, c + 7); }
    }));
  };
  EAST.shelf.forEach(([a, b], i) => showShelf(a, b, EAST.x0, EAST.x1, false, Math.round((b - a) / 1.2), 1, i * 2 + 1));
  for (const [a, b] of EAST.seat) { // 액자 창가 자리: 오크 문틀 + 마주 앉는 가죽 자리 + 원탁
    const x0 = EAST.sx0, x1 = EAST.x1, H = 2.2, T = 0.045, oak = M.oakLight(), SL = 0.62;
    for (const y of [a, b - T]) rbx(x0, y, x1, y + T, 0, H, oak);
    rbx(x0, a + T, x1, b - T, H - T, H, oak);
    const gl = lamp(0xffe6c0, 1.1); rbx(x0 + 0.1, a + T + 0.1, x0 + 0.115, b - T - 0.1, H - T - 0.006, H - T, gl);
    for (const [s, dir] of [[a + T, 1], [b - T, -1]]) {
      const e = s + dir * SL, lo = Math.min(s, e), hi = Math.max(s, e);
      rbx(x0, lo, x1, hi, 0.34, 0.4, oak); soft(g, x0 + 0.015, lo + 0.01, x1 - 0.015, hi - 0.01, 0.4, 0.46, 0.022, M.tan());
      const sh = new THREE.Shape([[0, 0], [SL - 0.24, 0], [SL, 0.34], [SL - 0.05, 0.34], [SL - 0.27, 0.03], [0, 0.03]].map(([u, v]) => new THREE.Vector2(u, v)));   // 안으로 기운 받침 (첨부 사진의 꼴)
      const eg = new THREE.ExtrudeGeometry(sh, { depth: x1 - x0, bevelEnabled: false }); const mm = new THREE.Mesh(eg, oak); mm.matrixAutoUpdate = false;
      mm.matrix.set(0, 0, 1, x0, 0, 1, 0, 0, -dir, 0, 0, -s, 0, 0, 0, 1); if (dir < 0) mm.material = M.oakLight(); mm.castShadow = mm.receiveShadow = true; g.add(mm);
      pile((x0 + x1) / 2, 0.032, s + dir * 0.17, 4, 0.26, Math.PI / 2);
    }
    const cx = (x0 + x1) / 2, cy = (a + b) / 2; cyl(g, 0.24, 0.028, oak, cx, 0.72, -cy, 48); cyl(g, 0.065, 0.69, M.charcoal(), cx, 0.36, -cy, 28); cyl(g, 0.15, 0.012, M.charcoal(), cx, 0.008, -cy, 36);
    openBook(g, cx - 0.03, 0.735, -(cy - 0.06), Math.PI / 2, 0, 0.26, 0.18, a > 20 ? 1 : 0);
    block(x0, a, x1, b);
  }
  { // 14 꺾인 남쪽 유리: 책장 · 「오늘의 한 상」 · 책장
    const W14 = WIN14, oak = M.oakLight(), [ta, tb] = W14.table, TH = 0.42;
    W14.shelf.forEach(([a, b], i) => showShelf(a, b, W14.y0, W14.y1, true, 1, -1, i * 3 + 2));
    rbx(ta + 0.02, W14.y0 + 0.05, tb - 0.02, W14.ty1 - 0.05, 0, 0.07, M.charcoal()); rbx(ta + 0.01, W14.y0, tb - 0.01, W14.ty1, 0.07, TH, oak); rbx(ta + 0.01, W14.y0 - 0.002, tb - 0.01, W14.ty1 + 0.002, TH - 0.075, TH - 0.03, M.red());
    W14.stand.forEach(([x, y, r, h, c], i) => {
      const cm = new THREE.MeshStandardMaterial({ color: parseInt(c.slice(1), 16), roughness: 0.7 }), t = TH + h;
      cyl(g, r, h, cm, x, TH + h / 2, -y, 48); cyl(g, r - 0.02, 0.012, M.white(), x, t + 0.006, -y, 40);
      if (i % 2 === 0) { cover(x, t + 0.014, y - 0.02, 0.17, 0.23, 0, -0.1, { t: 0.026, cell: DK[(i * 2 + 1) % 12], back: true }); const d = add(g, new THREE.SphereGeometry(0.145, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2), M.glass(), x, t + 0.012, -y, false); d.scale.y = 2.0; add(g, new THREE.SphereGeometry(0.016, 14, 10), M.brass(), x, t + 0.318, -y); }
      else { const u = pile(x, t + 0.012, y, 4, 0.24, 0.1); add(g, new THREE.SphereGeometry(0.04, 20, 14), [M.red(), M.cobalt()][i > 1 ? 1 : 0], x, u + 0.04, -y); }
    });
    block(ta, W14.y0, tb, W14.ty1);
  }
  for (const [x, y] of lampsIn(EAST.x0 - 0.2, 13.0, EAST.x1 + 0.2, 26.2)) globe(x, y, 1.8);
  for (const [x, y] of lampsIn(18.35, WIN14.y0, 23.35, WIN14.y1)) globe(x, y, 1.8);
  // 16 하늘색 앞보기 서가
  { const [a, b, c, d] = shapes(16, 'rect')[0]; rbx(a, b, c, d, 0, 0.72, M.skyPaint()); rbx(a, b + 0.25, c, d, 0.72, 2.1, M.skyPaint()); for (const h of [1.05, 1.4, 1.75]) rbx(a, b + 0.05, c, b + 0.25, h - 0.02, h, M.skyPaint());
    for (const x of [a, c - 0.03]) rbx(x, b + 0.05, x + 0.03, b + 0.25, 0.72, 2.1, M.skyPaint()); rbx(a, b + 0.05, c, b + 0.25, 2.08, 2.1, M.skyPaint());
    for (const h of [0.72, 1.05, 1.4, 1.75]) { rbx(a, b + 0.05, c, b + 0.062, h, h + 0.03, M.skyPaint()); coverRowX(a + 0.04, c - 0.04, b + 0.13, h, 0.27, -1); }   // 남쪽을 보는 표지 네 줄
    for (let x = a + 0.625; x < c - 0.3; x += 0.625) rbx(x - 0.002, b - 0.001, x + 0.002, b, 0.06, 0.7, M.charcoal()); block(a, b, c, d); }
  // 17 클로슈 선반벽
  { const [a, b, c, d] = shapes(17, 'rect')[0]; rbx(a, b, c, d, 0, 2.2, M.walnut()); for (const h of [0.95, 1.35, 1.75]) {
      rbx(a, b - 0.2, c, b, h - 0.025, h, M.walnut());
      [0.25, 0.72, 1.18, 1.65].forEach((u, i) => {            // 유리 덮개 속 책 더미 · 사이사이 세운 책 (자리 고정)
        const x = a + u, y = b - 0.1; if (Math.round(h * 100) % 2 === i % 2) { cover(x, h + 0.003, y, 0.16, 0.22, 0, -0.16, { cell: [4, 1, 13, 5][i] }); return; }
        cyl(g, 0.095, 0.012, M.oak(), x, h + 0.006, -y, 28); pile(x, h + 0.012, y, 2, 0.14); const dm = add(g, new THREE.SphereGeometry(0.09, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.glass(), x, h + 0.012, -y, false); dm.scale.y = 1.7;
      });
    } }

  // ── 18 예약석 부스 3 · 20 청키 체어 + 코발트 원탁 ──
  {
    const sh = item(18).shapes;
    // 검토 6차 — 등받이 높은 뱅켓으로 가두지 않는다: 칸마다 편한 의자(터프팅 안락의자 · 가죽 슬링 · 낮춘 뱅켓)
    for (const s of sh) {
      if (!s.rect) continue;
      const [a, b, c, d] = s.rect;
      if (s.seat === 'wave') {                 // 검토 7차: 물결 눕는 좌석 — 머리 동쪽(c) · 발 서쪽(a), 옆모습 한 줄 물결
        // 검토 14차: 이음매 없는 물결 패드 — 옆 모서리 반지름 50 둥글림 · 캐멀 부클 · 밑 들인 어두운 받침
        add(g, padSweep(waveLoop(a, c), d - b, 0.05), M.boucle(), 0, 0, -(b + d) / 2);
        rbx(a + 0.2, b + 0.08, c - 0.14, d - 0.08, 0, 0.1, M.charcoal());
      } else if (s.box) {                      // 오크 상자 + 호박색 버섯 램프
        rbx(a, b, c, d, 0, 0.4, M.oak()); rbx(a - 0.01, b, c + 0.01, d, 0.4, 0.42, M.oakLight());
        const x = (a + c) / 2, y = (b + d) / 2, am = M.lampAmber();
        for (const yy of [y - 0.05, y + 0.05]) cyl(g, 0.03, 0.008, M.charcoal(), c + 0.002, 0.27, -yy, 24).rotation.z = Math.PI / 2;   // 동쪽 면 콘센트 2
        cyl(g, 0.07, 0.014, am, x, 0.427, -y, 32); cyl(g, 0.024, 0.15, am, x, 0.505, -y, 20);
        cyl(g, 0.048, 0.035, lamp(0xffdf9c, 1.3, 0xfff0cc), x, 0.595, -y, 24, false);                                                // 갓 밑 빛
        const dm = add(g, new THREE.SphereGeometry(0.088, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), am, x, 0.605, -y); dm.scale.y = 0.75;
      } else if (s.seat === 'banq') {   // 탠 가죽 뱅켓 — 좌판 두 칸 · 등받이 두 칸(둥근 모서리) · 가는 다리
        const ym = (b + d) / 2; rbx(a + 0.04, b + 0.04, c - 0.02, d - 0.04, 0.16, 0.22, M.walnutDk());
        for (const [p, q] of [[b, ym - 0.004], [ym + 0.004, d]]) { soft(g, a, p, c, q, 0.22, 0.45, 0.05, M.tan()); soft(g, c - 0.22, p, c, q, 0.43, 0.75, 0.06, M.tan()); }
        for (const x of [a + 0.08, c - 0.08]) for (const y of [b + 0.1, d - 0.1]) cyl(g, 0.014, 0.16, M.chrome(), x, 0.08, -y, 12);
      }
      else if (s.seat === 'tuft') {            // 푹신한 낮은 안락의자 — 서쪽 창을 봄
        rbx(a, b, c, d, 0.04, 0.38, M.creamFab()); rbx(c - 0.28, b, c, d, 0.38, 0.66, M.creamFab());
        rbx(a + 0.04, b, c - 0.24, b + 0.15, 0.38, 0.52, M.creamFab()); rbx(a + 0.04, d - 0.15, c - 0.24, d, 0.38, 0.52, M.creamFab());
      } else if (s.seat === 'sling') {         // 크롬 강관 틀 + 가죽 슬링
        rbx(a + 0.1, b + 0.07, c - 0.12, d - 0.07, 0.37, 0.4, M.walnutDk()); rbx(c - 0.15, b + 0.07, c - 0.11, d - 0.07, 0.42, 0.8, M.walnutDk());
        for (const yy of [b + 0.035, d - 0.035]) {
          cyl(g, 0.014, 0.62, M.chrome(), a + 0.06, 0.31, -yy, 10); cyl(g, 0.014, 0.8, M.chrome(), c - 0.06, 0.4, -yy, 10);
          rbx(a + 0.05, yy - 0.014, c - 0.05, yy + 0.014, 0.6, 0.63, M.chrome()); rbx(a + 0.05, yy - 0.014, c - 0.05, yy + 0.014, 0.0, 0.028, M.chrome());
          rbx(a + 0.1, yy - 0.03, c - 0.14, yy + 0.03, 0.625, 0.64, M.walnutDk());
        }
      } else {                                  // 창 쪽 탁자 — 라운지 칸은 낮은 원탁, 뱅켓 칸은 외다리 탁자
        const cx = (a + c) / 2, cy = (b + d) / 2, low = (s.r || 0) >= 0.3, th = low ? 0.52 : 0.7;
        if (low) cyl(g, (c - a) / 2, 0.03, M.red(), cx, th + 0.015, -cy, 36); else rbx(a, b, c, d, th, th + 0.035, M.red());
        cyl(g, 0.03, th, M.chrome(), cx, th / 2, -cy, 12); cyl(g, 0.22, 0.015, M.chrome(), cx, 0.008, -cy, 28);
        for (const [x, y] of lampsIn(a, b, c, d)) globe(x, y, th + 0.035, 0.07);
      }
      block(a, b, c, d);
    }
    for (const s of item(20).shapes) {
      if (s.rect) { const [a, b, c, d] = s.rect; soft(g, a, b, c, d, 0.02, 0.42, 0.08, M.cream()); const back = a < 0.5 ? [a, a + 0.2] : [c - 0.2, c]; soft(g, back[0], b, back[1], d, 0.38, 0.78, 0.08, M.cream()); block(a, b, c, d); }
      if (s.circle) { const [x, y, r] = s.circle; cyl(g, r, 0.06, M.cobalt(), x, 0.69, -y, 40); for (let i = 0; i < 4; i++) { const t = rad(45 + i * 90); cyl(g, 0.06, 0.66, M.cobalt(), x + 0.2 * Math.cos(t), 0.33, -(y + 0.2 * Math.sin(t)), 20); } globe(x, y, 0.72, 0.07); }
    }
  }

  // ── 21 연하늘 양면 앞보기 서가 (래커 · 선반 턱 빛 띠 · 아랫단 닫힌 장) + 크림 백라이트 띠 + 남쪽 벽감 좌석 3 ──
  {
    const lb = new THREE.MeshPhysicalMaterial({ specularIntensity: 0.2, color: 0xeadfc6, emissive: 0xfff1d8, emissiveIntensity: 0.34, roughness: 0.8 });
    glows.push({ mat: lb, base: 0.34, kind: 'lamp' });   // 0.85 는 하얗게 타서 띠 꼴이 사라짐 (검토 14차)
    const pale = M.paleBlue(), ledge = lamp(0xfff3dc, 1.3), T = 0.025, tiers = [0.48, 0.86, 1.24, 1.62], TOPH = 2.0, NH = 1.1;
    // 검토 6차: 남북으로 긴 네 토막 (깊이 560 · 높이 2,000), 앞보기 면은 서 · 동. 좁은 rect = 동쪽 면 벽감 좌석
    const rs = shapes(21, 'rect'), units = rs.filter(([a, , c]) => c - a > 0.45), niches = rs.filter(([a, , c]) => c - a <= 0.45);
    const cut = (a, c, holes) => { const out = []; let s = a; for (const [h0, h1] of holes.filter(([h0, h1]) => h1 > a && h0 < c).sort((p, q) => p[0] - q[0])) { if (h0 > s + 0.05) out.push([s, h0]); s = Math.max(s, h1); } if (c > s + 0.05) out.push([s, c]); return out; };
    for (const [a, b, c, d] of units) {
      const mid = (a + c) / 2, mine = niches.filter(([na, nb, nc, nd]) => na < c && nc > a && nb < d && nd > b), own = mine.map(([, nb, , nd]) => [nb - 0.025, nd + 0.025]);
      const gl = lampsIn(a - 0.05, b, c + 0.05, d).map(([, y]) => y);
      rbx(mid - 0.012, b, mid + 0.012, d, 0.08, TOPH - 0.03, pale);            // 가운데 등판
      for (const y of [b, d - 0.03]) rbx(a, y, c, y + 0.03, 0, TOPH, pale);     // 끝판 (남 · 북)
      rbx(a, b, c, d, TOPH - 0.03, TOPH, pale);                                 // 윗판
      rbx(a + 0.05, b + 0.03, c - 0.05, d - 0.03, 0, 0.08, M.dark());            // 걸레받이
      add(g, slab(rrShape(a, b, c, d, 0.12), TOPH, 2.32), lb, 0, 0, 0);          // 크림 백라이트 띠
      for (const [x0, x1, fx, s] of [[a, mid - 0.012, a, 1], [mid + 0.012, c, c, -1]]) {  // 서쪽 면 · 동쪽 면 (s = 안쪽 x 부호)
        const holes = s < 0 ? own : [];
        for (const [y0, y1] of cut(b + 0.03, d - 0.03, holes)) {                  // 아랫단 닫힌 장 + 문 줄눈
          rbx(x0, y0, x1, y1, 0.08, tiers[0] - T, pale);
          for (let y = y0 + 0.6; y < y1 - 0.2; y += 0.6) rbx(fx - 0.002, y - 0.002, fx + 0.002, y + 0.002, 0.1, tiers[0] - T - 0.02, M.charcoal());
        }
        tiers.forEach((h, k) => {
          const top = tiers[k + 1] ?? TOPH - 0.03;
          for (const [y0, y1] of cut(b + 0.03, d - 0.03, h < NH ? holes : [])) {
            rbx(x0, y0, x1, y1, h - T, h, pale);                                                    // 선반
            rbx(s > 0 ? fx : fx - 0.018, y0, s > 0 ? fx + 0.018 : fx, y1, h, h + 0.035, pale);      // 선반 턱
            rbx(s > 0 ? fx + 0.004 : fx - 0.014, y0 + 0.01, s > 0 ? fx + 0.014 : fx - 0.004, y1 - 0.01, h - T - 0.006, h - T, ledge); // 턱 밑 빛 띠
            coverRowY(y0, y1, fx + s * 0.1, h, top - h - 0.07, -s, s < 0 && k === 2 ? gl : []);
          }
        });
      }
      for (const [na, nb, nc, nd] of mine) { // 벽감 (동쪽 면): 위 · 옆 판 + 위 빛 띠 + 탠 좌석 (등받이 = 가운데 쪽)
        rbx(mid + 0.012, nb - 0.025, c, nd + 0.025, NH - 0.02, NH, pale);
        for (const y of [nb - 0.025, nd]) rbx(mid + 0.012, y, c, y + 0.025, 0.0, NH, pale);
        rbx(c - 0.04, nb + 0.02, c - 0.02, nd - 0.02, NH - 0.026, NH - 0.02, ledge);
        rbx(mid + 0.012, nb, nc, nd, 0, 0.45, M.tan()); rbx(mid + 0.012, nb, mid + 0.09, nd, 0.45, NH - 0.02, M.tan());
      }
      for (const y of gl) globe(c - 0.12, y, 1.24);
      block(a, b, c, d);
    }
  }
  // 22 · 23 책나무 기둥 (+ 23 탠 터프팅 고리 벤치)
  const coneLamp = (x, y, h) => { cyl(g, 0.012, h - 2.2, M.terracotta(), x, 2.2 + (h - 2.2) / 2, -y, 8); const c = add(g, new THREE.ConeGeometry(0.15, 0.22, 28, 1, true), M.terracotta(), x, h + 0.08, -y); add(g, new THREE.CircleGeometry(0.14, 24), lamp(0xffd2a0, 1.8), x, h - 0.03, -y, false).rotation.x = Math.PI / 2; return c; };
  {
    const [cx, cy, r0, r1] = shapes(22, 'sector')[0];
    add(g, planExtrude(sectorShape(cx, cy, r0, r1, 0, Math.PI * 2), 2.2), M.walnut(), 0, 0, 0);
    [0, 120, 240].forEach((a, i) => coneLamp(cx + 0.42 * Math.cos(rad(a)), cy + 0.42 * Math.sin(rad(a)), 2.5 + i * 0.15));
    block(cx - r1, cy - r1, cx + r1, cy + r1);
    // 둥근 서가: 등판 + n 단 선반 + 끝 판 + 책등이 바깥을 보는 책
    const roundShelf = (x, y, r0, r1, d0, d1, h0, h1, n) => {
      const A0 = rad(d0), A1 = rad(d1), st = (h1 - h0) / n, wal = M.walnut();
      add(g, planExtrude(sectorShape(x, y, r0, r0 + 0.03, A0, A1), h1 - h0), M.walnutDk(), 0, h0, 0);
      for (let i = 0; i <= n; i++) add(g, planExtrude(sectorShape(x, y, r0, r1, A0, A1), 0.025), wal, 0, Math.min(h1 - 0.025, h0 + st * i), 0);
      for (const a of [A0, A1 - 0.03 / r1]) add(g, planExtrude(sectorShape(x, y, r0, r1, a, a + 0.03 / r1), h1 - h0), wal, 0, h0, 0);
      for (let i = 0; i < n; i++) {
        const base = h0 + st * i + 0.025, hMax = st - 0.05;
        let an = A0 + 0.04 / r1;
        while (an < A1 - 0.05 / r1) {
          if (R() < 0.05) { an += (0.05 + R() * 0.06) / r1; continue; }
          const t = 0.016 + R() * 0.03, bh = Math.min(hMax, 0.17 + R() * 0.14), dd = Math.min(r1 - r0 - 0.05, 0.12 + R() * 0.07), a = an + t / 2 / r1, rr = r1 - 0.012 - dd / 2;
          bookItems.push({ x: x + rr * Math.cos(a), y: base + bh / 2, z: -(y + rr * Math.sin(a)), w: t, h: bh, d: dd, ry: a + Math.PI / 2, color: bookColor(R) });
          an += (t + 0.002) / r1;
        }
      }
    };
    const sc = item(23).shapes.map((s) => s.sector);
    for (let k = 0; k < sc.length; k += 3) {
      const [x, y, a0, A1, d0, d1] = sc[k], b = [...sc[k + 1]], e = sc[k + 2], east = d0 === 135;   // east = 남쪽 나무 (벤치 남서향)
      // 검토 14차: 동쪽(통로)을 보는 벤치는 바깥 반지름 900 → 840 (동쪽 책장 27 앞면과 1.02 m), 앉는 깊이는 몸통을 660 → 590 으로 줄여 지킨다
      const a1 = east ? 0.59 : A1; if (east) { b[2] = 0.59; b[3] = 0.84; }
      // 서쪽 반: 등받이 높이까지 월넛 몸통 + 그 위 둥근 서가 3 단 · 탠 터프팅 고리 벤치
      add(g, planExtrude(sectorShape(x, y, a0, a1, rad(d0), rad(d1)), 1.1), M.walnut(), 0, 0, 0);
      roundShelf(x, y, a0, a1, d0, d1, 1.1, 2.2, 3);
      add(g, planExtrude(sectorShape(x, y, b[2], b[3] - 0.04, rad(b[4]), rad(b[5])), 0.06), M.walnutDk(), 0, 0, 0);
      add(g, planExtrude(sectorShape(x, y, b[2], b[3], rad(b[4]), rad(b[5])), 0.36), M.tan(), 0, 0.06, 0);
      for (let i = 0; i < 4; i++) add(g, planExtrude(sectorShape(x, y, b[2], b[3] + 0.004, rad(b[4] + 45 * i) + 0.008, rad(b[4] + 45 * (i + 1)) - 0.008), 0.045), M.tan(), 0, 0.415, 0);   // 좌판 네 자리 (줄눈)
      add(g, planExtrude(sectorShape(x, y, a1 - 0.02, a1 + 0.06, rad(d0), rad(d1)), 1.05), M.tan(), 0, 0, 0);
      // 동쪽(통로 쪽) 반: 바닥부터 7 단 둥근 서가 (깊이 220) — 기둥을 한 바퀴 감싼다
      roundShelf(x, y, e[2], e[3], e[4], e[5], 0, 2.2, 7);
      const mid = (d0 + d1) / 2;   // 벤치 쪽 가운데 각 (180 = 서쪽, 0 = 동쪽)
      [mid - 60, mid, mid + 60].forEach((a, i) => coneLamp(x + 0.4 * Math.cos(rad(a)), y + 0.4 * Math.sin(rad(a)), 2.45 + i * 0.13));
      const west = Math.cos(rad(mid)) < 0;
      if (east) { block(x - b[3], y - b[3], x + 0.58, y + 0.58); } else block(x - (west ? b[3] : e[3]), y - b[3], x + (west ? e[3] : b[3]), y + b[3]);
    }
  }
  // 24 테라초 아치 다리 오크 긴 상 + 하늘색 캔틸레버 의자 18 + 민트 갓 탁상등
  {
    const tops = item(24).shapes.filter((s) => s.rect), chairs = item(24).shapes.filter((s) => s.poly);
    for (const s of tops) {
      const [a, b, c, d] = s.rect;
      add(g, slab(rrShape(a, b, c, d, s.r || 0.1), 0.715, 0.76), M.oak(), 0, 0, 0);
      for (const lx of [a + 0.16, c - 0.16]) {   // 다리는 양 끝 — 무릎 폭 960
        const sh = new THREE.Shape(); const w = (d - b) * 0.8;
        sh.moveTo(-w / 2, 0); sh.lineTo(-w / 2, 0.715); sh.lineTo(w / 2, 0.715); sh.lineTo(w / 2, 0); sh.lineTo(0.22, 0); sh.absarc(0, 0, 0.22, 0, Math.PI, false); sh.lineTo(-w / 2, 0);
        const lg = new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: false, curveSegments: 24 }); lg.rotateY(Math.PI / 2);
        add(g, lg, M.terrazzo(), lx - 0.06, 0, -(b + d) / 2);
      }
      for (const [x, y] of lampsIn(a, b, c, d)) { cyl(g, 0.07, 0.02, M.mint(), x, 0.77, -y, 20); cyl(g, 0.008, 0.36, M.mint(), x, 0.95, -y, 8); add(g, new THREE.ConeGeometry(0.11, 0.12, 24, 1, true), M.mint(), x, 1.16, -y); add(g, new THREE.CircleGeometry(0.1, 20), lamp(0xffe0b0, 1.6), x, 1.1, -y, false).rotation.x = Math.PI / 2; }
      block(a, b, c, d);
    }
    for (const s of chairs) {
      const p = s.poly, x = p.reduce((t, q) => t + q[0], 0) / 4, y = p.reduce((t, q) => t + q[1], 0) / 4;
      const tb = tops.find((t) => x >= t.rect[0] && x <= t.rect[2]).rect, face = y > (tb[1] + tb[3]) / 2 ? 1 : -1;
      box(g, 0.44, 0.05, 0.42, M.sky(), x, 0.46, -y);
      const bk = box(g, 0.42, 0.34, 0.04, M.sky(), x, 0.72, -(y + face * 0.2)); bk.rotation.x = -face * 0.12;
      for (const sx of [-0.2, 0.2]) add(g, pipe([[x + sx, 0.012, -(y - face * 0.22)], [x + sx, 0.012, -(y + face * 0.18)], [x + sx, 0.44, -(y - face * 0.2)], [x + sx, 0.44, -(y + face * 0.2)], [x + sx, 0.88, -(y + face * 0.23)]], 0.011, { bend: 0.06, radial: 8 }), M.chrome(), 0, 0, 0);
    }
  }
  // 25 기둥 둘레 고리 열람상 (검토 7차) — 코르크 얹은 오크 상판 40 · 아연도 강관 다리 Ø60 · 굽은 벤치 토막 · 키 큰 스탠드 5
  {
    const secs = shapes(25, 'sector'), legs = (cx, cy, r, a0, a1, n, h) => { for (let i = 0; i < n; i++) { const t = rad(a0 + (a1 - a0) * (i + 0.5) / n); cyl(g, 0.03, h, M.galv(), cx + r * Math.cos(t), h / 2, -(cy + r * Math.sin(t)), 16); } };
    secs.forEach(([cx, cy, r0, r1, a0, a1], k) => {
      const A0 = rad(a0), A1 = rad(a1), H = k === 0 ? 0.72 : 0.45;
      add(g, planExtrude(sectorShape(cx, cy, r0, r1, A0, A1), 0.034), M.oak(), 0, H - 0.04, 0);
      add(g, planExtrude(sectorShape(cx, cy, r0 + 0.012, r1 - 0.012, A0 + 0.012 / r1, A1 - 0.012 / r1), 0.006), M.cork(), 0, H - 0.006, 0);
      if (k === 0) legs(cx, cy, (r0 + r1) / 2, a0 + 6, a1 - 6, 8, H - 0.04);
      else { legs(cx, cy, r0 + 0.07, a0 + 6, a1 - 6, 2, H - 0.04); legs(cx, cy, r1 - 0.07, a0 + 6, a1 - 6, 2, H - 0.04); }
      const m = (r0 + r1) / 2, mc = rad((a0 + a1) / 2);
      block(cx + m * Math.cos(mc) - 0.5, cy + m * Math.sin(mc) - 0.5, cx + m * Math.cos(mc) + 0.5, cy + m * Math.sin(mc) + 0.5);
    });
    for (const [x, y] of shapes(25, 'circle')) {   // 키 큰 가는 스탠드: 흰 대 Ø12 · 상 위 0.55 · 흰 원뿔 갓 Ø0.28 × 0.22
      cyl(g, 0.07, 0.012, M.white(), x, 0.726, -y, 20); cyl(g, 0.006, 0.55, M.white(), x, 0.72 + 0.275, -y, 8);
      add(g, new THREE.ConeGeometry(0.14, 0.22, 28, 1, true), M.white(), x, 0.72 + 0.55 + 0.04, -y);
      add(g, new THREE.CircleGeometry(0.13, 24), lamp(0xffe6c0, 1.7), x, 0.72 + 0.55 - 0.065, -y, false).rotation.x = Math.PI / 2;
    }
  }
  // 25-2 고정 자리 (검토 14차): 벤치 토막마다 크림 방석 2 · 고리 상 위 펼친 책 5 와 더미 2 — 가운데는 SKP 각기둥(0.34 × 0.43, 바닥 ~ 천장) 그대로
  {
    const [[cx, cy, r0, r1], ...bn] = shapes(25, 'sector'), rm = (r0 + r1) / 2;
    for (const [, , b0, b1, a0, a1] of bn) for (const f of [0.27, 0.73]) { const t = rad(a0 + (a1 - a0) * f), r = (b0 + b1) / 2; cyl(g, 0.14, 0.035, M.creamFab(), cx + r * Math.cos(t), 0.4675, -(cy + r * Math.sin(t)), 32); }
    [[-12, 0], [62, 1], [118, 2], [182, 3], [238, 0]].forEach(([dg, k]) => { const t = rad(dg), x = cx + rm * Math.cos(t), y = cy + rm * Math.sin(t); openBook(g, x, 0.722, -y, face(Math.cos(t), Math.sin(t)), 0, 0.32, 0.22, k); });
    for (const dg of [8, 160]) { const t = rad(dg); pile(cx + rm * Math.cos(t), 0.722, cy + rm * Math.sin(t), 3, 0.2, t); }
  }
  // 26 창가 서가 카운터 2 — 창 쪽 절반 밑 월넛 책 선반 · 월넛 서가 지느러미 4 (200 × 650 × 2,200) · 작은 갓 등 8
  {
    // 검토 6차: 칸마다 다른 자리 — 스툴 카운터 2 · 창턱 벤치 굴 2 · 높은 상 1 · 낮은 라운지 1 + 서가 지느러미 4
    const all = item(26).shapes.filter((s) => s.rect), W = (s) => s.rect[2] - s.rect[0], D = (s) => s.rect[3] - s.rect[1];
    const fins = all.filter((s) => W(s) < 0.3).map((s) => s.rect), fx = fins.map(([a, , c]) => (a + c) / 2);
    const counters = all.filter((s) => !s.r && W(s) > 2 && D(s) > 0.5).map((s) => s.rect);
    const unders = all.filter((s) => !s.r && W(s) > 2 && D(s) < 0.26).map((s) => s.rect);
    const benches = all.filter((s) => s.r === 0.08).map((s) => s.rect);
    const chairs = all.filter((s) => s.r === 0.2).map((s) => s.rect);
    const highs = all.filter((s) => !s.r && W(s) > 1 && Math.abs(D(s) - 0.45) < 0.02).map((s) => s.rect);
    const lows = all.filter((s) => !s.r && W(s) > 1 && Math.abs(D(s) - 0.3) < 0.02).map((s) => s.rect);
    const circ = shapes(26, 'circle');
    const finGlow = lamp(0xffe6c0, 1.1);
    const shade = (x, y, h) => { cyl(g, 0.006, 0.28, M.brass(), x, h + 0.14, -y, 8); const sh = cyl(g, 0.09, 0.12, lamp(0xffe6c0, 1.2, 0xe8dcc6), x, h + 0.31, -y, 24); sh.castShadow = false; };
    // 창턱 벤치 굴: 탠 가죽 벤치 450 + 창 쪽 등쿠션 + 크림 방석 · 위 월넛 지붕 판 + 매립 빛
    for (const [a, b, c, d] of benches) {
      rbx(a + 0.02, b, c - 0.02, d - 0.05, 0, 0.08, M.walnutDk()); for (let i = 0, w = (c - a) / 3; i < 3; i++) { soft(g, a + w * i + 0.003, b, a + w * (i + 1) - 0.003, d, 0.08, 0.45, 0.04, M.tan()); soft(g, a + w * i + 0.003, b, a + w * (i + 1) - 0.003, b + 0.14, 0.44, 0.9, 0.05, M.tan()); }
      for (const [x, y, r] of circ.filter(([x, , r]) => r > 0.19 && r < 0.22 && x > a && x < c)) cyl(g, r, 0.08, M.creamFab(), x, 0.49, -y, 28);
      rbx(a - 0.05, b, c + 0.05, d + 0.02, 2.17, 2.2, M.walnut());
      for (const [x, y] of lampsIn(a, b, c, d)) if (!fx.some((f) => Math.abs(f - x) < 0.2)) add(g, new THREE.CircleGeometry(0.09, 24), lamp(0xffe2b8, 1.6), x, 2.165, -y, false).rotation.x = Math.PI / 2;
      block(a, b, c, d);
    }
    // 높은 상 1,050 (오크 상판 · 강관 다리) — 스툴은 05 묶음에서
    for (const [a, b, c, d] of highs) {
      rbx(a, b, c, d, 1.01, 1.05, M.oak());
      for (const x of [a + 0.12, c - 0.12]) for (const y of [b + 0.1, d - 0.1]) cyl(g, 0.02, 1.01, M.charcoal(), x, 0.505, -y, 12);
      for (const [x, y] of lampsIn(a, b, c, d)) shade(x, y, 1.05);
      block(a, b, c, d);
    }
    // 낮은 라운지: 창 밑 낮은 서가 600 (책등 북쪽) + 크림 안락의자 2 + 코발트 원탁
    for (const [a, b, c, d] of lows) {
      rbx(a, b, c, b + 0.02, 0, 0.6, M.oak()); for (const x of [a, c - 0.025]) rbx(x, b, x + 0.025, d, 0, 0.6, M.oak());
      rbx(a, b, c, d, 0, 0.06, M.walnutDk()); rbx(a, b, c, d, 0.3, 0.322, M.oak()); rbx(a - 0.01, b, c + 0.01, d + 0.01, 0.6, 0.63, M.oak());
      for (const h of [0.06, 0.322]) spineRowX(a + 0.025, c - 0.025, d, h, 0.26, d - b - 0.04, -1);
      for (const [x, y] of lampsIn(a, b, c, d)) globe(x, (b + d) / 2, 0.63, 0.07);
      block(a, b, c, d);
    }
    const tbls = circ.filter(([, , r]) => Math.abs(r - 0.21) < 0.001);   // 오크 작은 원탁 (라운지 칸마다)
    for (const [a, b, c, d] of chairs) {   // 낮은 탠 가죽 안락의자 — 등받이는 탁자 반대쪽
      const cxm = (a + c) / 2, t = tbls.reduce((p, q) => (Math.abs(q[0] - cxm) < Math.abs(p[0] - cxm) ? q : p), tbls[0]);
      const west = t ? cxm < t[0] : true, back = west ? [a, a + 0.16] : [c - 0.16, c];
      rbx(a + 0.03, b + 0.03, c - 0.03, d - 0.03, 0.0, 0.08, M.walnutDk());
      soft(g, a, b, c, d, 0.08, 0.36, 0.05, M.tan()); soft(g, back[0], b, back[1], d, 0.3, 0.7, 0.06, M.tan());
      for (const y of [b, d - 0.12]) soft(g, a, y, c, y + 0.12, 0.3, 0.54, 0.05, M.tan());
      block(a, b, c, d);
    }
    for (const [x, y, r] of tbls) { cyl(g, r, 0.03, M.oak(), x, 0.485, -y, 40); cyl(g, 0.025, 0.47, M.oak(), x, 0.235, -y, 16); cyl(g, 0.14, 0.02, M.oak(), x, 0.01, -y, 28); }
    for (const [a, b, c, d] of counters) {
      rbx(a, b, c, d, 1.01, 1.05, M.oak());
      for (const [x, y] of lampsIn(a, b, c, d)) {
        if (fx.some((f) => Math.abs(f - x) < 0.2)) continue; // 지느러미 자리 등은 지느러미 선반 빛 띠로
        shade(x, y, 1.05);
      }
      block(a, b, c, d);
    }
    for (const [a, b, c, d] of unders) { // 창 쪽 절반 밑 선반 (책등은 앉는 쪽 = 북) — 무릎 자리는 비움
      rbx(a, b, c, b + 0.02, 0, 1.01, M.walnut());
      for (const x of [a, c - 0.025]) rbx(x, b, x + 0.025, d, 0, 1.01, M.walnut());
      rbx(a + 0.025, b + 0.02, c - 0.025, d - 0.01, 0, 0.07, M.walnutDk());
      rbx(a + 0.025, b + 0.02, c - 0.025, d, 0.52, 0.545, M.walnut());
      // 칸막이: 지느러미 자리 + 그 사이 약 1.2 m 마다
      const divs = fins.filter(([fa, , fc]) => fa > a && fc < c).map(([fa, , fc]) => [fa, fc]);
      for (let x = a + 1.22; x < c - 0.3; x += 1.22) if (!divs.some(([p, q]) => x > p - 0.35 && x < q + 0.35)) divs.push([x - 0.012, x + 0.012]);
      divs.sort((p, q) => p[0] - q[0]);
      for (const [p, q] of divs) rbx(p, b + 0.02, q, d, 0.07, 1.01, M.walnut());
      const edges = [a + 0.025, ...divs.flat(), c - 0.025];
      for (let i = 0; i < edges.length; i += 2) for (const h of [0.07, 0.545]) spineRowX(edges[i], edges[i + 1], d, h, 0.42, d - b - 0.04, -1);
    }
    for (const [a, b, c, d] of fins) { // 서가 지느러미: 카운터 밑은 막힌 판, 위로는 양면(동 · 서) 책등 3 칸
      const xm = (a + c) / 2;
      rbx(a, b, c, d, 0, 1.01, M.walnut());
      for (const y of [b, d - 0.03]) rbx(a, y, c, y + 0.03, 1.01, 2.2, M.walnut());
      rbx(a, b, c, d, 2.17, 2.2, M.walnut());
      rbx(xm - 0.008, b + 0.03, xm + 0.008, d - 0.03, 1.05, 2.17, M.walnutDk());
      const lv = [1.05, 1.45, 1.82];
      lv.forEach((h, k) => {
        if (k) rbx(a, b + 0.03, c, d - 0.03, h - 0.022, h, M.walnut());
        else rbx(a, b + 0.03, c, d - 0.03, 1.01, h, M.walnut());
        if (k) for (const [x0, x1] of [[a + 0.004, a + 0.012], [c - 0.012, c - 0.004]]) rbx(x0, b + 0.04, x1, d - 0.04, h - 0.028, h - 0.022, finGlow);
        const top = lv[k + 1] ?? 2.17;
        for (const [xf, s] of [[a, 1], [c, -1]]) spineRowY(b + 0.03, d - 0.03, xf, h, Math.min(0.32, top - h - 0.04), 0.085, s);
      });
      block(a, b, c, d);
    }
  }
  // ── 28 돔 니치 벽 (크롬 테 유리 돔 Ø400 × 8, 중심 1,500 · 스테인리스 턱) + 볼록 낮은 쇼케이스 「Desserts」 ──
  // 벽 틀: 원점 (ox, oy) = 벽 앞면 가운데, a = 평면 회전 (0 이면 벽이 남쪽을 봄). 로컬 u = 벽을 따라, v = 벽 안쪽(+) / 방 쪽(−)
  const wallFrame = (ox, oy, a) => {
    const fg = new THREE.Group(); fg.position.set(ox, 0, -oy); fg.rotation.y = a; g.add(fg);
    const ca = Math.cos(a), sa = Math.sin(a), W = (u, v) => [ox + u * ca - v * sa, oy + u * sa + v * ca];
    const lbx = (u0, v0, u1, v1, h0, h1, mat) => box(fg, u1 - u0, h1 - h0, v1 - v0, mat, (u0 + u1) / 2, (h0 + h1) / 2, -(v0 + v1) / 2);
    const blk = (u0, v0, u1, v1) => { const p = [W(u0, v0), W(u1, v0), W(u0, v1), W(u1, v1)]; block(Math.min(...p.map((q) => q[0])), Math.min(...p.map((q) => q[1])), Math.max(...p.map((q) => q[0])), Math.max(...p.map((q) => q[1]))); };
    return { fg, W, a, lbx, blk };
  };
  // 검토 7차 — 니치 격자 벽: 탠 무광 패널 덧마감(두께 T) 한 면 · 둥근 니치 Ø0.42 × 0.22 (월넛 고리 테 · 흰 백라이트 속 · 아래 1/3 선반) · 민문
  // u0..u1 = 벽 길이, ns = [[u, h]] 니치 중심, doors = [[ua, ub]], base = 걸레받이 단 높이 (구간별 [ua, ub, h])
  // 검토 14차: 안쪽 원통 벽도 같은 크림 빛(양면) — 비스듬히 봐도 흰 빛 니치. 세기는 책 윤곽이 남게 낮춘다
  const NR = 0.21, ND = 0.22, nicheGlow = lamp(0xfff0d8, 0.5, 0xe9e0cf), nicheWallGlow = lamp(0xfff0d8, 0.58, 0xe9e0cf), ringGeo = (() => { const s = new THREE.Shape(); s.absarc(0, 0, NR + 0.03, 0, Math.PI * 2, false); const h = new THREE.Path(); h.absarc(0, 0, NR, 0, Math.PI * 2, true); s.holes.push(h); return new THREE.ExtrudeGeometry(s, { depth: 0.01, bevelEnabled: false, curveSegments: 40 }); })();
  nicheWallGlow.side = nicheGlow.side = THREE.DoubleSide;
  const NICHE_CELLS = [1, 4, 13, 5, 10, 7, 11, 2, 15, 8];   // 흰 바탕에서 윤곽이 서는 진한 표지만
  let nicheNo = 0;
  const linerGeo = new THREE.CylinderGeometry(NR - 0.002, NR - 0.002, ND, 40, 1, true); linerGeo.rotateX(Math.PI / 2);
  const nicheWall = (F, u0, u1, T, ns, doors, bases, CHH = 3.48) => {
    const { fg, W, a, lbx } = F, pnl = M.panel(), seam = M.walnutDk();
    const ws = new THREE.Shape([[u0, 0], [u1, 0], [u1, CHH], [u0, CHH]].map(([u, v]) => new THREE.Vector2(u, v)));
    for (const [u, h] of ns) { const p = new THREE.Path(); p.absarc(u, h, NR, 0, Math.PI * 2, true); ws.holes.push(p); }
    add(fg, new THREE.ExtrudeGeometry(ws, { depth: T, bevelEnabled: false, curveSegments: 40 }), pnl, 0, 0, -T);
    for (const [ba, bb, bh] of bases) lbx(ba, -0.015, bb, 0, 0, bh, pnl);                     // 같은 색 걸레받이 단 (살짝 돌출)
    const us = [...new Set(ns.map(([u]) => +u.toFixed(3)))].sort((p, q) => p - q);
    for (const u of us) for (const su of [u - 0.31, u + 0.31]) if (su > u0 + 0.05 && su < u1 - 0.05 && !doors.some(([da, db]) => su > da - 0.05 && su < db + 0.05)) lbx(su - 0.002, -0.0015, su + 0.002, 0, 0.75, CHH, seam); // 세로 실금
    for (const h of [1.76, 2.38]) lbx(u0, -0.0015, u1, 0, h - 0.002, h + 0.002, seam);         // 가로 줄눈 2
    for (const [da, db] of doors) {                                                            // 민문: 같은 패널 · 문 둘레 그림자 줄눈 · 가는 세로 손잡이
      for (const u of [da, db - 0.006]) lbx(u, -0.002, u + 0.006, 0, 0, 2.15, seam);
      lbx(da, -0.002, db, 0, 2.144, 2.15, seam);
      lbx(da + 0.06, -0.06, da + 0.08, -0.04, 0.82, 1.32, M.charcoal());
      for (const h of [0.86, 1.28]) lbx(da + 0.064, -0.04, da + 0.076, 0, h - 0.006, h + 0.006, M.charcoal());
    }
    ns.forEach(([u, h], i) => {
      add(fg, ringGeo, M.walnut(), u, h, 0);                                                    // 월넛 고리 테 (10 돌출)
      add(fg, linerGeo, nicheWallGlow, u, h, -ND / 2, false);                                        // 흰 백라이트 속
      add(fg, new THREE.CircleGeometry(NR, 32), nicheGlow, u, h, -ND + 0.002, false);
      const sh = h - NR + 0.14; lbx(u - 0.17, 0.02, u + 0.17, ND - 0.01, sh - 0.012, sh, M.walnut());   // 아래 1/3 얇은 선반
      const kind = nicheNo % 5, cl = NICHE_CELLS[(nicheNo * 3) % 10], cl2 = NICHE_CELLS[(nicheNo * 3 + 4) % 10]; nicheNo++;   // 니치 번호로 물건을 정한다 (어느 각도에서나 같다)
      const [bx, by] = W(u + (kind === 2 ? -0.045 : 0), 0.1);
      if (kind === 0 || kind === 3) cover(bx, sh + 0.002, by, 0.16, 0.22, a + (kind ? 0.16 : -0.14), -0.12, { t: 0.026, cell: cl });                // 세운 책 한 권
      else if (kind === 2) { cover(bx, sh + 0.002, by, 0.13, 0.19, a - 0.12, -0.12, { t: 0.024, cell: cl }); cyl(fg, 0.034, 0.085, M.terracotta(), u + 0.09, sh + 0.0425, -0.11, 20); } // 책 + 작은 도자 잔
      else if (kind === 1) { const top = pile(bx, sh, by, 3, 0.18, a); add(fg, new THREE.SphereGeometry(0.034, 20, 14), M.cobalt(), u, top + 0.034, -0.1); }                          // 눕힌 책 3 + 코발트 공
      else { for (let j = 0; j < 4; j++) { const [x, y] = W(u - 0.07 + j * 0.042, 0.11); bookItems.push({ x, y: sh + 0.1 - (j % 2) * 0.012, z: -y, w: 0.034, h: 0.2 - (j % 2) * 0.024, d: 0.13, ry: a, color: CELL[j % 2 ? cl : cl2] }); } }   // 책등 4
    });
    F.blk(u0, -0.02, u1, T);
  };
  // 볼록 낮은 쇼케이스 (반타원: 벽을 따라 반지름 rx, 방 쪽으로 ry, 높이 H)
  const bulgeCase = (F, rx0, ry0, H = 0.95) => {
    const { fg, W, a } = F;
    const arcPts = (rx, ry) => Array.from({ length: 41 }, (_, i) => { const t = Math.PI + (Math.PI * i) / 40; return [rx * Math.cos(t), ry * Math.sin(t)]; });
    const half = (rx, ry) => polyShape(arcPts(rx, ry));
    const shell = (rx, ry, t) => polyShape([...arcPts(rx, ry), ...arcPts(rx - t, ry - t).reverse()]);
    const k0 = 0.27;
    add(fg, slab(half(rx0 - 0.05, ry0 - 0.05), 0, 0.04), M.dark(), 0, 0, 0);
    add(fg, slab(shell(rx0 - 0.05, ry0 - 0.05, 0.012), 0.012, 0.03), lamp(0xffe2b8, 1.6), 0, 0, 0, false); // 걸레받이 빛
    add(fg, slab(half(rx0, ry0), 0.04, k0), M.walnut(), 0, 0, 0);
    add(fg, slab(half(rx0 - 0.02, ry0 - 0.02), k0, k0 + 0.02), M.oak(), 0, 0, 0);
    add(fg, slab(shell(rx0, ry0, 0.012), k0, H - 0.02), M.glass(), 0, 0, 0, false);
    add(fg, slab(half(rx0, ry0), H - 0.02, H), M.glass(), 0, 0, 0, false);
    add(fg, slab(shell(rx0, ry0, 0.02), H - 0.02, H), M.steelTop(), 0, 0, 0);
    F.lbx(-rx0 + 0.12, -0.014, rx0 - 0.12, -0.006, k0 + 0.03, H - 0.04, lamp(0xfff4e2, 1.25, 0xffffff)); // 밝은 속 조명 (뒤판)
    const MS = { rx: rx0 - 0.3, ry: Math.max(0.2, ry0 - 0.34), h: 0.6 };      // 윗단 오크 선반 (뒤로 물림)
    add(fg, slab(half(MS.rx, MS.ry), MS.h, MS.h + 0.022), M.oak(), 0, 0, 0);
    add(fg, slab(shell(MS.rx, MS.ry, 0.012), MS.h - 0.006, MS.h), lamp(0xffe2b8, 1.2), 0, 0, 0, false);
    for (const t of [rad(215), rad(325)]) cyl(fg, 0.01, MS.h - k0 - 0.02, M.chrome(), (MS.rx - 0.05) * Math.cos(t), k0 + 0.02 + (MS.h - k0 - 0.02) / 2, -((MS.ry - 0.05) * Math.sin(t)), 10);
    const stack = (u, v, h0, n, wMax = 0.2) => { const [x, y] = W(u, v); let hh = h0; for (let i = 0; i < n; i++) { const t = 0.022 + R() * 0.02; bookItems.push({ x, y: hh + t / 2, z: -y, w: wMax - i * 0.02, h: t, d: wMax * 0.75 - i * 0.015, ry: a + (R() - 0.5) * 0.5, color: bookColor(R) }); hh += t; } };
    for (const deg of [200, 270, 340]) { // 층층 받침 (책을 케이크처럼)
      const t = rad(deg), u = rx0 * 0.8 * Math.cos(t), v = ry0 * 0.7 * Math.sin(t), b0 = k0 + 0.02;
      cyl(fg, 0.01, 0.29, M.chrome(), u, b0 + 0.145, -v, 10);
      cyl(fg, 0.13, 0.012, M.chrome(), u, b0 + 0.09, -v, 32); stack(u, v, b0 + 0.096, 2, 0.19);
      cyl(fg, 0.085, 0.012, M.chrome(), u, b0 + 0.28, -v, 28); stack(u, v, b0 + 0.286, 1, 0.12);
    }
    for (const deg of [235, 305]) { // 유리 클로슈 2 (윗단)
      const t = rad(deg), u = MS.rx * 0.6 * Math.cos(t), v = MS.ry * 0.55 * Math.sin(t), b0 = MS.h + 0.022;
      cyl(fg, 0.11, 0.012, M.oak(), u, b0 + 0.006, -v, 28); stack(u, v, b0 + 0.012, 3, 0.15);
      const d = add(fg, new THREE.SphereGeometry(0.1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), M.glass(), u, b0 + 0.012, -v, false); d.scale.y = 1.6;
    }
    F.blk(-rx0, -ry0, rx0, 0);
  };
  {
    const { NW, EW, NICHE, NICHE_E } = F1.curation, ox = (NW.x0 + NW.x1) / 2, FN = wallFrame(ox, NW.y, 0);
    nicheWall(FN, NW.x0 - ox, NW.x1 - ox, NW.T, NICHE.map(([x, h]) => [x - ox, h]), NW.doors.map(([a, b]) => [a - ox, b - ox]),
      [[NW.x0 - ox, NW.doors[0][0] - ox, 0.55], [NW.doors[0][1] - ox, NW.doors[1][0] - ox, 0.75], [NW.doors[1][1] - ox, NW.x1 - ox - NW.T, 0.75]]);
    // 볼록 낮은 쇼케이스 — 평면 바깥 유리 꼴에서 반지름을 읽는다
    const s = item(28).shapes, gp = s.filter((q) => q.poly)[0].poly, gx = gp.map((p) => p[0]), gy = gp.map((p) => p[1]), sx = (Math.max(...gx) + Math.min(...gx)) / 2;
    bulgeCase(wallFrame(sx, NW.y, 0), (Math.max(...gx) - Math.min(...gx)) / 2, NW.y - Math.min(...gy));
    for (const [x, y] of lampsIn(sx - 0.3, NW.y - 1, sx + 0.3, NW.y - 0.1)) globe(x, y, 0.95, 0.07);
    // 35 동쪽 벽 (벽이 서쪽을 봄: u = −y 방향)
    const cy2 = (EW.y0 + EW.y1) / 2, FE = wallFrame(EW.x, cy2, -Math.PI / 2);
    nicheWall(FE, cy2 - EW.y1, cy2 - EW.y0, NW.T, NICHE_E.map(([y, h]) => [cy2 - y, h]), [], [[cy2 - EW.y1, cy2 - EW.y0, 0.75]]);
    const e = item(35).shapes.filter((q) => q.poly)[0].poly, ex = e.map((p) => p[0]), ey = e.map((p) => p[1]), ecy = (Math.min(...ey) + Math.max(...ey)) / 2;
    bulgeCase(wallFrame(EW.x, ecy, -Math.PI / 2), (Math.max(...ey) - Math.min(...ey)) / 2, EW.x - Math.min(...ex));
    for (const [x, y] of lampsIn(EW.x - 0.8, ecy - 0.3, EW.x - 0.2, ecy + 0.3)) globe(x, y, 0.95, 0.07);
    // 검토 10차: 문 둘레 흰 벽도 같은 탠 패널로 이어 한 면 — 문은 가장 큰 니치 (월넛 테 · 크림 빛 속)
    {
      const { fg, lbx } = FE, U = (y) => cy2 - y, ua = U(EW.y0), ub = U(28.46), ue = U(27.86), H1 = 2.74, r = 0.32, T = NW.T, pnl = M.panel(), seam = M.walnutDk(), CHH = 3.48;
      nicheWall(FE, ub, ue, T, [[U(28.16), 1.45], [U(28.16), 2.07]], [], [[ub, ue, 0.75]]);
      const arch = (p, d, rev) => { const q = r + d, A = [[ua - d, 0], [ua - d, H1 - r]]; for (let i = 1; i <= 16; i++) { const t = Math.PI - (i / 16) * Math.PI / 2; A.push([ua + r + q * Math.cos(t), H1 - r + q * Math.sin(t)]); } for (let i = 0; i <= 16; i++) { const t = Math.PI / 2 - (i / 16) * Math.PI / 2; A.push([ub - r + q * Math.cos(t), H1 - r + q * Math.sin(t)]); } A.push([ub + d, 0]); return rev ? A.reverse() : A; };
      const V = (l) => l.map(([x, y]) => new THREE.Vector2(x, y)), ex = (pts, depth, mat, z) => add(fg, new THREE.ExtrudeGeometry(new THREE.Shape(V(pts)), { depth, bevelEnabled: false }), mat, 0, 0, z);
      ex([[ua, CHH], [ua, H1 - r], ...arch(0, 0).slice(2, -1), [ub, CHH]], T, pnl, -T);                       // 문 위 패널
      ex([...arch(0, 0.05), ...arch(0, 0, true)], 0.012, M.walnut(), 0);                                         // 월넛 테
      ex([...arch(0, 0), ...arch(0, -0.014, true)], T - 0.01, lamp(0xfff0d8, 0.3, 0xf0e6d2), -T + 0.005);        // 크림 빛 속
      for (const y of [29.22, 29.97]) lbx(U(y) - 0.002, -0.0015, U(y) + 0.002, 0, H1 + 0.05, CHH, seam);
      for (const [p, q] of [[EW.y0, 30.655], [28.595, 28.46]]) lbx(U(p), T - 0.03, U(q), T - 0.012, 0, 2.44, M.creamTop());   // 문틀 옆 메움
      add(fg, new THREE.PlaneGeometry(ub - ua, 0.31), lamp(0xfff0d8, 0.42, 0xf0e6d2), (ua + ub) / 2, 2.59, -T + 0.03, false);                  // 문 위 크림 빛 판 (글자 없음)
      rbx(23.45, 27.45, 23.48, 27.86, 0, CHH, pnl); rbx(23.48, 27.822, 23.515, 27.86, 0, CHH, pnl);              // 기둥 서쪽 면
    }
  }
  // ── 33 아트북 독서대 2 (검은 철제 이젤 대 700 × 500 × 1,150 · 기울인 받침에 펼친 큰 아트북) ──
  {
    const s = item(33).shapes.filter((q) => q.poly), steel = M.charcoal(), TILT = 0.35, RH = 1.05;
    for (let k = 0; k < s.length / 2; k++) {
      const q = rrOf(s[k].poly), bk = rrOf(s[k + s.length / 2].poly), col = hexOf(s[k + s.length / 2].style);
      const lg = new THREE.Group(); lg.position.set(q.x, 0, -q.y); lg.rotation.y = q.a; g.add(lg);
      const rest = (z) => RH - z * Math.sin(TILT);
      for (const lx of [-0.31, 0.31]) for (const lz of [-0.2, 0.2]) { const hh = rest(lz) - 0.02; box(lg, 0.022, hh, 0.022, steel, lx, hh / 2, lz); }
      for (const lz of [-0.2, 0.2]) box(lg, 0.62, 0.02, 0.02, steel, 0, 0.22, lz);
      for (const lx of [-0.31, 0.31]) box(lg, 0.02, 0.02, 0.4, steel, lx, 0.22, 0);
      const rg = new THREE.Group(); rg.position.set(0, RH, 0); rg.rotation.x = TILT; lg.add(rg);
      box(rg, q.w, 0.016, q.h, steel, 0, 0, 0);
      box(rg, q.w, 0.05, 0.016, steel, 0, 0.025, q.h / 2 - 0.008);                 // 앞 턱
      for (const sx of [-1, 1]) box(rg, bk.w / 2 - 0.005, 0.018, bk.h, std(col, { roughness: 0.6 }), sx * bk.w / 4, 0.017, 0.02);
      lg.updateMatrix(); rg.updateMatrix();
      for (const sx of [-1, 1]) covers.push({ m: lg.matrix.clone().multiply(rg.matrix).multiply(mtx(sx * bk.w / 4, 0.0275, 0.02, 0, -Math.PI / 2)), w: bk.w / 2 - 0.03, h: bk.h - 0.03, cell: Math.floor(R() * 16) });
      block(q.x - 0.4, q.y - 0.3, q.x + 0.4, q.y + 0.3);
    }
  }
  // ── 29 영상 콘텐츠 바 (원형 연회색 카운터 Ø1,600 × 950 · 가는 철 다리 · 스테인리스 기둥 2 · 등진 세로 화면 2) + 둘레 낮은 흰 앞보기 서가 세 토막 ──
  {
    // 검토 6차: 두 덩이 — 원형 카운터 Ø1,600 × 950 (스테인리스 받침 + 크림 상판) · 짧은 기둥 2 · 세로 화면 2 (윗면 2,300, 천장에 안 닿음) · 남쪽 낮은 서가 한 토막
    // 검토 7차: 가는 각관 다리 12 위에 뜬 얇은 고리 상판(Ø1.9 / Ø1.3 · 윗면 0.95 · 옆띠 0.20) + 기둥 Ø70 둘 · 세로 화면 3 면 삼각기둥(1.05 ~ 2.45)
    const sec = shapes(29, 'sector'), TOPH = 0.95, SH0 = 1.05, SH1 = 2.45, SW = 0.8, AP = SW / (2 * Math.sqrt(3));
    const rings = sec.filter((q) => q[4] === 0);
    const frame = (seed) => canvasTex(270, 390, (c, w, h) => {
      const r = rnd(seed), pal = ['#ff5a36', '#1f47d6', '#f2c400', '#3fae3a', '#f2a0b5', '#9cc4e8', '#f26a1b', '#ffffff'];
      const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, pal[seed % 4]); gr.addColorStop(1, pal[(seed + 3) % 7]); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 7; i++) { c.fillStyle = pal[Math.floor(r() * pal.length)]; c.globalAlpha = 0.85; c.beginPath(); c.arc(r() * w, r() * h, 20 + r() * 70, 0, Math.PI * 2); c.fill(); }
      c.globalAlpha = 1; c.fillStyle = '#f4efe6'; c.save(); c.translate(w * 0.5, h * 0.52); c.rotate(-0.12); c.fillRect(-55, -78, 110, 156); c.fillStyle = pal[seed % 3]; c.fillRect(-55, -78, 14, 156); c.restore(); // 책 한 권
      c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(0, h - 40, w, 40); c.fillStyle = '#ffffff'; c.fillRect(16, h - 24, w * (0.3 + r() * 0.4), 6); // 재생 막대
    });
    const cream = M.creamTop(), full = Math.PI * 2;
    rings.forEach(([cx, cy, r0, r1], k) => {
      const BH = 0.2;                                                                                     // rings 는 이미 덩이마다 하나 (start 0 인 반원만 골랐다) — 건너뛰지 않는다
      add(g, planExtrude(sectorShape(cx, cy, r0, r1, 0, full), BH - 0.03), M.marble(), 0, TOPH - BH, 0);        // 인조대리석 옆띠 · 몸
      add(g, planExtrude(sectorShape(cx, cy, r0 - 0.005, r1 + 0.005, 0, full), 0.03), cream, 0, TOPH - 0.03, 0); // 크림 윗면
      add(g, planExtrude(sectorShape(cx, cy, r1 - 0.06, r1 - 0.05, 0, full), 0.01), lamp(0xffe2b8, 1.2), 0, TOPH - BH - 0.01, 0, false); // 밑 빛 줄
      for (let i = 0; i < 6; i++) for (const r of [r0 + 0.05, r1 - 0.05]) {                                // 각관 다리 30 × 30 × 12
        const t = rad(30 + i * 60), x = cx + r * Math.cos(t), y = cy + r * Math.sin(t);
        const lg = box(g, 0.03, TOPH - BH, 0.03, M.charcoal(), x, (TOPH - BH) / 2, -y); lg.rotation.y = t;
      }
      for (const dx of [-0.12, 0.12]) cyl(g, 0.035, SH1, M.chrome(), cx + dx, SH1 / 2, -cy, 24);           // 스테인리스 기둥 Ø70 (화면 윗선에서 끝)
      const tri = new THREE.Shape([-90, 30, 150].map((a) => new THREE.Vector2(cx + 2 * AP * Math.cos(rad(a + 180)), cy + 2 * AP * Math.sin(rad(a + 180)))));
      for (const h of [SH0 - 0.02, SH1 - 0.02]) add(g, planExtrude(tri, 0.02), M.charcoal(), 0, h, 0);   // 위 · 아래 마구리
      [-90, 30, 150].forEach((a, j) => {                                                                   // 세로 화면 3 면 (바깥을 봄)
        const t = rad(a), x = cx + (AP - 0.03) * Math.cos(t), y = cy + (AP - 0.03) * Math.sin(t), ry = Math.atan2(Math.cos(t), -Math.sin(t)) ;
        const bx = box(g, SW, SH1 - SH0, 0.06, M.charcoal(), x, (SH0 + SH1) / 2, -y); bx.rotation.y = ry;
        const mat = new THREE.MeshStandardMaterial({ color: 0x050505, emissive: 0xffffff, emissiveMap: frame(3 + k + j), emissiveIntensity: 1.0, roughness: 0.3 });
        glows.push({ mat, base: 1.0, kind: 'lamp' });
        const sp = add(g, new THREE.PlaneGeometry(SW - 0.05, SH1 - SH0 - 0.05), mat, cx + (AP + 0.002) * Math.cos(t), (SH0 + SH1) / 2, -(cy + (AP + 0.002) * Math.sin(t)), false); sp.rotation.y = ry;
      });
      [-90 + 60, 90, 210].forEach((a, j) => {                                                              // 철판 받침 3 (태블릿 · 헤드폰)
        const t = rad(a), rm = (r0 + r1) / 2, x = cx + rm * Math.cos(t), y = cy + rm * Math.sin(t), ry = Math.atan2(Math.cos(t), -Math.sin(t));
        const pl = box(g, 0.26, 0.008, 0.2, M.charcoal(), x, TOPH + 0.004, -y); pl.rotation.y = ry;
        if (j === 1) { const hp = add(g, new THREE.TorusGeometry(0.075, 0.012, 10, 24, Math.PI), M.charcoal(), x, TOPH + 0.01, -y); hp.rotation.y = ry; }
        else { const tb = box(g, 0.24, 0.17, 0.012, M.charcoal(), x, TOPH + 0.09, -y); tb.rotation.set(-0.35, ry, 0, 'YXZ'); }
      });
      block(cx - r1, cy - r1, cx + r1, cy + r1);
    });
  }
  // ── 36 기울인 아연도 평대 「Tasting Table」 (띠 5 장 600 × 1,600, 높이 750 → 1,050 계단처럼 겹침 · 강관 다리) + 난간 앞 낮은 흰 턱 선반 1,100 + 고리 조명 Ø2,400 ──
  {
    const rs = shapes(36, 'rect'), [la, lb2, lc, ld] = rs[0], strips = rs.slice(1).sort((p, q) => p[1] - q[1]);
    // 검토 9차: 흰 턱 선반 → 유리 난간(1,100)보다 낮은 오크 책장(800) + 이어진 가죽 벤치(430) + 작은 곁 탁자. 계단 어귀 1 m 이상은 비운다
    const BY = ld - 1.62, oak = M.oakLight(), ch = M.charcoal(), W = 0.022; // 책장 = 북쪽 1.62 m, 벤치 = 나머지
    rbx(la + 0.03, BY + 0.03, lc - 0.05, ld - 0.03, 0, 0.05, M.dark());
    rbx(la, BY, la + W, ld, 0.05, 0.8, oak); rbx(la, BY, lc, ld, 0.778, 0.8, oak); rbx(la, BY, lc, ld, 0.05, 0.072, oak); rbx(la + W, BY + 0.02, lc - 0.02, ld - 0.02, 0.415, 0.435, oak);
    rbx(la + 0.24, BY + 0.02, la + 0.25, ld - 0.02, 0.07, 0.78, ch);                                                  // 속 뒤판 (어두운 바탕)
    for (let i = 0; i <= 3; i++) { const y = BY + (ld - BY - 0.03) * i / 3; rbx(la, y, lc, y + 0.03, 0.05, 0.8, oak); }
    for (const y of [BY + 0.0 - 0.003]) for (const x of [la + 0.16, la + 0.33]) { const d = cyl(g, 0.035, 0.006, ch, x, 0.63, -y, 28); d.rotation.x = Math.PI / 2; } // 벤치 쪽 옆판의 콘센트 둘
    for (let i = 0; i < 3; i++) for (const h of [0.074, 0.437]) for (let k = 0; k < 2; k++) cover(la + 0.36, h, BY + 0.03 + (i + 0.28 + k * 0.44) * (ld - BY - 0.03) / 3, 0.2, 0.27, Math.PI / 2, -0.2, { t: 0.028, cell: [7, 5, 4, 8, 1, 11, 13, 10, 2, 15, 12, 9][(i * 4 + k + (h > 0.1 ? 2 : 0)) % 12] });
    // 윗판: 비스듬한 오크 받침에 기댄 표지 한 줄 (끝 1,080 — 난간을 넘지 않는다) + 앞에 눕힌 책
    { const p = box(g, 0.016, 0.28, ld - BY - 0.1, oak, la + 0.16, 0.935, -(BY + ld) / 2); p.rotation.z = 0.26; rbx(la + 0.21, BY + 0.05, la + 0.225, ld - 0.05, 0.8, 0.815, oak); }
    for (let i = 0; i < 5; i++) cover(la + 0.205, 0.805, BY + 0.2 + i * 0.3, 0.19, 0.25, Math.PI / 2, -0.26, { t: 0.02, cell: [4, 1, 13, 5, 10][i] });
    for (let i = 0; i < 3; i++) pile(la + 0.37, 0.8, BY + 0.28 + i * 0.5, 1 + (i % 2), 0.2, Math.PI / 2);
    // 벤치: 오크 받침 상자(안으로 들임 · 밑 빛 줄) + 가죽 방석 둘
    rbx(la + 0.06, lb2 + 0.12, lc - 0.08, BY, 0, 0.3, oak); rbx(la, lb2, lc + 0.04, BY, 0.3, 0.34, oak);
    rbx(lc - 0.082, lb2 + 0.14, lc - 0.078, BY - 0.02, 0.275, 0.29, lamp(0xffd9a0, 1.4));
    { const n = 2, L2 = (BY - lb2) / n; for (let i = 0; i < n; i++) rbox(g, lc + 0.03 - la, 0.1, L2 - 0.008, 0.035, M.tan(), (la + lc + 0.03) / 2, 0.39, -(lb2 + L2 * (i + 0.5)), true, 3); }
    // 곁 탁자: 검은 판 받침 · 각 기둥 · 오크 상판
    { const ty = lb2 + 0.75, tx = lc + 0.02; rbx(tx - 0.3, ty - 0.13, tx + 0.14, ty + 0.13, 0.002, 0.012, ch); rbx(tx + 0.07, ty - 0.03, tx + 0.11, ty + 0.03, 0.012, 0.6, ch); rbx(tx - 0.26, ty - 0.14, tx + 0.14, ty + 0.14, 0.6, 0.625, oak); pile(tx - 0.08, 0.625, ty, 2, 0.19, 0.4); }
    block(la, lb2, lc + 0.14, ld);
    // 평대: 띠마다 남쪽이 낮고 북쪽이 높게 기울고, 다음 띠가 조금 더 높이 겹친다
    const n = strips.length, rise = 0.07, tilt = Math.atan2(rise, 0.6);
    strips.forEach(([a, b, c, d], i) => {
      const hs = 0.75 + (0.3 - rise) * (i / (n - 1)), hm = hs + rise / 2, len = (d - b) + 0.06;
      const p = box(g, c - a, 0.012, len, M.galv(), (a + c) / 2, hm, -(b + d) / 2); p.rotation.x = tilt;
      for (const x of [a + 0.06, c - 0.06]) for (const y of [b + 0.06, d - 0.06]) { const hh = hs + rise * ((y - b) / (d - b)) - 0.008; cyl(g, 0.014, hh, M.galv(), x, hh / 2, -y, 10); }
    });
    for (const x of [strips[0][0] + 0.06, strips[0][2] - 0.06]) rbx(x - 0.012, strips[0][1] + 0.06, x + 0.012, strips[n - 1][3] - 0.06, 0.18, 0.2, M.galv()); // 아래 가로 띠
    for (const [x, y] of [[9.4, 30.25], [10.2, 30.2], [9.75, 30.8], [10.35, 30.85], [9.25, 31.4], [10.0, 31.42], [9.6, 32.0], [10.3, 32.02], [9.35, 32.6], [10.05, 32.58]].map(([x, y]) => [x + 0.35, y])) { const k = Math.min(n - 1, Math.floor((y - strips[0][1]) / 0.6)); cover(x, 0.75 + (0.3 - rise) * (k / (n - 1)) + rise * 0.5 + 0.034 - 0.14, y, 0.22, 0.28, 0, -Math.PI / 2 + tilt, { t: 0.022 }); } // 눕힌 책 (cover 는 h + hh/2 에 중심)
    block(strips[0][0], strips[0][1], strips[0][2], strips[n - 1][3]);
    // 고리 조명: 가는 발광 고리 + 가는 줄 4
    const [hx, hy, hr] = shapes(36, 'circle')[0], HH = 2.6, ring = new THREE.TorusGeometry(hr, 0.016, 10, 120); ring.rotateX(Math.PI / 2);
    add(g, ring, lamp(0xfff0d8, 1.8, 0xf2ede4), hx, HH, -hy, false);
    for (let i = 0; i < 4; i++) { const t = rad(45 + i * 90); cyl(g, 0.0025, 3.5 - HH, M.charcoal(), hx + hr * Math.cos(t), (3.5 + HH) / 2, -(hy + hr * Math.sin(t)), 6, false); }
  }
  // ── 37 로비 쪽 입구 외관 (검토 10차) ──
  buildFacade(g, { cover, pile, lamp, signMat, BOLD, rbx });
  books(g, bookItems);
  coverMesh(g, covers);

  // ── 광원 (풀 12 안) ──
  const L = (x, y, h, c, i, d, kind) => lights.push({ p: [x, h, -y], c, i, d, kind });
  L(5.0, 17.0, 2.9, 0xfff0dc, 2.4, 14, 'fill');
  L(12.5, 17.0, 2.9, 0xfff0dc, 2.4, 14, 'fill');
  L(2.5, 23.0, 2.9, 0xfff0dc, 1.8, 12, 'fill');
  L(14.0, 31.0, 3.0, 0xfff0dc, 2.4, 14, 'fill');
  L(7.5, 23.7, 1.95, 0xffe2b8, 2.0, 6, 'lamp');   // 바 +1.0 m (검토 4차)
  L(12.2, 23.7, 1.95, 0xffe2b8, 2.0, 6, 'lamp');
  L(14.9, 23.7, 1.7, 0xffe6c8, 1.4, 4, 'lamp');
  L(7.9, 19.75, 2.4, 0xffc890, 1.6, 5, 'lamp');
  L(15.3, 17.8, 2.4, 0xffc890, 1.6, 6, 'lamp');
  L(0.8, 21.5, 1.1, 0xffe2b8, 1.4, 6, 'lamp');
  L(7.9, 11.9, 1.4, 0xffe6c0, 1.6, 9, 'lamp');
  L(17.2, 34.8, 0.9, 0xffe2b8, 0.9, 4, 'lamp');

  // 바깥 테 · 계단 보이드 · 로비(남동) · 기둥
  const lv = info.levels.F1.model, vd = info.voids[0];
  blockers.push({ x0: vd.minX, x1: vd.maxX, z0: vd.minZ, z1: vd.maxZ });
  block(lv.x[1], lv.y[0] - 5, lv.north.x[1] + 5, lv.north.y[0]);
  for (const c of info.columns) if (c.levels.includes('F1')) block(c.x - c.w / 2, c.y - c.d / 2, c.x + c.w / 2, c.y + c.d / 2);
  g.traverse((o) => { if (o.isMesh && o.material && o.material.transparent) o.castShadow = false; });
  return { group: g, blockers, glows, lights, bounds: { x0: lv.x[0], x1: lv.north.x[1], z0: -lv.north.y[1], z1: -lv.y[0] } };
}
