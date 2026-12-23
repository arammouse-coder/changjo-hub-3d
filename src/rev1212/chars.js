// rev1212 — 서울 공식 캐릭터 「해치 & 소울프렌즈」: 해치 · 현무(Moo) · 백호(Hou) + 창틀 뒤 빼꼼 컷아웃 판
// 기준: work/rev1212/official/ (가이드라인 V1.1) — p12 앉아 파란 책 읽는 해치(이 자세 그대로) · p143 조형물 4 면(등 · 날개 · 꼬리)
//       · p07 얼굴 · p08 턴어라운드 · p17 백호 턴어라운드 · p23 현무 턴어라운드 · p24 현무 책 읽는 자세.
//       가이드라인이 변형을 금하므로 공식 생김새 · 색만 따른다. 글 묘사는 work/rev1212/finish-r14.json 의 characters.
// 로컬 좌표: 얼굴 = −X, 위 = +Y, 캐릭터 자기 왼쪽 = +Z · 오른쪽 = −Z. y = 0 이 바닥에 닿는 밑면.
//   makeHaechi: s = 1 일 때 앉은키 3.0 m (머리 돌기 끝까지), 바닥 자리 1.95 m 안.  makeFriend = 현무 0.56 m.  makeTiger = 백호 0.55 m.
// 몸은 한 덩어리 곡면(blob), 얼굴 · 배 · 무늬는 그 곡면에 살짝 띄운 조각(decal · ribbon) — 겹쳐 깜박이지 않는다.
// 팔 · 꼬리 · 돌기의 띠는 같은 스윕 면을 색만 나눠 칠한다(경계는 공식 그림처럼 조금 들쭉날쭉).
import * as THREE from 'three';
import { std, boxUV } from './kit.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const TAU = Math.PI * 2, DEG = Math.PI / 180;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// 공식 색 (해치: PANTONE 2037C · 3582C, 민트 R90 G163 B180 을 렌더처럼 조금 초록 쪽으로)
const HECHI = { pink: 0xeb94bf, mark: 0xe272ab, teal: 0x57a8a6, cream: 0xebe3d6, wing: 0xd64a7c, nose: 0xd8323c, bell: 0x4f8a80, book: 0x7d9dcf, bookLabel: 0xa9c0e3 };
const MOO = { green: 0x58b260, belly: 0xd3ead2, mouth: 0x2c6e3a, shell: 0x555a70, rim: 0x8b8782, dash: 0xa9a59e, book: 0xdd5a2c };
const HOU = { white: 0xf3f1f4, stripe: 0x8b9de0, lav: 0x8f86d6, ear: 0xdcd9f3, belt: 0x1f1f22 };
const EYE_BROWN = 0x4a2620;

// ── 재질: 짧은 털 느낌 = 작은 노이즈(색 얼룩 + bump). DataTexture 라 DOM 없이도 만들어진다 ──
let furBase = null;
function furTex(tile) {
  if (!furBase) {
    const n = 128, col = new Uint8Array(n * n * 4), bmp = new Uint8Array(n * n * 4);
    let s = 20261213; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    const grid = (c) => { const a = new Float32Array(c * c); for (let i = 0; i < a.length; i++) a[i] = rnd(); return a; };
    const samp = (gr, c, u, v) => {
      const fx = u * c, fy = v * c, x0 = Math.floor(fx), y0 = Math.floor(fy); let tx = fx - x0, ty = fy - y0; tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty);
      const X0 = x0 % c, X1 = (X0 + 1) % c, Y0 = y0 % c, Y1 = (Y0 + 1) % c;
      return (gr[Y0 * c + X0] * (1 - tx) + gr[Y0 * c + X1] * tx) * (1 - ty) + (gr[Y1 * c + X0] * (1 - tx) + gr[Y1 * c + X1] * tx) * ty;
    };
    const g1 = grid(5), g2 = grid(13), g3 = grid(37);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const u = x / n, v = y / n, k = samp(g1, 5, u, v) * 0.3 + samp(g2, 13, u, v) * 0.4 + samp(g3, 37, u, v) * 0.3, sp = rnd(), i = (y * n + x) * 4;
      const a = clamp((0.88 + k * 0.12 + (sp - 0.5) * 0.05) * 255, 0, 255), b = clamp((k * 0.7 + sp * 0.3) * 255, 0, 255);
      col[i] = col[i + 1] = col[i + 2] = a; col[i + 3] = 255; bmp[i] = bmp[i + 1] = bmp[i + 2] = b; bmp[i + 3] = 255;
    }
    const mk = (d, srgb) => {
      const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4;
      if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t;
    };
    furBase = { map: mk(col, true), bump: mk(bmp, false) };
  }
  const rep = (t) => { const c = t.clone(); c.repeat.set(1 / tile, 1 / tile); c.needsUpdate = true; return c; };
  return { map: rep(furBase.map), bump: rep(furBase.bump) };
}
const MATS = new Map(), TEX = new Map();
function fur(name, color, tile = 0.16) { // 털 (형상 UV = 미터 단위 상자 투영). bumpScale = 털 결 높이(m)
  const key = name + color + tile;
  if (!MATS.has(key)) {
    if (!TEX.has(tile)) TEX.set(tile, furTex(tile));
    const t = TEX.get(tile), m = new THREE.MeshStandardMaterial({ color, roughness: 1, metalness: 0, map: t.map, bumpMap: t.bump, bumpScale: tile * 0.025 });
    m.name = name; MATS.set(key, m);
  }
  return MATS.get(key);
}
const hard = (color, roughness) => std(color, { roughness }); // 눈 · 코 · 책 · 점토 같은 매끈한 것

// ── 조각 모으기: 재질마다 한 메시로 합친다 ──
function mergeGeos(list) {
  let nv = 0, ni = 0;
  for (const g of list) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), idx = new (nv > 65535 ? Uint32Array : Uint16Array)(ni);
  let vo = 0, io = 0;
  for (const g of list) {
    const n = g.attributes.position.count;
    pos.set(g.attributes.position.array.subarray(0, n * 3), vo * 3); nor.set(g.attributes.normal.array.subarray(0, n * 3), vo * 3);
    if (g.index) { const a = g.index.array; for (let i = 0; i < a.length; i++) idx[io++] = a[i] + vo; } else for (let i = 0; i < n; i++) idx[io++] = vo + i;
    vo += n;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setIndex(new THREE.BufferAttribute(idx, 1));
  return geo;
}
export const charDebug = { keepParts: false }; // 검사 스크립트용: 부위별 형상을 userData.partGeos 에 남긴다
function collector(group) {
  const buckets = new Map(), boxes = {};
  const put = (mat, geo, label) => {
    if (!geo.attributes.normal) geo.computeVertexNormals();
    if (!buckets.has(mat)) buckets.set(mat, []);
    buckets.get(mat).push(geo);
    if (charDebug.keepParts && label) { const pg = group.userData.partGeos || (group.userData.partGeos = {}); (pg[label] || (pg[label] = [])).push(geo); }
    if (label) { geo.computeBoundingBox(); (boxes[label] = boxes[label] || new THREE.Box3()).union(geo.boundingBox); }
    return geo;
  };
  const done = () => {
    for (const [mat, list] of buckets) {
      const geo = mergeGeos(list); boxUV(geo);
      const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; m.name = mat.name || 'part'; group.add(m);
    }
    group.userData.parts = Object.fromEntries(Object.entries(boxes).map(([k, b]) => [k, { min: b.min.toArray(), max: b.max.toArray() }])); // 부위별 상자 (로컬, s 곱하기 전)
    return group;
  };
  return { put, done };
}
const gridGeo = (pos, idx, nor) => {
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
  if (nor) geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); else geo.computeVertexNormals();
  return geo;
};

