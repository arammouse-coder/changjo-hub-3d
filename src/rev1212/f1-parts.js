// rev1212 — 1F 컬쳐고멧 도우미 (f1.js 전용)
// 미세 질감(나무결 · 헤어라인 · 천 짜임 · 무광 도장 얼룩 · 가죽 · 테라초 · 아연도 · 연마 콘크리트) · 재질 · 스타디움 스윕 · 책 · 표지
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const rad = (d) => (d * Math.PI) / 180;
export function rnd(seed = 7) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

// ───────── 값 노이즈 (타일 이음 없음) ─────────
function vnoise(R, cells) {
  const g = new Float32Array(cells * cells).map(() => R());
  const at = (i, j) => g[((j + cells) % cells) * cells + ((i + cells) % cells)];
  return (u, v) => {
    const x = u * cells, y = v * cells, xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  };
}
function fbm(R, cells = [3, 6, 12, 24, 48], gain = 0.55) {
  const ns = cells.map((c) => vnoise(R, c));
  let tot = 0;
  const amps = cells.map((_, i) => { const a = Math.pow(gain, i); tot += a; return a; });
  return (u, v) => { let s = 0; for (let i = 0; i < ns.length; i++) s += ns[i](u, v) * amps[i]; return s / tot; };
}
// 픽셀 칠하기: fn(u, v, x, y) → 회색 0..255 (숫자) 또는 [r, g, b]
function paint(w, h, fn) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d'), img = ctx.createImageData(w, h), d = img.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const r = fn(x / w, y / h, x, y), i = (y * w + x) * 4;
    if (typeof r === 'number') { const q = Math.max(0, Math.min(255, r)); d[i] = d[i + 1] = d[i + 2] = q; }
    else { d[i] = r[0]; d[i + 1] = r[1]; d[i + 2] = r[2]; }
    d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return c;
}
function toTex(c, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return t;
}
const TC = new Map();
const once = (k, f) => { if (!TC.has(k)) TC.set(k, f()); return TC.get(k); };
const rep = (t, x, y) => { const c = t.clone(); c.repeat.set(x, y); c.needsUpdate = true; return c; };

