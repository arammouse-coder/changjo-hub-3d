// rev1212 — 건물 실제 조건 (검토 9차): 허가도면 A-311 · A-446 + SKP
//   1) 서 · 북쪽 창밖은 5.4 m 아래 B1 주출입구 앞 광장(숲속마당)
//   2) 계단실 유리는 B1 바닥 ~ 1F 천장까지 이어짐 — 층 사이 흰 벽 띠 삭제
//   3) 연결계단: 철망 난간(1F 개방부 H 1,300) · 회색 민자 바닥
//   4) 북쪽 창: 통유리 양옆 칸 아래 가로살 780 위의 작은 환기창
import * as THREE from 'three';
import { canvasTex } from './kit.js';

// 세계 좌표(three) 상자 안에 든 삼각형 조각을 도려낸다
function carve(mesh, boxes) {
  mesh.updateMatrixWorld(true);
  const src = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry, pos = src.attributes.position, v = new THREE.Vector3();
  const groups = src.groups.length ? src.groups : [{ start: 0, count: pos.count, materialIndex: 0 }];
  const out = [], outG = []; let hit = false;
  const split = (poly, ax, lim, sgn) => { // sgn 쪽이 안 — [안, 밖]
    const a = [], b = [];
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i], q = poly[(i + 1) % poly.length], dp = (p[ax] - lim) * sgn, dq = (q[ax] - lim) * sgn;
      if (dp >= 0) a.push(p); if (dp <= 0) b.push(p);
      if ((dp > 0 && dq < 0) || (dp < 0 && dq > 0)) { const t = dp / (dp - dq), m = p.map((c, k) => c + (q[k] - c) * t); a.push(m); b.push(m); }
    }
    return [a, b];
  };
  for (const gr of groups) {
    const start = out.length / 3;
    for (let i = gr.start; i < Math.min(pos.count, gr.start + gr.count); i += 3) {
      const tri = [0, 1, 2].map((k) => { v.fromBufferAttribute(pos, i + k).applyMatrix4(mesh.matrixWorld); return [v.x, v.y, v.z]; });
      let polys = [tri];
      for (const [lo, hi] of boxes) {
        const next = [];
        for (const p0 of polys) {
          let p = p0; const kept = [];
          const mn = [0, 1, 2].map((k) => Math.min(...p.map((q) => q[k]))), mx = [0, 1, 2].map((k) => Math.max(...p.map((q) => q[k])));
          if ([0, 1, 2].some((k) => mx[k] <= lo[k] || mn[k] >= hi[k])) { if (![0, 1, 2].every((k) => mx[k] >= lo[k] && mn[k] <= hi[k]) || [0, 1, 2].some((k) => mx[k] < lo[k] + 1e-6 || mn[k] > hi[k] - 1e-6)) { next.push(p); continue; } }
          for (let k = 0; k < 3 && p.length > 2; k++) for (const [lim, s] of [[lo[k], 1], [hi[k], -1]]) { if (p.length < 3) break; const [a, b] = split(p, k, lim, s); if (b.length > 2) kept.push(b); p = a; }
          if (p.length > 2) hit = true;
          next.push(...kept);
        }
        polys = next;
      }
      for (const p of polys) for (let k = 1; k < p.length - 1; k++) { // 도려낸 뒤 남는 머리카락 같은 조각은 버린다
        if (polys.length > 1 || p !== tri) { const A = p[0], B = p[k], C = p[k + 1], u = B.map((c, j) => c - A[j]), w = C.map((c, j) => c - A[j]), e = C.map((c, j) => c - B[j]); const ar = Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]); if (ar / Math.max(Math.hypot(...u), Math.hypot(...w), Math.hypot(...e), 1e-9) < 0.004) continue; }
        out.push(...p[0], ...p[k], ...p[k + 1]);
      }
    }
    outG.push({ start, count: out.length / 3 - start, materialIndex: gr.materialIndex });
  }
  if (!hit) return;
  const inv = mesh.matrixWorld.clone().invert(), geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(out, 3)); geo.applyMatrix4(inv); geo.computeVertexNormals();
  if (src.groups.length) for (const q of outG) geo.addGroup(q.start, q.count, q.materialIndex);
  mesh.geometry = geo;
}

