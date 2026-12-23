// 1F 카툰라이브러리 — 설계도면 그대로 (비운 층 모드 전용)
// 출처: A-181~184 마감표(101) · A-701~708 천장평면도 p5 · 기계 p45 공조덕트 · 소방기계 p17
// 좌표 = 모델(x 동, y 북, m). 도면 그리드 X1 = 0, X2 = 15.8, Y5 = 35.55, Y4 = 19.75 로 맞춤
import * as THREE from 'three';
import { add, box, canvasTex, std, glow } from './kit.js';

export const ARCH_F1 = {
  CH: 3.5, WELL_CH: 3.8, VOID_CH: 4.0,   // 마감표 CH 3,500 · 우물 3,800 · 계단 보이드 CH 9,400(B1 바닥 기준)
  wells: [[2.23, 14.1, 15.24, 17.46], [2.23, 22.0, 15.24, 25.36], [10.37, 29.93, 21.7, 33.26]],
  // 콘텐츠바 v2 (work/rev1212/bar-v2/DESIGN.md §3): 남쪽 우물 = 버건디 와플 13 × 3 (bar2.js 가 짓는다) · 그 안 기기는 칸 중심으로 옮김
  waffle: { well: 0, x0: 2.5025, y0: 14.3725, pitch: 0.965, open: 0.885, nx: 13, ny: 3 },
  wellDots: { 15.78: [3.91, 5.84, 8.735, 11.63, 13.56], 23.68: [3.53, 6.14, 8.74, 11.34, 13.94], 31.6: [12.13, 14.71, 17.31, 19.91] }, // 우물 가운데 줄 작은 사각(종류 미확인 → 사각 다운라이트로)
  ledB: (() => { // TYPE B LED 40W 600×600
    const row = [1.47, 3.87, 6.27, 8.67, 11.07, 13.49, 16.49], out = [];
    for (const y of [26.36, 21.03, 18.46, 13.11]) for (const x of row) out.push([x, y]);
    for (const y of [23.7, 15.77]) for (const x of [1.47, 16.49]) out.push([x, y]);
    for (const y of [34.29, 28.9]) for (const x of [10.0, 12.4, 14.8, 17.2, 19.6, 22.0]) out.push([x, y]);
    for (const x of [9.4, 22.6]) out.push([x, 31.6]);
    return out;
  })(),
  sa: (() => { // 원형 급기 디퓨저
    const out = [];
    for (const y of [25.03, 22.36]) for (const x of [1.47, 3.87, 8.67, 11.07, 13.49]) out.push([x, y]);
    out.push([1.47, 17.11], [1.47, 14.43]);
    for (const y of [14.815, 16.745]) for (const x of [3.91, 8.735, 10.665, 13.56]) out.push([x, y]); // 와플 칸 중심 (이동 ≤ 600)
    for (const x of [1.47, 3.87, 8.67, 11.07]) out.push([x, 19.79]);
    for (const x of [9.0, 13.6, 16.0, 18.4, 23.0]) out.push([x, 34.29]);
    for (const x of [11.2, 13.6, 16.0]) out.push([x, 28.9]);
    return out;
  })(),
  voidLights: [[1.67, 33.43], [5.67, 33.43], [1.67, 29.42], [5.67, 29.42]], // 계단 보이드 큰 원형 다운라이트 (TYPE N 120W 계열로 보임)
  voidSA: [[2.59, 28.94], [5.97, 28.94]],
  voidSpk: [[1.63, 33.64], [4.23, 33.64], [6.83, 33.64], [1.63, 31.14], [4.23, 31.14], [6.83, 31.14], [1.63, 28.64], [4.23, 28.64], [6.83, 28.64]],
  ra: [[12.29, 26.36], [16.49, 22.36], [5.07, 21.03], [12.29, 18.46], [5.07, 13.11], [16.49, 14.43], [11.2, 34.29], [20.8, 34.29], [20.8, 28.9]], // 원형 환기
};

const inRect = (x, y, [a, b, c, d], m = 0) => x > a - m && x < c + m && y > b - m && y < d + m;