// ───────── 질감 ─────────
export const TX = {
  // 연마 콘크리트: 큰 얼룩 + 고운 점 + 3 m 줄눈 (UV = 미터 → repeat 1/3)
  concrete: () => once('concrete', () => {
    const R = rnd(31), n = fbm(R, [2, 5, 11, 23]), m = vnoise(R, 160);
    return toTex(paint(1024, 1024, (u, v, x, y) => {
      let g = 238 + (n(u, v) - 0.5) * 30 + (m(u, v) - 0.5) * 9 + (R() - 0.5) * 6;
      if (x < 2 || y < 2) g -= 22;
      return g;
    }));
  }),
  // 큰 타일 1.2 m: 같은 톤 고운 점 + 가는 줄눈 (finish-r14 floor)
  tile: () => once('tile', () => {
    const R = rnd(33), m = vnoise(R, 220), n = fbm(R, [4, 9, 19]);
    return toTex(paint(1024, 1024, (u, v, x, y) => {
      if (x < 2 || y < 2) return 214;
      const s = m(u, v); return 243 + (n(u, v) - 0.5) * 8 + (s > 0.8 ? -16 * (s - 0.8) / 0.2 : s < 0.16 ? 10 : 0) + (R() - 0.5) * 4;
    }));
  }),
  concreteR: () => once('concreteR', () => {
    const R = rnd(32), n = fbm(R, [3, 7, 15]);
    return toTex(paint(512, 512, (u, v, x, y) => (x < 1 || y < 1 ? 190 : 92 + (n(u, v) - 0.5) * 60 + (R() - 0.5) * 10)), false);
  }),
  // 나무결: 가로 줄결이 느리게 휜다
  wood: () => once('wood', () => {
    const R = rnd(41), w = vnoise(R, 3), w2 = vnoise(R, 7), f = vnoise(R, 128);
    return toTex(paint(512, 512, (u, v) => {
      const s = 0.5 + 0.5 * Math.sin(2 * Math.PI * (v * 34 + 1.6 * w(u, v) + 0.4 * w2(u, v)));
      return 212 + 30 * s * s + (f(u, v) - 0.5) * 18 + (R() - 0.5) * 6;
    }));
  }),
  // 헤어라인 스테인리스: 가로 결
  brushed: () => once('brushed', () => {
    const R = rnd(51), slow = vnoise(R, 4), rows = Float32Array.from({ length: 256 }, () => R());
    return toTex(paint(512, 256, (u, v, x, y) => 226 + (rows[y] - 0.5) * 22 + (slow(u, v) - 0.5) * 12 + (R() - 0.5) * 5));
  }),
  // 곧은 고운 헤어라인 — 물결(느린 얼룩) 없이 줄만. 세기 ±4%
  hairline: () => once('hairline', () => {
    const R = rnd(53), rows = Float32Array.from({ length: 256 }, () => R());
    return toTex(paint(64, 256, (u, v, x, y) => 238 + (rows[y] - 0.5) * 20));
  }),
  brushedR: () => once('brushedR', () => {
    const R = rnd(52), rows = Float32Array.from({ length: 256 }, () => R());
    return toTex(paint(256, 256, (u, v, x, y) => 80 + (rows[y] - 0.5) * 40 + (R() - 0.5) * 8), false);
  }),
  // 무광 도장 미세 얼룩
  mottle: () => once('mottle', () => {
    const R = rnd(61), n = fbm(R, [3, 6, 12, 24]);
    return toTex(paint(512, 512, (u, v) => 240 + (n(u, v) - 0.5) * 22 + (R() - 0.5) * 4));
  }),
  // 가죽: 얼룩 + 오돌토돌
  leather: () => once('leather', () => {
    const R = rnd(71), n = fbm(R, [3, 6, 12]), p = vnoise(R, 110);
    return toTex(paint(512, 512, (u, v) => 232 + (n(u, v) - 0.5) * 26 + (p(u, v) - 0.5) * 22));
  }),
  // 천 짜임
  weave: () => once('weave', () => {
    const R = rnd(81), n = fbm(R, [4, 8]);
    return toTex(paint(256, 256, (u, v, x, y) => 230 + ((((x >> 2) + (y >> 2)) & 1) ? 9 : -9) + ((x & 3) === 0 || (y & 3) === 0 ? -6 : 0) + (n(u, v) - 0.5) * 18 + (R() - 0.5) * 8));
  }),
  // 검정 테라초 (색 자체)
  terrazzo: () => once('terrazzo', () => {
    const R = rnd(91), c = document.createElement('canvas'); c.width = c.height = 512;
    const x = c.getContext('2d'); x.fillStyle = '#29292a'; x.fillRect(0, 0, 512, 512);
    const cols = ['#ebe7df', '#cfc9be', '#9a958c', '#f1ebdf', '#b5a68b', '#6f6b66'];
    for (let i = 0; i < 2600; i++) {
      const px = R() * 512, py = R() * 512, r = 0.8 + Math.pow(R(), 2.2) * 5;
      x.fillStyle = cols[Math.floor(R() * cols.length)];
      x.beginPath();
      const k = 5 + Math.floor(R() * 3);
      for (let j = 0; j < k; j++) { const a = (j / k) * Math.PI * 2 + R() * 0.6, rr = r * (0.6 + R() * 0.5); x.lineTo(px + Math.cos(a) * rr, py + Math.sin(a) * rr); }
      x.closePath(); x.fill();
    }
    return toTex(c);
  }),
  // 아연도 반짝 무늬
  spangle: () => once('spangle', () => {
    const R = rnd(101), c = document.createElement('canvas'); c.width = c.height = 512;
    const x = c.getContext('2d'); x.fillStyle = '#e6e6e6'; x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 420; i++) {
      const px = R() * 512, py = R() * 512, r = 8 + R() * 34, g = Math.round(206 + R() * 46);
      x.fillStyle = `rgba(${g},${g},${g},0.55)`;
      x.beginPath();
      for (let j = 0; j < 6; j++) { const a = (j / 6) * Math.PI * 2 + R(); x.lineTo(px + Math.cos(a) * r, py + Math.sin(a) * r); }
      x.closePath(); x.fill();
    }
    return toTex(c);
  }),
  // 라이트박스 면 한 칸 (rows 줄, 왼쪽 세로 줄눈) — 글자 없음
  lightbox: (rows = 2) => once('lb' + rows, () => toTex(paint(256, 128, (u, v, x, y) => {
    const cv = (v * rows) % 1;
    const f = 1 - 0.06 * Math.pow(2 * u - 1, 4) - 0.1 * Math.pow(2 * cv - 1, 6);
    if (x < 3 || (rows > 1 && Math.abs(cv - 0.0) < 0.012 * rows && y > 2 && y < 126)) return 52;
    return [255 * f, 250 * f, 238 * f];
  }))),
  // 주황 라이트박스: 가운데가 조금 밝고 가장자리는 테
  vignette: () => once('vig', () => toTex(paint(128, 96, (u, v, x, y) => {
    if (x < 3 || y < 3 || x > 124 || y > 92) return 40;
    const r = Math.hypot(2 * u - 1, 2 * v - 1);
    return 255 * (1 - 0.16 * Math.pow(r, 3));
  }))),
  // 책등: 위아래 가는 띠
  spine: () => once('spine', () => {
    const R = rnd(111);
    return toTex(paint(64, 256, (u, v) => {
      const b = (v > 0.07 && v < 0.085) || (v > 0.905 && v < 0.92) ? 0.78 : (v > 0.13 && v < 0.22 ? 1.0 : 0.93);
      return 255 * b + (R() - 0.5) * 8;
    }));
  }),
  // 바닥 빛 번짐 (alphaMap: 위 = 진함)
  fade: () => once('fade', () => {
    const t = toTex(paint(8, 64, (u, v) => 255 * Math.pow(1 - v, 2.2)), false);
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  }),
  // 표지 묶음 4 × 4 (기하 도형만, 글자 없음)
  covers: () => once('covers', () => {
    const W = 256, H = 352, c = document.createElement('canvas'); c.width = W * 4; c.height = H * 4;
    const x = c.getContext('2d');
    const P = { cream: '#efe7d6', white: '#f5f1e9', black: '#1e1e20', cobalt: '#2346c8', red: '#d3361f', ochre: '#d5a128', olive: '#66733a', grey: '#b7afa2', navy: '#1c2a4a', terra: '#b5543a', forest: '#2e5642' };
    let ox = 0, oy = 0;
    const bg = (col) => { x.fillStyle = col; x.fillRect(ox, oy, W, H); };
    const rect = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(ox + a * W, oy + b * H, w * W, h * H); };
    const circ = (a, b, r, col, a0 = 0, a1 = Math.PI * 2) => { x.fillStyle = col; x.beginPath(); x.moveTo(ox + a * W, oy + b * H); x.arc(ox + a * W, oy + b * H, r * W, a0, a1); x.closePath(); x.fill(); };
    const D = [
      () => { bg(P.cream); circ(0.5, 0.42, 0.3, P.red); },
      () => { bg(P.cobalt); circ(0.5, 1.0, 0.45, P.cream, Math.PI, Math.PI * 2); },
      () => { bg(P.black); for (let i = 0; i < 4; i++) rect(0.14 + i * 0.2, 0.1, 0.08, 0.8, P.ochre); },
      () => { bg(P.white); for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) if ((i + j) % 2 === 0) rect(0.12 + i * 0.16, 0.1 + j * 0.115, 0.07, 0.05, P.black); },
      () => { bg(P.red); x.fillStyle = P.black; x.beginPath(); x.moveTo(ox, oy + H * 0.55); x.lineTo(ox + W, oy + H * 0.25); x.lineTo(ox + W, oy + H * 0.45); x.lineTo(ox, oy + H * 0.75); x.fill(); },
      () => { bg(P.ochre); rect(0.1, 0.55, 0.45, 0.35, P.cobalt); circ(0.68, 0.3, 0.18, P.cream); },
      () => { bg(P.grey); rect(0.12, 0.12, 0.76, 0.6, P.cream); rect(0.12, 0.8, 0.5, 0.012, P.black); },
      () => { bg(P.navy); circ(0.5, 0.3, 0.1, P.cream); rect(0.2, 0.62, 0.6, 0.008, P.cream); },
      () => { bg(P.olive); x.strokeStyle = P.cream; x.lineWidth = 10; for (let i = 1; i < 5; i++) { x.beginPath(); x.arc(ox, oy + H, i * 0.22 * W, -Math.PI / 2, 0); x.stroke(); } },
      () => { bg(P.cream); rect(0, 0.55, 1, 0.08, P.cobalt); rect(0, 0.66, 1, 0.08, P.red); rect(0, 0.77, 1, 0.08, P.ochre); },
      () => { bg(P.black); circ(0, 1, 0.8, P.red, -Math.PI / 2, 0); },
      () => { bg(P.terra); x.fillStyle = P.cream; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(ox + (0.1 + i * 0.2) * W, oy + 0.7 * H); x.lineTo(ox + (0.2 + i * 0.2) * W, oy + 0.5 * H); x.lineTo(ox + (0.3 + i * 0.2) * W, oy + 0.7 * H); x.fill(); } },
      () => { bg(P.white); circ(1, 0, 0.75, P.cobalt, Math.PI / 2, Math.PI); circ(0.3, 0.75, 0.06, P.black); },
      () => { bg(P.forest); circ(0.5, 0.5, 0.26, P.ochre); },
      () => { bg(P.cream); x.strokeStyle = P.black; x.lineWidth = 16; x.strokeRect(ox + 0.12 * W, oy + 0.1 * H, 0.76 * W, 0.8 * H); },
      () => { bg(P.cobalt); rect(0.15, 0.15, 0.7, 0.3, P.red); rect(0, 0.7, 1, 0.05, P.cream); },
    ];
    D.forEach((f, i) => {
      ox = (i % 4) * W; oy = Math.floor(i / 4) * H; f();
      const sg = x.createLinearGradient(ox, 0, ox + 14, 0); sg.addColorStop(0, 'rgba(0,0,0,0.28)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = sg; x.fillRect(ox, oy, 14, H);
    });
    // 인쇄 · 종이 결
    const R = rnd(121), img = x.getImageData(0, 0, c.width, c.height), d = img.data;
    for (let i = 0; i < d.length; i += 4) { const k = (R() - 0.5) * 10; d[i] += k; d[i + 1] += k; d[i + 2] += k; }
    x.putImageData(img, 0, 0);
    const t = toTex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  }),
};

