// rev1212 — 공용 재질 · 형상 도우미
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// 색 (한 곳에서만 정한다)
export const COL = {
  plaster: 0xe7dcc6, carpet: 0xe4d9c3, cream: 0xf0e6d0,
  cobalt: 0x1f47d6, red: 0xe0341f, lime: 0xb4c224, yellow: 0xf2c400,
  ash: 0xd8c095, ply: 0xdcc8a2, oak: 0xcfb588, walnut: 0x4b3122, walnutDk: 0x35221a,
  green: 0x3fae3a, mint: 0x9fd3c0, sky: 0x9cc4e8, tan: 0xb7773f, amber: 0xf0a23a,
  orange: 0xf26a1b, midnight: 0x0f1838, pink: 0xf2a0b5,
  steel: 0xc8cbcd, chrome: 0xe6e8ea, dark: 0x2a2a2c, white: 0xf6f3ec,
  warm: 0xffd9a8, opal: 0xfff1dc,
  tomato: 0xe4462c, tomatoDk: 0xb93a25, ivory: 0xefe9da, brass: 0xc9a25a, mustard: 0xd9a514,
};
export const BOOKS = [0xe0341f, 0x1f47d6, 0xf2c400, 0xf4efe6, 0x2c2c2c, 0x3a8f5c, 0xf08a2c, 0xd9d2c4, 0x9cc4e8, 0xb7773f, 0xf6f3ec];
// 바랜 실제 책 색 (원색 아님) — 책등 · 표지
export const FADED = [
  0xd8cdb8, 0xc9b79a, 0x9c8462, 0x6f5a4a, 0xb5654a, 0x8c3b2e, 0x5d6f86, 0x3e4a5c, 0x8a9a8c, 0x6d7d62,
  0xe6dcc8, 0xa8a090, 0xc48c5a, 0x7b8e7a, 0x2f3338, 0xd2b47a, 0x9e5b4b, 0xbfc3bd, 0x4f5d73, 0xe9e2d2,
];
export const PICTURE = [ // 그림책 표지 — 조금 더 밝지만 여전히 바랜 톤
  0xd96f4f, 0x6a8fb5, 0xe2c26a, 0x8fae84, 0xe8dcc4, 0xc98a8a, 0x4f6b8c, 0xd9a35b, 0x9bb7a8, 0xf0e4cc, 0xb4574a, 0x7d9a5e,
];
export const shade = (hex, k) => new THREE.Color(hex).multiplyScalar(k).getHex();

const cache = new Map();
export function std(color, o = {}) {
  const key = color + '|' + JSON.stringify(o);
  if (!cache.has(key)) cache.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o }));
  return cache.get(key);
}
export const metal = (color = COL.steel, rough = 0.32) => std(color, { roughness: rough, metalness: 0.9 });
// 발광 재질(블룸이 받는다). 세기는 재질 한 개씩 따로 — 무드 전환 때 세기만 바꾼다.
export function glow(color, intensity = 2, base = 0x000000) {
  return new THREE.MeshStandardMaterial({ color: base, emissive: color, emissiveIntensity: intensity, roughness: 1 });
}

export function add(parent, geo, mat, x = 0, y = 0, z = 0, cast = true) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = cast; m.receiveShadow = true;
  parent.add(m);
  return m;
}
export const box = (p, w, h, d, mat, x, y, z, cast) => add(p, new THREE.BoxGeometry(w, h, d), mat, x, y, z, cast);
export const rbox = (p, w, h, d, r, mat, x, y, z, cast, seg = 4) => add(p, new RoundedBoxGeometry(w, h, d, seg, r), mat, x, y, z, cast);
export const cyl = (p, r, h, mat, x, y, z, seg = 40, cast) => add(p, new THREE.CylinderGeometry(r, r, h, seg), mat, x, y, z, cast);

// 평면 꼴(모델 x, 모델 y) → 높이 h 로 세운다. three: X=x, Z=−y, Y=위
export function planExtrude(shape, h, opts = {}) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 64, ...opts });
  g.rotateX(-Math.PI / 2);
  return g;
}
export function sectorShape(cx, cy, r0, r1, a0, a1) {
  const s = new THREE.Shape();
  s.absarc(cx, cy, r1, a0, a1, false);
  s.absarc(cx, cy, r0, a1, a0, true);
  s.closePath();
  return s;
}
export const rad = (d) => d * Math.PI / 180;