// ── 몸통 곡면: 높이 y 마다 [y, 반폭 W, 앞 깊이 F, 뒤 깊이 B]. 단면 = 앞뒤 반타원 둘, 위아래는 superellipse 로 닫는다 ──
//   P(th, y): th = 0 이 정면(−X), +th 가 자기 왼쪽(+Z). N = 바깥 법선.
function blob({ y0 = 0, y1, keys, bot = [0.3, 2.6], top = [0.5, 2.6], cx = 0 }) {
  const val = (y, j) => {
    let i = 0; while (i < keys.length - 2 && y > keys[i + 1][0]) i++;
    const a = keys[Math.max(0, i - 1)], b = keys[i], c = keys[i + 1], d = keys[Math.min(keys.length - 1, i + 2)], h = c[0] - b[0];
    const t = clamp((y - b[0]) / h, 0, 1), m1 = (c[j] - a[j]) / (c[0] - a[0]) * h, m2 = (d[j] - b[j]) / (d[0] - b[0]) * h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * b[j] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * c[j] + (t3 - t2) * m2;
  };
  const capf = (y) => {
    let k = 1;
    if (y < y0 + bot[0]) k *= Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, (y0 + bot[0] - y) / bot[0]), bot[1])), 1 / bot[1]);
    if (y > y1 - top[0]) k *= Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, (y - (y1 - top[0])) / top[0]), top[1])), 1 / top[1]);
    return k;
  };
  const dim = (y) => { const k = capf(y); return { W: val(y, 1) * k, F: val(y, 2) * k, B: val(y, 3) * k }; };
  const P = (th, y, out = new THREE.Vector3()) => {
    y = clamp(y, y0, y1);
    const k = capf(y), c = Math.cos(th), s = Math.sin(th);
    return out.set(cx - c * val(y, c > 0 ? 2 : 3) * k, y, s * val(y, 1) * k);
  };
  const N = (th, y) => {
    const e = 2e-3, m = Math.min(4e-3, (y1 - y0) * 0.02), yy = clamp(y, y0 + m, y1 - m), ey = Math.min(e, m * 0.5);
    return P(th + e, yy).sub(P(th - e, yy)).cross(P(th, yy + ey).sub(P(th, yy - ey))).normalize();
  };
  const geo = (nu, nm, nc) => {
    const ys = [], ya = y0 + bot[0], yb = y1 - top[0], pos = [], nor = [], idx = [], p = new THREE.Vector3();
    for (let i = 0; i <= nc; i++) ys.push(y0 + bot[0] * (1 - Math.pow(Math.cos(i / nc * Math.PI / 2), 2 / bot[1])));
    for (let i = 1; i < nm; i++) ys.push(ya + (yb - ya) * i / nm);
    for (let i = 0; i <= nc; i++) ys.push(yb + top[0] * Math.pow(Math.sin(i / nc * Math.PI / 2), 2 / top[1]));
    ys.forEach((y, j) => {
      for (let i = 0; i < nu; i++) {
        const th = i / nu * TAU; P(th, y, p); pos.push(p.x, p.y, p.z);
        const n = j === 0 ? V(0, -1, 0) : j === ys.length - 1 ? V(0, 1, 0) : N(th, y); nor.push(n.x, n.y, n.z);
      }
    });
    for (let j = 0; j < ys.length - 1; j++) for (let i = 0; i < nu; i++) { const a = j * nu + i, b = j * nu + (i + 1) % nu, c = a + nu, d = b + nu; idx.push(a, b, c, b, d, c); }
    return gridGeo(pos, idx, nor);
  };
  const thOf = (z, y) => Math.asin(clamp(z / dim(y).W, -1, 1)); // 정면에서 옆으로 z 만큼 떨어진 자리의 각
  const metric = (th, y) => { const e = 2e-3; return [P(th + e, y).distanceTo(P(th - e, y)) / (2 * e), P(th, y + e).distanceTo(P(th, y - e)) / (2 * e)]; }; // 곡면 위 1 rad · 1 m(y) 의 실제 길이
  return { P, N, geo, dim, thOf, metric };
}

// 곡면 위에 붙는 둥근 조각 (배 · 눈). hw · hh = 곡면을 따라 잰 반폭 · 반높이(m), n = 2 타원 · 4 둥근 네모, nb = 아래 절반의 n (아치 꼴)
//   가운데는 puff 만큼 뜨고 가장자리는 sink 만큼 몸 안으로 들어가 틈이 없다.
function decal(S, th0, y0, hw, hh, { n = 2, nb = n, puff = 0.012, sink = 0.006, rot = 0, rings = 5, segs = 24 } = {}) {
  const [su, sv] = S.metric(th0, y0), pos = [], idx = [], cr = Math.cos(rot), sr = Math.sin(rot);
  const at = (a, b, h) => { const th = th0 + (a * cr - b * sr) / su, y = y0 + (a * sr + b * cr) / sv, p = S.P(th, y), nn = S.N(th, y); pos.push(p.x + nn.x * h, p.y + nn.y * h, p.z + nn.z * h); };
  at(0, 0, puff);
  for (let r = 1; r <= rings; r++) {
    const rho = r / rings, h = (puff + sink) * (1 - Math.pow(rho, 5)) - sink;
    for (let i = 0; i < segs; i++) { const ph = i / segs * TAU, c = Math.cos(ph), s = Math.sin(ph), m = s < 0 ? nb : n, k = Math.pow(Math.pow(Math.abs(c), m) + Math.pow(Math.abs(s), m), -1 / m); at(rho * k * hw * c, rho * k * hh * s, h); }
  }
  for (let i = 0; i < segs; i++) idx.push(0, 1 + i, 1 + (i + 1) % segs);
  for (let r = 0; r < rings - 1; r++) for (let i = 0; i < segs; i++) { const a = 1 + r * segs + i, b = 1 + r * segs + (i + 1) % segs, c = a + segs, d = b + segs; idx.push(a, c, b, b, c, d); }
  return gridGeo(pos, idx);
}

// 곡면 위에 놓는 띠 (입선 · 문양 · 줄무늬 · 허리띠). path(t) → [u, v] (blob: [th, y] · limb: [phi, 줄 번호]), w = 반폭(m)
function ribbon(S, path, w, { thick = 0.006, n = 16, m = 4, sink = 0.003, taper = 0.25 } = {}) {
  const C = [], NN = [], pos = [], idx = [];
  for (let i = 0; i <= n; i++) { const [u, v] = path(i / n); C.push(S.P(u, v).clone()); NN.push(S.N(u, v)); }
  for (let i = 0; i <= n; i++) {
    const t = i / n, T = C[Math.min(n, i + 1)].clone().sub(C[Math.max(0, i - 1)]).normalize(), nn = NN[i], side = nn.clone().cross(T).normalize();
    const ww = (typeof w === 'function' ? w(t) : w) * Math.sqrt(clamp(Math.min(t, 1 - t) / taper, 0, 1));
    for (let k = 0; k <= m; k++) { const a = k / m * Math.PI, o = ww * Math.cos(a), h = thick * Math.sin(a) - sink; pos.push(C[i].x + side.x * o + nn.x * h, C[i].y + side.y * o + nn.y * h, C[i].z + side.z * o + nn.z * h); }
  }
  for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) { const a = i * (m + 1) + k, b = a + m + 1, c = a + 1, d = b + 1; idx.push(a, c, b, b, c, d); }
  return gridGeo(pos, idx);
}