// ───────── 재질 (한 곳에서) ─────────
const MC = new Map();
const mk = (k, f) => { if (!MC.has(k)) MC.set(k, f()); return MC.get(k); };
const S = THREE.DoubleSide;
const stdm = (o) => new THREE.MeshStandardMaterial({ side: S, ...o });
const phys = (o) => new THREE.MeshPhysicalMaterial({ side: S, ...o });
export const M = {
  // 검토 14차: 남쪽을 낮게 보면 환경맵 조명(RoomEnvironment 남쪽 판)이 바닥에 비쳐 하얗게 탔다 → 정반사만 1/4 로
  floor: () => mk('floor', () => phys({ specularIntensity: 0.25, color: 0xd3cec4, map: rep(TX.tile(), 1 / 1.2, 1 / 1.2), roughness: 0.6, metalness: 0 })),
  walnut: () => mk('walnut', () => stdm({ color: 0x573a28, map: TX.wood(), roughness: 0.52 })),
  walnutDk: () => mk('walnutDk', () => stdm({ color: 0x3d281c, map: TX.wood(), roughness: 0.55 })),
  oak: () => mk('oak', () => stdm({ color: 0xd9b486, map: TX.wood(), roughness: 0.55 })),
  // 스테인리스: 곧고 고운 헤어라인(줄 간격 1 mm 안팎). 금속도를 낮춰 어두운 환경에서도 밝은 은회색으로 읽힌다
  steel: () => mk('steel', () => stdm({ color: 0xbfc3c6, map: rep(TX.hairline(), 0.5, 4), roughness: 0.4, metalness: 0.35 })),
  steelTop: () => mk('steelTop', () => stdm({ color: 0xcdd0d2, map: rep(TX.hairline(), 0.5, 4), roughness: 0.34, metalness: 0.4 })),
  chrome: () => mk('chrome', () => stdm({ color: 0xe0e3e5, roughness: 0.3, metalness: 0.75 })),
  alu: () => mk('alu', () => stdm({ color: 0xc8cbce, roughness: 0.42, metalness: 0.4, map: TX.hairline() })),
  red: () => mk('red', () => phys({ color: 0xe0341f, map: TX.mottle(), roughness: 0.38, clearcoat: 0.4, clearcoatRoughness: 0.2 })),
  redVinyl: () => mk('redVinyl', () => phys({ color: 0xe0341f, map: TX.leather(), roughness: 0.45, clearcoat: 0.3, clearcoatRoughness: 0.35 })),
  tan: () => mk('tan', () => stdm({ color: 0xb7773f, map: TX.leather(), roughness: 0.55 })),
  cream: () => mk('cream', () => phys({ color: 0xeee5d1, map: TX.leather(), roughness: 0.42, clearcoat: 0.25, clearcoatRoughness: 0.4 })),
  creamFab: () => mk('creamFab', () => stdm({ color: 0xe7ddc8, map: TX.weave(), roughness: 0.92 })),
  creamPaint: () => mk('creamPaint', () => stdm({ color: 0xf0e8d6, map: TX.mottle(), roughness: 0.82 })),
  sky: () => mk('sky', () => stdm({ color: 0x8fb3d8, map: TX.weave(), roughness: 0.85 })),
  skyPaint: () => mk('skyPaint', () => stdm({ color: 0x9cc4e8, map: TX.mottle(), roughness: 0.65 })),
  paleBlue: () => mk('paleBlue', () => stdm({ color: 0x9cc4e8, map: TX.mottle(), roughness: 0.62 })),
  white: () => mk('white', () => stdm({ color: 0xf4f2ec, map: TX.mottle(), roughness: 0.55 })),
  cobalt: () => mk('cobalt', () => phys({ color: 0x1d3cc0, map: TX.mottle(), roughness: 0.26, clearcoat: 0.8, clearcoatRoughness: 0.12 })),
  galv: () => mk('galv', () => stdm({ color: 0xcdd1d3, map: TX.spangle(), roughness: 0.42, metalness: 0.7 })),
  terrazzo: () => mk('terrazzo', () => stdm({ color: 0xffffff, map: TX.terrazzo(), roughness: 0.32 })),
  dark: () => mk('dark', () => stdm({ color: 0x2a2a2c, roughness: 0.6, map: TX.mottle() })),
  charcoal: () => mk('charcoal', () => stdm({ color: 0x1f1f21, roughness: 0.45 })),
  brass: () => mk('brass', () => stdm({ color: 0xc9a35e, roughness: 0.3, metalness: 1 })),
  mint: () => mk('mint', () => stdm({ color: 0x7aae9b, roughness: 0.42, map: TX.mottle() })),
  terracotta: () => mk('terracotta', () => stdm({ color: 0xc4563a, roughness: 0.5, map: TX.mottle() })),
  creamTop: () => mk('creamTop', () => phys({ color: 0xf1e9d8, map: TX.mottle(), roughness: 0.3, clearcoat: 0.5, clearcoatRoughness: 0.2 })),
  greySolid: () => mk('greySolid', () => stdm({ color: 0xdcdedc, roughness: 0.32, map: TX.mottle() })),
  paper: () => mk('paper', () => stdm({ color: 0xf0ebe0, roughness: 0.9 })),
  // 검토 7차
  cork: () => mk('cork', () => stdm({ color: 0xb48a5c, map: TX.mottle(), roughness: 0.92 })),
  marble: () => mk('marble', () => phys({ color: 0xd8d2c8, map: TX.mottle(), roughness: 0.24, clearcoat: 0.45, clearcoatRoughness: 0.18 })),
  plaster: () => mk('plaster', () => stdm({ color: 0xece2cd, map: TX.mottle(), roughness: 0.9 })),
  panel: () => mk('panel', () => stdm({ color: 0xc79a63, map: TX.mottle(), roughness: 0.88 })),   // 따뜻한 탠 · 캐멀 무광 패널
  camel: () => mk('camel', () => stdm({ color: 0xb98a5e, map: TX.weave(), roughness: 0.95 })),
  birch: () => mk('birch', () => stdm({ color: 0xe9d4aa, map: TX.wood(), roughness: 0.6 })),                          // 자작 합판
  acryl: () => mk('acryl', () => phys({ color: 0xdfeaed, roughness: 0.08, transparent: true, opacity: 0.34, depthWrite: false })),   // 투명 아크릴 받침
  boucle: () => mk('boucle', () => stdm({ color: 0xc9a882, map: rep(TX.leather(), 2, 2), roughness: 0.96 })),   // 물결 좌석 캐멀 부클 (finish-r14 lounger)
  steelV: () => mk('steelV', () => { const m = rep(TX.hairline(), 0.5, 4); m.repeat.set(1, 16); m.rotation = Math.PI / 2; return stdm({ color: 0xc8cbcd, map: m, roughness: 0.42, metalness: 0.35 }); }),   // 세로 결 스테인리스
  lampAmber: () => mk('lampAmber', () => stdm({ color: 0xe3a01c, roughness: 0.4 })),                                  // 버섯 램프 몸통
  oakLight: () => mk('oakLight', () => stdm({ color: 0xc9a675, map: TX.wood(), roughness: 0.5 })),
  glass: () => mk('glass', () => phys({ color: 0xe8f1f2, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.16, depthWrite: false, envMapIntensity: 1.4 })),
  book: () => mk('book', () => stdm({ color: 0xffffff, map: TX.spine(), roughness: 0.72 })),
  cover: () => mk('cover', () => stdm({ color: 0xffffff, map: TX.covers(), roughness: 0.55 })),
};