// 책 묶음 (인스턴스). items: {x,y,z,w,h,d,ry,color}
export const BOOKLOG = [];   // 책 권수 집계용 (tools/cap1212.mjs walk → work/rev1212/books.json)
if (typeof window !== 'undefined') window.__bookLog = BOOKLOG;
export function books(parent, items) {
  for (const i of items) BOOKLOG.push([+i.x.toFixed(2), +i.y.toFixed(2), +(-i.z).toFixed(2), +i.w.toFixed(3), +i.h.toFixed(3), +i.d.toFixed(3)]);
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), std(0xffffff, { roughness: 0.7 }), items.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color();
  items.forEach((it, i) => {
    e.set(it.rx || 0, it.ry || 0, it.rz || 0, 'YXZ'); q.setFromEuler(e);
    m.compose(new THREE.Vector3(it.x, it.y, it.z), q, new THREE.Vector3(it.w, it.h, it.d));
    mesh.setMatrixAt(i, m);
    mesh.setColorAt(i, c.setHex(it.color ?? BOOKS[i % BOOKS.length]));
  });
  mesh.castShadow = true; mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

// 난수 (고정 씨앗 — 찍을 때마다 같은 그림)
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function canvasTex(w, h, draw, { repeat, aniso = 8 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}

// 스탠드 조명: 받침 + 기둥 + 오팔 공. 공 재질을 돌려준다(세기 조절용)
export function poleLamp(parent, x, baseY, z, h, poleMat, globeMat, r = 0.16) {
  cyl(parent, 0.17, 0.02, poleMat, x, baseY + 0.01, z, 32);
  cyl(parent, 0.02, h - r, poleMat, x, baseY + (h - r) / 2, z, 12);
  add(parent, new THREE.SphereGeometry(r, 32, 20), globeMat, x, baseY + h, z, false);
}
// 버섯 갓 스탠드: 기둥 + 반구 갓 + 갓 밑 발광 원판
export function mushroomLamp(parent, x, baseY, z, h, mat, underMat, r = 0.3) {
  cyl(parent, 0.11, 0.02, mat, x, baseY + 0.01, z, 24);
  cyl(parent, 0.016, h, mat, x, baseY + h / 2, z, 12);
  const dome = add(parent, new THREE.SphereGeometry(r, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat, x, baseY + h - 0.02, z);
  dome.scale.y = 0.62;
  const u = add(parent, new THREE.CircleGeometry(r * 0.94, 40), underMat, x, baseY + h - 0.015, z, false);
  u.rotation.x = Math.PI / 2;
}
// 원색 상판 + 통통한 나무 블록 다리
export function blockTable(parent, x, baseY, z, r, h, topMat, legMat, legs = 4, rot = 0.3) {
  cyl(parent, r, 0.07, topMat, x, baseY + h - 0.035, z, 56);
  const lw = Math.max(0.09, r * 0.2), ld = Math.max(0.14, r * 0.36);
  for (let i = 0; i < legs; i++) {
    const a = rot + (i / legs) * Math.PI * 2;
    const m = box(parent, lw, h - 0.07, ld, legMat, x + Math.cos(a) * r * 0.62, baseY + (h - 0.07) / 2, z + Math.sin(a) * r * 0.62);
    m.rotation.y = -a + Math.PI / 2;
  }
}
// 달 흔들의자: 합판 초승달 옆판 둘 + 색 좌판
export function moonRocker(parent, x, baseY, z, ry, plyMat, seatMat, width = 0.52) {
  const g = new THREE.Group(); g.position.set(x, baseY, z); g.rotation.y = ry; parent.add(g);
  const side = new THREE.Shape();
  side.absarc(0, 0.62, 0.62, rad(189.2), rad(350.8), false);
  side.absarc(0, 0.9, 0.72, rad(328.2), rad(211.8), true);
  side.closePath();
  const sg = new THREE.ExtrudeGeometry(side, { depth: 0.03, bevelEnabled: false, curveSegments: 40 });
  add(g, sg, plyMat, 0, 0, -width / 2 - 0.03);
  add(g, sg, plyMat, 0, 0, width / 2);
  const pad = new THREE.Shape();
  pad.absarc(0, 0.9, 0.745, rad(214), rad(326), false);
  pad.absarc(0, 0.9, 0.7, rad(326), rad(214), true);
  pad.closePath();
  add(g, new THREE.ExtrudeGeometry(pad, { depth: width, bevelEnabled: false, curveSegments: 40 }), seatMat, 0, 0, -width / 2);
  return g;
}
export function cushion(parent, x, y, z, s, mat, rx = 0, ry = 0, rz = 0, t = 0.14) {
  const m = rbox(parent, s, t, s, t * 0.45, mat, x, y, z);
  m.rotation.set(rx, ry, rz);
  return m;
}

// ───── 미세 질감: 작은 캔버스 노이즈로 색 · roughness 를 흔든다 (실사 룩) ─────
// 텍스처 한 장이 덮는 실제 크기(size, m)를 정해 두고, 형상 UV 는 meterUV() 가 미터 단위 상자 투영으로 다시 쓴다.
function noiseGrid(cx, cy, rnd) { const a = new Float32Array(cx * cy); for (let i = 0; i < a.length; i++) a[i] = rnd(); return a; }
function sampleGrid(gr, cx, cy, u, v) {
  const fx = u * cx, fy = v * cy, x0 = Math.floor(fx), y0 = Math.floor(fy);
  let tx = fx - x0, ty = fy - y0; tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty);
  const X0 = ((x0 % cx) + cx) % cx, X1 = (X0 + 1) % cx, Y0 = ((y0 % cy) + cy) % cy, Y1 = (Y0 + 1) % cy;
  const a = gr[Y0 * cx + X0], b = gr[Y0 * cx + X1], c = gr[Y1 * cx + X0], d = gr[Y1 * cx + X1];
  return (a + (b - a) * tx) * (1 - ty) + (c + (d - c) * tx) * ty;
}
function fbm(rnd, oct) { // oct: [[cellsU, cellsV, weight], ...] → (u, v) ⇒ 0..1 (이어 붙는 무늬)
  const gs = oct.map(([cx, cy]) => noiseGrid(cx, cy, rnd));
  const ws = oct.reduce((s, o) => s + o[2], 0);
  return (u, v) => { let s = 0; for (let i = 0; i < oct.length; i++) s += sampleGrid(gs[i], oct[i][0], oct[i][1], u, v) * oct[i][2]; return s / ws; };
}
// 각 질감: [색 배율(sRGB 0..1), roughness 배율] 을 돌려주는 함수
const SURF = {
  plaster: { size: [1.6, 1.6], px: [256, 256], f(r) {
    const n = fbm(r, [[3, 3, 0.45], [7, 7, 0.3], [17, 17, 0.15], [41, 41, 0.1]]);
    return (u, v) => { const k = n(u, v) - 0.5, s = r() - 0.5; return [0.975 + k * 0.09 + s * 0.03, 0.93 + k * 0.12 + s * 0.06]; };
  } },
  lacquer: { size: [1.3, 1.3], px: [256, 256], f(r) { // 무광 도장 — 미세 얼룩
    const n = fbm(r, [[2, 2, 0.5], [5, 5, 0.3], [13, 13, 0.2]]), m = fbm(r, [[4, 4, 0.6], [11, 11, 0.4]]);
    return (u, v) => { const k = n(u, v) - 0.5, s = r() - 0.5; return [0.985 + k * 0.05 + s * 0.012, 0.86 + (m(u, v) - 0.5) * 0.32 + s * 0.03]; };
  } },
  wood: { size: [1.1, 0.28], px: [512, 128], f(r) { // 나무결: u 방향으로 흐른다
    const w = fbm(r, [[3, 2, 0.6], [7, 3, 0.4]]), fib = fbm(r, [[5, 64, 1]]), sp = fbm(r, [[24, 40, 1]]);
    return (u, v) => {
      const t = v * 13 + (w(u, v) - 0.5) * 3.4, f = t - Math.floor(t);
      const ring = Math.exp(-Math.pow((f - 0.35) / 0.11, 2)), k = fib(u, v) - 0.5;
      return [0.965 - ring * 0.1 + k * 0.08 + (sp(u, v) - 0.5) * 0.03, 0.8 + ring * 0.14 + k * 0.08];
    };
  } },
  fluted: { size: [0.24, 0.6], px: [128, 64], f(r) { // 세로 홈 판 (u 방향 6 홈)
    const fib = fbm(r, [[4, 16, 1]]);
    return (u, v) => { const f = u * 6 - Math.floor(u * 6), sh = 0.74 + 0.26 * Math.pow(Math.sin(Math.PI * f), 0.6); const k = fib(u, v) - 0.5; return [sh * (0.985 + k * 0.08), 0.72 + (1 - sh) * 0.7]; };
  } },
  fabric: { size: [0.05, 0.05], px: [64, 64], f(r) { // 천 짜임
    return (u, v) => {
      const n = 10, i = Math.floor(u * n), j = Math.floor(v * n), fu = u * n - i, fv = v * n - j;
      const t = (i + j) % 2 ? Math.sin(Math.PI * fv) : Math.sin(Math.PI * fu), s = r() - 0.5;
      return [0.9 + t * 0.1 + s * 0.04, 0.97 + s * 0.03];
    };
  } },
  carpet: { size: [0.45, 0.45], px: [128, 128], f(r) {
    const n = fbm(r, [[5, 5, 0.6], [13, 13, 0.4]]);
    return (u, v) => { const s = r() - 0.5, k = n(u, v) - 0.5; return [0.94 + s * 0.12 + k * 0.06, 0.98]; };
  } },
};
const surfTex = new Map();
function getSurf(kind) {
  if (surfTex.has(kind)) return surfTex.get(kind);
  const S = SURF[kind], [w, h] = S.px, fn = S.f(rng(kind.length * 977 + kind.charCodeAt(0)));
  const cm = document.createElement('canvas'), cr = document.createElement('canvas');
  cm.width = cr.width = w; cm.height = cr.height = h;
  const xm = cm.getContext('2d'), xr = cr.getContext('2d');
  const im = xm.createImageData(w, h), ir = xr.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const [a, b] = fn(x / w, y / h), i = (y * w + x) * 4;
    const A = Math.max(0, Math.min(255, a * 255)), B = Math.max(0, Math.min(255, b * 255));
    im.data[i] = im.data[i + 1] = im.data[i + 2] = A; im.data[i + 3] = 255;
    ir.data[i] = ir.data[i + 1] = ir.data[i + 2] = B; ir.data[i + 3] = 255;
  }
  xm.putImageData(im, 0, 0); xr.putImageData(ir, 0, 0);
  const tex = (c, srgb) => {
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / S.size[0], 1 / S.size[1]); t.anisotropy = 4;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const out = { map: tex(cm, true), rough: tex(cr, false) };
  surfTex.set(kind, out);
  return out;
}
// 질감 재질 (같은 값이면 하나를 나눠 쓴다)
export function surf(color, kind, o = {}) {
  const key = 'S' + color + '|' + kind + '|' + JSON.stringify(o);
  if (!cache.has(key)) {
    const t = getSurf(kind);
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.85, map: t.map, roughnessMap: t.rough, ...o });
    m.userData.meterUV = true;
    cache.set(key, m);
  }
  return cache.get(key);
}
// 미터 단위 상자 투영 UV — geometry.userData.grainV 면 결을 세로로
export function boxUV(geo) {
  if (!geo.attributes.normal) geo.computeVertexNormals();
  const p = geo.attributes.position, n = geo.attributes.normal, uv = new Float32Array(p.count * 2), sw = geo.userData.grainV;
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    let u, v;
    if (ay >= ax && ay >= az) { u = p.getX(i); v = p.getZ(i); } else if (ax >= az) { u = p.getZ(i); v = p.getY(i); } else { u = p.getX(i); v = p.getY(i); }
    if (sw) { const t = u; u = v; v = t; }
    uv[i * 2] = u; uv[i * 2 + 1] = v;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}