// 흡음판 600 폭 — 단타공(점) / 라인타공(세로 홈). UV = 모델 m
// soft: 1F 컬쳐고멧(?m1215) — 도면은 M-BAR + 15T 흡음 패널, 노출 T바 격자가 아님 → 이음 대비 5 % 이하 · 미세 타공
export const acoustic = (line, soft = false) => canvasTex(512, 512, (c, w, h) => {
  c.fillStyle = '#efece6'; c.fillRect(0, 0, w, h);
  if (line) { c.fillStyle = soft ? '#e6e2da' : '#d6d2ca'; for (let x = 4; x < w; x += 8.5) c.fillRect(x, 0, soft ? 1 : 2, h); }
  else { c.fillStyle = soft ? '#e7e3dc' : '#dcd8d0'; for (let y = 5; y < h; y += 9) for (let x = 5; x < w; x += 9) c.fillRect(x, y, soft ? 1 : 2, soft ? 1 : 2); }
  c.fillStyle = soft ? '#e4e1da' : '#c4c0b8'; c.fillRect(0, 0, w, 2); c.fillRect(0, 0, 2, h); c.fillRect(0, h / 2 - 1, w, 2); c.fillRect(w / 2 - 1, 0, 2, h); // 600 이음
}, { repeat: [1 / 1.2, 1 / 1.2] });

// 카펫타일 500×500 (마감표 THK7.5) — 결을 칸마다 90° 돌림
const carpet = () => canvasTex(512, 512, (c, w, h) => {
  const R = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
    const x0 = i * w / 2, y0 = j * h / 2, v = (i + j) % 2;
    c.fillStyle = v ? '#6c6a66' : '#64625e'; c.fillRect(x0, y0, w / 2, h / 2);
    c.strokeStyle = 'rgba(30,28,26,0.18)'; c.lineWidth = 1;
    for (let k = 0; k < 64; k++) { const t = 2 + k * 4 + R(); c.beginPath(); if (v) { c.moveTo(x0 + t, y0); c.lineTo(x0 + t, y0 + h / 2); } else { c.moveTo(x0, y0 + t); c.lineTo(x0 + w / 2, y0 + t); } c.stroke(); }
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(x0, y0, w / 2, 1); c.fillRect(x0, y0, 1, h / 2);
  }
}, { repeat: [1, 1] });

export const diffTex = (ra) => canvasTex(256, 256, (c, w) => {
  c.fillStyle = ra ? '#9a9892' : '#f2f1ee'; c.fillRect(0, 0, w, w);
  c.strokeStyle = ra ? '#55534f' : '#b9b7b1'; c.lineWidth = ra ? 5 : 4;
  for (let r = 18; r < w / 2 - 6; r += ra ? 11 : 22) { c.beginPath(); c.arc(w / 2, w / 2, r, 0, Math.PI * 2); c.stroke(); }
});