// ───────── 형상 ─────────
// three 좌표: X = 모델 x, Z = −모델 y
export function inst(parent, geo, mat, mats, { cast = true, colors } = {}) {
  const m = new THREE.InstancedMesh(geo, mat, Math.max(1, mats.length));
  mats.forEach((x, i) => m.setMatrixAt(i, x));
  m.count = mats.length;
  if (colors) { const c = new THREE.Color(); colors.forEach((h, i) => m.setColorAt(i, c.setHex(h))); }
  m.castShadow = cast; m.receiveShadow = true;
  parent.add(m);
  return m;
}
const _q = new THREE.Quaternion(), _e = new THREE.Euler();
export const mtx = (x, y, z, ry = 0, rx = 0, rz = 0, sx = 1, sy = 1, sz = 1) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), _q.clone().setFromEuler(_e.set(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz));

export function stadiumShape([x0, y0, x1, y1], d = 0) {
  const r0 = (y1 - y0) / 2, R = r0 - d, cy = (y0 + y1) / 2, cw = x0 + r0, ce = x1 - r0;
  const s = new THREE.Shape();
  s.moveTo(cw, cy - R); s.lineTo(ce, cy - R);
  s.absarc(ce, cy, R, -Math.PI / 2, Math.PI / 2, false);
  s.lineTo(cw, cy + R);
  s.absarc(cw, cy, R, Math.PI / 2, Math.PI * 1.5, false);
  return s;
}
export function rrShape(x0, y0, x1, y1, r) {
  const s = new THREE.Shape();
  s.moveTo(x0 + r, y0); s.lineTo(x1 - r, y0); s.absarc(x1 - r, y0 + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x1, y1 - r); s.absarc(x1 - r, y1 - r, r, 0, Math.PI / 2, false);
  s.lineTo(x0 + r, y1); s.absarc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x0, y0 + r); s.absarc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}
