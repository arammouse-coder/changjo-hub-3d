// 콘텐츠라이브러리&숍 — v4 모델 기반 매스 (렌더 가이드용, 완성 3D 아님)
// 좌표: three X = 모델 x, Z = −모델 y (북 = −Z). 1F FL 0 / 천장 3.5, B1 FL −5.4 / 천장 −2.4
import * as THREE from 'three';

const F1Y = 0, F1C = 3.5, BY = -5.4, BC = -2.4;

// ───── 재질 (층 팔레트 단색 + 스틸) ─────
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, ...o });
const glow = (c, i = 1.5) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, roughness: 0.5 });
const P = {
  green: 0x234a3b, walnut: 0x6b4530, terra: 0xb4513a, orange: 0xf07a1f, cream: 0xf3e9d8,
  warmWhite: 0xf2ede4, sage: 0xa2b89b, apricot: 0xf3a46c, maple: 0xe0c393,
};
const M = {
  green: std(P.green), walnut: std(P.walnut, { roughness: 0.55 }), terra: std(P.terra, { roughness: 0.6 }),
  orange: std(P.orange), cream: std(P.cream), white: std(0xf8f6f1, { roughness: 0.5 }),
  steel: std(0xc6cacf, { metalness: 0.85, roughness: 0.28 }),
  warmWhite: std(P.warmWhite, { roughness: 0.85 }), sage: std(P.sage, { roughness: 0.95, side: THREE.DoubleSide }),
  apricot: std(P.apricot, { roughness: 0.9, side: THREE.DoubleSide }), maple: std(P.maple, { roughness: 0.6 }),
  dark: std(0x1c1c1c, { roughness: 0.9 }),
  glass: new THREE.MeshPhysicalMaterial({ color: 0xe6f2f4, roughness: 0.05, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide }),
  led: glow(0xffd9a0, 2.2), orangeGlow: glow(0xff8a2a, 1.7), creamGlow: glow(0xfff1d8, 1.3),
  amber: glow(0xffa040, 1.8), greenLamp: glow(0x4d8f63, 1.3), cool: glow(0xe4f4ff, 1.1), white: std(0xf8f6f1, { roughness: 0.5 }),
  lineOrange: std(0xf07a1f, { roughness: 0.5, emissive: 0xf07a1f, emissiveIntensity: 0.35 }),
  lineWhite: std(0xffffff, { roughness: 0.5, emissive: 0xffffff, emissiveIntensity: 0.2 }),
};
M.lightbox = glow(0xffffff, 1.4);

// ───── 책 줄무늬 텍스처 (타일 = 폭 1m × 선반 0.4m) ─────
let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const hex = (c) => '#' + c.toString(16).padStart(6, '0');
function bookCanvas(frame, pal) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 104;
  const g = c.getContext('2d');
  g.fillStyle = hex(frame); g.fillRect(0, 0, 256, 104);
  let x = 3;
  while (x < 252) {
    const w = 3 + Math.floor(rand() * 6);
    if (rand() < 0.06) { x += 8; continue; }
    const h = 62 + Math.floor(rand() * 30);
    g.fillStyle = hex(pal[Math.floor(rand() * pal.length)]);
    g.fillRect(x, 96 - h, w, h);
    x += w + 1;
  }
  g.fillStyle = hex(frame); g.fillRect(0, 96, 256, 8);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
const PAL1 = [0xe8dcc6, 0xc4523f, 0x2f4a3a, 0xd9a441, 0x334e68, 0xf3eee6, 0x8a3b2e, 0xe07a3f, 0x6b4630, 0x9a9a8c];
const PALB = [0xf6efe4, 0xf3a46c, 0xa2b89b, 0xe0c393, 0xf7d08a, 0xffffff, 0xe58a5a, 0xc9d8e6];
const TEX = {};
function bookMat(kind, ru = 1, rv = 2.5) {
  if (!TEX[kind]) {
    const [f, pal] = { green: [P.green, PAL1], walnut: [P.walnut, PAL1], terra: [P.terra, PAL1], steel: [0xb8bcc0, PAL1], maple: [P.maple, PALB], white: [P.warmWhite, PALB], sage: [0x8ea888, PALB], apricot: [0xe58f55, PALB] }[kind];
    TEX[kind] = bookCanvas(f, pal);
  }
  const t = TEX[kind].clone(); t.needsUpdate = true; t.repeat.set(ru, rv);
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 });
}