// 팔 · 다리 · 꼬리 · 돌기: 가운데 선(pts)을 따라 반지름 rad(t) 로 쓸어 만든 관. capB = 끝을 둥글게 닫음 (flatB < 1 이면 납작한 끝)
//   parts(put, cuts, mats, label, jag): t 경계에서 색을 나눈다. jag = 경계를 들쭉날쭉하게 하는 정도(줄 수).
function limb(pts, rad, { nT = 16, nR = 12, capA = false, capB = true, flatB = 1, nC = 4 } = {}) {
  const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.5), rows = [], fr = [];
  let n = null;
  for (let i = 0; i <= nT; i++) {
    const t = i / nT, c = curve.getPointAt(t), T = curve.getTangentAt(t).normalize();
    if (!n) n = Math.abs(T.y) < 0.9 ? V(0, 1, 0) : V(1, 0, 0);
    n = n.clone().addScaledVector(T, -n.dot(T)).normalize();
    fr.push({ c, T, n, b: T.clone().cross(n), r: rad(t), pole: 0 });
  }
  const capRow = (f, k, sgn, flat) => { const a = k / nC * Math.PI / 2; return { c: f.c.clone().addScaledVector(f.T, sgn * f.r * flat * Math.sin(a)), T: f.T, n: f.n, b: f.b, r: k === nC ? 0 : f.r * Math.cos(a), pole: k === nC ? sgn : 0 }; };
  if (capA) for (let k = nC; k >= 1; k--) rows.push(capRow(fr[0], k, -1, 1));
  rows.push(...fr);
  if (capB) for (let k = 1; k <= nC; k++) rows.push(capRow(fr[nT], k, 1, flatB));
  const off = capA ? nC : 0, R = rows.length;
  const pt = (i, k) => { const q = rows[i], ph = k / nR * TAU; return q.c.clone().addScaledVector(q.n, q.r * Math.cos(ph)).addScaledVector(q.b, q.r * Math.sin(ph)); };
  const pos = [], nor = [];
  for (let i = 0; i < R; i++) for (let k = 0; k < nR; k++) {
    const p = pt(i, k); pos.push(p.x, p.y, p.z);
    let nn;
    if (rows[i].pole) nn = rows[i].T.clone().multiplyScalar(rows[i].pole);
    else {
      nn = pt(i, (k + 1) % nR).sub(pt(i, (k + nR - 1) % nR)).cross(pt(Math.min(R - 1, i + 1), k).sub(pt(Math.max(0, i - 1), k)));
      if (nn.lengthSq() < 1e-14) nn = p.clone().sub(rows[i].c);
      nn.normalize();
    }
    nor.push(nn.x, nn.y, nn.z);
  }
  const parts = (put, cuts, mats, label, jag = 0) => {
    const lists = new Map();
    for (let i = 0; i < R - 1; i++) for (let k = 0; k < nR; k++) {
      const main = i >= off && i < off + nT, tm = clamp((i + 0.5 - off) / nT, -0.01, 1.01) + (main ? jag * ((((k * 7 + 3) % 5) - 2) / 2) / nT : 0);
      let j = 0; while (j < cuts.length && tm > cuts[j]) j++;
      const a = i * nR + k, b = i * nR + (k + 1) % nR, c = a + nR, d = b + nR;
      if (!lists.has(mats[j])) lists.set(mats[j], []);
      lists.get(mats[j]).push(a, b, c, b, d, c);
    }
    for (const [m, idx] of lists) put(m, gridGeo(pos, idx, nor), label);
  };
  // 띠를 얹을 때 쓰는 곡면 (phi = 둘레 각, f = 줄 번호(소수))
  const P = (phi, f) => {
    const i = clamp(Math.floor(f), 0, R - 2), u = clamp(f - i, 0, 1), A = rows[i], B = rows[i + 1], r = A.r + (B.r - A.r) * u;
    return A.c.clone().lerp(B.c, u).addScaledVector(A.n.clone().lerp(B.n, u).normalize(), r * Math.cos(phi)).addScaledVector(A.b.clone().lerp(B.b, u).normalize(), r * Math.sin(phi));
  };
  const N = (phi, f) => P(phi + 0.02, f).sub(P(phi - 0.02, f)).cross(P(phi, Math.min(R - 1, f + 0.05)).sub(P(phi, Math.max(0, f - 0.05)))).normalize();
  const phiToward = (f, dir) => { const q = rows[clamp(Math.round(f), 0, R - 1)]; return Math.atan2(dir.dot(q.b), dir.dot(q.n)); };
  return { parts, P, N, phiToward, rowOf: (t) => off + t * nT };
}

const ball = (x, y, z, sx, sy, sz, ws = 18, hs = 12) => new THREE.SphereGeometry(1, ws, hs).scale(sx, sy, sz).translate(x, y, z);
// 둥근 네모 덩어리 (n = 2 타원체 · 4 둥근 상자) — 해치 코 · 현무 발 · 백호 다리
function sbox(hx, hy, hz, n = 4, ws = 16, hs = 10) {
  const g = new THREE.SphereGeometry(1, ws, hs), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), m = Math.pow(Math.pow(Math.abs(x), n) + Math.pow(Math.abs(y), n) + Math.pow(Math.abs(z), n), -1 / n);
    p.setXYZ(i, x * m * hx, y * m * hy, z * m * hz);
  }
  g.computeVertexNormals(); return g;
}
// 한 방향(d)을 보는 납작한 조각을 놓는 축 (X → d, Y → 위쪽에 가깝게)
const basis = (d, at, up = V(0, 1, 0)) => {
  const X = d.clone().normalize(), Yv = up.clone().addScaledVector(X, -up.dot(X)).normalize(), Z = X.clone().cross(Yv);
  return new THREE.Matrix4().makeBasis(X, Yv, Z).setPosition(at);
};
function root(parent, name, p, ry, s) {
  const g = new THREE.Group(); g.name = name; g.position.set(p.x, p.y, p.z); g.rotation.y = ry; g.scale.setScalar(s); parent.add(g);
  return g;
}
// 펼친 책: 표지가 앞(−X), 쪽이 읽는 이(+X) 쪽. w · h = 한쪽 표지 크기, tilt = 윗변을 앞으로 기울임, open = 한쪽이 접힌 각
function openBook(put, at, w, h, tp, tilt, open, coverM, pageM, labelM) {
  const bm = new THREE.Matrix4().makeTranslation(at.x, at.y, at.z).multiply(new THREE.Matrix4().makeRotationZ(tilt)), tc = Math.max(0.004, w * 0.028);
  for (const k of [-1, 1]) {
    const hm = bm.clone().multiply(new THREE.Matrix4().makeRotationY(k * open));
    put(coverM, new THREE.BoxGeometry(tc, h, w).translate(-tc / 2, 0, k * w / 2).applyMatrix4(hm), 'book');
    put(pageM, new THREE.BoxGeometry(tp, h * 0.935, w * 0.945).translate(tp / 2, 0, k * w * 0.48).applyMatrix4(hm), 'book');
    if (labelM && k > 0) put(labelM, new THREE.BoxGeometry(tc * 0.3, h * 0.15, w * 0.52).translate(-tc * 1.1, h * 0.27, w * 0.55).applyMatrix4(hm), 'book'); // 표지의 밝은 이름표 (자기 왼쪽 면)
  }
  put(coverM, new THREE.BoxGeometry(tc * 2, h, w * 0.11).translate(-tc * 0.3, 0, 0).applyMatrix4(bm), 'book');
}