// 평면 꼴(모델 좌표)을 h0 ~ h1 로 세운다
export function slab(shape, h0, h1, seg = 48) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: h1 - h0, bevelEnabled: false, curveSegments: seg });
  g.rotateX(-Math.PI / 2); g.translate(0, h0, 0);
  return g;
}
// 회전체: 단면 [r, y] (바깥 면은 아래 → 위), 모델 각 a0 → a1 (도)
export function lathe(points, a0 = 0, a1 = 360, seg = 64) {
  return new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), seg, rad(a0) + Math.PI / 2, rad(a1 - a0));
}

// 스타디움 윤곽 (모델 좌표). s = 남쪽 직선 서쪽 끝에서 반시계로 잰 길이 (m)
export function stadium([x0, y0, x1, y1]) {
  const R = (y1 - y0) / 2, cy = (y0 + y1) / 2, cw = x0 + R, ce = x1 - R, Ls = ce - cw, A = Math.PI * R, L = 2 * Ls + 2 * A;
  function at(s) {
    if (s >= L) s -= L; if (s < 0) s += L;
    if (s < Ls) return { x: cw + s, y: y0, nx: 0, ny: -1 };
    if (s < Ls + A) { const t = -Math.PI / 2 + (s - Ls) / R, c = Math.cos(t), n = Math.sin(t); return { x: ce + R * c, y: cy + R * n, nx: c, ny: n }; }
    if (s < 2 * Ls + A) return { x: ce - (s - Ls - A), y: y1, nx: 0, ny: 1 };
    const t = Math.PI / 2 + (s - 2 * Ls - A) / R, c = Math.cos(t), n = Math.sin(t);
    return { x: cw + R * c, y: cy + R * n, nx: c, ny: n };
  }
  return {
    R, cy, cw, ce, Ls, L, at,
    south: (x) => x - cw, north: (x) => Ls + A + (ce - x),
    east: (deg) => Ls + R * (rad(deg) + Math.PI / 2), west: (deg) => 2 * Ls + A + R * (rad(deg) - Math.PI / 2),
  };
}
// 윤곽을 따라 단면 [d(안쪽으로 들어간 거리), h] 을 쓸어 만든다. 단면 순서: 바깥 아래 → 바깥 위 → 안 위 → 안 아래
// UV: u = s (m), v = 단면 길이 (m)
export function sweep(st, s0, s1, prof, { closed = true, step = 0.04, caps = true } = {}) {
  const n = Math.max(2, Math.ceil((s1 - s0) / step));
  const S = Array.from({ length: n + 1 }, (_, i) => s0 + ((s1 - s0) * i) / n);
  const P = S.map((s) => st.at(s));
  const pos = [], uv = [], idx = [];
  const edges = closed ? prof.length : prof.length - 1;
  let vl = 0;
  for (let k = 0; k < edges; k++) {
    const a = prof[k], b = prof[(k + 1) % prof.length], el = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const base = pos.length / 3;
    for (let i = 0; i <= n; i++) {
      const p = P[i];
      pos.push(p.x - p.nx * a[0], a[1], -(p.y - p.ny * a[0])); uv.push(S[i], vl);
      pos.push(p.x - p.nx * b[0], b[1], -(p.y - p.ny * b[0])); uv.push(S[i], vl + el);
    }
    for (let i = 0; i < n; i++) { const a0 = base + i * 2, a1 = a0 + 2; idx.push(a0, a1, a0 + 1, a1, a1 + 1, a0 + 1); }
    vl += el;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  if (!closed || !caps || s1 - s0 >= st.L - 1e-6) return g;
  // 끝 마구리
  const contour = prof.map(([d, h]) => new THREE.Vector2(-d, h));
  if (THREE.ShapeUtils.isClockWise(contour)) contour.reverse();
  const tris = THREE.ShapeUtils.triangulateShape(contour, []);
  const parts = [g];
  for (const [p, flip] of [[P[0], false], [P[n], true]]) {
    const cp = [], ci = [];
    for (const v of contour) cp.push(p.x + p.nx * v.x, v.y, -(p.y + p.ny * v.x));
    for (const t of tris) ci.push(...(flip ? [t[0], t[2], t[1]] : t));
    const cg = new THREE.BufferGeometry();
    cg.setAttribute('position', new THREE.Float32BufferAttribute(cp, 3));
    cg.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((cp.length / 3) * 2).fill(0), 2));
    cg.setIndex(ci); cg.computeVertexNormals();
    parts.push(cg);
  }
  return mergeGeometries(parts.map((x) => x.toNonIndexed()));
}

