// 12-15 평면(work/rev1212/mood-1215/plan-1215.json) → 3D 매스. 이미지 편집 밑그림용.
// 데이터는 tools/sync1215.mjs 가 plan1215.data.js 로 옮긴다.
import * as THREE from 'three';
import { std, metal, glow, rrectShape, canvasTex, rng } from './kit.js';
import P from './plan1215.data.js';

export const M1215 = typeof location !== 'undefined' && new URLSearchParams(location.search).has('m1215');

const shapeOf = (s) => {
  if (s.rect) { const [a, b, c, d] = s.rect; return rrectShape(Math.min(a, c), Math.min(b, d), Math.max(a, c), Math.max(b, d), 0.005); }
  if (s.stadium) { const [a, b, c, d] = s.stadium; return rrectShape(a, b, c, d, Math.min(c - a, d - b) / 2 - 0.001); }
  if (s.circle) { const [x, y, r] = s.circle; const sh = new THREE.Shape(); sh.absarc(x, y, r, 0, Math.PI * 2, false); return sh; }
  if (s.poly) return new THREE.Shape(s.poly.map(([x, y]) => new THREE.Vector2(x, y)));
  return null;
};
function prism(g, s, h0, h1, mat) {
  const sh = shapeOf(s); if (!sh) return;
  const geo = new THREE.ExtrudeGeometry(sh, { depth: h1 - h0, bevelEnabled: false, curveSegments: 24 });
  geo.rotateX(-Math.PI / 2); geo.translate(0, h0, 0);
  const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
function tube(g, pts, r, mat) { // pts: [[x,h,-y]...]
  for (let i = 0; i < pts.length - 1; i++) {
    const a = new THREE.Vector3(...pts[i]), b = new THREE.Vector3(...pts[i + 1]), len = a.distanceTo(b);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 12), mat);
    m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); g.add(m);
  }
}