// ?nobar — 바 · 와플 없이 도면 골조만 (대표컷 밑그림용). 남쪽 우물도 다른 우물처럼 도면 그대로 판다
export const NOBAR = typeof location !== 'undefined' && (new URLSearchParams(location.search).has('nobar') || new URLSearchParams(location.search).has('m1215'));
export function buildArchF1(g, info, glows) {
  if (NOBAR) ARCH_F1.waffle.well = -1;
  const A = ARCH_F1, L = info.levels.F1.model, v = info.voids[0];
  const vx0 = v.minX, vx1 = v.maxX, vy0 = -v.maxZ, vy1 = -v.minZ;
  if (info.groups.F1Ceiling) info.groups.F1Ceiling.visible = false; // SKP 평천장 대신 아래 천장을 단다
  const outline = [[L.x[0], L.y[0]], [18.2, L.y[0]], [18.2, L.north.y[0]], [24.0, L.north.y[0]], [24.0, L.north.y[1]], [L.x[0], L.north.y[1]]];
  const V2 = (p) => p.map(([x, y]) => new THREE.Vector2(x, y));
  const flat = (shape, h, mat) => { const geo = new THREE.ShapeGeometry(shape); geo.rotateX(-Math.PI / 2); const m = add(g, geo, mat, 0, h, 0, false); m.material.side = THREE.DoubleSide; return m; };
  const rect = ([a, b, c, d]) => new THREE.Path(V2([[a, b], [c, b], [c, d], [a, d]]));
  const dotM = new THREE.MeshStandardMaterial({ map: acoustic(false, NOBAR), roughness: 0.95 });
  const lineM = new THREE.MeshStandardMaterial({ map: acoustic(true, NOBAR), roughness: 0.95 });

  // 바닥: 카펫타일 (계단 보이드 제외)
  { const s = new THREE.Shape(V2([[L.x[0], L.y[0]], [L.x[1], L.y[0]], [L.x[1], L.north.y[0]], [L.north.x[1], L.north.y[0]], [L.north.x[1], L.north.y[1]], [L.x[0], L.north.y[1]]]));
    s.holes.push(rect([vx0, vy0, vx1, vy1]));
    const fg = new THREE.ShapeGeometry(s); fg.rotateX(-Math.PI / 2);
    add(g, fg, new THREE.MeshStandardMaterial({ map: carpet(), roughness: 1 }), 0, 0.008, 0, false); }

  // 천장 CH 3,500 단타공 흡음판 — 우물 · 보이드는 뚫는다
  { const s = new THREE.Shape(V2(outline)); for (const w of A.wells) s.holes.push(rect(w)); s.holes.push(rect([vx0, vy0, vx1, vy1])); flat(s, A.CH, dotM); }
  // 우물 CH 3,800 라인타공 + 옆면 300
  const side = (x0, y0, x1, y1, h0, h1, mat) => { const len = Math.hypot(x1 - x0, y1 - y0), pg = new THREE.PlaneGeometry(len, h1 - h0); const m = add(g, pg, mat, (x0 + x1) / 2, (h0 + h1) / 2, -(y0 + y1) / 2, false); m.rotation.y = Math.atan2(-(y1 - y0), x1 - x0); m.material.side = THREE.DoubleSide; };
  const sideM = std(0xe6e3dc, { roughness: 0.9, side: THREE.DoubleSide });
  const recess = ([a, b, c, d], top, mat) => { flat(new THREE.Shape(V2([[a, b], [c, b], [c, d], [a, d]])), top, mat); side(a, b, c, b, A.CH, top, sideM); side(a, d, c, d, A.CH, top, sideM); side(a, b, a, d, A.CH, top, sideM); side(c, b, c, d, A.CH, top, sideM); };
  A.wells.forEach((w, i) => { if (i !== A.waffle.well) recess(w, A.WELL_CH, lineM); });
  recess([vx0, vy0, vx1, vy1], A.VOID_CH, dotM);

  // TYPE B LED 600×600 (매립, 얇은 테)
  const ledM = glow(0xfff6ea, 1, 0xe6e2da); glows.push({ mat: ledM, base: 1, kind: 'panel' });
  const frameM = std(0xcfccc5, { roughness: 0.5 });
  // h 가 CH 기준이면 점마다 그 자리 천장(우물 안 = 3.8)으로 올린다
  const ceilAt = (x, y) => (A.wells.some((w) => inRect(x, y, w)) ? A.WELL_CH : A.CH);
  const inst = (geo, mat, pts, h) => { const im = new THREE.InstancedMesh(geo, mat, pts.length), m4 = new THREE.Matrix4(), d = h - A.CH, rel = Math.abs(d) < 0.05; pts.forEach(([x, y], i) => im.setMatrixAt(i, m4.makeTranslation(x, rel ? ceilAt(x, y) + d : h, -y))); im.castShadow = false; g.add(im); return im; };
  const plane = (w, d) => { const p = new THREE.PlaneGeometry(w, d); p.rotateX(Math.PI / 2); return p; };
  inst(plane(0.62, 0.62), frameM, A.ledB, A.CH - 0.003);
  inst(plane(0.58, 0.58), ledM, A.ledB, A.CH - 0.006);
  const dots = Object.entries(A.wellDots).flatMap(([y, xs]) => xs.map((x) => [x, +y]));
  inst(plane(0.16, 0.16), std(0x2a2a2a, { roughness: 0.6 }), dots, A.WELL_CH - 0.003);
  inst(plane(0.1, 0.1), ledM, dots, A.WELL_CH - 0.006);

  // 원형 디퓨저 Ø450 (SA 흰색 · RA 회색 그릴)
  const disc = (r) => { const c = new THREE.CircleGeometry(r, 40); c.rotateX(Math.PI / 2); return c; };
  inst(disc(0.225), new THREE.MeshStandardMaterial({ map: diffTex(false), roughness: 0.6, side: THREE.DoubleSide }), A.sa, A.CH - 0.004);
  inst(disc(0.225), new THREE.MeshStandardMaterial({ map: diffTex(true), roughness: 0.6, side: THREE.DoubleSide }), A.ra, A.CH - 0.004);
  // 계단 보이드 천장 기기
  inst(disc(0.225), new THREE.MeshStandardMaterial({ map: diffTex(false), roughness: 0.6, side: THREE.DoubleSide }), A.voidSA, A.VOID_CH - 0.004);
  inst(disc(0.2), std(0x1e1e1e, { roughness: 0.5, side: THREE.DoubleSide }), A.voidLights, A.VOID_CH - 0.003);
  inst(disc(0.14), ledM, A.voidLights, A.VOID_CH - 0.006);
  inst(new THREE.CylinderGeometry(0.028, 0.028, 0.02, 12), std(0xd8d8d8, { metalness: 0.9, roughness: 0.3 }), A.voidSpk, A.VOID_CH - 0.01);

  // 커튼월 (A-643~648a ACW-13/14/15): 알루미늄 65×200 세로살 · 머리 · 바닥 틀 · 가로살 · 프로젝트창 (색 지정 없음 → 짙은 회색)
  { const fm = std(0x46484b, { metalness: 0.6, roughness: 0.45 }), W = 0.065, D = 0.2;
    const bx = (x0, y0, x1, y1, h0, h1) => box(g, x1 - x0, h1 - h0, y1 - y0, fm, (x0 + x1) / 2, (h0 + h1) / 2, -(y0 + y1) / 2, false);
    // wall: 'x' = 세로살이 y 를 따라감(서 · 동), 'y' = x 를 따라감(남 · 북). s = 실내 쪽 부호
    const run = (axis, at, s, ms, head, transoms = [], tSpans = null, proj = []) => {
      const a = Math.min(at, at + s * D), b = Math.max(at, at + s * D), lo = ms[0], hi = ms[ms.length - 1];
      const seg = (p0, p1, h0, h1) => axis === 'x' ? bx(a, p0, b, p1, h0, h1) : bx(p0, a, p1, b, h0, h1);
      for (const m of ms) seg(m - W / 2, m + W / 2, 0, head);
      seg(lo, hi, head - W, head); seg(lo, hi, 0, 0.05);
      for (const t of transoms) for (const [p, q] of tSpans ?? [[lo, hi]]) seg(p, q, t - W / 2, t + W / 2);
      for (const [p, q, h0, h1] of proj) { const f = 0.03; seg(p + W, q - W, h0, h0 + f); seg(p + W, q - W, h1 - f, h1); seg(p + W, p + W + f, h0, h1); seg(q - W - f, q - W, h0, h1); }
    };
    run('x', -0.62, 1, [11.30, 11.925, 13.90, 15.875, 17.85, 19.825, 21.35, 23.15], 4.0);
    run('x', -0.62, 1, [23.15, 25.125, 27.10], 3.5);
    const sA = [[-0.65, 1.425], [3.40, 5.375], [7.35, 9.325], [11.30, 13.275], [15.25, 17.225]];
    run('y', 11.30, 1, [-0.65, 0.525, 1.425, 3.40, 4.475, 5.375, 7.35, 8.425, 9.325, 11.30, 12.375, 13.275, 15.25, 16.325, 17.225, 18.02], 4.0, [0.9, 1.55], sA, sA.map(([p, q]) => [q - 0.9, q, 0.9, 1.55]));
    const eP = [[16.275, 17.175], [20.225, 21.125], [24.20, 25.10]];
    run('x', 17.95, -1, [11.30, 13.25, 15.20, 16.275, 17.175, 19.15, 20.225, 21.125, 23.10, 24.20, 25.10, 27.10], 4.0, [0.9, 1.55], [[15.20, 17.175], [19.15, 21.125], [23.10, 25.10]], eP.map(([p, q]) => [p, q, 0.9, 1.55]));
    run('y', 36.05, -1, [7.85, 9.825, 10.525, 11.80, 13.625, 14.325, 15.45], 3.5, [0.8, 3.0], null, [[9.825, 10.525, 0.8, 3.0], [13.625, 14.325, 0.8, 3.0]]);
  }
  // 북쪽 벽 강철 방화 점검문 (A-612 1F-4 AV실 · 1F-3 TPS실): 800 × 1,800, 바닥에서 300 띄움, 조합페인트
  { const dm = std(0xd9d6cf, { roughness: 0.6 }), hm = std(0x8a8a8a, { metalness: 0.8, roughness: 0.35 });
    for (const x of [18.65, 22.97]) { box(g, 0.86, 1.86, 0.03, std(0xb9b6ae, { roughness: 0.6 }), x, 0.3 + 0.9, -(35.27 - 0.015), false); box(g, 0.8, 1.8, 0.04, dm, x, 1.2, -(35.27 - 0.03), false); box(g, 0.12, 0.025, 0.04, hm, x - 0.3, 1.25, -(35.27 - 0.07), false); } }

  // 스프링클러 헤드 — 약 2.6 m 간격 (도면 개수 · 자리 근사), 조명 · 디퓨저와 겹치면 비킴
  { const taken = [...A.ledB, ...A.sa, ...A.ra, ...dots], pts = [], wellPts = [];
    const inside = (x, y) => (y < 27.5 ? x < 17.7 : x < 23.8) && x > L.x[0] + 0.4 && y > L.y[0] + 0.4 && y < L.north.y[1] - 0.4 && !inRect(x, y, [vx0, vy0, vx1, vy1], 0.2);
    for (let y = 12.4; y < 35.5; y += 2.6) for (let x = 0.8; x < 24; x += 2.6) {
      let p = [x, y]; if (!inside(...p)) continue;
      if (taken.some(([a, b]) => Math.hypot(a - p[0], b - p[1]) < 0.45)) p = [x + 0.5, y];
      if (A.waffle.well >= 0 && inRect(p[0], p[1], A.wells[A.waffle.well], 0.1)) { // 와플: 가장 가까운 빈 칸 중심
        const W = A.waffle, c = (i, j) => [W.x0 + W.open / 2 + W.pitch * i, W.y0 + W.open / 2 + W.pitch * j];
        let i = Math.round((p[0] - W.x0 - W.open / 2) / W.pitch), j = Math.round((p[1] - W.y0 - W.open / 2) / W.pitch);
        i = Math.max(0, Math.min(W.nx - 1, i)); j = Math.max(0, Math.min(W.ny - 1, j));
        for (const di of [0, 1, -1, 2, -2]) { const q = c(Math.max(0, Math.min(W.nx - 1, i + di)), j); if (![...taken, ...pts].some(([a, b]) => Math.hypot(a - q[0], b - q[1]) < 0.3)) { p = q; break; } }
      } else if (A.wells.some((w) => inRect(p[0], p[1], w, 0.15) && !inRect(p[0], p[1], w, -0.15))) p = [p[0], p[1] + 0.4]; // 우물 턱 위에 걸치지 않게
      pts.push(p);
    }
    const head = new THREE.CylinderGeometry(0.028, 0.028, 0.02, 12), chrome = std(0xd8d8d8, { metalness: 0.9, roughness: 0.3 });
    inst(head, chrome, pts, A.CH - 0.01); }
}