// ───── 형상 헬퍼 ─────
function add(parent, geo, mat, x = 0, y = 0, z = 0, cast = true) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
  m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m;
}
// 박스: X/Y/Z 범위
function box(parent, x0, x1, y0, y1, z0, z1, mat) {
  return add(parent, new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
}
function cyl(parent, x, y0, z, r, h, mat, seg = 48, rTop = r, open = false) {
  return add(parent, new THREE.CylinderGeometry(rTop, r, h, seg, 1, open), mat, x, y0 + h / 2, z);
}
// 각도 φ: 점 = (cx + R cosφ, cz + R sinφ). +Z(남) = φ 90°
function cylPart(parent, cx, y0, cz, R, h, f0, f1, mat) {
  const g = new THREE.CylinderGeometry(R, R, h, Math.max(8, Math.ceil((f1 - f0) * 16)), 1, true, Math.PI / 2 - f1, f1 - f0);
  return add(parent, g, mat, cx, y0 + h / 2, cz);
}
class Arc extends THREE.Curve {
  constructor(cx, y, cz, R, a0, a1) { super(); Object.assign(this, { cx, y, cz, R, a0, a1 }); }
  getPoint(t, o = new THREE.Vector3()) { const a = this.a0 + (this.a1 - this.a0) * t; return o.set(this.cx + this.R * Math.cos(a), this.y, this.cz + this.R * Math.sin(a)); }
}
function ringArc(parent, cx, y, cz, R, a0, a1, tube, mat) {
  const closed = Math.abs(a1 - a0 - Math.PI * 2) < 1e-6;
  return add(parent, new THREE.TubeGeometry(new Arc(cx, y, cz, R, a0, a1), 64, tube, 6, closed), mat, 0, 0, 0, false);
}
// 평면 다각형([X,Z]...) 을 y0 부터 h 만큼 돌출
function extrude(parent, pts, y0, h, mat) {
  const s = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 24 });
  g.rotateX(-Math.PI / 2); g.translate(0, y0, 0);
  return add(parent, g, mat);
}
function arcPoly(cx, cz, r0, r1, a0, a1, n = 48) {
  const p = [];
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + r1 * Math.cos(a), cz + r1 * Math.sin(a)]); }
  for (let i = n; i >= 0; i--) { const a = a0 + (a1 - a0) * i / n; p.push([cx + r0 * Math.cos(a), cz + r0 * Math.sin(a)]); }
  return p;
}
function ellPoly(cx, cz, a0x, b0, a1x, b1, t0, t1, n = 60) { // 타원 링 섹터
  const p = [];
  for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n; p.push([cx + a1x * Math.cos(t), cz + b1 * Math.sin(t)]); }
  for (let i = n; i >= 0; i--) { const t = t0 + (t1 - t0) * i / n; p.push([cx + a0x * Math.cos(t), cz + b0 * Math.sin(t)]); }
  return p;
}
// 중심선 → 폭 w 띠 다각형
function stripPoly(ctrl, w, n = 60) {
  const c = new THREE.CatmullRomCurve3(ctrl.map(([x, z]) => new THREE.Vector3(x, 0, z)));
  const L = [], R = [];
  for (let i = 0; i <= n; i++) {
    const p = c.getPointAt(i / n), t = c.getTangentAt(i / n);
    const nx = -t.z, nz = t.x;
    L.push([p.x + nx * w / 2, p.z + nz * w / 2]); R.push([p.x - nx * w / 2, p.z - nz * w / 2]);
  }
  return L.concat(R.reverse());
}
// 아치 프레임 (로컬 XY, 두께 Z) : 반폭 W, 개구 반폭 r, 스프링 높이 leg, 전체 높이 top
function archFrameGeo(W, r, leg, top, depth) {
  const s = new THREE.Shape();
  s.moveTo(-W, 0); s.lineTo(-W, top); s.lineTo(W, top); s.lineTo(W, 0); s.lineTo(r, 0); s.lineTo(r, leg);
  s.absarc(0, leg, r, 0, Math.PI, false); s.lineTo(-r, 0); s.lineTo(-W, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 24 });
  g.translate(0, 0, -depth / 2); return g;
}
function archSolidGeo(r, leg, depth) { // 채워진 아치 (로컬 XY, 두께 Z)
  const s = new THREE.Shape(); s.moveTo(-r, 0); s.lineTo(-r, leg); s.absarc(0, leg, r, Math.PI, 0, true); s.lineTo(r, 0); s.lineTo(-r, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 20 }); g.translate(0, 0, -depth / 2); return g;
}
function ringSolid(parent, x, z, r0, r1, y0, h, mat) {
  const s = new THREE.Shape(); s.absarc(0, 0, r1, 0, Math.PI * 2, false);
  const hole = new THREE.Path(); hole.absarc(0, 0, r0, 0, Math.PI * 2, true); s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 64 }); g.rotateX(-Math.PI / 2);
  return add(parent, g, mat, x, y0, z);
}
function label(obj, name) { obj.name = name; return obj; }

// ───── 원통 콘텐츠 기둥 ─────
// arch: 통과 아치 축 방향 φ (rad) 또는 null
function pillar(parent, x, z, d, { arch = null, h = 3.0, frame = 'green' } = {}) {
  const g = new THREE.Group(); parent.add(g);
  const R = d / 2, t = 0.36, Ri = R - t;
  const ringYs = [0.42, 0.82, 1.22, 1.62, 2.02, 2.42, 2.82];
  if (arch === null) {
    const m = bookMat(frame, Math.PI * d, h / 0.4);
    cyl(g, x, F1Y, z, R, h, [m, M.green, M.green]);
    for (const y of ringYs) ringArc(g, x, y, z, R + 0.012, 0, Math.PI * 2, 0.014, M.led);
    ringArc(g, x, 0.07, z, R + 0.03, 0, Math.PI * 2, 0.06, M.steel);
    return g;
  }
  const w = 0.95, top = 2.3, r = w / 2, leg = top - 0.08 - r;
  const ga = Math.asin(w / 2 / R);
  const segs = [[arch + ga, arch + Math.PI - ga], [arch + Math.PI + ga, arch + 2 * Math.PI - ga]];
  for (const [a0, a1] of segs) {
    cylPart(g, x, F1Y, z, R, top, a0, a1, bookMat(frame, R * (a1 - a0), top / 0.4));
    const inner = cylPart(g, x, F1Y, z, Ri, top, a0, a1, bookMat(frame, Ri * (a1 - a0), top / 0.4));
    inner.material.side = THREE.BackSide;
    for (const y of ringYs.filter((v) => v < top)) ringArc(g, x, y, z, R + 0.012, a0, a1, 0.014, M.led);
    ringArc(g, x, 0.07, z, R + 0.03, a0, a1, 0.06, M.steel);
  }
  // 상부 (아치 위 연속)
  cylPart(g, x, top, z, R, h - top, 0, Math.PI * 2, bookMat(frame, Math.PI * d, (h - top) / 0.4));
  const inTop = cylPart(g, x, top, z, Ri, h - top, 0, Math.PI * 2, M.green); inTop.material = M.green.clone(); inTop.material.side = THREE.BackSide;
  for (const y of ringYs.filter((v) => v > top)) ringArc(g, x, y, z, R + 0.012, 0, Math.PI * 2, 0.014, M.led);
  const cap = add(g, new THREE.RingGeometry(Ri, R, 64), M.green, x, h, z); cap.rotation.x = -Math.PI / 2;
  const inCeil = add(g, new THREE.CircleGeometry(Ri, 48), M.creamGlow, x, h - 0.05, z, false); inCeil.rotation.x = Math.PI / 2;
  // 아치 프레임 2개 + 세로 LED
  for (const a of [arch, arch + Math.PI]) {
    const fr = add(g, archFrameGeo(R * Math.sin(ga) + 0.02, r, leg, top, t + 0.04), M.green, x + (R - t / 2) * Math.cos(a), F1Y, z + (R - t / 2) * Math.sin(a));
    fr.rotation.y = Math.PI / 2 - a;
  }
  return g;
}