// 관 (모서리 둥근 꺾은선)
export function pipe(points, r, { bend = 0.18, radial = 14 } = {}) {
  const V = points.map((p) => new THREE.Vector3(...p));
  const path = new THREE.CurvePath();
  let cur = V[0];
  for (let i = 1; i < V.length; i++) {
    const p = V[i];
    if (i < V.length - 1) {
      const nx = V[i + 1];
      const a = p.clone().sub(cur), b = nx.clone().sub(p);
      const ra = Math.min(bend, a.length() / 2), rb = Math.min(bend, b.length() / 2);
      const p1 = p.clone().sub(a.normalize().multiplyScalar(ra)), p2 = p.clone().add(b.normalize().multiplyScalar(rb));
      if (cur.distanceTo(p1) > 1e-4) path.add(new THREE.LineCurve3(cur, p1));
      path.add(new THREE.QuadraticBezierCurve3(p1, p.clone(), p2));
      cur = p2;
    } else path.add(new THREE.LineCurve3(cur, p));
  }
  return new THREE.TubeGeometry(path, Math.max(24, V.length * 16), r, radial, false);
}

// ───────── 책 ─────────
const PAL = [0xece6da, 0xe4dccb, 0xd6cab2, 0xf3efe7, 0x2b2a29, 0x3a3936, 0x23324f, 0x34475f, 0x6e2a22, 0x8a3a2a, 0xb5833d, 0xc79a4a,
  0x5f6b45, 0x48563c, 0x8a8174, 0xa79f92, 0x6a5747, 0xc9bda6, 0xece6da, 0xd9d0bd, 0xcf3a22, 0x2346b8, 0xd8a52c, 0x7d6a55, 0x1f2a3a];
export const bookColor = (R) => PAL[Math.floor(R() * PAL.length)];