const box3 = (x0, x1, y0, y1, z0, z1) => [[x0, z0, -y1], [x1, z1, -y0]]; // 모델 좌표 → three 최소 · 최대

export function buildSite(scene, info, outside) {
  const G = info.groups;
  // ── 2) 흰 벽 띠 (창호 사이 벽체 · 1F 슬래브 끝단) 도려내기: 계단 보이드의 서쪽 · 북쪽
  const band = [box3(-1.2, -0.02, 27.45, 36.4, -1.47, 0.004), box3(-1.2, 7.72, 35.6, 36.4, -1.47, 0.004)];
  const rails = [box3(-0.3, -0.1, 27.6, 35.5, -0.3, 0.9), box3(-0.3, 7.5, 35.38, 35.6, -0.3, 0.9),  // 벽 띠 위에 있던 난간
    box3(7.6, 7.75, 27.3, 35.6, -0.3, 0.9), box3(-0.3, 7.75, 27.4, 27.53, -0.3, 0.9), box3(7.5, 8.2, 27.3, 33.8, -0.004, 0.9)];                 // 홀 쪽 낮은 난간(0.8) → 1.3 철망으로 새로
  G.F1Group.traverse((o) => {
    if (!o.isMesh || !o.userData.model) return;
    const [x0, x1, y0, y1, z0, z1] = o.userData.model.bbox, names = [].concat(o.material).map((m) => m.name).join();
    if (!/S_(floor|wall|concrete|dark)/.test(names) || z0 > 0.001 || z1 < -1.5 || x0 > 7.72 || x1 < -1.2 || y1 < 27.45 || y0 > 36.4) return;
    if (/_03_기둥|_02_벽체/.test(o.userData.model.path)) return;
    carve(o, band);
  });
  // ── 3) 철망 난간 · 회색 민자 바닥
  const wire = canvasTex(64, 64, (c) => { c.clearRect(0, 0, 64, 64); c.strokeStyle = '#ffffff'; c.lineWidth = 7; for (const k of [0, 32, 64]) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k, 64); c.moveTo(0, k); c.lineTo(64, k); c.stroke(); } });
  wire.wrapS = wire.wrapT = THREE.RepeatWrapping;
  const steel = new THREE.MeshStandardMaterial({ color: 0x44474a, roughness: 0.5, metalness: 0.4 });
  const mesh = new THREE.MeshStandardMaterial({ color: 0x54575a, map: wire, transparent: true, side: THREE.DoubleSide, roughness: 0.6, metalness: 0.3, depthWrite: false });
  const uvWorld = (o) => { // 50 mm 격자
    o.updateMatrixWorld(true); const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()); g.applyMatrix4(o.matrixWorld); g.computeVertexNormals();
    const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) { uv[i * 2] = (Math.abs(n.getX(i)) > 0.5 ? p.getZ(i) : p.getX(i)) / 0.06; uv[i * 2 + 1] = p.getY(i) / 0.06; }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.applyMatrix4(o.matrixWorld.clone().invert()); o.geometry = g;
  };
  const seen = new Set();
  G.StairGroup.traverse((o) => {
    if (!o.isMesh) return;
    const m = o.material; if (Array.isArray(m)) return;
    carve(o, rails);
    if (m.name === 'S_glass|ST') { uvWorld(o); o.material = mesh; return; }
    if (seen.has(m)) return; seen.add(m);
    if (m.name === 'S_metal|ST') { m.color.setHex(0x44474a); m.roughness = 0.5; }
    if (m.name === 'S_wood|ST' || m.name === 'S_floor|ST') { m.color.setHex(0xb7b5b0); m.roughness = 0.8; }
  });
  const g = new THREE.Group(); g.name = 'stairGuard'; G.StairGroup.add(g);
  const bx = (par, x0, x1, y0, y1, z0, z1, mat) => { const o = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, z1 - z0, y1 - y0), mat); o.position.set((x0 + x1) / 2, (z0 + z1) / 2, -(y0 + y1) / 2); o.receiveShadow = true; par.add(o); return o; };
  const guard = (a, b, z, H) => { // 철망 난간 한 줄 (모델 좌표 a → b, 축에 나란)
    const ns = Math.abs(a[0] - b[0]) < 0.01, L = ns ? b[1] - a[1] : b[0] - a[0], n = Math.max(1, Math.round(L / 1.25));
    const at = (t) => (ns ? [a[0], a[1] + t] : [a[0] + t, a[1]]);
    const bar = (t0, t1, z0, z1, w) => { const [x0, y0] = at(t0), [x1, y1] = at(t1); bx(g, ns ? x0 - w : x0, ns ? x0 + w : x1, ns ? y0 : y0 - w, ns ? y1 : y0 + w, z0, z1, steel); };
    bar(0, L, z + H - 0.04, z + H, 0.025); bar(0, L, z + 0.08, z + 0.11, 0.015);
    for (let i = 0; i <= n; i++) { const t = Math.min(L - 0.03, (L * i) / n); bar(Math.max(0, t - 0.02), t + 0.02, z, z + H, 0.018); }
    const pg = new THREE.PlaneGeometry(L, H - 0.15), uv = pg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * L / 0.06, uv.getY(i) * (H - 0.15) / 0.06);
    const o = new THREE.Mesh(pg, mesh); if (ns) o.rotation.y = Math.PI / 2; const [mx, my] = at(L / 2); o.position.set(mx, z + 0.11 + (H - 0.15) / 2, -my); g.add(o);
  };
  guard([7.66, 27.5], [7.66, 33.88], 0, 1.3);     // 홀 쪽 (평대 · 책장 벤치 앞)
  guard([0.5, 27.49], [7.66, 27.49], 0, 1.3);     // 남쪽 (하늘색 서가 뒤)
  guard([3.9, 35.6], [7.4, 35.6], -1.17, 1.1);    // 첫 계단참 북쪽 (벽 띠를 없앤 자리)

  // ── 4) 북쪽 창의 작은 환기창 (도면: 통유리 양옆 칸, 가로살 780 바로 위)
  const alu = new THREE.MeshStandardMaterial({ color: 0x5a5e62, roughness: 0.45, metalness: 0.4 });
  for (const [x0, x1] of [[9.85, 10.5], [13.65, 14.3]]) {
    const z0 = 0.8, z1 = 1.5, y0 = 35.97, y1 = 36.05, w = 0.045;
    for (const [a, b, c, d] of [[x0, x1, z0, z0 + w], [x0, x1, z1 - w, z1], [x0, x0 + w, z0, z1], [x1 - w, x1, z0, z1]]) bx(G.F1Group, a, b, y0, y1, c, d, alu);
    bx(G.F1Group, (x0 + x1) / 2 - 0.06, (x0 + x1) / 2 + 0.06, y0 - 0.03, y0, z0 + 0.008, z0 + 0.03, alu);
  }

  // ── 1) 5.4 m 아래 광장 (숲속마당) — 서쪽 · 북쪽
  const FL = -5.42, P = { x0: -16, x1: -0.7, y0: 19.7, y1: 41, nx: 15.3, ny: 36.15 };
  const lit = (c, e = 0.3) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95, emissive: c, emissiveIntensity: e });
  const pave = canvasTex(256, 256, (c) => { c.fillStyle = '#cbc7be'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#b3aea4'; c.lineWidth = 2; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(0, i * 64); c.lineTo(256, i * 64); c.moveTo(i * 64, 0); c.lineTo(i * 64, 256); c.stroke(); } });
  pave.wrapS = pave.wrapT = THREE.RepeatWrapping;
  const floorM = (w, h) => { const t = pave.clone(); t.repeat.set(w / 2.4, h / 2.4); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.35 }); };
  const flat = (x0, x1, y0, y1, z, m) => bx(outside, x0, x1, y0, y1, z - 0.04, z, m);
  flat(P.x0, P.x1, P.y0, P.y1, FL, floorM(15.3, 21.3)); flat(P.x1, P.nx, P.ny, P.y1, FL, floorM(16, 4.85));
  const brick = lit(0xb59a7c), deck = lit(0xa7886a), wall = lit(0xc9c6bf, 0.25), soil = lit(0x6f7a4c, 0.2);
  flat(-15, -4.6, 28.2, 40.2, FL + 0.02, brick);                                                         // 숲속마당 벽돌 바닥
  for (let i = 0; i < 12; i++) flat(-15, -2.2, 20.9 + i * 0.56, 21.3 + i * 0.56, FL + 0.025, deck);      // 주출입구 앞 줄무늬 바닥
  bx(outside, P.x0 - 0.3, P.x0, P.y0 - 0.3, P.y1 + 0.3, FL, 0.12, wall); bx(outside, P.x0, P.x1, P.y0 - 0.3, P.y0, FL, 0.12, wall); bx(outside, P.x0, P.nx, P.y1, P.y1 + 0.3, FL, 0.12, wall); bx(outside, P.nx, P.nx + 0.3, P.ny, P.y1 + 0.3, FL, 0.12, wall);
  for (const [a, b, c, d] of [[P.x0 - 0.2, P.x0 - 0.16, P.y0, P.y1], [P.x0, P.x1, P.y0 - 0.2, P.y0 - 0.16], [P.x0, P.nx, P.y1 + 0.16, P.y1 + 0.2]]) { // 안전 난간 — 긴 한 줄이면 소프트웨어 렌더에서 벽을 뚫고 비쳐서 1.2 m 씩 나눈다
    const ew = b - a > d - c, L = ew ? b - a : d - c, n = Math.ceil(L / 1.2);
    for (let i = 0; i < n; i++) for (const [z0, z1] of [[1.14, 1.2], [0.6, 0.64]]) { const p = (L * i) / n, q = (L * (i + 1)) / n; bx(outside, ew ? a + p : a, ew ? a + q : b, ew ? c : c + p, ew ? d : c + q, z0, z1, steel); }
  }
  const bark = lit(0x6a5544, 0.15), leaf = [0x5f8a3c, 0x6f9a48, 0x4f7a34].map((c) => lit(c, 0.22)), ico = new THREE.IcosahedronGeometry(1, 2);
  let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const tree = (x, y, H, r) => {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.13, H * 0.62, 10), bark); t.position.set(x, FL + H * 0.31, -y); outside.add(t);
    for (let i = 0; i < 16; i++) { const a = rnd() * 6.283, q = r * Math.sqrt(rnd()) * 0.8, s = r * (0.28 + rnd() * 0.26), o = new THREE.Mesh(ico, leaf[i % 3]); o.position.set(x + q * Math.cos(a), FL + H * (0.55 + rnd() * 0.36), -(y + q * Math.sin(a))); o.scale.set(s, s * 0.72, s); outside.add(o); }
  };
  for (const [x, y, H] of [[-7.2, 38, 7.4], [-12.2, 38, 8], [-7.2, 32.4, 7], [-12.2, 32.4, 7.8]]) { // 네모 화분 벤치 넷 (도면의 숲속마당 네 그루)
    bx(outside, x - 1, x + 1, y - 1, y + 1, FL, FL + 0.45, lit(0xb99a6e, 0.2)); bx(outside, x - 0.75, x + 0.75, y - 0.75, y + 0.75, FL + 0.45, FL + 0.47, soil); tree(x, y, H, 1.9);
  }
  flat(1, 14.5, 39.6, 40.9, FL + 0.25, soil); for (const [x, H] of [[2.2, 6.2], [5.6, 6.8], [9.2, 6.3], [12.6, 6.9]]) tree(x, 40.1, H, 1.5);
}
