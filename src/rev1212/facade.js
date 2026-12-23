// rev1212 — 1F 로비 쪽 입구 외관 (검토 10차 · 2안)
//   벽 전체가 빨간 세로 관 — 차양 밑으로 말려 나온다. 문은 깊게 들어가고, 책을 접시에 올린 진열창 하나, 위에는 칸마다 접혀 튀어나온 라이팅 박스(글자 없음)
//   벽면 x 23.91, 로비는 동쪽. 실제 문틀 · 유리 · 벽은 그대로 두고 로비 쪽으로 330(벽) · 830(머리 위 라이팅 박스) 덧댄다
import * as THREE from 'three';
import { add, box, rbox, cyl, canvasTex, std } from './kit.js';
import { M, rrShape } from './f1-parts.js';

export function buildFacade(g, { cover, pile, lamp, signMat, rbx }) {
  const X0 = 23.91, XW = 24.2, XP = 24.24, Y0 = 27.9, Y1 = 35.0;                 // 실제 벽 · 덧댄 벽 앞면 · 진열창 유리면
  const face = (shape, x, depth, mat, o = {}) => { const e = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 32, ...o }); e.rotateY(Math.PI / 2); return add(g, e, mat, x, 0, 0); };   // (y, h) 꼴 → +x 로 두께
  const plate = (w, h, mat, x, y, hh) => { const m = add(g, new THREE.PlaneGeometry(w, h), mat, x, hh, -y, false); m.rotation.y = Math.PI / 2; return m; };
  const hole = (y0, h0, y1, h1, r) => new THREE.Path(rrShape(y0, h0, y1, h1, r).getPoints(24).reverse());
  const skin = std(0xd9dcde, { roughness: 0.36, metalness: 0.18 }), red = M.red(), steel = M.steelTop(), wal = M.walnut(), cream = M.creamTop(), warm = lamp(0xffd2a0, 1.5);
  const D = [28.58, 30.67], W = [31.95, 0.95, 34.15, 2.3], r = 0.26, HC = 2.7;

  // ── 1. 덧댄 벽 + 빨간 세로 관: 벽 끝에서 끝까지 한 간격. 문 · 진열창 자리만 비우고, 위는 모두 차양 밑으로 말려 나온다 ──
  { const q = new THREE.Shape([[Y0, 0], [D[0] - 0.06, 0], [D[0] - 0.06, 2.51], [D[1] + 0.06, 2.51], [D[1] + 0.06, 0], [Y1, 0], [Y1, 2.78], [Y0, 2.78]].map(([x, y]) => new THREE.Vector2(x, y))); q.holes.push(hole(W[0], W[1], W[2], W[3], r)); face(q, X0 + 0.001, XW - X0, red); }
  const RB = 0.3, XR = XW + 0.03, XE = XW + 0.36, n = 60, step = (Y1 - Y0 - 0.1) / n;
  const ribMat = new THREE.MeshPhysicalMaterial({ color: 0xe0341f, emissive: 0xff3a18, emissiveIntensity: 0.2, roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.15 });
  const tube = (p) => add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p, false, 'centripetal'), 40, 0.05, 12, false), ribMat, 0, 0, 0);
  const top = (y, h0) => { const p = []; if (h0 < HC - RB) for (let i = 0; i <= 4; i++) p.push(new THREE.Vector3(XR, h0 + (HC - RB - h0) * i / 4, -y)); for (let i = 1; i <= 12; i++) { const t = (i / 12) * Math.PI / 2, h = HC - RB + RB * Math.sin(t); if (h > h0) p.push(new THREE.Vector3(XR + RB * (1 - Math.cos(t)), h, -y)); } p.push(new THREE.Vector3(XE, HC, -y)); tube(p); };
  const O = [W[0] - 0.1, W[1] - 0.1, W[2] + 0.1, W[3] + 0.1], OR = r + 0.1;                      // 진열창 테 바깥선
  for (let i = 0; i <= n; i++) { const y = Y0 + 0.05 + i * step;
    if (y > D[0] - 0.09 && y < D[1] + 0.09) { top(y, 2.54); continue; }
    if (y > O[0] && y < O[2]) { const d = Math.max(0, O[0] + OR - y, y - (O[2] - OR)), k = OR - Math.sqrt(Math.max(0, OR * OR - d * d)); tube([0, 1, 2, 3].map((j) => new THREE.Vector3(XR, 0.1 + (O[1] + k - 0.09) * j / 3, -y))); top(y, O[3] - k - 0.01); continue; }
    top(y, 0.1); }
  for (const [p, q] of [[Y0, D[0] - 0.07], [D[1] + 0.07, Y1]]) rbx(X0, p, XW + 0.1, q, 0, 0.1, steel);
  rbx(X0, Y0, XE, Y1, HC + 0.03, 2.8, red);
  // 깊은 문: 스테인리스 안벽 + 따뜻한 빛 줄
  { const q = new THREE.Shape([[D[0] - 0.07, 0], [D[0], 0], [D[0], 2.45], [D[1], 2.45], [D[1], 0], [D[1] + 0.07, 0], [D[1] + 0.07, 2.52], [D[0] - 0.07, 2.52]].map(([x, y]) => new THREE.Vector2(x, y))); face(q, X0 + 0.02, 0.38, steel); }
  for (const y of [D[0] + 0.002, D[1] - 0.014]) rbx(XW - 0.02, y, XW, y + 0.012, 0.05, 2.43, warm);
  rbx(XW - 0.02, D[0], XW, D[1], 2.434, 2.446, warm);

  // ── 2. 문짝: 실제 유리문에 덧붙인 스테인리스 얼굴 + 세로로 긴 알약 창 + 빨간 손잡이 ──
  for (const [a, b, s] of [[28.665, 29.565, 1], [29.685, 30.585, -1]]) {
    const c = (a + b) / 2, leaf = () => { const q = rrShape(a, 0.02, b, 2.36, 0.01); q.holes.push(hole(c - 0.27, 0.5, c + 0.27, 2.12, 0.27)); return q; };
    face(leaf(), 23.868, 0.01, skin); face(leaf(), 23.802, 0.01, M.panel());
    const ring = rrShape(c - 0.305, 0.465, c + 0.305, 2.155, 0.305); ring.holes.push(hole(c - 0.27, 0.5, c + 0.27, 2.12, 0.27)); face(ring, 23.876, 0.018, red); face(ring, 23.79, 0.014, wal);
    rbx(23.745, s > 0 ? b - 0.09 : a + 0.07, 23.765, s > 0 ? b - 0.07 : a + 0.09, 0.82, 1.32, M.charcoal()); for (const h of [0.86, 1.28]) rbx(23.765, s > 0 ? b - 0.086 : a + 0.074, 23.802, s > 0 ? b - 0.074 : a + 0.086, h - 0.006, h + 0.006, M.charcoal());
    const hy = s > 0 ? b - 0.075 : a + 0.075;                                                                       // 손잡이 (가운데 쪽, 800 ~ 1,300)
    add(g, new THREE.CapsuleGeometry(0.019, 0.5, 8, 20), red, 23.94, 1.05, -hy);
    for (const h of [0.85, 1.25]) { const q = cyl(g, 0.009, 0.06, steel, 23.91, h, -hy, 12); q.rotation.z = Math.PI / 2; }
    for (const h of [0.3, 1.2, 2.2]) rbx(23.876, s > 0 ? a - 0.005 : b - 0.155, 23.888, s > 0 ? a + 0.155 : b + 0.005, h - 0.045, h + 0.045, M.chrome());   // 큰 경첩
  }

  // ── 3. 라이팅 박스 띠: 한 칸씩 접혀 튀어나온 부조 — 넓은 면은 크림 빛, 좁은 면은 빨간 빛. 글자 없음 ──
  { const N = 12, m = (Y1 - Y0) / N, B = 24.48, A = 24.74, h0 = 2.8, h1 = 3.42, k = 0.8;
    rbx(X0, Y0, B, Y1, h0, h1, red);
    const lit = (w, stops, e) => signMat(Math.round(w * 600), 372, (x, cw, ch) => { const q = x.createLinearGradient(0, 0, 0, ch); stops.forEach(([t, c2]) => q.addColorStop(t, c2)); x.fillStyle = q; x.fillRect(0, 0, cw, ch); }, e);
    const wide = Math.hypot(k * m, A - B), slim = Math.hypot((1 - k) * m, A - B), wm = lit(wide, [[0, '#ffe6b8'], [0.5, '#fff6e2'], [1, '#ffe6b8']], 0.5), sm = lit(slim, [[0, '#c92a17'], [0.5, '#f04a2c'], [1, '#c92a17']], 0.4);
    for (let i = 0; i < N; i++) { const a = Y0 + i * m, b = a + k * m, c3 = a + m;
      const s = new THREE.Shape([[B, a + 0.008], [A, b], [B, c3 - 0.008]].map(([x, y]) => new THREE.Vector2(x, y))), e = new THREE.ExtrudeGeometry(s, { depth: h1 - h0 - 0.02, bevelEnabled: false }); e.rotateX(-Math.PI / 2); add(g, e, red, 0, h0 + 0.01, 0);
      const pane = (p, q, w, mat) => { const ny = -(q[0] - p[0]) / w, nx = (q[1] - p[1]) / w, o = add(g, new THREE.PlaneGeometry(w - 0.05, h1 - h0 - 0.08), mat, (p[0] + q[0]) / 2 + nx * 0.006, (h0 + h1) / 2, -((p[1] + q[1]) / 2 + ny * 0.006), false); o.rotation.y = Math.atan2(nx, -ny); };
      pane([B, a + 0.008], [A, b], wide, wm); pane([A, b], [B, c3 - 0.008], slim, sm); }
    rbx(B - 0.02, Y0, B + 0.02, Y1, h0 - 0.02, h0 + 0.01, steel); rbx(B - 0.02, Y0, B + 0.02, Y1, h1 - 0.01, h1 + 0.02, steel); }

  // ── 4. 벽에 들어간 진열창: 음식 모형처럼 책을 접시 · 유리 돔에 올린 쇼윈도 ──
  { const s = rrShape(O[0], O[1], O[2], O[3], OR); s.holes.push(hole(W[0], W[1], W[2], W[3], r)); face(s, XW, 0.11, wal, { bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3 }); }
  { const q = rrShape(W[0] - 0.005, W[1] - 0.005, W[2] + 0.005, W[3] + 0.005, r); q.holes.push(hole(W[0] + 0.008, W[1] + 0.008, W[2] - 0.008, W[3] - 0.008, r - 0.008)); face(q, X0 + 0.01, XW - X0 - 0.01, cream); }
  const bk = lamp(0xffdcae, 0.24, 0xe9cfa6); plate(W[2] - W[0] + 0.02, W[3] - W[1] + 0.02, bk, X0 + 0.012, (W[0] + W[2]) / 2, (W[1] + W[3]) / 2);
  const h1 = W[1] + 0.008, h2 = 1.62;
  rbx(X0 + 0.02, W[0] + 0.2, XW - 0.01, W[2] - 0.2, h1, h1 + 0.017, cream); rbx(X0 + 0.02, W[0], XP - 0.05, W[2], h2 - 0.025, h2, cream); rbx(XP - 0.06, W[0] + 0.01, XP - 0.048, W[2] - 0.01, h2 - 0.035, h2 + 0.01, red);
  rbx(XP - 0.08, W[0] + 0.2, XP - 0.065, W[2] - 0.2, h2 - 0.05, h2 - 0.038, warm); rbx(XP - 0.08, W[0] + 0.28, XP - 0.065, W[2] - 0.28, W[3] - 0.03, W[3] - 0.018, warm);
  const ex = X0 + 0.16, dome = new THREE.SphereGeometry(0.125, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2);
  const dish = (y, h, kind, st = 0.05) => {                                                                       // 굽 접시 + 책
    cyl(g, 0.05, 0.01, cream, ex, h + 0.005, -y, 24); cyl(g, 0.014, st, cream, ex, h + st / 2, -y, 14); cyl(g, 0.135, 0.014, cream, ex, h + st + 0.007, -y, 44); const t = h + st + 0.014;
    if (kind === 'dome') { pile(ex, t, y, 2, 0.16, Math.PI / 2 + 0.25); add(g, dome, M.glass(), ex, t + 0.035, -y, false); cyl(g, 0.125, 0.035, M.glass(), ex, t + 0.0175, -y, 36, false); add(g, new THREE.SphereGeometry(0.018, 16, 12), red, ex, t + 0.185, -y); }
    else if (kind === 'cake') { pile(ex, pile(ex, t, y, 3, 0.19, Math.PI / 2 + 0.1), y, 2, 0.14, Math.PI / 2 - 0.35); }
    else cover(ex + 0.02, t, y, 0.19, 0.26, Math.PI / 2, -0.16, { cell: kind, t: 0.026 });
  };
  [['dome', 0.06], [4, 0.03], ['cake', 0.09], [1, 0.03], ['dome', 0.12]].forEach(([k, s], i) => dish(W[0] + 0.3 + i * 0.4, h1 + 0.017, k, s));
  [[13, 0.04], ['cake', 0.04], [5, 0.1], ['dome', 0.04], [11, 0.04]].forEach(([k, s], i) => dish(W[0] + 0.3 + i * 0.4, h2, k, s));

  face(rrShape(W[0], W[1], W[2], W[3], r), XW - 0.02, 0.008, new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.04, transparent: true, opacity: 0.035, depthWrite: false })).castShadow = false;

  // ── 5. 벽등 둘 ──
  const opal = lamp(0xfff1dc, 1.05, 0xf4efe6);
  for (const y of [28.2, 31.04]) { const q = cyl(g, 0.045, 0.03, M.chrome(), XW + 0.09, 1.95, -y, 24); q.rotation.z = Math.PI / 2; rbx(XW + 0.09, y - 0.01, XW + 0.18, y + 0.01, 1.94, 1.96, M.chrome()); add(g, new THREE.SphereGeometry(0.085, 28, 18), opal, XW + 0.21, 1.95, -y, false); }
}