// ══════════ 해치 (HECHI) ══════════
// 통 모양 큰 몸(머리와 한 덩어리, 위는 살짝 좁아지는 평평한 돔) · 머리 위 돌기 둘(분홍 밑동 + 민트 끝, 기울기가 서로 다름)
// · 이마 구름 문양 · 세운 둥근 네모 흰 눈과 홈 있는 짙은 갈색 눈동자 · 빨간 둥근 네모 코 · 넓은 입선 양 끝에 송곳니 둘씩(가운데는 없음)
// · 가슴의 짙은 청록 금속 방울 · 아치 꼴 크림 배 · 민트 띠 둘씩 두른 팔 · 등 위쪽의 작은 세 갈래 날개 · 등 가운데에서 솟은 줄무늬 꼬리(끝 분홍)
// · 앞으로 뻗은 짧은 다리와 둥근 크림 발바닥 · 파란 책을 방울 아래 가슴 높이에서 펼쳐 듦 (p12 오른쪽 아래)
const hechiBlob = () => blob({
  y1: 2.74, bot: [0.36, 3.0], top: [0.42, 3.4],
  keys: [[0, 0.72, 0.56, 0.58], [0.45, 0.765, 0.60, 0.61], [0.9, 0.765, 0.61, 0.615], [1.4, 0.715, 0.58, 0.60], [1.9, 0.645, 0.53, 0.57], [2.3, 0.585, 0.49, 0.535], [2.74, 0.555, 0.46, 0.50]],
});
function wingShape() { // 세 갈래 날개 (u = 바깥, v = 위)
  const sh = new THREE.Shape();
  sh.moveTo(0, -0.12); sh.quadraticCurveTo(-0.04, 0, 0, 0.10);
  sh.bezierCurveTo(0.20, 0.20, 0.42, 0.20, 0.56, 0.10); sh.quadraticCurveTo(0.60, 0.02, 0.50, 0); sh.lineTo(0.36, 0);
  sh.bezierCurveTo(0.44, 0, 0.52, -0.07, 0.44, -0.11); sh.bezierCurveTo(0.36, -0.13, 0.30, -0.11, 0.28, -0.10);
  sh.bezierCurveTo(0.36, -0.12, 0.38, -0.20, 0.30, -0.21); sh.bezierCurveTo(0.20, -0.23, 0.08, -0.18, 0, -0.12);
  return sh;
}
const HECHI_STUBS = [[-1, 16, 3.0, 0.385], [1, 42, 2.93, 0.40]]; // [쪽, 바깥 기울기°, 끝 높이, 밑동 z] — 자기 오른쪽은 거의 곧게, 왼쪽은 바깥으로 누움 (p08 · p12)
const hechiCurl = (t) => { // 이마 구름 문양 (m): 왼쪽 물결 + 오른쪽 끝에서 말린 고리
  if (t < 0.45) { const u = t / 0.45; return [-0.11 + 0.11 * u, 0.012 * Math.sin(u * TAU)]; }
  const u = (t - 0.45) / 0.55, ph = (-90 + u * 400) * DEG, r = 0.04 - 0.022 * u; return [r * Math.cos(ph), 0.04 + r * Math.sin(ph)];
};
export function makeHaechi(parent, p, ry = 0, s = 1) {
  const g = root(parent, 'Hechi', p, ry, s), { put, done } = collector(g);
  const lo = s < 0.5, D = (n) => Math.max(6, Math.round(n * (lo ? 0.6 : 1)));
  const pink = fur('hechiPink', HECHI.pink), teal = fur('hechiTeal', HECHI.teal), cream = fur('hechiCream', HECHI.cream), wing = fur('hechiWing', HECHI.wing), mark = fur('hechiMark', HECHI.mark);
  const white = hard(0xfbf8f2, 0.5), brown = hard(EYE_BROWN, 0.4), line = hard(0x8c2f3a, 0.7), nose = hard(HECHI.nose, 0.25), dark = hard(0x1d2a28, 0.5);
  const bell = std(HECHI.bell, { roughness: 0.32, metalness: 0.6 });
  const B = hechiBlob();
  put(pink, B.geo(D(72), D(30), D(10)), 'body');
  put(cream, decal(B, 0, 0.96, 0.45, 0.53, { n: 2.2, nb: 5, puff: 0.018, rings: D(8), segs: D(44) }), 'belly'); // 아치 꼴 배

  // 눈: 옅은 테 → 흰 둥근 네모 → 짙은 갈색 눈동자(안쪽, 책 쪽으로 조금 아래) → 눈동자 옆 홈
  const EY = 2.38, the = B.thOf(0.206, EY);
  for (const k of [-1, 1]) {
    const th = k * the, tp = th - k * 0.022, yp = EY - 0.012;
    put(mark, decal(B, th, EY, 0.06, 0.102, { n: 4.5, puff: 0.005, sink: 0.004, segs: D(28) }), 'eye');
    put(white, decal(B, th, EY, 0.05, 0.092, { n: 4.5, puff: 0.012, sink: 0.004, segs: D(28) }), 'eye');
    put(brown, decal(B, tp, yp, 0.021, 0.052, { n: 3.5, puff: 0.018, sink: 0.004, rings: 3, segs: D(18) }), 'eye');
    put(white, decal(B, tp - 0.03, yp + 0.016, 0.009, 0.011, { n: 4, puff: 0.022, sink: 0.004, rings: 2, segs: 10 }), 'eye');
  }
  put(nose, sbox(0.075, 0.07, 0.105, 3.2, D(20), D(14)).translate(-(B.dim(2.31).F + 0.02), 2.31, 0), 'nose'); // 빨간 둥근 네모 코
  // 입선 + 양 끝 송곳니 둘씩 (바깥 것이 크다)
  const TM = B.thOf(0.445, 2.15), mouthY = (th) => 2.135 + 0.06 * Math.pow(th / TM, 2);
  put(line, ribbon(B, (t) => { const th = (2 * t - 1) * TM; return [th, mouthY(th)]; }, 0.011, { thick: 0.007, n: D(30), taper: 0.08 }), 'mouth');
  for (const [z, r, h] of [[-0.41, 0.046, 0.08], [-0.275, 0.03, 0.052], [0.275, 0.03, 0.052], [0.41, 0.046, 0.08]]) {
    const th = B.thOf(z, 2.15), y = mouthY(th) + 0.012 - h / 2, pp = B.P(th, y), nn = B.N(th, y);
    put(white, new THREE.ConeGeometry(r, h, 10).rotateX(Math.PI).scale(1, 1, 0.5).rotateY(Math.atan2(nn.x, nn.z)).translate(pp.x + nn.x * 0.004, y, pp.z + nn.z * 0.004), 'fang');
  }
  { // 이마 구름 문양 · 옆구리 비늘 (몸보다 조금 짙은 분홍)
    const t0 = 0.07, y0 = 2.6, [su, sv] = B.metric(t0, y0);
    put(mark, ribbon(B, (t) => { const [a, b] = hechiCurl(t); return [t0 + a / su, y0 + b / sv]; }, 0.009, { thick: 0.007, n: D(36), taper: 0.08 }), 'emblem');
    for (const k of [-1, 1]) for (let j = 0; j < 3; j++) put(mark, ribbon(B, (t) => { const u = 2 * t - 1; return [k * (64 * DEG + u * 0.1), 0.8 + j * 0.11 + 0.03 * u * u]; }, 0.016, { thick: 0.006, n: D(10), taper: 0.5 }), 'scale');
  }
  // 머리 돌기: 분홍 밑동 + 민트 끝
  for (const [k, tilt, top, z0] of HECHI_STUBS) {
    const d = V(0, Math.cos(tilt * DEG), k * Math.sin(tilt * DEG)), L = 0.26, r1 = 0.135, c0 = V(0, top - r1 - d.y * L, k * z0);
    limb([c0, c0.clone().addScaledVector(d, L)], (t) => 0.118 + (r1 - 0.118) * t, { nT: D(10), nR: D(16), nC: D(5) }).parts(put, [0.48], [pink, teal], 'stub', 0.8);
  }
  // 날개: 등 위쪽 양옆의 작은 세 갈래 (도톰한 펠트)
  for (const k of [-1, 1]) {
    const wg = new THREE.ExtrudeGeometry(wingShape(), { depth: 0.05, bevelEnabled: true, bevelThickness: 0.028, bevelSize: 0.022, bevelSegments: lo ? 2 : 3, curveSegments: D(8) });
    wg.translate(0, 0, -0.025).scale(0.8, 0.8, 0.9).rotateZ(18 * DEG);
    const U = V(Math.sin(12 * DEG), 0, k * Math.cos(12 * DEG)), Yv = V(0, 1, 0);
    wg.applyMatrix4(new THREE.Matrix4().makeBasis(U, Yv, U.clone().cross(Yv)).setPosition(0.30, 1.98, k * 0.47));
    put(wing, wg, 'wing');
  }
  { // 가슴 방울: 짙은 청록 금속 공 + 작은 구멍
    const r = 0.118, bx = -(B.dim(1.82).F + 0.07);
    put(bell, ball(bx, 1.82, 0, r, r, r, D(24), D(16)), 'bell');
    put(dark, ball(bx - r * 0.74, 1.82 - r * 0.6, -r * 0.3, 0.016, 0.016, 0.016, 8, 6), 'bell');
  }
  // 팔: 어깨에서 바깥으로 내려와 앞으로 — 민트 띠 둘, 둥근 손이 책 양옆을 잡는다
  for (const k of [-1, 1]) {
    const hand = V(-0.60, 1.19, k * 0.585);
    limb([V(0, 1.66, k * 0.60), V(-0.16, 1.36, k * 0.795), V(-0.46, 1.2, k * 0.67), hand], (t) => 0.15 + 0.012 * Math.sin(Math.PI * t), { nT: D(24), nR: D(16), capB: false })
      .parts(put, [0.2, 0.42, 0.56, 0.78], [pink, teal, pink, teal, pink], 'arm', 0.9);
    put(pink, ball(hand.x, hand.y, hand.z, 0.2, 0.19, 0.2, D(18), D(12)), 'hand');
  }
  // 다리: 앞으로 뻗은 짧고 굵은 다리 + 둥근 크림 발바닥
  for (const k of [-1, 1]) {
    const hip = V(-0.2, 0.335, k * 0.42), foot = V(-0.72, 0.325, k * 0.54), d = foot.clone().sub(hip).normalize();
    limb([hip, foot], (t) => 0.3 + 0.02 * t, { nT: D(8), nR: D(20), flatB: 0.5, nC: D(5) }).parts(put, [], [pink], 'leg');
    put(cream, ball(0, 0, 0, 0.03, 0.185, 0.175, D(20), D(10)).applyMatrix4(basis(d, foot.clone().addScaledVector(d, 0.32 * 0.5 - 0.012))), 'sole');
  }
  // 꼬리: 등 가운데 밑에서 나와 등을 따라 곧게 솟는다 — 민트 띠 셋, 끝은 분홍 (1.95 m 자리에 들도록 등에 붙여 세움)
  limb([V(0.42, 0.21, 0), V(0.7, 0.19, 0), V(0.785, 0.42, 0), V(0.775, 0.9, 0), V(0.76, 1.35, 0), V(0.785, 1.72, 0)], (t) => 0.165 - 0.03 * t, { nT: D(32), nR: D(16), nC: D(5) })
    .parts(put, [0.2, 0.33, 0.46, 0.59, 0.7, 0.82], [pink, teal, pink, teal, pink, teal, pink], 'tail', 0.9);
  // 파란 책: 방울 아래 가슴 높이
  openBook(put, V(-0.80, 1.22, 0), 0.56, 0.62, 0.06, 0.3, 26 * DEG, hard(HECHI.book, 0.7), hard(0xfbf9f3, 0.85), hard(HECHI.bookLabel, 0.7));
  return done();
}