// ───── 콘텐츠바 「한 벌」 (work/rev1212/mood-1215/BAR-SET.md) — 치수는 여기 상수로 고정 ─────
const BAR = {
  mass: [5.735, 15.03, 11.735, 16.53], core: [6.035, 15.33, 11.435, 16.23], top: [3.6, 14.43, 13.87, 17.13],
  body: [3.85, 14.68, 13.62, 16.88], plinth: [3.97, 14.80, 13.50, 16.76], /* 몸통 면에서 120 들임 */ stools: [3.32, 14.15, 14.15, 17.41],
  patch: [2.7, 13.53, 14.77, 18.03], well: [2.23, 14.1, 15.24, 17.46],
  shelfTops: [1.35, 1.65, 1.95, 2.25, 2.55, 2.85, 3.15, 3.45, 3.70],
};
const grow = ([a, b, c, d], k) => [a - k, b - k, c + k, d + k];
const stad = ([a, b, c, d]) => rrectShape(a, b, c, d, Math.min(c - a, d - b) / 2 - 0.001);
const rrect = ([a, b, c, d]) => rrectShape(a, b, c, d, 0.004);
function solid(g, sh, h0, h1, mat, cast = true) {
  const geo = new THREE.ExtrudeGeometry(sh, { depth: h1 - h0, bevelEnabled: false, curveSegments: 32 });
  geo.rotateX(-Math.PI / 2); geo.translate(0, h0, 0);
  const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; g.add(m); return m;
}
function band(g, outer, inner, h0, h1, mat, cast = false) { outer.holes.push(inner); return solid(g, outer, h0, h1, mat, cast); }
// 가로로 긴 스타디움 둘레를 따라 거의 같은 간격 점 (남쪽 직선 가운데에서 반 칸 띄워 시작 → 양축 대칭)
export function stadiumAlong(x0, y0, x1, y1, step) {
  const r = (y1 - y0) / 2, cy = (y0 + y1) / 2, xa = x0 + r, xb = x1 - r, S = xb - xa, half = S / 2, arc = Math.PI * r;
  const L = 2 * S + 2 * arc, n = Math.round(L / step), sp = L / n, out = [];
  const at = (s) => {
    if (s < half) return [xa + half + s, y0]; s -= half;
    if (s < arc) { const a = -Math.PI / 2 + s / r; return [xb + r * Math.cos(a), cy + r * Math.sin(a)]; } s -= arc;
    if (s < S) return [xb - s, y1]; s -= S;
    if (s < arc) { const a = Math.PI / 2 + s / r; return [xa + r * Math.cos(a), cy + r * Math.sin(a)]; } s -= arc;
    return [xa + s, y0];
  };
  for (let k = 0; k < n; k++) out.push(at(sp / 2 + k * sp));
  return out;
}
// 스타디움 둘레를 호 길이 s 로 (남쪽 직선 서끝에서 동쪽으로 = 반시계). [x, y, 바깥 법선 nx, ny]
function stadPath([a, b, c, d]) {
  const r = (d - b) / 2, cy = (b + d) / 2, xa = a + r, xb = c - r, S = xb - xa, arc = Math.PI * r, L = 2 * S + 2 * arc;
  const at = (s) => { s = ((s % L) + L) % L;
    if (s < S) return [xa + s, b, 0, -1]; s -= S;
    if (s < arc) { const t = -Math.PI / 2 + s / r; return [xb + r * Math.cos(t), cy + r * Math.sin(t), Math.cos(t), Math.sin(t)]; } s -= arc;
    if (s < S) return [xb - s, d, 0, 1]; s -= S;
    const t = Math.PI / 2 + Math.min(s, arc) / r; return [xa + r * Math.cos(t), cy + r * Math.sin(t), Math.cos(t), Math.sin(t)]; };
  return { L, S, arc, at };
}
function stadNormal([a, b, c, d], px, py) { // 점에서 스타디움 바깥 법선 (평면)
  const r = (d - b) / 2, cy = (b + d) / 2, xa = a + r, xb = c - r;
  if (px > xa && px < xb) return [0, py < cy ? -1 : 1];
  const dx = px - (px <= xa ? xa : xb), dy = py - cy, l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l];
}
// 스타디움 옆벽만 (뚜껑 없음). UV: u = 둘레 길이를 텍스처 한 장(uw m)의 정수 배로 맞춤, v = 높이 / vh m
function stadWall(g, rect, h0, h1, mat, uw, vh) {
  const P = stadPath(rect), ss = [0, P.S], seg = 64;
  for (let i = 1; i <= seg; i++) ss.push(P.S + P.arc * i / seg);
  ss.push(2 * P.S + P.arc); for (let i = 1; i <= seg; i++) ss.push(2 * P.S + P.arc + P.arc * i / seg);
  const nU = Math.max(1, Math.round(P.L / uw)), pos = [], nor = [], uv = [], idx = [];
  ss.forEach((s, k) => { const [x, y, nx, ny] = P.at(Math.min(s, P.L - 1e-9)), u = (s / P.L) * nU;
    for (const h of [h0, h1]) { pos.push(x, h, -y); nor.push(nx, 0, -ny); uv.push(u, (h - h0) / vh); }
    if (k) { const i = 2 * k; idx.push(i - 2, i, i + 1, i - 2, i + 1, i - 1); } });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
  const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
const shade = (hex, k) => { const c = (v) => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${c((hex >> 16) & 255)},${c((hex >> 8) & 255)},${c(hex & 255)})`; };
// 12-16 재질 B. 유광 버밀리언 핑거 타일 25 × 155 일자 줄눈 2 mm (거의 같은 빨강) — 캔버스 한 장 = 8 × 2 장 = 0.2 × 0.31 m
// 몸통 0.775 = 155 × 5 단 정확히 (자투리 단 없음)
const TILE_W = 0.2, TILE_H = 0.31;
let BAR_TEX = null;
function barTex() {
  if (BAR_TEX || typeof document === 'undefined') return BAR_TEX;
  const r = rng(1216);
  const tile = canvasTex(512, 512, (x, w, h) => {
    x.fillStyle = '#a91f17'; x.fillRect(0, 0, w, h);
    const tw = w / 8, th = h / 2, gx = 2.5, gy = 1.7; // 줄눈 2 mm (가로 0.39 · 세로 0.59 mm/px)
    for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) {
      const k = 1 + (r() - 0.5) * 0.08, x0 = i * tw + gx, y0 = j * th + gy, ww = tw - gx * 2;
      const gr = x.createLinearGradient(x0, 0, x0 + ww, 0); // 손가락 타일의 둥근 등 — 아주 약하게
      gr.addColorStop(0, shade(0xc8281e, k * 0.98)); gr.addColorStop(0.45, shade(0xc8281e, k * 1.01)); gr.addColorStop(1, shade(0xc8281e, k * 0.98));
      x.fillStyle = gr; x.fillRect(x0, y0, ww, th - gy * 2);
    }
  });
  // 흰 테라조 (연마 · 무광): 아이보리 바탕 + 1~4 mm 흰 · 따뜻한 회색 알갱이, 격자 없음. 한 장 0.6 m
  const terr = canvasTex(1024, 1024, (x, w, h) => {
    x.fillStyle = '#f1eee7'; x.fillRect(0, 0, w, h);
    const pxmm = w / 600, cols = ['#ffffff', '#fbf9f4', '#e2ddd3', '#cfc8bc', '#b8b0a3', '#a1998d', '#8a8378'], wts = [0.26, 0.2, 0.18, 0.14, 0.11, 0.08, 0.03];
    for (let n = 0; n < 16000; n++) {
      let q = r(), ci = 0; while (ci < wts.length - 1 && (q -= wts[ci]) > 0) ci++;
      const sz = (1 + 3 * Math.pow(r(), 2.2)) * pxmm / 2, cx = r() * w, cy = r() * h, nv = 4 + Math.floor(r() * 3), a0 = r() * 6.3;
      x.fillStyle = cols[ci];
      for (const [ox, oy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) { // 가장자리 이음 없게
        if ((ox && Math.abs(cx + ox - w / 2) > w / 2 + sz) || (oy && Math.abs(cy + oy - h / 2) > h / 2 + sz)) continue;
        x.beginPath();
        for (let v = 0; v < nv; v++) { const t = a0 + v * 6.283 / nv, rr = sz * (0.6 + r() * 0.5); x.lineTo(cx + ox + Math.cos(t) * rr, cy + oy + Math.sin(t) * rr); }
        x.closePath(); x.fill(); }
    }
  }, { repeat: [1 / 0.6, 1 / 0.6] });
  tile.wrapS = tile.wrapT = THREE.RepeatWrapping;
  BAR_TEX = { tile, terr };
  return BAR_TEX;
}
function letterTex(text, W, H) {
  return canvasTex(W, H, (x, w, h) => {
    x.fillStyle = '#f4f3ef'; x.fillRect(0, 0, w, h);
    let px = Math.round(h * 0.8); const font = (p) => `900 ${p}px "Arial Black", "Helvetica Neue", Arial, sans-serif`;
    x.font = font(px); const wOf = () => x.measureText(text).width + px * 0.08 * (text.length - 1);
    while (wOf() > w * 0.97 && px > 10) { px -= 2; x.font = font(px); }
    const tw = wOf(); let cx = (w - tw) / 2;
    x.fillStyle = '#111111'; x.textBaseline = 'middle';
    for (const ch of text) { x.fillStyle = ch === '·' ? '#d4351c' : '#111111'; x.fillText(ch, cx, h / 2 + px * 0.04); cx += x.measureText(ch).width + px * 0.08; } // 12-16 밤: 가운뎃점만 버밀리언
  });
}
function buildBarSet(g, glows) {
  const rnd = rng(1215);
  const lamp = (c, k, base = 0xfff6e8) => { const m = glow(c, k, base); glows.push({ mat: m, base: k, kind: 'lamp' }); return m; };
  // 12-16 재질 B: 빨강은 카운터 몸통 타일에만. 상판 · 띠 · 스툴 = 스테인리스, 좌판 아이보리 가죽, 바닥 흰 테라조, 빛은 웜화이트
  const STEEL = metal(0xc9ccd0, 0.28), HAIR = std(0xc9cccf, { roughness: 0.38, metalness: 0.9 }), POL = std(0xd4d6d9, { roughness: 0.12, metalness: 0.95 });
  const SEAT = std(0xede6da, { roughness: 0.6 }), GAP = std(0x1c1c1e, { roughness: 0.7 }), BLK = std(0x2b2a2b, { roughness: 0.55, metalness: 0.4 });
  const SHELF = std(0xf6f4ef, { roughness: 0.4 }), CORE = std(0xf7f0e4, { roughness: 0.55 });
  const MIR = std(0xf2f2f2, { roughness: 0.03, metalness: 1.0 });
  const warm = lamp(0xfff1dc, 1.3), kick = lamp(0xfff1dc, 0.9, 0xf2e6d4), graze = lamp(0xfff1dc, 1.1, 0xf2e6d4);
  const tx = barTex();
  const TILE = new THREE.MeshStandardMaterial(tx ? { color: 0xffffff, map: tx.tile, roughness: 0.2, metalness: 0 } : { color: 0xc8281e, roughness: 0.2, metalness: 0 });
  const TERR = new THREE.MeshStandardMaterial(tx ? { color: 0xffffff, map: tx.terr, roughness: 0.45 } : { color: 0xf1eee7, roughness: 0.45 });
  // 7 우물: 미러 속 천장 · 옆면 + 개구부 스틸 테 60 + 안쪽 빛줄 30
  { const W = BAR.well, [a, b, c, d] = W;
    solid(g, rrect(W), 3.79, 3.8, MIR, false);
    for (const r of [[a, b, c, b + 0.02], [a, d - 0.02, c, d], [a, b, a + 0.02, d], [c - 0.02, b, c, d]]) solid(g, rrect(r), 3.5, 3.79, MIR, false);
    band(g, rrect(grow(W, 0.06)), rrect(W), 3.485, 3.5, STEEL);
    band(g, rrect(W), rrect(grow(W, -0.03)), 3.488, 3.5, warm); }
  // 5 바닥 패치: 흰 테라조(연마) + 헤어라인 스틸 테 40, 같은 높이
  solid(g, stad(grow(BAR.patch, -0.04)), 0.008, 0.012, TERR, false);
  band(g, stad(BAR.patch), stad(grow(BAR.patch, -0.04)), 0.008, 0.012, HAIR);
  // 3 몸통: 빨간 유광 핑거 타일 벽(0.14~0.915) + 위아래 헤어라인 스틸 띠 40 (타일 면보다 5 mm 나옴)
  stadWall(g, BAR.body, 0.14, 0.915, TILE, TILE_W, TILE_H);
  solid(g, stad(grow(BAR.body, 0.005)), 0.10, 0.14, HAIR);
  solid(g, stad(grow(BAR.body, 0.005)), 0.915, 0.955, HAIR);
  // 걸레받이: 몸통 면에서 120 들인 흑철 + 바닥 웜화이트 빛줄 (은은하게)
  const PL = BAR.plinth;
  solid(g, stad(PL), 0, 0.10, BLK);
  band(g, stad(grow(PL, 0.04)), stad(PL), 0.0135, 0.0165, kick);
  // 바 레일: 몸통 면 150 바깥, 경면 스틸 Ø38 · 중심 H 0.25, 받침 약 0.9 m 마다
  { const RR = grow(BAR.body, 0.17), P = stadPath(RR), HR = 0.30; // 12-16 밤: m28 처럼 중심 H 300 · 타일 면에서 170 + 로제트
    class Rail extends THREE.Curve { getPoint(t, o = new THREE.Vector3()) { const [x, y] = P.at(Math.min(t, 1 - 1e-9) * P.L); return o.set(x, HR, -y); } }
    const rail = new THREE.Mesh(new THREE.TubeGeometry(new Rail(), 480, 0.019, 12, true), POL); rail.castShadow = true; g.add(rail);
    const bp = stadiumAlong(...RR, 0.9), bg = new THREE.CylinderGeometry(0.008, 0.008, 0.17, 10).rotateZ(Math.PI / 2);
    const br = new THREE.InstancedMesh(bg, POL, bp.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1);
    const ro = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.032, 0.032, 0.008, 24).rotateZ(Math.PI / 2), POL, bp.length);
    bp.forEach(([x, y], i) => { const [nx, ny] = stadNormal(RR, x, y); q.setFromAxisAngle(Y, Math.atan2(ny, nx));
      // 원통(가로 x 축)을 법선 쪽으로 돌리고, 몸통 면 안 5 mm ~ 레일 중심까지
      m4.compose(new THREE.Vector3(x - nx * 0.085, HR, -(y - ny * 0.085)), q, one); br.setMatrixAt(i, m4);
      m4.compose(new THREE.Vector3(x - nx * 0.166, HR, -(y - ny * 0.166)), q, one); ro.setMatrixAt(i, m4); });
    g.add(br); g.add(ro); }
  // 2 스틸 상판: 헤어라인 슬래브 1.00~1.05 + 경면 엣지 0.975~1.00 + 그림자 틈 0.955~0.975 (30 들임, 속에 웜화이트 빛줄)
  solid(g, stad(BAR.top), 1.0, 1.05, HAIR);
  solid(g, stad(BAR.top), 0.975, 1.0, POL);
  solid(g, stad(grow(BAR.top, -0.03)), 0.955, 0.975, GAP);
  // 빛줄은 그림자 틈 판 아래, 윗 스틸 띠 바로 바깥에서 아래를 봄 — 250 내민 상판이 광원을 가리고 타일 윗부분만 비춘다
  band(g, stad(grow(BAR.body, 0.05)), stad(grow(BAR.body, 0.007)), 0.9515, 0.9545, graze);
  // 1 책 매스: 코어 + 선반 9단(들쭉날쭉) + 선반 밑 빛줄 + 스틸 봉
  const M = BAR.mass, TOP = 3.7;
  solid(g, rrect(BAR.core), 1.05, TOP, CORE);
  for (const h of BAR.shelfTops) {
    const r = [M[0] - (0.05 + rnd() * 0.15), M[1] - (0.05 + rnd() * 0.15), M[2] + (0.05 + rnd() * 0.15), M[3] + (0.05 + rnd() * 0.15)];
    solid(g, rrect(r), h - 0.03, h, SHELF);
    band(g, rrect(grow(r, -0.01)), rrect(grow(r, -0.04)), h - 0.036, h - 0.03, warm);
  }
  { const pts = [], [a, b, c, d] = M, per = 2 * (c - a + d - b), n = Math.round(per / 0.6);
    for (let k = 0; k < n; k++) { let s = (k * per) / n;
      if (s < c - a) pts.push([a + s, b]); else if ((s -= c - a) < d - b) pts.push([c, b + s]); else if ((s -= d - b) < c - a) pts.push([c - s, d]); else pts.push([a, d - (s - (c - a))]); }
    const rods = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.008, 0.008, TOP - 1.05, 10), STEEL, pts.length), mx = new THREE.Matrix4();
    pts.forEach(([x, y], i) => rods.setMatrixAt(i, mx.makeTranslation(x, (1.05 + TOP) / 2, -y))); g.add(rods); }
  // 책: 아래 3칸은 코어에 기대어 표지가 밖을 봄, 위 6칸은 3~5권 눕힘
  { const COLS = BOOK_COLS;
    const items = [], tilt = -10 * Math.PI / 180, [ca, cb, cc, cd] = BAR.core;
    const faces = [ // [시작점, 방향(평면), 길이, 바깥 법선 three, ry]
      { p: [ca, cb], dir: [1, 0], len: cc - ca, n: [0, 1], ry: 0 },
      { p: [ca, cd], dir: [1, 0], len: cc - ca, n: [0, -1], ry: Math.PI },
      { p: [cc, cb], dir: [0, 1], len: cd - cb, n: [1, 0], ry: Math.PI / 2 },
      { p: [ca, cb], dir: [0, 1], len: cd - cb, n: [-1, 0], ry: -Math.PI / 2 },
    ];
    for (const h0 of [1.05, 1.35, 1.65]) for (const f of faces) {
      const k = Math.floor((f.len - 0.04) / 0.19), off = (f.len - (k - 1) * 0.19) / 2;
      for (let i = 0; i < k; i++) { const s = off + i * 0.19, x = f.p[0] + f.dir[0] * s, y = f.p[1] + f.dir[1] * s, dist = 0.012 + 0.11 * Math.sin(-tilt);
        items.push({ x: x + f.n[0] * dist, y: h0 + 0.11 * Math.cos(tilt) + 0.002, z: -y + f.n[1] * dist, w: 0.15, h: 0.22, d: 0.02, rx: tilt, ry: f.ry, color: COLS[Math.floor(rnd() * COLS.length)] }); }
    }
    for (const h0 of BAR.shelfTops.slice(2, 8)) {
      const side = rnd() < 0.5 ? -1 : 1, x = ca + 0.4 + rnd() * (cc - ca - 0.8), y = side < 0 ? (M[1] + cb) / 2 : (cd + M[3]) / 2, n = 3 + Math.floor(rnd() * 3), ry = (rnd() - 0.5) * 0.6;
      let hh = h0;
      for (let i = 0; i < n; i++) { const t = 0.02 + rnd() * 0.015; items.push({ x: x + (rnd() - 0.5) * 0.02, y: hh + t / 2, z: -y + (rnd() - 0.5) * 0.02, w: 0.16 + rnd() * 0.06, h: t, d: 0.22 + rnd() * 0.05, ry: ry + (rnd() - 0.5) * 0.25, color: COLS[Math.floor(rnd() * COLS.length)] }); hh += t; }
    }
    const bm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), std(0xffffff, { roughness: 0.55 }), items.length);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color();
    items.forEach((b, i) => { e.set(b.rx || 0, b.ry || 0, 0, 'YXZ'); q.setFromEuler(e); m4.compose(new THREE.Vector3(b.x, b.y, b.z), q, new THREE.Vector3(b.w, b.h, b.d)); bm.setMatrixAt(i, m4); bm.setColorAt(i, c.setHex(b.color)); });
    bm.castShadow = false; bm.receiveShadow = true; g.add(bm); }
  // 4 스툴: 상판 0.28 바깥 둘레 @0.66 (좌판 윗면 0.78 그대로). 경면 스틸 기둥 Ø44 · 나팔 받침 · 발 링 · 아이보리 가죽 좌판 · 좌판 옆 경면 띠
  //   · 등받이 = 휜 봉 하나(반 토러스), 카운터 반대쪽(바깥 법선)에 — 자리마다 법선으로 돌린다
  if (false) { const pts = stadiumAlong(...BAR.stools, 0.66), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3();
    const flare = []; for (let i = 0; i <= 10; i++) { const t = i / 10; flare.push(new THREE.Vector2(0.03 + 0.06 * Math.pow(1 - t, 2.5), 0.06 * t)); }
    flare.unshift(new THREE.Vector2(0, 0)); flare.push(new THREE.Vector2(0, 0.06));
    const back = new THREE.TorusGeometry(0.15, 0.01, 8, 32, Math.PI); back.translate(0, 0.775, 0.06); // 등받이 면 = 좌판 중심에서 60 바깥, 윗점 0.925. 봉 끝(축에서 최대 0.172)은 좌판 r 0.175 속에 묻힘
    const parts = [ // [geo(스툴 원점 기준), mat, 방향 돌림?, 같은 자리 몇 벌(추가 회전)]
      [new THREE.LatheGeometry(flare, 32).translate(0, 0.013, 0), POL],
      [new THREE.CylinderGeometry(0.022, 0.022, 0.66, 16).translate(0, 0.39, 0), POL],
      [new THREE.TorusGeometry(0.16, 0.008, 8, 48).rotateX(-Math.PI / 2).translate(0, 0.30, 0), POL],
      [new THREE.CylinderGeometry(0.005, 0.005, 0.32, 8).rotateZ(Math.PI / 2).translate(0, 0.30, 0), POL, [0, Math.PI / 2]],
      [new THREE.CylinderGeometry(0.175, 0.175, 0.07, 40).translate(0, 0.745, 0), SEAT], // Ø350: 동쪽 기둥 면(x 15.53)까지 메인 통로 1,200 지킴
      [new THREE.CylinderGeometry(0.179, 0.179, 0.022, 40).translate(0, 0.717, 0), POL],
      [back, POL],
    ];
    for (const [geo, mat, rots = [0]] of parts) {
      const im = new THREE.InstancedMesh(geo, mat, pts.length * rots.length);
      pts.forEach(([px, py], i) => { const [nx, ny] = stadNormal(BAR.stools, px, py), a = Math.atan2(nx, -ny); // 로컬 +z → 바깥 법선
        rots.forEach((r, j) => { q.setFromAxisAngle(Y, a + r); m4.compose(v.set(px, 0, -py), q, one); im.setMatrixAt(i * rots.length + j, m4); }); });
      im.castShadow = true; im.receiveShadow = true; g.add(im); } }
  // 6 글자 링: 크림 라이트박스 띠(조금 낮춤) + 위아래 스틸 테 + 남 · 북 직선 면 글자 + 와이어 8
  { const T = BAR.top, ring = lamp(0xfff4e0, 0.75, 0xf4f3ef);
    band(g, stad(T), stad(grow(T, -0.06)), 2.55, 2.80, ring);
    for (const [h0, h1] of [[2.535, 2.55], [2.80, 2.815]]) band(g, stad(grow(T, 0.004)), stad(grow(T, -0.064)), h0, h1, STEEL);
    const r = (T[3] - T[1]) / 2, xa = T[0] + r, xb = T[2] - r, L = xb - xa, H = 0.25;
    // 한 바퀴 문장을 남 · 북 둘로 나눠 글자를 키운다. 바탕 · 발광은 링 재질과 맞춤
    const pg = new THREE.PlaneGeometry(L, H), TH = Math.round(4096 * H / L);
    for (const [y, ry, text] of [[T[1] - 0.002, 0, "TODAY'S COURSE · WEBTOON · DRAMA ·"], [T[3] + 0.002, Math.PI, 'ART BOOK · ART COLLECTION · MAGAZINE ·']]) {
      const lt = letterTex(text, 4096, TH);
      const lm = new THREE.MeshStandardMaterial({ color: 0xffffff, map: lt, emissive: 0xfff4e0, emissiveMap: lt, emissiveIntensity: 0.75, roughness: 0.6 });
      glows.push({ mat: lm, base: 0.75, kind: 'lamp' });
      const p = new THREE.Mesh(pg, lm); p.position.set((xa + xb) / 2, 2.675, -y); p.rotation.y = ry; g.add(p); }
    for (const x of [xa, xa + L / 3, xa + 2 * L / 3, xb]) for (const y of [T[1] + 0.03, T[3] - 0.03]) tube(g, [[x, 2.815, -y], [x, 3.79, -y]], 0.002, STEEL); }
}

// 17 기둥 표지 진열 (12-16, 절제): 흰 기둥 남 · 북 면에만. 면마다 헤어라인 각봉 30 □ 둘(바닥 ~ 3.4) + 픽처 레지 2단(1.10 · 1.50, 폭 0.9 · 깊이 0.10)
//   + 표지 책 4권 + 스틸 사인판 0.30 × 0.45 (중심 1.95) + 윗 레지 위 웜화이트 빛줄. 평면 rect 하나 = 면 하나 (기둥 쪽 변 = 기둥 면)
function buildColumnDisplay(g, glows, shapes) {
  if (!shapes.length) return;
  const HAIR = std(0xc9cccf, { roughness: 0.38, metalness: 0.9 });
  const line = glow(0xfff1dc, 1.1, 0xf2e6d4); glows.push({ mat: line, base: 1.1, kind: 'lamp' });
  const COLS = BOOK_COLS;
  const steel = [], books = [], lines = [], rnd = rng(1217), tilt = 10 * Math.PI / 180;
  for (const s of shapes) { const [a, b, c, d] = s.rect, cx = (a + c) / 2, n = (b + d) / 2 > 19.75 ? 1 : -1, face = n > 0 ? b : d;
    const at = (x, h, t, w, hh, dd, extra = {}) => ({ x, y: h, z: -(face + n * t), w, h: hh, d: dd, ry: n > 0 ? Math.PI : 0, ...extra }); // t = 기둥 면에서 거리
    const half = (c - a) / 2 - 0.015, W = (c - a) - 0.06; // 각봉 중심 ±half, W = 각봉 안쪽 면 사이 (rect 폭에 따라감)
    const pool = COLS.slice(); // 면마다 책 색 중복 없이
    for (const sx of [-1, 1]) steel.push(at(cx + sx * half, 1.7, 0.055, 0.03, 3.4, 0.03));
    for (const h of [1.10, 1.50]) {
      steel.push(at(cx, h - 0.006, 0.053, W + 0.004, 0.012, 0.10));   // 레지 판: 양 끝 2 mm 씩 각봉 속에 묻힘 (면에서 3 mm 띄움)
      steel.push(at(cx, h + 0.01, 0.1, W + 0.004, 0.02, 0.006));       // 앞 턱 H 20
      for (const sx of [-1, 1]) { const dz = 0.05 + 0.105 * Math.sin(tilt);  // 아랫변은 턱 안쪽, 윗변은 기둥 쪽으로 10° 기댐
        books.push(at(cx + sx * W * 0.22 + (rnd() - 0.5) * 0.04, h + 0.105 * Math.cos(tilt) + 0.004, dz, 0.15, 0.21, 0.02, { rx: -tilt, color: pool.splice(Math.floor(rnd() * pool.length), 1)[0] })); } }
    steel.push(at(cx, 1.95, 0.006, Math.min(0.30, W - 0.04), 0.45, 0.006)); // 사인판: 뒷면이 기둥 면에서 3 mm
    lines.push(at(cx, 1.735, 0.055, W + 0.004, 0.006, 0.008));           // 빛줄: 각봉 두께 가운데, 양 끝 2 mm 씩 각봉 속에 묻힘
  }
  const box = new THREE.BoxGeometry(1, 1, 1), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), cl = new THREE.Color();
  for (const [list, mat, cast] of [[steel, HAIR, true], [books, std(0xffffff, { roughness: 0.55 }), false], [lines, line, false]]) {
    const im = new THREE.InstancedMesh(box, mat, list.length);
    list.forEach((b, i) => { e.set(b.rx || 0, b.ry, 0, 'YXZ'); q.setFromEuler(e); m4.compose(new THREE.Vector3(b.x, b.y, b.z), q, new THREE.Vector3(b.w, b.h, b.d)); im.setMatrixAt(i, m4); if (b.color) im.setColorAt(i, cl.setHex(b.color)); });
    im.castShadow = cast; im.receiveShadow = true; g.add(im); }
}

// ───── 12-16 바닥 2톤 (사용자 결정: 무늬 · 빨간 번짐 없이 톤 차이와 경계선만) ─────
//   길 = 밝은 웜그레이 테라조(무늬 없음) · 섬(창가 띠 · 서가 · 부스 · 카페) = 한 톤 짙은 민 카펫 + 가는 스틸 테두리
//   바 아래는 흰 테라조 타원(32, buildBarSet)만
function buildFloor(g, floor, GREY) {
  const PATH = std(0xd8d5cf, { roughness: 0.7 }), CARPET = std(0xb9b4ab, { roughness: 0.97 }), EDGE = std(0xc9cccf, { roughness: 0.38, metalness: 0.9 });
  for (const z of floor) { if (z.no === 32) continue;
    for (const s of z.shapes) { if (s.line) continue;
      if (z.kind === 'path') prism(g, s, 0.006, 0.009, PATH);
      else if (z.kind === 'island' || z.kind === 'plain') {
        prism(g, s, 0.009, 0.0115, CARPET);
        if (z.kind === 'island' && s.poly) tube(g, [...s.poly, s.poly[0]].map(([x, y]) => [x, 0.0115, -y]), 0.005, EDGE); }
      else prism(g, s, 0.008, 0.010, GREY); } }
}

// 13 카테고리 서가 (12-16 사용자: 더 높게 · 디테일 · 그라데이션 아크릴)
//   반투명 아크릴 세로 핀 4장 H 2.1 — 위 반투명 화이트 → 발치 버밀리언(바에서 번지는 빨강). 핀 사이 헤어라인 스틸 얇은 선반,
//   가운데 단(1.05 ~ 1.45)은 양면 A자 경사 진열판에 표지 정면, 위 단은 표지 세움, 아래 두 단은 꽂기. 등판 없이 투시
let ACRYL = null;
function acrylMat() {
  if (ACRYL) return ACRYL;
  const tex = typeof document === 'undefined' ? null : canvasTex(16, 512, (x) => {
    const gr = x.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, '#f6f3ee'); gr.addColorStop(0.42, '#f3e4df'); gr.addColorStop(0.72, '#e79a8c'); gr.addColorStop(1, '#c8281e');
    x.fillStyle = gr; x.fillRect(0, 0, 16, 512); });
  ACRYL = new THREE.MeshStandardMaterial({ color: tex ? 0xffffff : 0xe8c8c2, map: tex, transparent: true, opacity: 0.8, roughness: 0.22, metalness: 0, side: THREE.DoubleSide, depthWrite: false });
  return ACRYL;
}
function buildShelves(g, shapes, heads) {
  if (!shapes.length) return;
  const H = 2.1, HAIR = std(0xc9cccf, { roughness: 0.38, metalness: 0.9 }), ENAMEL = std(0xf4f2ee, { roughness: 0.35 });
  const AFRAME = new THREE.MeshStandardMaterial({ color: 0xf2dcd6, transparent: true, opacity: 0.85, roughness: 0.25, side: THREE.DoubleSide, depthWrite: false });
  const COLS = BOOK_COLS;
  const rnd = rng(1313), books = []; // [x, h, y, ry, rz, w, hgt, t]
  const finGeo = new THREE.BoxGeometry(1, 1, 1);
  for (const s of shapes) { const [a, b, c, d] = s.rect, xm = (a + c) / 2, D = c - a;
    const fins = [b + 0.01, b + (d - b) / 3, b + 2 * (d - b) / 3, d - 0.01];
    for (const y of fins) { const m = new THREE.Mesh(finGeo, acrylMat()); m.scale.set(D, H, 0.02); m.position.set(xm, H / 2 + 0.01, -y); m.renderOrder = 2; g.add(m);
      prism(g, { rect: [a + 0.02, y - 0.03, c - 0.02, y + 0.03] }, 0, 0.012, HAIR); }            // 발 받침
    for (const h of [0.28, 0.66, 1.05, 1.62, 2.1]) prism(g, { rect: [a + 0.01, b + 0.02, c - 0.01, d - 0.02] }, h - 0.008, h, HAIR);
    // A자 경사 진열(1.05 ~ 1.45): 가운데 마루에서 양 면으로 내려오는 판 두 장
    const L = d - b - 0.06, half = D / 2 - 0.03, rise = 0.4, len = Math.hypot(half, rise), ang = Math.atan2(rise, half);
    for (const sgn of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(len, 0.01, L), AFRAME);
      p.position.set(xm + sgn * half / 2, 1.05 + rise / 2, -(b + d) / 2); p.rotation.z = sgn * -ang; p.renderOrder = 2; g.add(p);
      for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) { if (rnd() < 0.25) continue;
        const y = b + (k + 0.5) * (d - b) / 3 + (j - 1) * 0.24, t = 0.55;
        books.push([xm + sgn * (half * t + 0.012 * Math.sin(ang)), 1.05 + rise * (1 - t) + 0.012 * Math.cos(ang), y, 0, sgn * -ang, 0.2, 0.012, 0.15]); } }
    // 위 단(1.62 ~ 2.1): 표지 세움 · 아래 두 단(0.28 · 0.66): 꽂기
    for (const sgn of [-1, 1]) for (let k = 0; k < 3; k++) { if (rnd() < 0.3) continue;
      books.push([xm + sgn * 0.12, 1.62 + 0.11, b + (k + 0.5) * (d - b) / 3, 0, sgn * 0.12, 0.014, 0.22, 0.16]); }
    for (const h of [0.28, 0.66]) { let y = b + 0.06;
      while (y < d - 0.1) { const t = 0.02 + rnd() * 0.025; if (rnd() < 0.2) { y += 0.12; continue; }
        const hh = 0.2 + rnd() * 0.06; books.push([xm, h + hh / 2, y + t / 2, 0, 0, D * 0.8, hh, t]); y += t + 0.002; } } }
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), std(0xffffff, { roughness: 0.6 }), books.length);
  const o = new THREE.Object3D(), cl = new THREE.Color();
  books.forEach(([x, h, y, ry, rz, w, hh, t], i) => { o.position.set(x, h, -y); o.rotation.set(0, ry, rz); o.scale.set(w, hh, t); o.updateMatrix();
    im.setMatrixAt(i, o.matrix); im.setColorAt(i, cl.setHex(COLS[Math.floor(rnd() * COLS.length)])); });
  im.castShadow = true; im.receiveShadow = true; g.add(im);
  for (const s of heads) { const [a, b, c, d] = s.rect; prism(g, { rect: [a, b, c, d - 0.12] }, 1.5, 2.1, ENAMEL); }   // 머리 메뉴판(에나멜, 높이 맞춤)
}

// 24 접시 벽 (12-16): 헤어라인 스틸 함 H 2.4. 홀 쪽(남쪽) 면에 0.45 □ 패널 5단(0.15 ~ 2.40, 줄눈 6 mm 어두움)
//   패널마다 둥근 경면 접시(테 + 판) 하나, 접시 가운데 책 한 권 표지 정면 — 「접시 위에 책 한 권」
// 12-16 사용자: 「진짜 접시벽처럼 다글다글 금지, 고급스럽게」 → 접시는 같은 스틸을 얕게 눌러낸 오목 면(가는 테만 살짝 광),
//   책은 눈높이 3단에만 3칸에 1권(약 23권), 표지는 낮은 채도. 위 쓸어내림 빛 + 발치 빛만
function buildPlateWall(g, glows, shapes) {
  if (!shapes.length) return;
  const HAIR = std(0xc4c7ca, { roughness: 0.4, metalness: 0.9 }), RIM = std(0xd0d2d5, { roughness: 0.2, metalness: 1 });
  const BOWL = std(0xb4b7bb, { roughness: 0.3, metalness: 1 }), DARK = std(0x2b2a2b, { roughness: 0.55, metalness: 0.4 });
  const COLS = BOOK_COLS;
  const wash = glow(0xfff1d8, 1.1, 0xf6efe2); glows.push({ mat: wash, base: 1.1, kind: 'lamp' });
  // 12-16 밤: 얕은 링 → 칸마다 진짜 접시 Ø340 · 깊이 45 · 림 35 경면(오목 면이 홀 쪽), 줄눈 3. 아래 글로우 삭제.
  //   책은 눈높이 두 줄(1.275 · 1.725)에 세 접시에 한 권. 오늘의 접시 2(버밀리언), MENU 발광 접시 4, 카페 탁자 위 발광 접시 3
  const rnd = rng(1224), S = 0.45, cells = [], dishes = [], reds = [], books = [], glowD = [], menu = [];
  const cafeX = [11.0, 13.8, 20.8];
  for (const s of shapes) { const [a, b, c, d] = s.rect, n = Math.floor((c - a) / S + 1e-6), x0 = (a + c) / 2 - n * S / 2;
    prism(g, s, 0.15, 2.40, HAIR);
    prism(g, { rect: [a + 0.02, b + 0.06, c - 0.02, d - 0.02] }, 0, 0.15, DARK);   // 들인 걸레받이
    prism(g, { rect: [x0, b - 0.003, x0 + n * S, b] }, 0.15, 2.40, DARK);          // 줄눈 바탕
    prism(g, { rect: [a, b - 0.08, c, b] }, 2.40, 2.46, HAIR);                     // 윗 캡(빛 숨김)
    prism(g, { rect: [a + 0.03, b - 0.07, c - 0.03, b - 0.05] }, 2.395, 2.40, wash);  // 쓸어내림 빛
    const isMenu = Math.abs(a - 16.3) < 0.01, gcol = cafeX.map((cx) => Math.round((cx - x0) / S - 0.5)).filter((i) => i >= 0 && i < n);
    for (let i = 0; i < n; i++) for (let k = 0; k < 5; k++) { const p = [x0 + (i + 0.5) * S, 0.15 + (k + 0.5) * S, b];
      cells.push(p);
      if (isMenu && k === 4) { menu.push([...p, 'MENU'[i] || '']); continue; }
      if (k === 3 && ((n === 12 && i === 8) || (n === 7 && i === 4))) { reds.push(p); continue; }
      if (k === 3 && gcol.includes(i) && !isMenu) { glowD.push(p); continue; }
      dishes.push(p); if ((k === 2 || k === 3) && (i + k) % 3 === 0) books.push(p); } }
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3(), cl = new THREE.Color();
  const dish = new THREE.LatheGeometry([[0, 0], [0.05, 0.004], [0.1, 0.018], [0.135, 0.04], [0.17, 0.045]].map(([r, h]) => new THREE.Vector2(r, h)), 48).rotateX(Math.PI / 2);
  const MIRD = std(0xe4e6e8, { roughness: 0.28, metalness: 0.55, side: THREE.DoubleSide }), VERD = std(0xd4351c, { roughness: 0.22, side: THREE.DoubleSide });
  const op = glow(0xfff1d8, 1.3, 0xf4e8cc); glows.push({ mat: op, base: 1.3, kind: 'lamp' });
  const parts = [ // [geo, mat, 면에서 앞으로(m), 목록, 책?]
    [new THREE.BoxGeometry(0.447, 0.447, 0.008), HAIR, 0.007, cells],
    [dish, MIRD, 0.011, dishes], [dish, VERD, 0.011, reds],
    [new THREE.SphereGeometry(0.17, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.35, 1).rotateX(Math.PI / 2), op, 0.011, glowD],
    [new THREE.BoxGeometry(0.15, 0.21, 0.018), std(0xffffff, { roughness: 0.6 }), 0.045, books, true],
  ];
  for (const [geo, mat, t, list, book] of parts) { if (!list.length) continue;
    const im = new THREE.InstancedMesh(geo, mat, list.length);
    list.forEach(([x, h, b], i) => { m4.compose(v.set(x, h, -(b - t)), q, one); im.setMatrixAt(i, m4); if (book) im.setColorAt(i, cl.setHex(COLS[Math.floor(rnd() * COLS.length)])); });
    im.castShadow = !!book; im.receiveShadow = true; g.add(im); }
  for (const [x, h, b, ch] of menu) { const tx = typeof document === 'undefined' ? null : canvasTex(256, 256, (cx, w) => { cx.fillStyle = '#f4e8cc'; cx.fillRect(0, 0, w, w); cx.fillStyle = '#111'; cx.font = '900 150px Arial'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(ch, w / 2, w / 2 + 8); });
    const lm = new THREE.MeshStandardMaterial({ map: tx, color: 0xffffff, emissive: 0xfff1d8, emissiveMap: tx, emissiveIntensity: 1.1, roughness: 0.5 }); glows.push({ mat: lm, base: 1.1, kind: 'lamp' });
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.17, 48), lm); m.position.set(x, h, -(b - 0.03)); g.add(m);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.006, 8, 48), MIRD); rim.position.set(x, h, -(b - 0.03)); g.add(rim); }
}

// 34 접시 벽 앞 카페 2인석 (12-16): 원형 스틸 탁자 Ø600 + 마주 보는 캔틸레버 의자(스틸 관 + 탄 가죽 좌판 · 등판)
//   평면 circle = 탁자. 의자는 탁자에서 동 · 서로 0.62, 탁자를 향함
function buildCafe(g, shapes) {
  const tables = shapes.filter((s) => s.circle).map((s) => s.circle); if (!tables.length) return;
  const POL = std(0xd4d6d9, { roughness: 0.12, metalness: 0.95 }), HAIR = std(0xc9cccf, { roughness: 0.38, metalness: 0.9 }), TAN = std(0xa6683c, { roughness: 0.55 });
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3();
  const put = (geo, mat, list, cast = true) => { const im = new THREE.InstancedMesh(geo, mat, list.length);
    list.forEach(([x, y, a], i) => { q.setFromAxisAngle(Y, a); m4.compose(v.set(x, 0, -y), q, one); im.setMatrixAt(i, m4); }); im.castShadow = cast; im.receiveShadow = true; g.add(im); };
  const T = tables.map(([x, y]) => [x, y, 0]);
  // 12-16 밤: 상판 10t 아이보리 뒤칠 유리 + 헤어라인 테 H25, 의자는 아이보리 가죽 + 버밀리언 스티치 (cantilever)
  put(new THREE.CylinderGeometry(0.288, 0.288, 0.01, 48).translate(0, 0.715, 0), mats().ivoryG, T);
  put(new THREE.CylinderGeometry(0.3, 0.3, 0.025, 48, 1, true).translate(0, 0.7125, 0), HAIR, T);
  put(new THREE.CylinderGeometry(0.022, 0.022, 0.69, 16).translate(0, 0.355, 0), POL, T);
  put(new THREE.CylinderGeometry(0.035, 0.22, 0.12, 48).translate(0, 0.06, 0), POL, T);
  const C = []; for (const [x, y] of tables) { C.push([x - 0.62, y, 0], [x + 0.62, y, Math.PI]); } // 로컬 +x = 탁자 쪽
  cantilever(g, C); return;
  put(new THREE.BoxGeometry(0.44, 0.03, 0.42).translate(0, 0.46, 0), TAN, C);
  put(new THREE.BoxGeometry(0.025, 0.34, 0.42).translate(-0.215, 0.71, 0), TAN, C);
  const r = 0.011, rodX = (l) => new THREE.CylinderGeometry(r, r, l, 10).rotateZ(Math.PI / 2), rodY = (l) => new THREE.CylinderGeometry(r, r, l, 10);
  for (const z of [-0.215, 0.215]) {
    put(rodX(0.44).translate(0, 0.011, z), POL, C);           // 바닥 썰매
    put(rodY(0.43).translate(0.21, 0.225, z), POL, C);        // 앞 세움(캔틸레버)
    put(rodX(0.44).translate(0, 0.44, z), POL, C);            // 좌판 밑 레일
    put(rodY(0.45).translate(-0.23, 0.665, z), POL, C); }     // 등 세움
}

// 30 쇼케이스 위 타원 글자 링 (12-16): 콘텐츠바 링과 같은 짜임 — 크림 라이트박스 띠 2.55 ~ 2.80 + 위아래 스틸 테 + 남 · 북 글자 + 와이어 8
function hangRing(g, glows, T, south, north) {
  const ring = glow(0xfff4e0, 0.75, 0xf4f3ef); glows.push({ mat: ring, base: 0.75, kind: 'lamp' });
  const STEEL = metal(0xc9ccd0, 0.28);
  band(g, stad(T), stad(grow(T, -0.06)), 2.55, 2.80, ring);
  for (const [h0, h1] of [[2.535, 2.55], [2.80, 2.815]]) band(g, stad(grow(T, 0.004)), stad(grow(T, -0.064)), h0, h1, STEEL);
  const r = (T[3] - T[1]) / 2, xa = T[0] + r, xb = T[2] - r, L = xb - xa, H = 0.25;
  if (typeof document !== 'undefined') {
    const pg = new THREE.PlaneGeometry(L, H), TH = Math.round(4096 * H / L);
    for (const [y, ry, text] of [[T[1] - 0.002, 0, south], [T[3] + 0.002, Math.PI, north]]) {
      const lt = letterTex(text, 4096, TH);
      const lm = new THREE.MeshStandardMaterial({ color: 0xffffff, map: lt, emissive: 0xfff4e0, emissiveMap: lt, emissiveIntensity: 0.75, roughness: 0.6 });
      glows.push({ mat: lm, base: 0.75, kind: 'lamp' });
      const p = new THREE.Mesh(pg, lm); p.position.set((xa + xb) / 2, 2.675, -y); p.rotation.y = ry; g.add(p); } }
  for (const x of [xa, xa + L / 3, xa + 2 * L / 3, xb]) for (const y of [T[1] + 0.03, T[3] - 0.03]) tube(g, [[x, 2.815, -y], [x, 3.79, -y]], 0.002, STEEL);
}

// ═════ 12-16 밤 최종 사양 (work/rev1212/mood-1215/FINAL-SPEC-1216.md · FURNITURE-DETAIL.md) ═════
//   재질 6계열: 화이트 / 스테인리스(헤어라인 · 경면) / 아이보리 가죽 / 버밀리언(점 · 선) / 유리 / 크림 오팔. 흑연은 창가 기둥만
let MS = null;
function mats() {
  if (MS) return MS;
  MS = {
    verm: std(0xd4351c, { roughness: 0.25 }), vermD: std(0xd4351c, { roughness: 0.25, side: THREE.DoubleSide }),
    ivoryL: std(0xede4d3, { roughness: 0.55 }), ivoryS: std(0xefe9dc, { roughness: 0.6 }), ivoryG: std(0xf0e9da, { roughness: 0.08 }),
    graph: std(0x2d2d30, { roughness: 0.7 }), hair: std(0xc9cccf, { roughness: 0.35, metalness: 0.9 }),
    mirror: std(0xd8dadd, { roughness: 0.05, metalness: 1 }), mirrorD: std(0xd8dadd, { roughness: 0.05, metalness: 1, side: THREE.DoubleSide }),
    glass: new THREE.MeshStandardMaterial({ color: 0xf4f8f8, transparent: true, opacity: 0.16, roughness: 0.03, metalness: 0, depthWrite: false, side: THREE.DoubleSide }),
    book: std(0xffffff, { roughness: 0.6 }), black: std(0x1a1a1a, { roughness: 0.6 }),
  };
  return MS;
}
const opalOf = (glows, k = 1.2) => { const m = glow(0xfff1d8, k, 0xf4e8cc); glows.push({ mat: m, base: k, kind: 'lamp' }); return m; };
const faceAng = (nx, ny) => Math.atan2(nx, -ny); // 로컬 +z → 평면 방향 (nx, ny)
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _one = new THREE.Vector3(1, 1, 1), _c = new THREE.Color();
// list: [x, h, y(평면), ry, color?]
function place(g, geo, mat, list, cast = true) {
  if (!list.length) return null;
  const im = new THREE.InstancedMesh(geo, mat, list.length);
  list.forEach(([x, h, y, ry = 0, col], i) => { _e.set(0, ry, 0); _q.setFromEuler(_e); _m4.compose(_v.set(x, h, -y), _q, _one); im.setMatrixAt(i, _m4); if (col !== undefined) im.setColorAt(i, _c.setHex(col)); });
  im.castShadow = cast; im.receiveShadow = true; g.add(im); return im;
}
// list: [x, h(중심), y, w, hh, d, ry, color?, rx]
function boxes(g, mat, list, cast = true) {
  if (!list.length) return null;
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat, list.length);
  list.forEach(([x, h, y, w, hh, d, ry = 0, col, rx = 0, rz = 0], i) => { _e.set(rx, ry, rz, 'YXZ'); _q.setFromEuler(_e); _m4.compose(_v.set(x, h, -y), _q, new THREE.Vector3(w, hh, d)); im.setMatrixAt(i, _m4); if (col !== undefined) im.setColorAt(i, _c.setHex(col)); });
  im.castShadow = cast; im.receiveShadow = true; g.add(im); return im;
}
const polyTube = (pts, r, seg = 48) => { const path = new THREE.CurvePath(); for (let i = 0; i < pts.length - 1; i++) path.add(new THREE.LineCurve3(new THREE.Vector3(...pts[i]), new THREE.Vector3(...pts[i + 1]))); return new THREE.TubeGeometry(path, seg, r, 8, false); };
const arcPts = (r, h, deg, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const t = (-deg / 2 + deg * i / n) * Math.PI / 180; return new THREE.Vector3(r * Math.sin(t), h, r * Math.cos(t)); }); // +z 중심 호
const cushion = (r, h0, h1, e = 0.02) => new THREE.LatheGeometry([[0, h0], [r - e, h0], [r - e * 0.25, h0 + e * 0.35], [r, h0 + e], [r, h1 - e], [r - e * 0.25, h1 - e * 0.35], [r - e, h1], [0, h1]].map(([a, b]) => new THREE.Vector2(a, b)), 40);
function canvasLabel(W, H, draw) { return typeof document === 'undefined' ? null : canvasTex(W, H, draw); }

// 스툴 A (바 · 쇼케이스): 좌판 Ø400 × 90 아이보리 + 버밀리언 파이핑, 좌판 밑 경면 띠, 기둥 Ø60, 트럼펫 받침 Ø380.
//   back: 등 테 Ø22 (좌판 뒤 200°, 반지름 215, 좌판 +130) · pad: 등 패드 320 × 110 × 40. 로컬 +z = 등 쪽
function stoolA(g, list, top = 0.78, back = true, pad = false) {
  const M = mats(), s0 = top - 0.09;
  const flare = []; for (let i = 0; i <= 10; i++) { const t = i / 10; flare.push(new THREE.Vector2(0.03 + 0.16 * Math.pow(1 - t, 2.4), 0.05 * t)); }
  flare.unshift(new THREE.Vector2(0, 0)); flare.push(new THREE.Vector2(0, 0.05));
  place(g, new THREE.LatheGeometry(flare, 40), M.mirror, list);
  place(g, new THREE.CylinderGeometry(0.03, 0.03, s0 - 0.03 - 0.05, 20).translate(0, (0.05 + s0 - 0.03) / 2, 0), M.mirror, list);
  place(g, new THREE.CylinderGeometry(0.2, 0.2, 0.03, 48).translate(0, s0 - 0.015, 0), M.mirror, list);
  place(g, cushion(0.2, s0, top, 0.025), M.ivoryL, list);
  place(g, new THREE.TorusGeometry(0.19, 0.003, 6, 64).rotateX(-Math.PI / 2).translate(0, top - 0.002, 0), M.verm, list, false);
  if (back) {
    const hb = top + 0.13, ring = arcPts(0.215, hb, 200, 40);
    place(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ring), 64, 0.011, 8, false), M.mirror, list);
    for (const p of [ring[0], ring[ring.length - 1]]) place(g, new THREE.CylinderGeometry(0.011, 0.011, hb - (top - 0.03), 10).translate(p.x, (hb + top - 0.03) / 2, p.z), M.mirror, list);
    if (pad) { place(g, new THREE.BoxGeometry(0.32, 0.11, 0.04).translate(0, hb + 0.045, 0.215), M.ivoryL, list);
      place(g, new THREE.BoxGeometry(0.326, 0.004, 0.046).translate(0, hb + 0.1, 0.215), M.verm, list, false); }
  }
}
// 유리 클로슈 (원통 + 반구 윗면) + 경면 꼭지
function cloche(g, list, r = 0.14, H = 0.3) {
  const M = mats(), pr = [new THREE.Vector2(r, 0), new THREE.Vector2(r, H - r)];
  for (let i = 1; i <= 12; i++) { const t = (i / 12) * Math.PI / 2; pr.push(new THREE.Vector2(r * Math.cos(t), H - r + r * Math.sin(t))); }
  place(g, new THREE.LatheGeometry(pr, 40), M.glass, list, false);
  place(g, new THREE.SphereGeometry(0.014, 12, 8).translate(0, H + 0.012, 0), M.mirror, list);
}
// 굽 달린 경면 접시 (굽 Ø110 × 45 + 접시 Ø260)
function footPlate(g, list, mat) {
  const M = mats();
  place(g, new THREE.CylinderGeometry(0.03, 0.055, 0.045, 24).translate(0, 0.0225, 0), M.mirror, list);
  place(g, new THREE.CylinderGeometry(0.13, 0.12, 0.01, 40).translate(0, 0.05, 0), mat || M.mirror, list);
}
// 펼친 책 (두 쪽 V) + 버밀리언 가름끈. list [x, h, y, ry]
function openBook(g, list) {
  const M = mats(), pages = [], rib = [];
  for (const [x, h, y, ry = 0] of list) { for (const s of [-1, 1]) pages.push([x + Math.cos(ry) * s * 0.11, h + 0.012, y - Math.sin(ry) * s * 0.11, 0.21, 0.016, 0.28, ry, 0xf4efe4, 0, s * 0.06]);
    rib.push([x, h + 0.005, y + 0.16, 0.006, 0.002, 0.08, ry]); }
  boxes(g, M.book, pages); boxes(g, M.verm, rib, false);
}
// 포털 겹 루버 등: Ø25 헤어라인 튜브 폭 1.3, 상판 위 0.42, 오팔 판 4장(900 × 70 × 5, 사이 12), 아랫면 상판 +0.32. along: 'x' | 'y'
function portalLamp(g, glows, list, along = 'x') {
  const M = mats(), op = opalOf(glows, 1.25), posts = [], bars = [], lou = [], hang = [];
  for (const [cx, cy, top] of list) {
    const ax = along === 'x', P = (t) => ax ? [cx + t, cy] : [cx, cy + t];
    for (const t of [-0.65, 0.65]) { const [x, y] = P(t); posts.push([x, top + 0.21, y]); }
    bars.push([cx, top + 0.42, cy, ax ? 1.3 : 0.025, 0.025, ax ? 0.025 : 1.3]);
    for (let k = 0; k < 4; k++) lou.push([cx, top + 0.32 + 0.0025 + k * 0.017, cy, ax ? 0.9 : 0.07, 0.005, ax ? 0.07 : 0.9]);
    for (const t of [-0.38, 0.38]) { const [x, y] = P(t); hang.push([x, top + 0.37, y, 0.006, 0.1, 0.006]); }
  }
  place(g, new THREE.CylinderGeometry(0.0125, 0.0125, 0.42, 12), M.hair, posts);
  boxes(g, M.hair, bars); boxes(g, op, lou, false); boxes(g, M.mirror, hang);
}
// 캔틸레버 의자 (경면 관 Ø25 + 아이보리 가죽 슬링). list [x, y, a] — 로컬 +x = 탁자 쪽
function cantilever(g, list) {
  const M = mats(), L = list.map(([x, y, a]) => [x, 0, y, a]);
  place(g, new THREE.BoxGeometry(0.44, 0.03, 0.42).translate(0, 0.46, 0), M.ivoryL, L);
  place(g, new THREE.BoxGeometry(0.025, 0.3, 0.42).translate(-0.215, 0.7, 0), M.ivoryL, L);
  place(g, new THREE.BoxGeometry(0.446, 0.005, 0.426).translate(0, 0.46, 0), M.verm, L, false); // 좌판 옆 둘레 스티치 선
  for (const z of [-0.215, 0.215]) place(g, polyTube([[-0.23, 0.86, z], [-0.23, 0.44, z], [0.2, 0.44, z], [0.2, 0.012, z], [-0.22, 0.012, z]], 0.0125), M.mirror, L);
}

// 1 바 스툴 23개 묶음 배치 (38 → 23) + 9 바 상판 소품 (케이크 스탠드 · 빈 베이 클로슈 · 벨 · 스핀들)
function buildBar1216(g) {
  const M = mats(), S = [], B = [];
  for (const y of [14.15, 17.41]) for (const x of [5.45, 6.07, 6.69, 8.115, 8.735, 9.355, 10.78, 11.40, 12.02]) S.push([x, 0, y, faceAng(0, y < 15.78 ? -1 : 1)]);
  for (const [x, y] of [[3.32, 15.78], [3.63, 14.82], [3.63, 16.74], [4.45, 14.23], [4.45, 17.33]]) { const [nx, ny] = stadNormal(BAR.stools, x, y); B.push([x, 0, y, faceAng(nx, ny)]); }
  stoolA(g, S, 0.78, true, false); stoolA(g, B, 0.78, true, true);
  const T = 1.05;
  // 서쪽 머리 케이크 스탠드 (4.95, 15.78): 아랫단 Ø900 (+0.12) · 윗단 Ø560 (+0.36) · 기둥 Ø60 · 십자 핀 4
  { const cx = 4.95, cy = 15.78;
    place(g, new THREE.CylinderGeometry(0.03, 0.03, 0.36, 16).translate(0, 0.18, 0), M.mirror, [[cx, T, cy]]);
    for (const [r, h] of [[0.45, 0.12], [0.28, 0.36]]) { place(g, new THREE.CylinderGeometry(r, r, 0.018, 64).translate(0, h, 0), M.mirror, [[cx, T, cy]]);
      place(g, new THREE.CylinderGeometry(r - 0.012, r - 0.012, 0.004, 64).translate(0, h + 0.011, 0), M.ivoryG, [[cx, T, cy]]); }
    const fins = []; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; fins.push([cx + Math.cos(a) * 0.09, T + 0.24, cy + Math.sin(a) * 0.09, 0.003, 0.22, 0.12, -a]); }
    boxes(g, M.mirror, fins);
    const bk = []; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; bk.push([cx + Math.cos(a) * 0.34, T + 0.13 + 0.105, cy + Math.sin(a) * 0.34, 0.15, 0.21, 0.02, faceAng(Math.cos(a), Math.sin(a)), BOOK_COLS[k % BOOK_COLS.length], -0.12]); }
    boxes(g, M.book, bk);
    cloche(g, [[cx, T + 0.369, cy]], 0.14, 0.3); boxes(g, M.book, [[cx, T + 0.369 + 0.1, cy, 0.13, 0.19, 0.02, 0, 0xe8dfcc, -0.1]]); }
  // 긴 변 빈 베이 4곳: 굽 접시 + 책 + 클로슈
  { const L = [[7.40, T, 14.73], [10.07, T, 14.73], [7.40, T, 16.83], [10.07, T, 16.83]];
    footPlate(g, L); cloche(g, L.map(([x, h, y]) => [x, h + 0.055, y]), 0.14, 0.3);
    boxes(g, M.book, L.map(([x, h, y], i) => [x, h + 0.055 + 0.1, y, 0.13, 0.19, 0.02, y < 15.78 ? 0 : Math.PI, BOOK_COLS[(i * 3) % BOOK_COLS.length], -0.12])); }
  // 동쪽 머리 (13.2, 15.78): 서비스 벨 + 스핀들(크림 티켓)
  place(g, new THREE.SphereGeometry(0.05, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 0.012, 0), M.mirror, [[13.2, T, 15.6]]);
  place(g, new THREE.CylinderGeometry(0.06, 0.06, 0.012, 32).translate(0, 0.006, 0), M.mirror, [[13.2, T, 15.6]]);
  place(g, new THREE.CylinderGeometry(0.004, 0.004, 0.22, 8).translate(0, 0.11, 0), M.mirror, [[13.2, T, 15.95]]);
  place(g, new THREE.CylinderGeometry(0.05, 0.05, 0.01, 24).translate(0, 0.005, 0), M.mirror, [[13.2, T, 15.95]]);
  boxes(g, M.book, [0, 1, 2, 3, 4].map((k) => [13.2, T + 0.04 + k * 0.03, 15.95, 0.07, 0.002, 0.1, k * 0.7, 0xf4e8cc]));
}

// 2 창가 카운터 (8 · 9 · 10): 30t 아이보리 상판 + 불노즈 · 그늘 줄눈 · 물린 에이프런 · 밑 빛줄, 흑연 스타디움 기둥,
//   스툴 W(썰매 다리 · 등 쉘 · 버밀리언 파이핑) 묶음 배치, 묶음마다 포털 루버 등, 진열 칸, 동쪽 메뉴 꽂이, 남동 휠체어석
function buildWindow1216(g, glows, shapes) {
  const M = mats(), line = opalOf(glows, 1.1);
  for (const s of shapes) { const [a, b, c, d] = s.rect, low = a > 16 && c > 17.6 && d - b < 0.5 && c - a < 2, top = low ? 0.74 : 1.0;
    const side = d - b < 0.5 ? 'S' : (a < 1 ? 'W' : 'E');
    prism(g, s, top - 0.03, top, M.ivoryS);
    const front = side === 'S' ? [[a, d], [c, d]] : side === 'W' ? [[c, b], [c, d]] : [[a, b], [a, d]];
    tube(g, front.map(([x, y]) => [x, top - 0.015, -y]), 0.015, M.ivoryS);
    const ap = side === 'S' ? [a + 0.02, d - 0.052, c - 0.02, d - 0.04] : side === 'W' ? [c - 0.052, b + 0.02, c - 0.04, d - 0.02] : [a + 0.04, b + 0.02, a + 0.052, d - 0.02];
    prism(g, { rect: ap }, top - 0.1, top - 0.04, M.hair);
    const gl = side === 'S' ? [a + 0.03, d - 0.07, c - 0.03, d - 0.062] : side === 'W' ? [c - 0.07, b + 0.03, c - 0.062, d - 0.03] : [a + 0.062, b + 0.03, a + 0.07, d - 0.03];
    prism(g, { rect: gl }, top - 0.034, top - 0.031, line); }
  // 흑연 스타디움 기둥 120 × 360 (긴 쪽이 유리에 직각)
  const post = (x, y, along) => { const sh = along === 'y' ? rrectShape(x - 0.06, y - 0.18, x + 0.06, y + 0.18, 0.059) : rrectShape(x - 0.18, y - 0.06, x + 0.18, y + 0.06, 0.059); solid(g, sh, 0, 0.955, M.graph); };
  for (const x of [0.45, 2.70, 5.20, 7.45, 8.35, 10.60, 13.10, 15.35]) post(x, 11.775, 'y');
  post(16.5, 11.775, 'y');
  for (const y of [12.45, 15.1, 16.5, 19.0]) { post(-0.195, y, 'x'); post(17.525, y, 'x'); }
  // 스툴 W 30
  const W = [];
  for (const x of [0.80, 1.45, 2.10, 3.30, 3.95, 4.60, 5.80, 6.45, 7.10, 8.70, 9.35, 10.00, 11.20, 11.85, 12.50, 13.70, 14.35, 15.00]) W.push([x, 0, 12.32, faceAng(0, 1)]);
  for (const y of [13.35, 14.00, 14.65, 16.85, 17.50, 18.15]) { W.push([0.35, 0, y, faceAng(1, 0)]); W.push([16.98, 0, y, faceAng(-1, 0)]); }
  { const top = 0.72, s0 = top - 0.08;
    place(g, cushion(0.21, s0, top, 0.022), M.ivoryL, W);
    const sh = new THREE.Shape(); sh.absarc(0, 0, 0.21, -170 * Math.PI / 180, -10 * Math.PI / 180, false); sh.absarc(0, 0, 0.16, -10 * Math.PI / 180, -170 * Math.PI / 180, true);
    const shell = new THREE.ExtrudeGeometry(sh, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 3, curveSegments: 24 }); shell.rotateX(-Math.PI / 2); shell.translate(0, top - 0.01, 0);
    place(g, shell, M.ivoryL, W);
    place(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arcPts(0.185, top + 0.2, 160, 32)), 48, 0.0035, 6, false), M.verm, W, false);
    for (const x of [-0.2, 0.2]) place(g, polyTube([[x, s0, -0.16], [x, 0.012, -0.21], [x, 0.012, 0.21], [x, s0, 0.16]], 0.0095), M.mirror, W);
    place(g, new THREE.CylinderGeometry(0.0095, 0.0095, 0.4, 10).rotateZ(Math.PI / 2).translate(0, 0.26, -0.19), M.mirror, W); }
  // 포털 루버 등 10 (남 6 · 서 2 · 동 2)
  portalLamp(g, glows, [1.45, 3.95, 6.45, 9.35, 11.85, 14.35].map((x) => [x, 11.63, 1.0]), 'x');
  portalLamp(g, glows, [[-0.34, 14.0, 1.0], [-0.34, 17.5, 1.0], [17.67, 14.0, 1.0], [17.67, 17.5, 1.0]], 'y');
  // 진열 칸: V 크래들 + 펼친 책 + 세운 책
  const bays = [[2.70, 11.78, 0], [5.20, 11.78, 0], [10.60, 11.78, 0], [13.10, 11.78, 0], [-0.2, 15.1, -Math.PI / 2], [-0.2, 18.8, -Math.PI / 2], [17.52, 15.1, Math.PI / 2], [17.52, 18.8, Math.PI / 2]];
  const crad = [], stand = [];
  bays.forEach(([x, y, ry], i) => { for (const s of [-1, 1]) crad.push([x + Math.cos(ry) * s * 0.08, 1.03, y - Math.sin(ry) * s * 0.08, 0.16, 0.003, 0.22, ry, undefined, 0, s * 0.35]);
    stand.push([x + Math.cos(ry) * 0.3, 1.0 + 0.11, y - Math.sin(ry) * 0.3 + (ry ? 0 : 0.1), 0.15, 0.21, 0.02, ry, BOOK_COLS[(i * 4) % BOOK_COLS.length], -0.15]); });
  boxes(g, M.mirror, crad); boxes(g, M.book, stand);
  openBook(g, bays.map(([x, y, ry]) => [x, 1.04, y, ry]));
  // 동쪽 6석 메뉴 꽂이 + 닫힌 가죽 메뉴 커버
  const hold = [], cov = [];
  for (const y of [13.35, 14.00, 14.65, 16.85, 17.50, 18.15]) { hold.push([17.48, 1.06, y, 0.09, 0.12, 0.26]); cov.push([17.46, 1.0 + 0.16, y, 0.02, 0.29, 0.21, 0, undefined, 0, 0.25]); }
  boxes(g, M.hair, hold); boxes(g, M.ivoryL, cov);
}

// 3 쇼케이스 → 4.8 × 1.2 모따기 팔각 파티세리 장 (21 · 22 · 23 · 30 대체)
function octPoly([a, b, c, d], k = 0.3) { return [[a + k, b], [c - k, b], [c, b + k], [c, d - k], [c - k, d], [a + k, d], [a, d - k], [a, b + k]]; }
const octIn = ([a, b, c, d], k, ch = 0.3) => octPoly([a + k, b + k, c - k, d - k], Math.max(0.01, ch - k * 0.414));
const octOut = (r, k, ch = 0.3) => octPoly([r[0] - k, r[1] - k, r[2] + k, r[3] + k], ch + k * 0.414);
function buildShowcase1216(g, glows) {
  const M = mats(), R = [13.7, 31.0, 18.5, 32.2], [a, b, c, d] = R;
  const P = (pts) => ({ poly: pts });
  prism(g, P(octIn(R, 0.06)), 0, 0.10, M.mirror);
  prism(g, P(octPoly(R)), 0.10, 0.835, M.ivoryG);
  for (const [k, h0, h1] of [[0.008, 0.10, 0.125], [0.008, 0.81, 0.835], [0.016, 0.835, 0.851], [0.024, 0.851, 0.866]]) prism(g, P(octOut(R, k)), h0, h1, M.mirror);
  const mul = [];
  for (let x = a + 0.3; x <= c - 0.3 + 1e-6; x += 0.6) for (const y of [b - 0.006, d + 0.006]) mul.push([x, 0.47, y, 0.04, 0.69, 0.012]);
  for (const x of [a - 0.006, c + 0.006]) mul.push([x, 0.47, (b + d) / 2, 0.012, 0.69, 0.04]);
  boxes(g, M.mirror, mul);
  // 상판 12t 아이보리 유리 + 헤어라인 테 H25 + 긴 두 변 갤러리 레일
  prism(g, P(octIn(R, 0.012)), 0.866, 0.878, M.ivoryG);
  { const o = new THREE.Shape(octOut(R, 0.024).map(([x, y]) => new THREE.Vector2(x, y))); o.holes.push(new THREE.Path(octIn(R, 0.012).map(([x, y]) => new THREE.Vector2(x, y)))); solid(g, o, 0.866, 0.891, M.hair); }
  const rp = [];
  for (const y of [b + 0.025, d - 0.025]) { tube(g, [[a + 0.35, 0.96, -y], [c - 0.35, 0.96, -y]], 0.005, M.mirror); for (let x = a + 0.35; x <= c - 0.35 + 1e-6; x += 0.45) rp.push([x, 0.925, y]); }
  place(g, new THREE.CylinderGeometry(0.004, 0.004, 0.07, 8), M.mirror, rp);
  // 코어 받침 + 유리 후드 3 (윗 긴 모서리 R150) + 굽 접시 2씩
  const core = [14.4, 31.38, 17.8, 31.82], T = 0.891 + 0.12;
  prism(g, { rect: core }, 0.891, T, M.ivoryG); band(g, rrect(grow(core, 0.008)), rrect(core), T - 0.02, T + 0.004, M.hair);
  const hood = new THREE.Shape(), W = 0.22, H = 0.38, rr = 0.15;
  hood.moveTo(-W, 0); hood.lineTo(W, 0); hood.lineTo(W, H - rr); hood.absarc(W - rr, H - rr, rr, 0, Math.PI / 2, false); hood.lineTo(-W + rr, H); hood.absarc(-W + rr, H - rr, rr, Math.PI / 2, Math.PI, false); hood.lineTo(-W, 0);
  const hg = new THREE.ExtrudeGeometry(hood, { depth: 1.0, bevelEnabled: false, curveSegments: 16 }); hg.rotateY(Math.PI / 2);
  const plates = [], red = [], bks = [];
  [[14.4, 15.4], [15.6, 16.6], [16.8, 17.8]].forEach(([x0, x1], i) => {
    const m = new THREE.Mesh(hg, M.glass); m.position.set(x0, T, -31.6); m.renderOrder = 3; g.add(m);
    band(g, rrect([x0, 31.38, x1, 31.82]), rrect([x0 + 0.012, 31.392, x1 - 0.012, 31.808]), T, T + 0.02, M.mirror);
    for (const t of [0.28, 0.72]) { const p = [x0 + t, T, 31.6]; (i === 1 && t > 0.5 ? red : plates).push(p); bks.push([x0 + t, T + 0.055 + 0.105, 31.6, 0.15, 0.21, 0.02, 0, BOOK_COLS[(i * 2 + (t > 0.5 ? 1 : 0)) * 2 % BOOK_COLS.length], -0.12]); } });
  footPlate(g, plates); footPlate(g, red, M.verm); boxes(g, M.book, bks);
  // 남쪽 선반 세운 아트북 6 + 서쪽 끝 펼친 아트북
  boxes(g, M.book, [0, 1, 2, 3, 4, 5].map((k) => [14.25 + k * 0.6, 0.891 + 0.125, 31.17, 0.22, 0.25, 0.02, 0, BOOK_COLS[(k * 3 + 1) % BOOK_COLS.length], -0.2]));
  openBook(g, [[13.98, 0.891, 31.6, Math.PI / 2]]);
  // 스툴 4 (등 테 없음, 좌판 윗면 0.62)
  stoolA(g, [14.9, 15.7, 16.5, 17.3].map((x) => [x, 0, 32.53, faceAng(0, 1)]), 0.62, false);
}
// 4 북쪽 우물 접시 펜던트 11 (한 개만 버밀리언)
function buildPendants1216(g, glows) {
  const M = mats(), op = opalOf(glows, 1.4);
  const dish = new THREE.LatheGeometry([[0, 0.05], [0.06, 0.048], [0.12, 0.036], [0.155, 0.016], [0.17, 0]].map(([r, h]) => new THREE.Vector2(r, h)), 48);
  const L = [], RL = [];
  for (const x of [14.1, 14.9, 15.7, 16.5, 17.3, 18.1]) L.push([x, 2.35, 31.3]);
  for (const x of [14.5, 15.3, 16.1, 16.9, 17.7]) (x === 16.1 ? RL : L).push([x, 2.6, 31.9]);
  const all = [...L, ...RL];
  place(g, dish, M.mirrorD, L); place(g, dish, M.vermD, RL);
  place(g, new THREE.SphereGeometry(0.065, 24, 16).translate(0, -0.03, 0), op, all, false);
  for (const [x, h, y] of all) { tube(g, [[x, h + 0.05, -y], [x, 3.79, -y]], 0.005, M.mirror); place(g, new THREE.CylinderGeometry(0.04, 0.04, 0.015, 24), M.mirror, [[x, 3.79, y]]); }
}
// 6 부스 (19 · 20): 세로 채널 등판 H 1.25 + 머리 롤 + 버밀리언 파이핑, 분할 좌판, 경면 굽, 엔드캡 번호, 윗 레일, 유리 탁자 + 드럼, 접시 등
function buildBooth1216(g, glows, backs, seats, tables) {
  const M = mats(), op = opalOf(glows, 1.3);
  const ch = [], rollL = [], pip = [];
  let no = 0; const caps = [];
  for (const s of backs) { const [a, b, c, d] = s.rect, ym = (b + d) / 2, west = a < 1;
    prism(g, { rect: [a + 0.06, b + 0.01, c - 0.06, d - 0.01] }, 0, 0.1, M.mirror);
    prism(g, s, 0.1, 1.14, M.ivoryL);
    for (let x = a + 0.06; x <= c - 0.05; x += 0.1) for (const y of [b - 0.012, d + 0.012]) ch.push([x, 0.8, y]);
    rollL.push([(a + c) / 2, 1.195, ym]);
    for (const dy of [-0.03, 0.03]) pip.push([(a + c) / 2, 1.2, ym + dy, c - a, 0.006, 0.006]);
    pip.push([(a + c) / 2, 1.251, ym, c - a, 0.004, 0.012]);
    const xe = west ? c : a, sg = west ? 1 : -1;
    tube(g, [[a + 0.05, 1.32, -ym], [c - 0.05, 1.32, -ym]], 0.016, M.mirror);
    tube(g, [[xe - sg * 0.05, 1.32, -ym], [xe + sg * 0.003, 1.2, -ym], [xe + sg * 0.003, 1.05, -ym]], 0.016, M.mirror);
    for (let x = a + 0.3; x < c - 0.2; x += 0.6) tube(g, [[x, 1.25, -ym], [x, 1.32, -ym]], 0.006, M.mirror);
    boxes(g, M.mirror, [[xe + sg * 0.0025, 0.62, ym, 0.005, 1.15, (d - b) + 0.04]]);
    caps.push([xe + sg * 0.007, 1.05, ym, sg, ++no]); }
  place(g, new THREE.CylinderGeometry(0.045, 0.045, 0.68, 16), M.ivoryL, ch);
  for (const [x, h, y] of rollL) { const s = backs.find((q) => Math.abs((q.rect[0] + q.rect[2]) / 2 - x) < 1e-6 && Math.abs((q.rect[1] + q.rect[3]) / 2 - y) < 1e-6); const L = s ? s.rect[2] - s.rect[0] : 1.3;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, L, 24).rotateZ(Math.PI / 2), M.ivoryL); m.position.set(x, h, -y); m.castShadow = true; g.add(m); }
  boxes(g, M.verm, pip, false);
  for (const [x, h, y, sg, n] of caps) { const tx = canvasLabel(128, 128, (cx, w) => { cx.fillStyle = '#d4351c'; cx.beginPath(); cx.arc(w / 2, w / 2, w / 2 - 1, 0, 7); cx.fill(); cx.fillStyle = '#ffffff'; cx.font = '700 80px Arial'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(String(n), w / 2, w / 2 + 4); });
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.035, 32), new THREE.MeshStandardMaterial({ map: tx, color: tx ? 0xffffff : 0xd4351c, roughness: 0.3, transparent: true })); m.position.set(x, h, -y); m.rotation.y = sg * Math.PI / 2; g.add(m); }
  for (const s of seats) { const [a, b, c, d] = s.rect, xm = (a + c) / 2;
    prism(g, { rect: [a + 0.06, b + 0.06, c - 0.06, d - 0.06] }, 0, 0.1, M.mirror);
    for (const r of [[a, b, xm - 0.005, d], [xm + 0.005, b, c, d]]) { const sh = rrectShape(r[0], r[1], r[2], r[3], 0.03); solid(g, sh, 0.1, 0.45, M.ivoryL); } }
  // 탁자: 10t 아이보리 유리 + 헤어라인 테 H25 (R80) + 경면 드럼 Ø300 · 접시 등 · 펼친 책 · RESERVED 텐트
  const lampL = [], ob = [], tent = [];
  for (const s of tables) { const [a, b, c, d] = s.rect, cx = (a + c) / 2, cy = (b + d) / 2, west = a < 1;
    solid(g, rrectShape(a + 0.012, b + 0.012, c - 0.012, d - 0.012, 0.07), 0.72, 0.73, M.ivoryG);
    { const o = rrectShape(a, b, c, d, 0.08); o.holes.push(rrectShape(a + 0.012, b + 0.012, c - 0.012, d - 0.012, 0.07)); solid(g, o, 0.715, 0.74, M.hair); }
    place(g, new THREE.CylinderGeometry(0.15, 0.15, 0.715, 40).translate(0, 0.3575, 0), M.mirror, [[cx, 0, cy]]);
    lampL.push([west ? a + 0.13 : c - 0.13, 0.73, cy]); ob.push([cx + (west ? 0.08 : -0.08), 0.73, cy, Math.PI / 2]); tent.push([west ? a + 0.13 : c - 0.13, 0.76, cy + 0.2, 0.12, 0.06, 0.01, Math.PI / 2]); }
  place(g, new THREE.CylinderGeometry(0.055, 0.055, 0.015, 32).translate(0, 0.0075, 0), M.mirror, lampL);
  place(g, new THREE.CylinderGeometry(0.006, 0.006, 0.3, 10).translate(0, 0.15, 0), M.mirror, lampL);
  const shade = new THREE.LatheGeometry([[0, 0.38], [0.05, 0.375], [0.09, 0.345], [0.1, 0.29]].map(([r, h]) => new THREE.Vector2(r, h)), 40);
  place(g, shade, std(0xd8dadd, { roughness: 0.05, metalness: 1, side: THREE.FrontSide }), lampL);
  place(g, shade, std(0xd4351c, { roughness: 0.3, side: THREE.BackSide }), lampL, false);
  place(g, new THREE.SphereGeometry(0.04, 20, 12).translate(0, 0.3, 0), op, lampL, false);
  openBook(g, ob); boxes(g, M.mirror, tent);
}
// 10 6인 다이닝 테이블 (서쪽 사이드보드 자리)
function buildDining1216(g, glows) {
  const M = mats(), [a, b, c, d] = [3.2, 19.40, 5.6, 20.30];
  solid(g, rrectShape(a, b, c, d, 0.1), 0.66, 0.74, M.ivoryS);
  for (const x of [3.85, 4.95]) place(g, new THREE.CylinderGeometry(0.225, 0.225, 0.66, 48).translate(0, 0.33, 0), M.mirror, [[x, 0, 19.85]]);
  const C = []; for (const x of [3.6, 4.4, 5.2]) { C.push([x, 19.15 - 0.1, Math.PI / 2]); C.push([x, 20.55 + 0.1, -Math.PI / 2]); }
  cantilever(g, C);
  portalLamp(g, glows, [[4.4, 19.85, 0.74]], 'x');
  openBook(g, [[3.9, 0.74, 19.75, 0], [5.0, 0.74, 19.95, Math.PI]]);
}
// 11 서가 머리 코스 번호판 (크림 에나멜 240 × 320, 숫자 01 ~ 06 + 버밀리언 점)
function buildCoursePlates1216(g, heads) {
  heads.forEach((s, i) => { const [a, b, c] = s.rect, cx = (a + c) / 2;
    const names = ['WEBTOON', 'WEB DRAMA', 'ART BOOK', 'ART COLLECTION', 'MAGAZINE', 'NOVEL'];
    const tx = canvasLabel(240, 320, (x, w, h) => { x.fillStyle = '#f4e8cc'; x.fillRect(0, 0, w, h); x.fillStyle = '#111'; x.font = '900 150px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(i + 1).padStart(2, '0'), w / 2, h * 0.42);
      x.fillStyle = '#d4351c'; x.beginPath(); x.arc(w / 2, h * 0.72, 12, 0, 7); x.fill(); x.fillStyle = '#111'; x.font = '700 18px Arial'; x.fillText(names[i % names.length], w / 2, h * 0.86); });
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.32, 0.006), [mats().ivoryS, mats().ivoryS, mats().ivoryS, mats().ivoryS, new THREE.MeshStandardMaterial({ map: tx, color: tx ? 0xffffff : 0xf4e8cc, roughness: 0.35 }), mats().ivoryS]);
    m.position.set(cx, 1.58, -(b + 0.14)); m.rotation.y = Math.PI; g.add(m);
    tube(g, [[cx - 0.08, 1.75, -(b + 0.145)], [cx - 0.08, 1.7, -(b + 0.145)]], 0.004, mats().mirror); tube(g, [[cx + 0.08, 1.75, -(b + 0.145)], [cx + 0.08, 1.7, -(b + 0.145)]], 0.004, mats().mirror); });
}
// 12 입구: 폴 사인 · 호스트 스탠드 · 벤치 케이크 스탠드
function buildEntrance1216(g, glows, host, bench) {
  const M = mats(), op = opalOf(glows, 1.1);
  { const x = 22.3, y = 33.35; // 호스트 스탠드 북쪽 (입구 컷 화면을 가리지 않게)
    place(g, new THREE.CylinderGeometry(0.15, 0.15, 0.02, 40).translate(0, 0.01, 0), M.mirror, [[x, 0, y]]);
    place(g, new THREE.CylinderGeometry(0.017, 0.017, 1.4, 16).translate(0, 0.7, 0), M.mirror, [[x, 0, y]]);
    const pill = rrectShape(-0.28, -0.09, 0.28, 0.09, 0.0899), pg = new THREE.ExtrudeGeometry(pill, { depth: 0.06, bevelEnabled: false, curveSegments: 24 }); pg.translate(0, 0, -0.03);
    const pm = new THREE.Mesh(pg, op); pm.position.set(x, 1.49, -y); g.add(pm);
    const tx = canvasLabel(560, 180, (cx, w, h) => { cx.fillStyle = '#f4e8cc'; cx.fillRect(0, 0, w, h); cx.fillStyle = '#111'; cx.font = '900 46px Arial'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText('PLEASE WAIT', w / 2, h * 0.32); cx.fillText('TO BE SEATED', w / 2, h * 0.68); cx.fillStyle = '#d4351c'; cx.beginPath(); cx.arc(w - 34, h / 2, 10, 0, 7); cx.fill(); });
    for (const sg of [1, -1]) { const lm = new THREE.MeshStandardMaterial({ map: tx, color: 0xffffff, emissive: 0xfff1d8, emissiveMap: tx, emissiveIntensity: 0.8, roughness: 0.5, transparent: true });
      glows.push({ mat: lm, base: 0.8, kind: 'lamp' }); const p = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.15), lm); p.position.set(x, 1.49, -y + sg * 0.031); if (sg < 0) p.rotation.y = Math.PI; g.add(p); } }
  for (const s of host) { prism(g, s, 0, 1.05, M.hair); prism(g, s, 1.05, 1.09, M.ivoryS); }
  for (const s of bench) prism(g, s, 0, 0.45, M.ivoryS);
  for (const [x, y] of [[18.9, 27.575], [21.9, 27.575]]) {
    place(g, new THREE.CylinderGeometry(0.008, 0.008, 0.45, 10).translate(0, 0.225, 0), M.mirror, [[x, 0.45, y]]);
    for (const [r, h] of [[0.16, 0.15], [0.13, 0.30], [0.1, 0.45]]) place(g, new THREE.CylinderGeometry(r, r, 0.008, 40).translate(0, h, 0), M.mirror, [[x, 0.45, y]]);
    cloche(g, [[x, 0.45 + 0.454, y]], 0.08, 0.16); }
}

// 12-16 사용자: 책은 형형색색 금지 → 화이트 · 아이보리 · 크림 · 오트밀 · 연회색, 먹색은 드물게
const BOOK_COLS =[0xf6f3ec, 0xefe6d2, 0xe8dfcc, 0xf2ede3, 0xdcd3c2, 0xd2cbbd, 0xc9c4bb, 0xe4ddd0, 0xbfb6a6, 0xa89f90, 0x3a3836];

export function buildBlock1215(g, glows) {
  const RED = std(0xc4221b, { roughness: 0.42 }), WHITE = std(0xf4f2ee, { roughness: 0.6 }), STEEL = metal(0xc9ccd0, 0.28);
  const LEATHER = std(0xeee8de, { roughness: 0.7 }), GREY = std(0xd6d3cc, { roughness: 0.6 });
  const opal = glow(0xfff1d8, 1.4, 0xf6efe2); glows.push({ mat: opal, base: 1.4, kind: 'lamp' });
  const it = (n) => P.items.find((e) => e.no === n) || { shapes: [] };
  // 바닥 3단계 (floor[].kind = path · plain · tonal · halo). 길 윗면 0.009 는 arch1f 카펫(0.008)을 덮는다. 32 테라조 패치는 buildBarSet
  buildFloor(g, P.floor, GREY);
  // 1 · 2 · 3 · 7 · 32 · 33 콘텐츠바 한 벌 (상수 고정)
  buildBarSet(g, glows);
  // ── 12-16 밤 최종 사양 (FINAL-SPEC-1216.md D 1 ~ 12) ──
  buildBar1216(g);                                   // 1 · 9 바 스툴 23 묶음 + 상판 소품
  buildWindow1216(g, glows, it(8).shapes);           // 2 창가 카운터 · 스툴 W · 포털 루버 등 (9 · 10 대체)
  buildShelves(g, it(13).shapes, []);                // 13 그라데이션 서가 (머리 흰 판 삭제)
  buildCoursePlates1216(g, it(14).shapes);           // 11 코스 번호판
  buildColumnDisplay(g, glows, it(17).shapes);
  for (const s of it(18).shapes) if (s.rect[0] > 6) { prism(g, s, 0.05, 0.87, STEEL); prism(g, s, 0.87, 0.9, WHITE); } // 동쪽 사이드보드만
  buildDining1216(g, glows);                         // 10 서쪽 사이드보드 → 6인 다이닝 테이블
  { const sh = it(19).shapes, backs = sh.filter((s) => { const [a, b, c, d] = s.rect; return Math.min(c - a, d - b) < 0.2; }), seats = sh.filter((s) => !backs.includes(s));
    buildBooth1216(g, glows, backs, seats, it(20).shapes); } // 6 부스
  buildShowcase1216(g, glows);                       // 3 쇼케이스 팔각 파티세리 장 (21 · 22 · 23 대체, 30 링 삭제)
  buildPendants1216(g, glows);                       // 4 북쪽 우물 접시 펜던트 11
  buildPlateWall(g, glows, it(24).shapes);           // 5 접시 벽
  buildCafe(g, it(34).shapes);
  buildEntrance1216(g, glows, it(26).shapes, it(27).shapes); // 12 입구
}