// ═══════ B1 복도 — 천장에서 매단 빛 공 글자 간판 SANGSANG CAVE (검토 10차) ═══════
//   빛나는 공마다 글자 하나, 낱말 사이는 펼친 책. 벽 · 창틀에는 아무것도 붙이지 않는다
export function buildB1Sign(g, { FL, glows, CEIL = 3.3 }) {
  const y0 = 26.62, r = 0.172, p = 0.34, H = 2.62, RAIL = 2.86, Yh = (h) => FL + h, steel = M.chrome(), word = 'SANGSANG_CAVE', len = word.length * p, xs = 13.9 - len / 2 + p / 2, Z = -y0;
  const sg = new THREE.Group(); sg.name = 'b1Sign'; g.add(sg);
  const lit = (tx, e) => { const m = new THREE.MeshPhysicalMaterial({ map: tx, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: e, roughness: 0.55, specularIntensity: 0.3 }); glows.push({ mat: m, base: e, kind: 'lamp' }); return m; };
  const plain = (col, e) => { const m = new THREE.MeshPhysicalMaterial({ color: col, emissive: col, emissiveIntensity: e, roughness: 0.5 }); glows.push({ mat: m, base: e, kind: 'lamp' }); return m; };
  const ball = new THREE.SphereGeometry(r, 48, 32), cache = {};
  const letter = (ch) => cache[ch] || (cache[ch] = lit(canvasTex(1024, 512, (k, w, h) => { const gr = k.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#e9c93a'); gr.addColorStop(0.45, '#ffe873'); gr.addColorStop(1, '#f0cf45'); k.fillStyle = gr; k.fillRect(0, 0, w, h); k.fillStyle = '#17312b'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.font = '800 226px Helvetica, Arial, sans-serif'; for (const u of [0.25, 0.75]) k.fillText(ch, w * u, h / 2 + 12); }), 0.5));
  const hang = (x) => { cyl(sg, 0.012, RAIL - H - r + 0.01, steel, x, Yh((RAIL + H + r) / 2), Z, 12); cyl(sg, 0.024, 0.04, steel, x, Yh(RAIL), Z, 16).rotation.z = Math.PI / 2; };
  [...word].forEach((ch, i) => { const x = xs + i * p;
    if (ch === '_') { hang(x); const bk = new THREE.Group(); bk.position.set(x, Yh(H + 0.01), Z); sg.add(bk); // 펼친 책 (낱말 사이)
      for (const s of [-1, 1]) { const q = box(bk, 0.125, 0.2, 0.014, std(0x1f47d6, { roughness: 0.5 }), s * 0.058, 0, -0.012); q.rotation.y = -s * 0.32; const w = box(bk, 0.112, 0.18, 0.016, plain(0xfff3dc, 0.4), s * 0.056, 0, 0.004); w.rotation.y = -s * 0.32; }
      cyl(sg, 0.012, 0.06, steel, x, Yh(H + r - 0.02), Z, 12); return; }
    hang(x); add(sg, ball, letter(ch), x, Yh(H), Z, false); });
  // 스테인리스 봉 + 천장 줄 넷
  const ra = xs - 0.12, rb = xs + (word.length - 1) * p + 0.12; const rail = cyl(sg, 0.014, rb - ra, steel, (ra + rb) / 2, Yh(RAIL), Z, 16); rail.rotation.z = Math.PI / 2;
  for (const x of [ra + 0.1, ra + (rb - ra) * 0.36, ra + (rb - ra) * 0.68, rb - 0.1]) { cyl(sg, 0.005, CEIL - RAIL, steel, x, Yh((CEIL + RAIL) / 2), Z, 8); cyl(sg, 0.022, 0.03, steel, x, Yh(CEIL - 0.015), Z, 16); }
}