// ══════════ 현무 (MOO) — makeFriend ══════════
// 길쭉한 초록 통 몸(목이 긴 한 덩어리, 점토 같은 매끈한 면) · 정수리의 흰 작은 뿔 · 작은 갈색 점 눈 · 얼굴을 가로지르는 입선과
// 양 끝의 길고 흰 엄니 · 아랫배의 연한 타원 · 짧은 팔과 둥근 발 · 등 아래쪽의 짙은 청회색 등딱지(회색 테 + 방사 무늬)
// · p24 의 앉아 주황빛 빨간 책을 읽는 자세
const mooBlob = () => blob({
  y1: 0.528, bot: [0.05, 2.6], top: [0.085, 2.4],
  keys: [[0, 0.08, 0.075, 0.075], [0.1, 0.09, 0.082, 0.08], [0.2, 0.084, 0.076, 0.074], [0.3, 0.074, 0.068, 0.068], [0.4, 0.08, 0.074, 0.072], [0.528, 0.084, 0.078, 0.076]],
});
export function makeFriend(parent, p, ry = 0, s = 1) {
  const g = root(parent, 'Moo', p, ry, s), { put, done } = collector(g);
  const green = hard(MOO.green, 0.8), belly = hard(MOO.belly, 0.85), white = hard(0xf6f4ee, 0.6), brown = hard(EYE_BROWN, 0.4), mouth = hard(MOO.mouth, 0.8);
  const B = mooBlob();
  put(green, B.geo(40, 22, 7), 'body');
  put(belly, decal(B, 0, 0.105, 0.04, 0.032, { puff: 0.003, sink: 0.002, rings: 4, segs: 20 }), 'belly');
  put(mouth, ribbon(B, (t) => { const u = 2 * t - 1; return [u * 82 * DEG, 0.405 + 0.008 * u * u]; }, 0.0032, { thick: 0.003, n: 28, taper: 0.06, sink: 0.0015 }), 'mouth');
  put(white, new THREE.ConeGeometry(0.023, 0.044, 14).translate(0.004, 0.56 - 0.022, 0), 'spike'); // 정수리 뿔 (끝 = 0.56)
  const the = B.thOf(0.029, 0.437);
  for (const k of [-1, 1]) {
    put(brown, decal(B, k * the, 0.437, 0.0058, 0.0095, { puff: 0.003, sink: 0.002, rings: 3, segs: 12 }), 'eye');
    { // 엄니: 입 끝에서 아래로 길게
      const th = k * 52 * DEG, y = 0.407 - 0.0275, pp = B.P(th, y), nn = B.N(th, y);
      put(white, new THREE.ConeGeometry(0.0095, 0.055, 10).rotateX(Math.PI).scale(1, 1, 0.55).rotateY(Math.atan2(nn.x, nn.z)).translate(pp.x + nn.x * 0.002, y, pp.z + nn.z * 0.002), 'fang');
    }
    limb([V(0, 0.2, k * 0.07), V(-0.045, 0.18, k * 0.092), V(-0.072, 0.168, k * 0.09)], () => 0.021, { nT: 8, nR: 10, capB: false }).parts(put, [], [green], 'arm');
    put(green, ball(-0.075, 0.168, k * 0.09, 0.028, 0.026, 0.028, 14, 10), 'hand');
    put(green, sbox(0.04, 0.036, 0.033, 3.5, 14, 10).translate(-0.085, 0.036, k * 0.039), 'foot'); // 앞으로 내민 둥근 발
  }
  { // 등딱지: 회색 테 원판 + 짙은 청회색 돔 + 밝은 방사 줄 6
    const cy = 0.125, x0 = B.dim(cy).B + 0.012;
    put(hard(MOO.rim, 0.7), new THREE.CylinderGeometry(0.105, 0.105, 0.022, 32).rotateZ(Math.PI / 2).translate(x0, cy, 0), 'shell');
    put(hard(MOO.shell, 0.55), ball(x0 + 0.008, cy, 0, 0.042, 0.088, 0.088, 20, 12), 'shell');
    for (let i = 0; i < 6; i++) { const a = (i * 60 + 30) * DEG, r = 0.052; put(hard(MOO.dash, 0.7), new THREE.BoxGeometry(0.01, 0.032, 0.009).rotateX(a).translate(x0 + 0.008 + 0.042 * Math.sqrt(1 - Math.pow(r / 0.088, 2)) - 0.002, cy + r * Math.cos(a), r * Math.sin(a)), 'shell'); }
  }
  openBook(put, V(-0.105, 0.205, 0), 0.105, 0.078, 0.012, 0.35, 28 * DEG, hard(MOO.book, 0.7), hard(0xfbf9f3, 0.85), null);
  return done();
}