export function meterUV(root) {
  const done = new Set();
  root.traverse((o) => {
    if (!o.isMesh || done.has(o.geometry)) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    if (!mats.some((m) => m && m.userData.meterUV)) return;
    done.add(o.geometry); boxUV(o.geometry);
  });
}

// ───── 평면 꼴 도우미 (모델 x, y) ─────
export const polyShape = (pts) => new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
export function rrectShape(x0, y0, x1, y1, r) {
  const s = new THREE.Shape();
  s.moveTo(x0 + r, y0); s.lineTo(x1 - r, y0); s.absarc(x1 - r, y0 + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x1, y1 - r); s.absarc(x1 - r, y1 - r, r, 0, Math.PI / 2, false);
  s.lineTo(x0 + r, y1); s.absarc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x0, y0 + r); s.absarc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}
// 볼록 다각형을 d 만큼 안으로 (마이터)
export function insetPoly(src, d) {
  const pts = src.filter((p, i) => { const q = src[(i + 1) % src.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-4; });
  let A = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; A += p[0] * q[1] - q[0] * p[1]; });
  const s = A > 0 ? 1 : -1, n = pts.length;
  const nrm = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [-dy / l * s, dx / l * s]; }; // 안쪽
  return pts.map((p, i) => {
    const n1 = nrm(pts[(i - 1 + n) % n], p), n2 = nrm(p, pts[(i + 1) % n]);
    let mx = n1[0] + n2[0], my = n1[1] + n2[1]; const ml = Math.hypot(mx, my) || 1; mx /= ml; my /= ml;
    const k = d / Math.max(0.3, mx * n1[0] + my * n1[1]);
    return [p[0] + mx * k, p[1] + my * k];
  });
}
// 평면 폴리라인 → 바닥 띠 (three XZ 평면, 위를 본다). 꺾임은 마이터
export function ribbonGeo(pts, w) {
  const half = w / 2, pos = [], idx = [];
  const segN = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
  pts.forEach((p, i) => {
    const n1 = segN(pts[Math.max(0, i - 1)], pts[Math.max(1, i)]), n2 = segN(pts[Math.min(i, pts.length - 2)], pts[Math.min(pts.length - 1, i + 1)]);
    let mx = n1[0] + n2[0], my = n1[1] + n2[1]; const ml = Math.hypot(mx, my) || 1; mx /= ml; my /= ml;
    const k = Math.min(half * 2.5, half / Math.max(0.2, mx * n1[0] + my * n1[1]));
    pos.push(p[0] + mx * k, 0, -(p[1] + my * k), p[0] - mx * k, 0, -(p[1] - my * k));
    if (i) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 3, a, a + 3, a + 2); }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