// ═════════════════════════════════════════════════════════════
export function buildInterior(scene, info) {
  const F1 = scene.getObjectByName('F1Group');
  const B1 = scene.getObjectByName('B1Group');
  const ST = scene.getObjectByName('StairGroup');

  // 골조 재질 톤 (1F: 웜그레이 바닥·다크 천장 / B1: 웜화이트)
  const seenMat = new Set();
  const b1Mats = [];
  scene.traverse((o) => {
    if (!o.isMesh || !o.material) return;
    for (const m of (Array.isArray(o.material) ? o.material : [o.material])) {
      if (seenMat.has(m)) continue; seenMat.add(m);
      const n = m.name || '';
      if (n === 'S_floor|F1') m.color.set(0xcdc4b6);
      else if (n === 'S_wall|F1') m.color.set(0xe8e4dc);
      else if (n === 'S_ceiling|F1') m.color.set(0x3b3b3d);
      else if (n === 'S_floor|B1') m.color.set(0xebe4d7);
      else if (n === 'S_wall|B1') m.color.set(0xf2ede4);
      else if (n === 'S_ceiling|B1') m.color.set(0xf5f0e8);
      else if (n === 'S_concrete|B1') m.color.set(0xeee8de);
      else if (n === 'S_floor|ST') m.color.set(0xe9e3d8);
      if (/\|B1$/.test(n) && m.userData.kind !== 'glass') b1Mats.push(m);
    }
  });
  // 선큰 피트 개구: B1 바닥 슬래브를 원형으로 뚫음 (셰이더 discard)
  const PIT = { x: 11.9, z: -33.3, r: 1.95 };
  for (const m of b1Mats) {
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;')
        .replace('void main() {', `void main() {\n if (length(vWP.xz - vec2(${PIT.x.toFixed(2)}, ${PIT.z.toFixed(2)})) < ${PIT.r.toFixed(2)} && vWP.y > -5.8 && vWP.y < -5.3) discard;`);
    };
    m.customProgramCacheKey = () => 'pit';
    m.needsUpdate = true;
  }

  // ── 계단 컬러 라인 경로 (골조 레이캐스트로 디딤판 높이 추출) — 인테리어 추가 전에 계산
  const rc = new THREE.Raycaster();
  const hitTargets = [ST, F1, B1].filter(Boolean);
  function surfY(x, z, e) {
    rc.set(new THREE.Vector3(x, e + 0.45, z), new THREE.Vector3(0, -1, 0)); rc.far = 1.25;
    const h = rc.intersectObjects(hitTargets, true).find((k) => {
      const mm = Array.isArray(k.object.material) ? k.object.material[k.face.materialIndex] : k.object.material;
      return mm && mm.userData.kind !== 'glass' && mm.userData.kind !== 'metal';
    });
    return h ? h.point.y : e;
  }
  const PATH = [ // [X, Z, 예상 높이]
    [8.5, -34.5, 0], [7.75, -34.5, 0], [5.6, -34.55, -1.17], [4.7, -34.55, -1.17], [4.6, -28.6, -1.17], [3.95, -28.6, -1.17],
    [2.0, -28.6, -2.52], [3.0, -29.4, -2.52], [3.0, -31.2, -2.52], [3.0, -33.4, -3.9], [3.0, -34.6, -3.9], [4.05, -34.6, -3.9], [6.3, -34.6, -5.4], [7.0, -34.6, -5.4],
  ];
  function sampleLine(path, off) {
    const pts = [];
    for (let i = 0; i < path.length - 1; i++) {
      const [x0, z0, e0] = path[i], [x1, z1, e1] = path[i + 1];
      const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.ceil(L / 0.05));
      const nx = -(z1 - z0) / L, nz = (x1 - x0) / L;
      for (let k = 0; k < n; k++) {
        const u = k / n, x = x0 + (x1 - x0) * u + nx * off, z = z0 + (z1 - z0) * u + nz * off, e = e0 + (e1 - e0) * u;
        pts.push([x, surfY(x, z, e) + 0.012, z, nx, nz]);
      }
    }
    return pts;
  }
  const lineO = sampleLine(PATH, -0.08), lineW = sampleLine(PATH, 0.08);

  const f1 = label(new THREE.Group(), 'F1Interior'); F1.add(f1);
  const b1 = label(new THREE.Group(), 'B1Interior'); B1.add(b1);
  const st = label(new THREE.Group(), 'StairInterior'); (ST || B1).add(st);
  const zones = [];

  // 라인 메시 (폭 0.09, 단차에서는 수직면)
  function lineMesh(parent, pts, mat, w = 0.09) {
    const pos = [], idx = [];
    pts.forEach(([x, y, z, nx, nz]) => { pos.push(x + nx * w / 2, y, z + nz * w / 2, x - nx * w / 2, y, z - nz * w / 2); });
    for (let i = 0; i < pts.length - 1; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat.clone()); m.material.side = THREE.DoubleSide; parent.add(m); return m;
  }
  lineMesh(st, lineO, M.lineOrange); lineMesh(st, lineW, M.lineWhite);

  // ═══════════ 1F 컬쳐고멧 ═══════════
  // 디저트 쇼케이스 섬
  {
    const [x, z] = [11.85, -13.8];
    cyl(f1, x, 0, z, 1.4, 0.75, M.steel, 64);
    cyl(f1, x, 0.05, z, 1.42, 0.5, bookMat('steel', Math.PI * 2.84, 0.5 / 0.4), 64, 1.42, true);
    cyl(f1, x, 0.75, z, 1.36, 0.33, M.glass, 64, 1.36, true);
    cyl(f1, x, 1.08, z, 1.4, 0.02, M.steel, 64);
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * Math.PI * 2, r = 0.5 + (i % 2) * 0.45;
      if (i % 3 === 0) cyl(f1, x + r * Math.cos(a), 0.75, z + r * Math.sin(a), 0.07, 0.22, [M.orange, M.white, M.green][i % 3], 16);
      else box(f1, x + r * Math.cos(a) - 0.1, x + r * Math.cos(a) + 0.1, 0.75, 0.78 + 0.04 * (i % 4), z + r * Math.sin(a) - 0.14, z + r * Math.sin(a) + 0.14, [M.terra, M.cream, M.green, M.orange][i % 4]);
    }
    zones.push({ lv: '1F', no: 1, name: '디저트 쇼케이스 섬', books: 300, shape: { c: [x, z, 1.4] } });
  }
  // 콘텐츠 기둥 P1~P5
  const P1 = pillar(f1, 11.85, -17.8, 2.2, { arch: Math.PI / 2 });
  { // 페이지 펼침 캐피털 Y 2.7~3.4
    const [x, z] = [11.85, -17.8];
    const cone = cyl(P1, x, 2.7, z, 1.12, 0.7, M.white.clone(), 48, 1.9, true); cone.material.side = THREE.DoubleSide;
    for (let i = 0; i < 18; i++) {
      const a = i / 18 * Math.PI * 2;
      const fin = add(P1, new THREE.BoxGeometry(0.85, 0.02, 0.5), M.white, x + 1.5 * Math.cos(a), 3.05, z + 1.5 * Math.sin(a));
      fin.rotation.set(0, -a, 0); fin.rotateZ(0.75);
    }
  }
  pillar(f1, 4.0, -14.8, 2.0);
  { const tor = add(f1, new THREE.TorusGeometry(1.35, 0.24, 16, 64), M.orange, 4.0, 0.24, -14.8); tor.rotation.x = Math.PI / 2; tor.scale.z = 0.8; }
  pillar(f1, 4.0, -23.7, 2.2, { arch: 0 });
  cyl(f1, 4.0, 0, -23.7, 0.55, 0.42, M.orange, 32); // 리딩 포켓 쿠션
  pillar(f1, 11.0, -29.5, 2.0);
  { // 스테인리스 트레이 링
    ringSolid(f1, 11.0, -29.5, 1.05, 1.42, 0.86, 0.04, M.steel);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; cyl(f1, 11.0 + 1.25 * Math.cos(a), 0, -29.5 + 1.25 * Math.sin(a), 0.025, 0.86, M.steel, 8); }
  }
  pillar(f1, 19.8, -31.6, 2.0);
  zones.push(
    { lv: '1F', no: 2, name: 'P1 만화·웹툰 기둥 (아치 통과·페이지 캐피털)', books: 1200, shape: { c: [11.85, -17.8, 1.1] } },
    { lv: '1F', no: 3, name: 'P2 그림책·일러스트 기둥 + 쿠션 링', books: 1200, shape: { c: [4.0, -14.8, 1.35] } },
    { lv: '1F', no: 4, name: 'P3 아트·디자인 기둥 (아치+리딩 포켓)', books: 1200, shape: { c: [4.0, -23.7, 1.1] } },
    { lv: '1F', no: 5, name: 'P4 푸드·라이프 기둥 + 트레이 링', books: 1200, shape: { c: [11.0, -29.5, 1.42] } },
    { lv: '1F', no: 6, name: 'P5 영화·음악·OST 기둥', books: 1200, shape: { c: [19.8, -31.6, 1.0] } },
  );

  // 콘텐츠 바 (테라코타 말굽, 북측 개방) + 캐노피
  {
    const cx = 11.85, cz = -23.7, t0 = -Math.PI / 2 + 0.62, t1 = 1.5 * Math.PI - 0.62;
    const ring = ellPoly(cx, cz, 1.8, 0.9, 2.5, 1.6, t0, t1);
    extrude(f1, ring, 0, 0.95, [M.terra, bookMat('terra', 1, 2.5)]);
    extrude(f1, ellPoly(cx, cz, 1.75, 0.85, 2.55, 1.65, t0, t1), 0.95, 0.07, M.terra);
    extrude(f1, ellPoly(cx, cz, 2.5, 1.6, 2.56, 1.66, t0, t1), 0.95, 0.1, M.steel);
    for (const t of [t0, t1]) cyl(f1, cx + 2.15 * Math.cos(t), 1.02, cz + 1.25 * Math.sin(t), 0.06, 0.35, M.steel, 12);
    for (const t of [t0, t1]) add(f1, new THREE.SphereGeometry(0.16, 24, 16), M.greenLamp, cx + 2.15 * Math.cos(t), 1.5, cz + 1.25 * Math.sin(t), false);
    // 하이체어
    for (let i = 0; i < 7; i++) { const t = 0.15 + i * 0.47; cyl(f1, cx + 2.95 * Math.cos(t), 0, cz + 2.0 * Math.sin(t), 0.2, 0.72, M.green, 20); }
    // 캐노피: 접힌 책 단면 (2단)
    const rr = (x0, x1, z0, z1, r) => { const s = []; const c = [[x1 - r, z0 + r, -Math.PI / 2], [x1 - r, z1 - r, 0], [x0 + r, z1 - r, Math.PI / 2], [x0 + r, z0 + r, Math.PI]]; for (const [ax, az, a] of c) for (let k = 0; k <= 6; k++) { const b = a + k / 6 * Math.PI / 2; s.push([ax + r * Math.cos(b), az + r * Math.sin(b)]); } return s; };
    extrude(f1, rr(8.6, 15.1, -26.2, -21.2, 0.8), 2.7, 0.14, M.creamGlow);
    extrude(f1, rr(8.75, 14.95, -26.05, -21.35, 0.7), 2.84, 0.36, M.orangeGlow);
    for (const [x, z] of [[9.4, -22.0], [14.3, -22.0], [9.4, -25.4], [14.3, -25.4]]) cyl(f1, x, 3.2, z, 0.015, 0.3, M.steel, 6);
    const pl = new THREE.PointLight(0xffb070, 6, 9, 1.6); pl.position.set(cx, 2.4, cz); f1.add(pl);
    zones.push({ lv: '1F', no: 7, name: '콘텐츠 바 (말굽) + 오렌지 캐노피', books: 1500, shape: { r: [9.35, 14.35, -25.3, -22.1] }, extra: { r: [8.6, 15.1, -26.2, -21.2], dash: true } });
  }

  // 서측 커튼월 알코브 개인석 ×5 (x=0 기둥을 날개벽에 매립)
  {
    const walls = [-12.4, -15.8, -19.75, -22.2, -24.6, -27.0];
    for (const z of walls) box(f1, -0.4, 1.3, 0, 2.6, z - 0.15, z + 0.15, M.walnut);
    box(f1, -0.4, 1.3, 2.6, 3.5, -27.15, -12.25, M.green); // 상부 헤더
    for (let i = 0; i < walls.length - 1; i++) {
      const z0 = walls[i + 1] + 0.15, z1 = walls[i] - 0.15, zc = (z0 + z1) / 2;
      box(f1, -0.45, -0.15, 0, 0.75, z0, z1, M.green); // 니치 하부
      box(f1, -0.4, 1.25, 1.8, 2.6, z0, z0 + 0.06, M.green); // 니치 측판
      box(f1, 0.95, 1.25, 0.75, 1.6, z1 - 0.06 - 0.5, z1 - 0.06, bookMat('green', 0.5, 0.85 / 0.4)); // 작은 서가
      cyl(f1, 0.45, 0, zc, 0.42, 0.45, M.orange, 32);
      add(f1, new THREE.TorusGeometry(0.38, 0.1, 12, 32), M.cream, 0.45, 0.55, zc).rotation.x = Math.PI / 2;
      cyl(f1, 0.45, 2.3, zc, 0.006, 1.2, M.dark, 6);
      add(f1, new THREE.SphereGeometry(0.2, 24, 16), M.led, 0.45, 2.2, zc, false);
    }
    zones.push({ lv: '1F', no: 8, name: '서측 커튼월 알코브 개인석 ×5', books: 2000, shape: { r: [-0.4, 1.3, -27.0, -12.4] } });
  }

  // 동측 U자 니치 서가 3베이 (오목)
  {
    const zs = [-12.3, -17.2, -22.1, -27.0];
    for (let i = 0; i < 3; i++) {
      const z0 = zs[i + 1], z1 = zs[i], zc = (z0 + z1) / 2, half = (z1 - z0) / 2 - 0.08;
      const pts = [];
      for (let k = 0; k <= 24; k++) { const u = -1 + 2 * k / 24; pts.push([17.4 + 0.42 * (1 - u * u), zc + u * half]); }
      pts.push([18.0, zc + half], [18.0, zc - half]);
      extrude(f1, pts, 0, 2.6, [M.green, bookMat('green', 1, 2.5)]);
    }
    for (const z of zs) box(f1, 17.25, 18.0, 0, 2.9, z - 0.08, z + 0.08, M.walnut);
    box(f1, 17.25, 18.0, 2.6, 2.9, -27.0, -12.3, M.green);
    zones.push({ lv: '1F', no: 9, name: '동측 U자 니치 서가 3베이', books: 3000, shape: { r: [17.4, 18.0, -27.0, -12.3] } });
  }

  // 셰프 카운터 (곡선 스테인리스, 보이드 가장자리)
  {
    const c = []; for (let k = 0; k <= 10; k++) { const u = k / 10; c.push([8.42 + 0.13 * Math.sin(Math.PI * u), -28.2 - 5.0 * u]); }
    const poly = stripPoly(c.map(([x, z], i) => [x, z]), 0.42);
    extrude(f1, poly, 0, 0.92, [M.steel, bookMat('steel', 1, 2.5)]);
    extrude(f1, stripPoly(c, 0.5), 0.92, 0.06, M.steel);
    for (let i = 0; i < 4; i++) cyl(f1, 9.25, 0, -28.9 - i * 1.25, 0.18, 0.72, M.walnut, 20);
    zones.push({ lv: '1F', no: 10, name: '셰프 카운터 (곡선 스테인리스)', books: 800, shape: { r: [8.1, 8.8, -33.2, -28.2] } });
    zones.push({ lv: '1F', no: 0, name: '계단 진입 클리어', shape: { r: [7.9, 10.0, -35.5, -33.4] }, clear: true });
  }

  // S자 다이닝 장테이블
  {
    const c = []; for (let k = 0; k <= 16; k++) { const s = k / 16; c.push([13.85 + 0.9 * Math.sin(2 * Math.PI * s), -31.25 - 2.3 * s]); }
    extrude(f1, stripPoly(c, 0.42, 80), 0, 0.7, [M.terra, bookMat('terra', 1, 2.5)]);
    extrude(f1, stripPoly(c, 0.85, 80), 0.7, 0.05, M.walnut);
    for (let k = 0; k < 4; k++) { // 포크 책 오브제
      const s = 0.15 + k * 0.23, x = 13.85 + 0.9 * Math.sin(2 * Math.PI * s), z = -31.25 - 2.3 * s;
      cyl(f1, x, 0.75, z, 0.012, 0.28, M.steel, 8);
      box(f1, x - 0.07, x + 0.07, 1.0, 1.04, z - 0.1, z + 0.1, [M.orange, M.cream, M.green, M.terra][k]);
    }
    for (let k = 0; k < 6; k++) { const s = 0.08 + k * 0.17, x = 13.85 + 0.9 * Math.sin(2 * Math.PI * s), z = -31.25 - 2.3 * s, sgn = k % 2 ? 1 : -1; cyl(f1, x + sgn * 0.75, 0, z, 0.2, 0.45, M.green, 20); }
    zones.push({ lv: '1F', no: 11, name: 'S자 다이닝 장테이블', books: 600, shape: { r: [12.5, 15.2, -34.0, -30.8] } });
  }
  // 북측 창가 카운터
  {
    box(f1, 9.6, 15.0, 0, 1.0, -35.8, -35.45, bookMat('walnut', 1, 2.5));
    box(f1, 9.6, 15.0, 1.0, 1.04, -35.8, -35.4, M.steel);
    for (let i = 0; i < 7; i++) cyl(f1, 10.0 + i * 0.77, 0, -34.95, 0.17, 0.72, M.steel, 20);
    zones.push({ lv: '1F', no: 12, name: '북측 창가 카운터', books: 500, shape: { r: [9.6, 15.0, -35.8, -35.4] } });
  }
  // NE 마르셰
  {
    for (const [x0, x1, z0, z1] of [[20.9, 22.7, -29.9, -28.9], [21.2, 22.8, -34.2, -33.0], [17.3, 18.5, -35.2, -33.6]]) {
      box(f1, x0, x1, 0, 0.72, z0, z1, M.walnut);
      for (let k = 0; k < 4; k++) box(f1, x0 + 0.15 + k * (x1 - x0 - 0.3) / 4, x0 + 0.15 + k * (x1 - x0 - 0.3) / 4 + 0.25, 0.72, 0.8 + 0.06 * (k % 3), z0 + 0.25, z1 - 0.25, [M.orange, M.cream, M.terra, M.green][k]);
    }
    // 스테인리스 델리 랙 (기둥 23.7/35.55 회피: Z −34.9~−31.0)
    box(f1, 23.2, 23.8, 0, 2.2, -34.9, -31.0, M.steel.clone());
    for (let k = 0; k < 4; k++) box(f1, 23.18, 23.22, 0.3 + k * 0.5, 0.62 + k * 0.5, -34.8, -31.1, bookMat('steel', 3.7, 0.8));
    zones.push({ lv: '1F', no: 13, name: 'NE 마르셰 (굿즈·큐레이션) + 델리 랙', books: 1500, shape: { r: [17.0, 23.5, -35.5, -28.0] } });
  }
  zones.push({ lv: '1F', no: 0, name: '입구 (로비 내부유리)', shape: { r: [13.0, 17.0, -11.45, -11.15] }, entry: true });

  // ═══════════ B1 상상케이브 ═══════════
  // 패치 헬퍼: 바닥/천장
  function floorPatch(parent, x0, x1, z0, z1, mat, y = BY + 0.006) {
    const m = add(parent, new THREE.PlaneGeometry(x1 - x0, z1 - z0), mat, (x0 + x1) / 2, y, (z0 + z1) / 2, false); m.rotation.x = -Math.PI / 2; return m;
  }
  function ceilPatch(parent, x0, x1, z0, z1, mat) {
    const m = add(parent, new THREE.PlaneGeometry(x1 - x0, z1 - z0), mat, (x0 + x1) / 2, BC - 0.012, (z0 + z1) / 2, false); m.rotation.x = Math.PI / 2; return m;
  }
  // 순환축 (1.5m)
  floorPatch(b1, 4.1, 20.2, -31.4, -29.9, std(0xe2d8c6, { roughness: 0.8 }));
  zones.push({ lv: 'B1', no: 0, name: '순환축 1.5m', shape: { r: [4.1, 20.2, -31.4, -29.9] }, axis: true });

  // 작은 집 하이드아웃 (박공, 메이플)
  {
    const [x0, x1, z0, z1] = [0.8, 3.7, -30.8, -28.4];
    box(b1, x0, x1, BY, BY + 1.45, z0, z1, M.maple);
    const s = new THREE.Shape([new THREE.Vector2(z0 - 0.12, 0), new THREE.Vector2(z1 + 0.12, 0), new THREE.Vector2((z0 + z1) / 2, 0.75)]);
    const g = new THREE.ExtrudeGeometry(s, { depth: x1 - x0 + 0.2, bevelEnabled: false });
    const roof = add(b1, g, M.maple, x1 + 0.1, BY + 1.45, 0); roof.rotation.y = -Math.PI / 2; // local x → +Z, 돌출 → −X
    const door = add(b1, archSolidGeo(0.36, 0.75, 0.04), M.dark, x1 + 0.01, BY, -29.9); door.rotation.y = Math.PI / 2;
    add(b1, new THREE.TorusGeometry(0.22, 0.04, 10, 32), M.white, 2.25, BY + 1.0, z0 - 0.01);
    add(b1, new THREE.CircleGeometry(0.2, 24), M.amber, 2.25, BY + 1.0, z0 - 0.012, false).rotation.y = Math.PI;
    box(b1, x1 + 0.0, x1 + 0.12, BY + 0.9, BY + 1.2, -30.65, -30.45, M.steel); // 스탬프 함
    const end = add(b1, new THREE.RingGeometry(0.28, 0.42, 40), M.lineOrange, 4.65, BY + 0.012, -30.3, false); end.rotation.x = -Math.PI / 2;
    zones.push({ lv: 'B1', no: 1, name: '작은 집 하이드아웃', books: 400, shape: { r: [x0, x1, z0, z1] } });
  }
  // B1 라인 분기 (도착점 7.0,−34.6 → 책 돔 / 작은 집, → 동측 순환축)
  {
    const fl = BY + 0.012;
    const branch = (pts, off) => pts.map(([x, z], i, a) => { const [x2, z2] = a[Math.min(i + 1, a.length - 1)], [x1, z1] = a[Math.max(i - 1, 0)]; const L = Math.hypot(x2 - x1, z2 - z1); const nx = -(z2 - z1) / L, nz = (x2 - x1) / L; return [x + nx * off, fl, z + nz * off, nx, nz]; });
    const dense = (ctrl) => { const c = new THREE.CatmullRomCurve3(ctrl.map(([x, z]) => new THREE.Vector3(x, 0, z))); return c.getSpacedPoints(80).map((v) => [v.x, v.z]); };
    const toHouse = dense([[7.0, -34.6], [7.3, -33.0], [7.0, -31.6], [5.6, -30.7], [4.65, -30.3]]);
    const toEast = dense([[7.0, -34.6], [7.6, -32.6], [9.0, -30.65], [13, -30.65], [19.5, -30.65]]);
    for (const p of [toHouse, toEast]) { lineMesh(b1, branch(p, -0.08), M.lineOrange); lineMesh(b1, branch(p, 0.08), M.lineWhite); }
  }
  // 책 돔 + 기는 굴 2개
  {
    const [x, z] = [6.1, -29.4];
    const tiers = [[1.5, 0.5], [1.28, 0.48], [1.03, 0.46], [0.76, 0.44], [0.44, 0.42]];
    let y = BY;
    for (const [r, h] of tiers) { cyl(b1, x, y, z, r, h, [bookMat('white', Math.PI * 2 * r, h / 0.4), M.warmWhite, M.warmWhite], 48, r - 0.05); y += h; }
    for (const a of [0.15, Math.PI / 2 + 0.5]) { // 굴 입구 2 (동·남)
      const mouth = add(b1, archSolidGeo(0.4, 0.35, 0.06), M.dark, x + 1.5 * Math.cos(a), BY, z + 1.5 * Math.sin(a)); mouth.rotation.y = Math.PI / 2 - a;
      const rim = add(b1, new THREE.TorusGeometry(0.42, 0.05, 10, 24, Math.PI), M.maple, x + 1.53 * Math.cos(a), BY + 0.35, z + 1.53 * Math.sin(a)); rim.rotation.y = Math.PI / 2 - a;
    }
    zones.push({ lv: 'B1', no: 2, name: '책 돔 + 기는 굴 2', books: 1000, shape: { c: [x, z, 1.5] } });
  }
  // 세이지 그린 색반전 언덕 동굴
  {
    const [x0, x1] = [8.3, 15.4];
    floorPatch(b1, x0, x1, -29.9, -27.3, M.sage);
    ceilPatch(b1, x0, x1, -29.9, -27.3, M.sage);
    // 남측벽 앞 곡면 쉘 (단면 코브) — X 방향 돌출
    const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.7, 0); s.quadraticCurveTo(0.3, 0.1, 0.3, 1.0); s.lineTo(0.3, 3.0); s.lineTo(0, 3.0); s.lineTo(0, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: x1 - x0, bevelEnabled: false, curveSegments: 16 });
    const shell = add(b1, g, M.sage, x0, BY, -27.3); shell.rotation.y = Math.PI / 2; // local x → −Z, local z → +X
    for (const xe of [x0, x1]) box(b1, xe - 0.06, xe + 0.06, BY, BC, -28.3, -27.3, M.sage);
    // 타원 니치 + LED 테두리
    for (let i = 0; i < 6; i++) {
      const nx = 9.0 + i * 1.15, ny = BY + (i % 2 ? 1.75 : 1.35);
      const d = add(b1, new THREE.CircleGeometry(0.3, 32), bookMat('sage', 0.6, 1.5), nx, ny, -27.59, false); d.scale.x = 1.5;
      const rim = add(b1, new THREE.TorusGeometry(0.3, 0.025, 8, 40), M.led, nx, ny, -27.585, false); rim.scale.x = 1.5;
    }
    for (const [hx, hz, rx, rz, hy] of [[9.6, -28.9, 1.3, 0.9, 0.45], [11.9, -28.5, 1.1, 0.8, 0.6], [14.0, -29.0, 1.2, 0.85, 0.35]]) {
      const hm = add(b1, new THREE.SphereGeometry(1, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), M.sage, hx, BY, hz); hm.scale.set(rx, hy, rz);
    }
    for (const xx of [10.2, 13.4]) { const r = add(b1, new THREE.TorusGeometry(0.6, 0.03, 8, 48), M.led, xx, BC - 0.04, -28.6, false); r.rotation.x = Math.PI / 2; }
    const pl = new THREE.PointLight(0xeef3dc, 3, 6, 1.6); pl.position.set(11.8, -3.0, -28.6); b1.add(pl);
    zones.push({ lv: 'B1', no: 3, name: '세이지 그린 언덕 카펫 동굴', books: 1600, shape: { r: [x0, x1, -29.9, -27.6] } });
  }
  // 원형 선큰 피트 (−0.45)
  {
    const { x, z, r } = PIT, D = 0.45;
    const pf = add(b1, new THREE.CircleGeometry(r, 64), M.cream, x, BY - D, z, false); pf.rotation.x = -Math.PI / 2;
    const wall = cyl(b1, x, BY - D, z, r, D, bookMat('maple', Math.PI * 2 * r, D / 0.4), 64, r, true); wall.material.side = THREE.BackSide;
    // 북반부 계단식 좌석서가 (φ 215°~325°)
    const n0 = 215 * Math.PI / 180, n1 = 325 * Math.PI / 180;
    extrude(b1, arcPoly(x, z, 1.45, r, n0, n1), BY - D, D, [M.maple, bookMat('maple', 1, 2.5)]);
    extrude(b1, arcPoly(x, z, 1.0, 1.45, n0, n1), BY - D, 0.22, [M.maple, bookMat('maple', 1, 2.5)]);
    extrude(b1, arcPoly(x, z, r, r + 0.35, n0 - 0.15, n1 + 0.15), BY, 0.42, [M.maple, bookMat('maple', 1, 2.5)]);
    for (const a of [n0 + 0.3, (n0 + n1) / 2, n1 - 0.3]) { cyl(b1, x + 1.75 * Math.cos(a), BY, z + 1.75 * Math.sin(a), 0.012, 0.35, M.steel, 6); add(b1, new THREE.SphereGeometry(0.07, 12, 8), M.led, x + 1.75 * Math.cos(a), BY + 0.38, z + 1.75 * Math.sin(a), false); }
    // 남반부 곡선 저서가 (피트 밖 테두리)
    extrude(b1, arcPoly(x, z, r + 0.05, r + 0.4, 0.35, Math.PI - 0.25), BY, 0.75, [M.maple, bookMat('maple', 1, 2.5)]);
    // 1:12 경사로 (동측 진입 → 남반부 따라 하강, φ 0°→205°)
    {
      const a0 = 0, a1 = 205 * Math.PI / 180, ri = 1.0, ro = r - 0.02, N = 64, pos = [], idx = [];
      for (let i = 0; i <= N; i++) {
        const a = a0 + (a1 - a0) * i / N, yy = BY - D * i / N + 0.005;
        pos.push(x + ri * Math.cos(a), yy, z + ri * Math.sin(a), x + ro * Math.cos(a), yy, z + ro * Math.sin(a), x + ri * Math.cos(a), BY - D, z + ri * Math.sin(a));
        if (i < N) { const k = i * 3; idx.push(k, k + 3, k + 1, k + 1, k + 3, k + 4, k, k + 2, k + 3, k + 3, k + 2, k + 5); }
      }
      const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gg.setIndex(idx); gg.computeVertexNormals();
      const ramp = new THREE.Mesh(gg, std(0xe7c9a4, { side: THREE.DoubleSide })); ramp.receiveShadow = true; b1.add(ramp);
    }
    for (let i = 0; i < 7; i++) { const a = 3.8 + i * 0.35, rr = 0.25 + (i % 3) * 0.2; const c = cyl(b1, x + rr * Math.cos(a) * 0.9, BY - D, z + rr * Math.sin(a) * 0.9 - 0.2, 0.26, 0.16, i % 2 ? M.orange : M.cream, 24); }
    zones.push({ lv: 'B1', no: 4, name: '원형 선큰 피트 (−0.45, 좌석서가·저서가)', books: 1400, shape: { c: [x, z, r] } });
  }
  // 아치 파티션 (메이플 상부 + 애프리콧 하부) X 15.6~16.0
  {
    const [x0, x1] = [15.6, 16.0], ySplit = BY + 1.2;
    const seg = (z0, z1) => { box(b1, x0, x1, BY, ySplit, z0, z1, M.apricot); box(b1, x0, x1, ySplit, BC, z0, z1, M.maple); };
    seg(-34.4, -31.35); seg(-29.95, -27.6);
    // 아치 개구 (순환축 Z −31.35~−29.95)
    const fr = add(b1, archFrameGeo(0.7, 0.62, 1.7, 2.45, 0.4), M.maple, 15.8, BY, -30.65); fr.rotation.y = Math.PI / 2;
    box(b1, x0, x1, BY + 2.45, BC, -31.35, -29.95, M.maple);
    for (const dz of [-0.55, 0.55]) box(b1, 15.72, 15.88, BY + 0.1, BY + 1.65, -30.65 + dz - 0.015, -30.65 + dz + 0.015, M.led);
    // 냉장고 쇼케이스 2대 (동향 매립)
    for (const [z0, z1] of [[-29.8, -29.12], [-29.08, -28.4]]) {
      box(b1, 16.0, 16.65, BY, BY + 2.0, z0, z1, M.steel);
      box(b1, 16.62, 16.66, BY + 0.15, BY + 1.85, z0 + 0.05, z1 - 0.05, M.cool);
      for (let k = 0; k < 4; k++) box(b1, 16.3, 16.6, BY + 0.25 + k * 0.42, BY + 0.5 + k * 0.42, z0 + 0.08, z1 - 0.08, bookMat('white', 0.6, 0.6));
    }
    zones.push({ lv: 'B1', no: 5, name: '아치 파티션 (메이플/애프리콧)', books: 1000, shape: { r: [x0, x1, -34.4, -27.6] } });
    zones.push({ lv: 'B1', no: 6, name: '냉장고 쇼케이스 ×2', books: 150, shape: { r: [16.0, 16.65, -29.8, -28.4] } });
  }
  // 애프리콧 색반전 디지털 존
  {
    const [x0, x1, z0, z1] = [16.0, 20.2, -34.4, -27.3];
    floorPatch(b1, x0, x1, z0, z1, M.apricot);
    ceilPatch(b1, x0, x1, z0, z1, M.apricot);
    box(b1, x0, x1, BY, BC, -34.5, -34.4, M.apricot); // 북벽 라이닝
    box(b1, x0, 17.3, BY, BC, -27.36, -27.3, M.apricot); box(b1, 19.2, x1, BY, BC, -27.36, -27.3, M.apricot); box(b1, 17.3, 19.2, -3.08, BC, -27.36, -27.3, M.apricot);
    // 벽걸이 아케이드 웹툰 뷰어 3대 (1대 휠체어 높이)
    const cols = [0x6fd3ff, 0xff8fb0, 0xb9f27a];
    [[17.6, 0.9], [18.55, 0.9], [19.5, 0.55]].forEach(([x, yb], i) => {
      box(b1, x - 0.36, x + 0.36, BY + yb, BY + yb + 1.2, -34.4, -33.95, M.white);
      box(b1, x - 0.28, x + 0.28, BY + yb + 0.45, BY + yb + 1.1, -33.95, -33.93, glow(cols[i], 1.3));
      box(b1, x - 0.3, x + 0.3, BY + yb + 0.25, BY + yb + 0.4, -33.95, -33.7, M.orange);
    });
    // 전화 오디오북 2대
    for (const z of [-33.6, -32.7]) {
      cyl(b1, 16.6, BY, z, 0.3, 0.06, M.steel, 32); cyl(b1, 16.6, BY + 0.06, z, 0.04, 1.0, M.steel, 12);
      box(b1, 16.45, 16.75, BY + 1.05, BY + 1.3, z - 0.15, z + 0.15, M.orange);
    }
    const pl = new THREE.PointLight(0xffc08a, 4, 7, 1.6); pl.position.set(18.1, -3.0, -31); b1.add(pl);
    zones.push({ lv: 'B1', no: 7, name: '애프리콧 디지털 존 (뷰어 3·오디오북 2)', shape: { r: [x0, x1, z0, -27.4] } });
  }
  // 메이플 회전 탭 패널 벽 (오목) + 히든 문 룸
  const state = { tabOpen: false };
  const movers = [];
  {
    const za = -34.3, zb = -28.0, half = (zb - za) / 2, zc = (za + zb) / 2;
    const xAt = (z) => { const u = (z - zc) / half; return 20.6 - 0.4 * (1 - u * u); }; // 오목(서향)
    box(b1, 20.6, 20.7, BY, BC, za, -32.3, M.amber); box(b1, 20.6, 20.7, BY, BC, -31.3, zb, M.amber); // 틈 빛 백킹
    const N = 26, pw = (zb - za) / N, tabIdx = Math.floor((-31.2 - za) / pw);
    for (let i = 0; i < N; i++) {
      const z = za + (i + 0.5) * pw;
      if (z > -32.3 && z < -31.3) continue; // 피벗 책장 문 구간
      const xx = xAt(z), dx = (xAt(z + 0.01) - xAt(z - 0.01)) / 0.02;
      const isTab = i === tabIdx;
      const pg = new THREE.Group(); pg.position.set(xx, BY + 1.5, z); pg.rotation.y = Math.atan(dx); b1.add(pg);
      add(pg, new THREE.BoxGeometry(0.06, 2.9, pw - 0.03), M.maple, 0, 0, 0);
      if (isTab) {
        add(pg, new THREE.BoxGeometry(0.07, 2.9, 0.03), M.orange, -0.005, 0, pw / 2 - 0.03);
        add(pg, new THREE.BoxGeometry(0.07, 2.9, 0.03), M.orange, -0.005, 0, -pw / 2 + 0.03);
        add(pg, new THREE.BoxGeometry(0.06, 0.25, 0.05), M.steel, -0.07, 0.0, 0);
        const lb = new THREE.Group(); lb.visible = false; b1.add(lb);
        box(lb, xx - 0.5, xx - 0.06, BY + 0.9, BY + 2.4, z - 0.3, z + 0.3, M.lightbox);
        for (let k = 0; k < 3; k++) box(lb, xx - 0.46, xx - 0.12, BY + 1.0 + k * 0.45, BY + 1.3 + k * 0.45, z - 0.31, z + 0.31, bookMat('white', 0.6, 0.75));
        movers.push({ kind: 'tab', g: pg, lb, rot0: pg.rotation.y });
      }
    }
    // 피벗 책장 문 (1.0m, Z −32.3~−31.3) — 축 Z −31.3
    const door = new THREE.Group(); door.position.set(xAt(-31.3), BY, -31.3); b1.add(door);
    add(door, new THREE.BoxGeometry(0.3, 2.9, 0.98), bookMat('maple', 1, 2.9 / 0.4), 0, 1.45, -0.5);
    movers.push({ kind: 'door', g: door, rot0: 0 });
    // 피벗 문 측 프레임
    box(b1, 20.2, 20.6, BY + 2.9, BC, -32.3, -31.3, M.maple);
    // 히든 룸 (앰버 2400K)
    const [rx0, rx1, rz0, rz1] = [20.6, 23.5, -34.3, -28.0];
    floorPatch(b1, rx0, rx1, rz0, rz1, std(0x9a6a3e, { roughness: 0.9 }));
    box(b1, rx0, rx1, BY, BC, rz1, rz1 + 0.1, M.maple); box(b1, 20.2, 20.6, BY, BC, -28.0, -27.3, M.maple);
    box(b1, rx0, rx1, BY, BC, rz0 - 0.1, rz0, M.maple);
    ceilPatch(b1, rx0, rx1, rz0, rz1, std(0x8a5a32));
    for (let i = 0; i < 3; i++) { // 라이트박스 니치
      box(b1, 23.35, 23.5, BY + 0.5, BY + 2.4, -33.6 + i * 1.9, -32.4 + i * 1.9, M.lightbox);
      box(b1, 23.3, 23.36, BY + 0.6, BY + 2.3, -33.5 + i * 1.9, -32.5 + i * 1.9, bookMat('maple', 1, 4.25));
    }
    for (const [x, z] of [[21.6, -33.2], [22.1, -31.2], [21.6, -29.2]]) { // 달 흔들의자
      const moon = add(b1, new THREE.TorusGeometry(0.55, 0.16, 12, 32, Math.PI), M.cream, x, BY + 0.62, z); moon.rotation.set(Math.PI, Math.PI / 2, 0);
      cyl(b1, x, BY + 0.08, z, 0.42, 0.06, M.orange, 24);
    }
    const am = new THREE.PointLight(0xffa04a, 7, 7, 1.5); am.position.set(22.0, -3.0, -31.2); b1.add(am);
    zones.push({ lv: 'B1', no: 8, name: '메이플 회전 탭 패널 벽 (피벗 문)', books: 1000, shape: { r: [20.2, 20.6, -34.3, -28.0] } });
    zones.push({ lv: 'B1', no: 9, name: '히든 문 룸 (앰버 2400K)', books: 1000, shape: { r: [rx0, rx1, rz0, rz1] } });
  }
  zones.push({ lv: 'B1', no: 0, name: '계단 벽체 (비움)', shape: { r: [-0.1, 4.05, -35.6, -31.0] }, clear: true });

  function setState(s) {
    state.tabOpen = s === 'tabOpen';
    for (const m of movers) {
      if (m.kind === 'tab') { m.g.rotation.y = m.rot0 + (state.tabOpen ? -Math.PI / 2 : 0); m.lb.visible = state.tabOpen; m.g.position.x += 0; }
      else m.g.rotation.y = state.tabOpen ? -1.2 : 0;
    }
  }
  return { zones, setState, update() {} };
}