// ══════════ 백호 (HOU) — makeTiger ══════════
// 흰 복슬 털 · 몸보다 큰 넓적한 머리와 둥근 두 귀 · 이마의 연보라 구름 낙서 · 크고 흰 반달 눈(바깥이 올라감, 윗선 연보라)과 작은 갈색 눈동자
// · 가는 연보라 미소선과 한쪽 끝의 작은 송곳니 · 볼 양옆 연보라빛 파란 줄 둘씩 · 검은 띠(앞매듭) · 뒤로 올린 굵은 꼬리의 파란 줄
// · p17 턴어라운드의 차분한 정면 서 있는 자세
const houHead = () => blob({
  y0: 0.2, y1: 0.515, bot: [0.13, 2.6], top: [0.13, 2.8],
  keys: [[0.2, 0.19, 0.175, 0.175], [0.3, 0.197, 0.18, 0.18], [0.42, 0.19, 0.165, 0.18], [0.515, 0.18, 0.155, 0.175]],
});
const houSwirl = (t) => { // 이마 낙서 (m): 고리 셋, 가운데가 크다
  const ph = -Math.PI + 6 * Math.PI * t, d = 0.011 * (1 + 0.3 * Math.exp(-Math.pow((ph - TAU) / 2, 2)));
  return [0.0037 * (ph - TAU) - d * Math.sin(ph), d * Math.cos(ph) * 0.9];
};
export function makeTiger(parent, p, ry = 0, s = 1) {
  const g = root(parent, 'Hou', p, ry, s), { put, done } = collector(g);
  const T = 0.05, white = fur('houWhite', HOU.white, T), blue = fur('houStripe', HOU.stripe, T), lav = hard(HOU.lav, 0.8), earIn = fur('houEar', HOU.ear, T);
  const eyeW = hard(0xffffff, 0.25), brown = hard(EYE_BROWN, 0.4), belt = hard(HOU.belt, 0.9), tooth = hard(0xfbf8f2, 0.5);
  const H = houHead(), B = blob({ y0: 0.035, y1: 0.25, bot: [0.05, 2.5], top: [0.05, 2.2], keys: [[0.035, 0.125, 0.1, 0.1], [0.12, 0.135, 0.108, 0.105], [0.25, 0.115, 0.095, 0.095]] });
  put(white, H.geo(44, 8, 9), 'head'); put(white, B.geo(32, 6, 5), 'body');
  // 얼굴
  const EY = 0.40, the = H.thOf(0.096, EY), [su, sv] = H.metric(the, EY);
  for (const k of [-1, 1]) {
    const rot = k * 0.28, cr = Math.cos(rot), sr = Math.sin(rot);
    put(eyeW, decal(H, k * the, EY, 0.07, 0.05, { n: 2.6, puff: 0.016, sink: 0.004, rot, rings: 5, segs: 28 }), 'eye');
    put(lav, ribbon(H, (t) => { const ph = (15 + 150 * t) * DEG, a = 0.073 * Math.cos(ph), b = 0.053 * Math.sin(ph); return [k * the + (a * cr - b * sr) / su, EY + (a * sr + b * cr) / sv]; }, 0.003, { thick: 0.004, n: 18, taper: 0.2, sink: 0.001 }), 'eye'); // 눈 윗선
    put(brown, decal(H, k * H.thOf(0.067, 0.381), 0.381, 0.008, 0.02, { puff: 0.022, sink: 0.002, rings: 3, segs: 12 }), 'eye');
    put(white, ball(0.01, 0.484, k * 0.1, 0.045, 0.066, 0.068, 16, 12), 'ear');
    put(earIn, ball(-0.03, 0.49, k * 0.1, 0.012, 0.03, 0.032, 12, 8), 'ear');
    for (let j = 0; j < 2; j++) put(blue, ribbon(H, (t) => [k * (58 + 34 * t) * DEG, 0.297 + j * 0.054], 0.013, { thick: 0.004, n: 10, taper: 0.35, sink: 0.002 }), 'stripe'); // 볼 줄 둘
    put(white, sbox(0.05, 0.04, 0.052, 3.2, 14, 10).translate(-0.004, 0.04, k * 0.066), 'leg');
    const A = limb([V(0, 0.19, k * 0.105), V(-0.004, 0.15, k * 0.15), V(-0.008, 0.1, k * 0.168)], (t) => 0.038 + 0.006 * t, { nT: 8, nR: 12 });
    A.parts(put, [], [white], 'arm');
    { const f = A.rowOf(0.45), ph = A.phiToward(f, V(0.3, 0.2, k)); put(blue, ribbon(A, (t) => [ph + (t - 0.5), f], 0.01, { thick: 0.004, n: 6, taper: 0.4, sink: 0.002 }), 'stripe'); }
  }
  { const y0 = 0.434, [fu, fv] = H.metric(0, y0); put(lav, ribbon(H, (t) => { const [a, b] = houSwirl(t); return [a / fu, y0 + b / fv]; }, 0.0028, { thick: 0.003, n: 60, taper: 0.05, sink: 0.001 }), 'swirl'); }
  const TM = H.thOf(0.108, 0.29), mouthY = (th) => 0.284 + 0.022 * Math.pow(th / TM, 2);
  put(lav, ribbon(H, (t) => { const th = (2 * t - 1) * TM; return [th, mouthY(th)]; }, 0.003, { thick: 0.003, n: 24, taper: 0.1, sink: 0.001 }), 'mouth');
  { const th = H.thOf(0.086, 0.29), y = mouthY(th) - 0.008, pp = H.P(th, y), nn = H.N(th, y); put(tooth, new THREE.ConeGeometry(0.008, 0.02, 8).rotateX(Math.PI).scale(1, 1, 0.6).rotateY(Math.atan2(nn.x, nn.z)).translate(pp.x + nn.x * 0.002, y, pp.z + nn.z * 0.002), 'fang'); } // 자기 왼쪽 끝의 작은 송곳니
  { // 검은 띠 + 앞매듭 + 늘어진 두 끝
    put(belt, ribbon(B, (t) => [t * TAU, 0.1], 0.011, { thick: 0.007, n: 40, taper: 0.002, sink: 0.001 }), 'belt');
    const x0 = -(B.dim(0.1).F + 0.01);
    put(belt, sbox(0.012, 0.014, 0.02, 3, 10, 8).translate(x0 - 0.002, 0.1, 0), 'belt');
    for (const k of [-1, 1]) limb([V(x0, 0.095, k * 0.008), V(x0 - 0.004, 0.07, k * 0.028), V(x0 - 0.002, 0.052, k * 0.036)], () => 0.0075, { nT: 5, nR: 8, nC: 2 }).parts(put, [], [belt], 'belt');
  }
  { // 꼬리: 등 아래에서 뒤로 나와 위로 — 양옆에 파란 줄 넷
    const L = limb([V(0.07, 0.1, 0), V(0.19, 0.075, 0), V(0.295, 0.13, 0), V(0.34, 0.235, 0)], (t) => 0.042 + 0.008 * Math.sin(Math.PI * t), { nT: 16, nR: 14, nC: 4 });
    L.parts(put, [], [white], 'tail');
    for (const k of [-1, 1]) for (let j = 0; j < 4; j++) { const f = L.rowOf(0.32 + j * 0.17), ph = L.phiToward(f, V(0, 0, k)); put(blue, ribbon(L, (t) => [ph + (t - 0.5) * 1.5, f], 0.012, { thick: 0.004, n: 8, taper: 0.35, sink: 0.002 }), 'stripe'); }
  }
  return done();
}