// 선반 한 칸에 책을 꽂는다 (로컬 좌표: 길이 = +x, 보는 쪽 = +z, 위 = +y)
// x0: 칸 시작, len: 칸 길이, y: 선반 윗면, zf: 앞 끝, dMax: 깊이 한도, hMax: 높이 한도
export function fillRow(list, R, { x0, len, y, zf, dMax, hMax, face = 1 }) {
  let s = 0.01 + R() * 0.03;
  while (s < len - 0.03) {
    const r = R();
    if (r < 0.05) { s += 0.05 + R() * 0.1; continue; }
    if (r < 0.12 && len - s > 0.28) { // 눕힌 더미
      const k = 2 + Math.floor(R() * 4), w = Math.min(0.24, 0.16 + R() * 0.06), d = Math.min(dMax, 0.14 + R() * 0.05);
      let yy = y;
      for (let i = 0; i < k && yy < y + hMax - 0.06; i++) {
        const t = 0.022 + R() * 0.02;
        list.push({ x: x0 + s + w / 2, y: yy + t / 2, z: zf - face * (d / 2 + 0.015), w, h: t, d, ry: (R() - 0.5) * 0.12, color: bookColor(R) });
        yy += t;
      }
      s += w + 0.02; continue;
    }
    const t = 0.016 + R() * 0.034, h = Math.min(hMax, 0.17 + R() * 0.14), d = Math.min(dMax, 0.12 + R() * 0.08);
    const lean = r > 0.97 ? 0.22 : 0;
    list.push({ x: x0 + s + t / 2 + (lean ? h * 0.1 : 0), y: y + h / 2 - (lean ? 0.01 : 0), z: zf - face * (0.008 + R() * 0.02 + d / 2), w: t, h, d, rz: -lean, color: bookColor(R) });
    s += t + (lean ? h * 0.25 : 0.0015);
  }
}
// 로컬 목록 → 세계 좌표 (frame = Object3D, updateMatrixWorld 뒤)
const _v = new THREE.Vector3();
export function toWorld(frame, list, out) {
  frame.updateMatrixWorld(true);
  const ry = frame.rotation.y;
  for (const it of list) { _v.set(it.x, it.y, it.z).applyMatrix4(frame.matrixWorld); out.push({ ...it, x: _v.x, y: _v.y, z: _v.z, ry: (it.ry || 0) + ry }); }
}

// 앞보기 표지: {m: Matrix4 (판 중심 · 방향), w, h, cell} → 한 메시
export function coverMesh(parent, list) {
  if (!list.length) return null;
  const gs = list.map(({ m, w, h, cell }) => {
    const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv;
    const c = cell % 16, cu = c % 4, cv = Math.floor(c / 4);
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (cu + uv.getX(i)) / 4, 1 - (cv + 1 - uv.getY(i)) / 4);
    g.applyMatrix4(m);
    return g;
  });
  const mesh = new THREE.Mesh(mergeGeometries(gs), M.cover());
  mesh.receiveShadow = true; mesh.castShadow = false;
  parent.add(mesh);
  return mesh;
}

// ───── 검토 14차: 캡처가 밑그림이 되므로 물건마다 꼴이 분명하게 ─────
// 표지 묶음 16 칸의 바탕색 (책 몸통 색) — TX.covers 와 순서가 같다
export const CELL = [0xefe7d6, 0x2346c8, 0x1e1e20, 0xf5f1e9, 0xd3361f, 0xd5a128, 0xb7afa2, 0x1c2a4a, 0x66733a, 0xefe7d6, 0x1e1e20, 0xb5543a, 0xf5f1e9, 0x2e5642, 0xefe7d6, 0x2346c8];
// 모서리 둥근 덩이 (모델 좌표 x0..x1, y0..y1, 높이 h0..h1)
export function soft(parent, x0, y0, x1, y1, h0, h1, r, mat) {
  const w = x1 - x0, d = y1 - y0, h = h1 - h0;
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w * 0.49, d * 0.49, h * 0.49)), mat);
  m.position.set((x0 + x1) / 2, (h0 + h1) / 2, -(y0 + y1) / 2); m.castShadow = m.receiveShadow = true;
  parent.add(m); return m;
}
// 닫힌 윤곽(반시계, [x, y])을 너비 w 로 밀고 양옆 모서리를 반지름 r 로 둥글린다 — 이음매 없는 패드
export function padSweep(loop, w, r, seg = 7) {
  const n = loop.length, nrm = loop.map((_, i) => { const a = loop[(i + n - 1) % n], b = loop[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; });
  const rows = [];
  for (let k = 0; k <= seg; k++) { const t = (k / seg) * Math.PI / 2; rows.push([r * (1 - Math.sin(t)), -w / 2 + r * (1 - Math.cos(t))]); }
  for (let k = seg; k >= 0; k--) rows.push([rows[k][0], -rows[k][1]]);
  const pos = [], uv = [], idx = [], len = [0];
  for (let i = 1; i <= n; i++) len.push(len[i - 1] + Math.hypot(loop[i % n][0] - loop[i - 1][0], loop[i % n][1] - loop[i - 1][1]));
  for (const [ins, z] of rows) for (let i = 0; i < n; i++) { pos.push(loop[i][0] - nrm[i][0] * ins, loop[i][1] - nrm[i][1] * ins, z); uv.push(len[i], z); }
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + ((i + 1) % n), c = a + n, d = b + n; idx.push(a, b, c, b, d, c); }
  const body = new THREE.BufferGeometry();
  body.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); body.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); body.setIndex(idx); body.computeVertexNormals();
  const con = loop.map(([x, y], i) => new THREE.Vector2(x - nrm[i][0] * r, y - nrm[i][1] * r)), tris = THREE.ShapeUtils.triangulateShape(con, []), parts = [body];
  for (const s of [-1, 1]) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(con.flatMap((v) => [v.x, v.y, (s * w) / 2]), 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(con.flatMap((v) => [v.x, v.y]), 2));
    g.setIndex(tris.flatMap((q) => (s > 0 ? q : [q[0], q[2], q[1]]))); g.computeVertexNormals(); parts.push(g);
  }
  return mergeGeometries(parts);
}
// 물결 눕는 좌석 옆모습: 머리(x = c, 동) 0.62 → 앉는 골 0.31 → 무릎 0.48 → 발끝 0.15 (x = a, 서)
export function waveLoop(a, c) {
  const P = [[0.03, 0.1], [0, 0.26], [0.04, 0.45], [0.15, 0.585], [0.29, 0.62], [0.44, 0.555], [0.58, 0.42], [0.72, 0.325], [0.88, 0.315], [1.04, 0.4], [1.18, 0.475], [1.3, 0.46], [1.42, 0.365], [1.53, 0.26], [1.63, 0.21], [1.69, 0.155], [1.66, 0.085]];
  const k = (c - a) / 1.7, top = new THREE.SplineCurve(P.map(([d, h]) => new THREE.Vector2(c - d * k, h))).getSpacedPoints(90).map((v) => [v.x, v.y]);
  const [f, e] = [top[top.length - 1], top[0]];
  for (let i = 1; i < 20; i++) top.push([f[0] + ((e[0] - f[0]) * i) / 20, f[1] + ((e[1] - f[1]) * i) / 20]);
  return top;
}
// 펼친 책: 왼쪽 글줄 · 오른쪽 그림 (4 가지). 로컬 +z = 읽는 사람 쪽
const pageTex = (k) => once('page' + k, () => {
  const c = document.createElement('canvas'); c.width = 512; c.height = 360; const x = c.getContext('2d'), R = rnd(400 + k);
  x.fillStyle = '#f4efe4'; x.fillRect(0, 0, 512, 360);
  x.fillStyle = '#2b2824'; x.fillRect(34, 40, 120, 12); x.fillStyle = '#8d867b';
  for (let i = 0; i < 14; i++) x.fillRect(34, 74 + i * 18, 120 + R() * 70, 5);
  const bg = ['#1f47d6', '#d3361f', '#d5a128', '#2e5642'][k % 4], fg = ['#f2c400', '#f4efe4', '#1e1e20', '#f2a0b5'][k % 4];
  x.fillStyle = bg; x.fillRect(284, 34, 200, 250); x.fillStyle = fg; x.beginPath(); x.arc(384, 150 + (k % 3) * 20, 62, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#8d867b'; for (let i = 0; i < 2; i++) x.fillRect(284, 302 + i * 16, 150, 5);
  const g = x.createLinearGradient(226, 0, 286, 0); g.addColorStop(0, 'rgba(60,45,30,0)'); g.addColorStop(0.5, 'rgba(60,45,30,0.4)'); g.addColorStop(1, 'rgba(60,45,30,0)'); x.fillStyle = g; x.fillRect(226, 0, 60, 360);
  const t = toTex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
});
export function openBook(parent, x, h, z, ry = 0, rx = 0, w = 0.34, d = 0.23, k = 0) {
  const G = new THREE.Group(); G.position.set(x, h, z); G.rotation.set(rx, ry, 0, 'YXZ'); parent.add(G);
  const put = (p, geo, mat, px, py, pz) => { const m = new THREE.Mesh(geo, mat); m.position.set(px, py, pz); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
  put(G, new THREE.BoxGeometry(w + 0.014, 0.006, d + 0.014), mk('ob' + (k % 4), () => stdm({ color: [0xd5a128, 0x1c2a4a, 0xb5543a, 0xb7afa2][k % 4], roughness: 0.7 })), 0, 0.003, 0);
  const pm = mk('page' + (k % 4), () => stdm({ map: pageTex(k % 4), roughness: 0.85 }));
  for (const s of [-1, 1]) {
    const H = new THREE.Group(); H.position.set((s * w) / 4, 0.017, 0); H.rotation.z = -s * 0.07; G.add(H);
    put(H, new THREE.BoxGeometry(w / 2, 0.013, d), M.paper(), 0, 0, 0);
    const pg = new THREE.PlaneGeometry(w / 2 - 0.002, d - 0.002), uv = pg.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) / 2 + (s > 0 ? 0.5 : 0));
    put(H, pg, pm, 0, 0.0075, 0).rotation.x = -Math.PI / 2;
  }
  return G;
}
// 상자 여럿 [x0, y0, x1, y1, h0, h1] (모델 좌표) → 한 형상
export function boxesGeo(list) {
  return mergeGeometries(list.map(([x0, y0, x1, y1, h0, h1]) => { const g = new THREE.BoxGeometry(x1 - x0, h1 - h0, y1 - y0); g.translate((x0 + x1) / 2, (h0 + h1) / 2, -(y0 + y1) / 2); return g; }));
}