// ══════════ 창틀 뒤에서 빼꼼 — 납작한 컷아웃 판 ══════════
// makePeek(parent, who, {x, y, z}, ry, s, flip) — who = 'haechi' | 'moo' | 'hou'
// 판은 로컬 XY 평면(앞면 +Z), 18 mm 합판 + 굵은 검은 외곽선 3 cm + 단색 면. 로컬 x = 0 이 창틀 안쪽 모서리 선이고 얼굴은 +x 로 나온다.
// 한쪽 손이 x = 0 선에 걸쳐 창틀을 잡고(y = 0 이 손 중심), s = 1 일 때 얼굴 높이 0.6 m. flip = true 면 좌우를 뒤집는다(얼굴이 −x 로).
// 생김새 · 비례는 위 3D 와 같은 공식 치수에서 뽑는다.
const sup2 = (cx, cy, hw, hh, n = 2, seg = 36, rot = 0) => {
  const o = [], cr = Math.cos(rot), sr = Math.sin(rot);
  for (let i = 0; i < seg; i++) { const ph = i / seg * TAU, c = Math.cos(ph), s = Math.sin(ph), k = Math.pow(Math.pow(Math.abs(c), n) + Math.pow(Math.abs(s), n), -1 / n), a = k * hw * c, b = k * hh * s; o.push([cx + a * cr - b * sr, cy + a * sr + b * cr]); }
  return o;
};
const cap2 = (ax, ay, bx, by, ra, rb = ra, seg = 10) => { // a → b 캡슐
  const ang = Math.atan2(by - ay, bx - ax), o = [];
  for (let i = 0; i <= seg; i++) { const q = ang - Math.PI / 2 + i / seg * Math.PI; o.push([bx + rb * Math.cos(q), by + rb * Math.sin(q)]); }
  for (let i = 0; i <= seg; i++) { const q = ang + Math.PI / 2 + i / seg * Math.PI; o.push([ax + ra * Math.cos(q), ay + ra * Math.sin(q)]); }
  return o;
};
const clipX = (pts) => { // x ≥ 0 만 남긴다 (창틀 선에서 자름)
  const o = [];
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], ia = a[0] >= 0, ib = b[0] >= 0; if (ia) o.push(a); if (ia !== ib) o.push([0, a[1] + (b[1] - a[1]) * a[0] / (a[0] - b[0])]); }
  return o;
};
const off2 = (src, d) => { // 다각형을 바깥으로 d 만큼 넓힌다 (겹친 점은 먼저 뺀다)
  const pts = src.filter((q, i) => { const r = src[(i + src.length - 1) % src.length]; return Math.hypot(q[0] - r[0], q[1] - r[1]) > 1e-6; });
  let ar = 0; const n = pts.length;
  pts.forEach((q, i) => { const r = pts[(i + 1) % n]; ar += q[0] * r[1] - r[0] * q[1]; });
  const sg = ar >= 0 ? 1 : -1;
  return pts.map((b, i) => {
    const a = pts[(i + n - 1) % n], c = pts[(i + 1) % n]; let ux = b[0] - a[0], uy = b[1] - a[1], vx = c[0] - b[0], vy = c[1] - b[1];
    const lu = Math.hypot(ux, uy) || 1, lv = Math.hypot(vx, vy) || 1; ux /= lu; uy /= lu; vx /= lv; vy /= lv;
    let nx = (uy + vy) * sg, ny = -(ux + vx) * sg; const nl = Math.hypot(nx, ny);
    if (nl < 1e-9) { nx = uy * sg; ny = -ux * sg; } else { nx /= nl; ny /= nl; }
    const cs = Math.max(0.4, (nx * uy - ny * ux) * sg);
    return [b[0] + nx * d / cs, b[1] + ny * d / cs];
  });
};
function lineGeo(path, w, z) { // 굵기 2w 의 선 (자기와 겹쳐도 된다)
  const pos = [], idx = [], nor = [], n = path.length;
  path.forEach((q, i) => { const a = path[Math.max(0, i - 1)], b = path[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * w, ny = dx / l * w; pos.push(q[0] - nx, q[1] - ny, z, q[0] + nx, q[1] + ny, z); nor.push(0, 0, 1, 0, 0, 1); });
  for (let i = 0; i < n - 1; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  return gridGeo(pos, idx, nor);
}
const profile2 = (S, ya, yb, X, Y, n = 30) => { // 곡면 반폭으로 그린 정면 윤곽 (모델 y: ya..yb)
  const R = [], L = [];
  for (let i = 0; i <= n; i++) { const y = ya + (yb - ya) * (0.5 - 0.5 * Math.cos(Math.PI * i / n)), W = S.dim(y).W; R.push([X(W), Y(y)]); L.push([X(-W), Y(y)]); }
  return R.concat(L.reverse());
};
export function makePeek(parent, who, p, ry = 0, s = 1, flip = false) {
  const g = root(parent, 'Peek_' + who, p, ry, s), { put, done } = collector(g), sg = flip ? -1 : 1;
  const ink = hard(0x141414, 0.6), paint = (c) => hard(c, 0.8), OUT = 0.03, E = 0.0008;
  const shapeOf = (pts) => new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x * sg, y)));
  const flat = (pts, mat, z) => { if (pts.length > 2) put(mat, new THREE.ShapeGeometry(shapeOf(pts)).translate(0, 0, z), 'paint'); };
  const slab = (pts, z0, z1) => { if (pts.length > 2) put(ink, new THREE.ExtrudeGeometry(shapeOf(pts), { depth: z1 - z0, bevelEnabled: false }).translate(0, 0, z0), 'board'); };
  // 판 한 장: 3 cm 넓힌 검은 꼴을 z0 → zf 로 세우고 앞면에 단색. cut = 창틀 선(x = 0)에서 자름(그 변에는 외곽선 없음)
  const piece = (pts, mat, zf, z0 = 0, cut = true) => { const c = (q) => (cut ? clipX(q) : q); slab(c(off2(pts, OUT)), z0, zf - E); flat(c(pts), mat, zf); };
  const inked = (pts, mat, z, w = 0.007) => { flat(clipX(off2(pts, w)), ink, z); flat(clipX(pts), mat, z + E / 2); }; // 가는 먹선 두른 작은 면
  const stroke = (path, w, mat, z) => put(mat, lineGeo(path.map(([x, y]) => [x * sg, y]), w, z), 'paint');
  const Z1 = 0.0188, Z2 = 0.0204, Z3 = 0.022, Z4 = 0.0228, Z5 = 0.0236, Z6 = 0.0244; // 뒤 조각 → 머리 → 얼굴 요소 순서
  const handPlate = (hw, hh, mat) => piece(sup2(0, 0, hw, hh, 2.4), mat, 0.044, 0.026, false); // 창틀을 잡은 손 (머리판 앞, x = 0 에 걸침)

  if (who === 'haechi' || who === 'hechi') {
    const B = hechiBlob(), k = 0.6 / 0.74, xc = 0.10, X = (z) => xc + k * z, Y = (y) => 0.07 + k * (y - 2.0);
    const pink = paint(HECHI.pink), teal = paint(HECHI.teal);
    { // 날개 (자기 왼쪽) — 머리 뒤
      const c = Math.cos(18 * DEG), sn = Math.sin(18 * DEG);
      piece(wingShape().getPoints(6).map((q) => [X(0.47 + 0.8 * (q.x * c - q.y * sn)), Y(1.98 + 0.8 * (q.x * sn + q.y * c))]), paint(HECHI.wing), Z1);
    }
    { // 머리 돌기 (자기 왼쪽: 바깥으로 누운 쪽)
      const [, tilt, top, z0] = HECHI_STUBS[1], dz = Math.sin(tilt * DEG), dy = Math.cos(tilt * DEG), L = 0.26, r1 = 0.135, by = top - r1 - dy * L;
      const A = [X(z0), Y(by)], T = [X(z0 + dz * L), Y(by + dy * L)], M = [A[0] + (T[0] - A[0]) * 0.5, A[1] + (T[1] - A[1]) * 0.5];
      piece(cap2(A[0], A[1], T[0], T[1], 0.118 * k, r1 * k), pink, Z2 - E);
      flat(clipX(cap2(M[0], M[1], T[0], T[1], 0.127 * k, r1 * k)), teal, Z2);
    }
    piece(profile2(B, 1.64, 2.74, X, Y), pink, Z3);
    // 얼굴 (자기 왼쪽 눈 · 코 · 입 반쪽과 송곳니 둘 · 구름 문양)
    const ex = X(0.206), ey = Y(2.38);
    inked(sup2(ex, ey, 0.05 * k, 0.092 * k, 4.5), paint(0xfbf8f2), Z4);
    flat(sup2(ex - 0.013 * k, ey - 0.012 * k, 0.021 * k, 0.052 * k, 3.5, 24), paint(EYE_BROWN), Z5);
    flat(sup2(ex - 0.031 * k, ey + 0.004 * k, 0.009 * k, 0.011 * k, 4, 12), paint(0xfbf8f2), Z6);
    inked(sup2(X(0), Y(2.31), 0.105 * k, 0.07 * k, 3.2), paint(HECHI.nose), Z4);
    const mY = (z) => Y(2.135 + 0.06 * Math.pow(z / 0.445, 2)), mp = [];
    for (let i = 0; i <= 20; i++) { const z = -xc / k + (0.445 + xc / k) * i / 20; mp.push([X(z), mY(z)]); }
    stroke(mp, 0.006, ink, Z4);
    for (const [z, r, h] of [[0.275, 0.03, 0.052], [0.41, 0.046, 0.08]]) inked([[X(z) - r * k, mY(z) + 0.008], [X(z) + r * k, mY(z) + 0.008], [X(z), mY(z) + 0.008 - h * k]], paint(0xfbf8f2), Z5, 0.006);
    { const cp = []; for (let i = 0; i <= 36; i++) { const [a, b] = hechiCurl(i / 36); cp.push([X(0.05 + a), Y(2.6 + b)]); } stroke(cp.filter((q) => q[0] >= 0), 0.007, paint(HECHI.mark), Z4); }
    handPlate(0.15, 0.13, pink);
  } else if (who === 'moo') {
    const B = mooBlob(), k = 0.6 / 0.198, xc = 0.06, X = (z) => xc + k * z, Y = (y) => 0.06 + k * (y - 0.33);
    const green = paint(MOO.green), white = paint(0xf6f4ee);
    const horn = [[X(-0.0235), Y(0.512)], [X(0.0235), Y(0.512)], [X(0.006), Y(0.555)], [X(0.0005), Y(0.558)], [X(-0.004), Y(0.555)]]; // 정수리 뿔
    slab(clipX(off2(horn, OUT)), 0, Z2);
    piece(profile2(B, 0.245, 0.528, X, Y), green, Z3);
    inked(horn, white, Z4, 0.006); // 흰 면은 머리 앞에 얹어 작아도 읽히게
    flat(sup2(X(0.029), Y(0.437), 0.0058 * k, 0.0095 * k, 2, 20), paint(EYE_BROWN), Z4);
    const my = Y(0.405), mp = []; for (let i = 0; i <= 12; i++) { const x = (X(0.086)) * i / 12; mp.push([x, my + 0.02 * Math.pow(x / X(0.086), 3)]); }
    stroke(mp, 0.006, ink, Z4);
    { const fx = X(0.064); inked([[fx - 0.028, my + 0.004], [fx + 0.028, my + 0.004], [fx + 0.012, my - 0.13], [fx + 0.004, my - 0.162], [fx - 0.006, my - 0.13]], white, Z5, 0.006); } // 긴 엄니
    handPlate(0.085, 0.08, green);
  } else {
    const H = houHead(), k = 0.6 / 0.307, xc = 0.07, X = (z) => xc + k * z, Y = (y) => 0.10 + k * (y - 0.206);
    const white = paint(HOU.white), blue = paint(HOU.stripe), lav = paint(HOU.lav);
    piece([[xc - 0.26, -0.21], [xc + 0.25, -0.21], [xc + 0.265, -0.08], [xc + 0.25, 0.1], [xc + 0.2, 0.17], [xc - 0.26, 0.17]], white, Z1); // 몸
    { const by = Y(0.1), h = 0.011 * k; flat(clipX([[xc - 0.27, by - h], [xc + 0.262, by - h], [xc + 0.262, by + h], [xc - 0.27, by + h]]), ink, Z1 + E / 2); } // 검은 띠
    piece(sup2(X(0.1), Y(0.484), 0.068 * k, 0.066 * k), white, Z2 - E); // 귀 (자기 왼쪽)
    flat(clipX(sup2(X(0.1), Y(0.488), 0.03 * k, 0.03 * k)), paint(HOU.ear), Z2);
    piece(profile2(H, 0.2, 0.515, X, Y), white, Z3);
    inked(sup2(X(0.096), Y(0.4), 0.07 * k, 0.05 * k, 2.6, 36, 0.28), paint(0xffffff), Z4);
    flat(sup2(X(0.067), Y(0.381), 0.008 * k, 0.02 * k, 2, 20), paint(EYE_BROWN), Z5);
    { const sp = []; for (let i = 0; i <= 60; i++) { const [a, b] = houSwirl(i / 60); sp.push([X(a), Y(0.434 + b)]); } stroke(sp.filter((q) => q[0] >= 0), 0.005, lav, Z4); }
    const mY = (z) => Y(0.284 + 0.022 * Math.pow(z / 0.108, 2)), mp = [];
    for (let i = 0; i <= 16; i++) { const z = -xc / k + (0.108 + xc / k) * i / 16; mp.push([X(z), mY(z)]); }
    stroke(mp, 0.005, lav, Z4);
    inked([[X(0.086) - 0.014, mY(0.086) + 0.004], [X(0.086) + 0.014, mY(0.086) + 0.004], [X(0.086), mY(0.086) - 0.03]], paint(0xfbf8f2), Z5, 0.005);
    for (const y of [0.349, 0.295]) flat(clipX(sup2(X(0.158), Y(y), 0.03 * k, 0.013 * k, 3, 24)), blue, Z4); // 볼 줄 둘
    handPlate(0.09, 0.085, white);
  }
  return done();
}
