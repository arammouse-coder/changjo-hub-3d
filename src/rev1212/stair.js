// rev1212 — 계단실 (검토 10차)
//   난간은 실제 그대로 철망 · 색은 통창에 붙인 투명 컬러 필름에서 들어온다 (창살 칸마다 한 색)
//   바닥에는 1F 홀 → B1 방석 마당까지 이어지는 길잡이 띠 (디딤판 · 챌판을 타고 내려온다)
import * as THREE from 'three';

const c3 = (h) => { const c = new THREE.Color(h); return new THREE.Vector3(c.r, c.g, c.b); };
// 서쪽 유리 x −0.65 · 북쪽 유리 y 36.10. [창살 a, 창살 b, 필름 윗선(1F 바닥 기준 m), 색] — 윗선을 칸마다 달리해 나무와 하늘은 그대로 보인다
const WEST = [[27.2, 29.1, 2.35, 0xe0218a], [29.1, 31.1, 1.25, 0xf0502a], [31.1, 33.5, 2.35, 0xf79a1e], [33.5, 36.05, 0.7, 0xf7cf1d]];
const NORTH = [[-0.6, 1.7, 0.7, 0xf7cf1d], [3.9, 5.9, 2.35, 0x7a45c4], [5.9, 7.8, 1.25, 0x16a6b8]];
const ZB = -5.36;

export function buildStair(scene, info) {
  const g = new THREE.Group(); g.name = 'stairArt'; info.groups.StairGroup.add(g);
  // ── 필름: 유리 안쪽 면 ──
  const film = (h) => new THREE.MeshBasicMaterial({ color: h, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false });
  const pane = (w, h, mat, x, y, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.y = ry; m.renderOrder = 3; g.add(m); };
  for (const [a, b, t, c] of WEST) pane(b - a - 0.07, t - ZB, film(c), -0.6, (t + ZB) / 2, -(a + b) / 2, Math.PI / 2);
  for (const [a, b, t, c] of NORTH) pane(b - a - 0.07, t - ZB, film(c), (a + b) / 2, (t + ZB) / 2, -36.05, 0);

  // ── 필름을 지난 햇빛: 바닥 · 벽의 각 점에서 해 쪽으로 되짚어, 만나는 창 칸의 색을 얹는다 (계단참에 가리면 없음) ──
  const sun = new THREE.Vector3(-1, 0.62, 0.22).normalize();
  const sky = new THREE.Vector3(0.12, 0.75, -1).normalize();  // 북쪽 창 — 하늘빛이라 옅게
  const U = { uSun: { value: sun }, uSky: { value: sky }, uW: { value: WEST.map(([a, b, t]) => new THREE.Vector3(a, b, t)) }, uWc: { value: WEST.map((q) => c3(q[3])) }, uN: { value: NORTH.map(([a, b, t]) => new THREE.Vector3(a, b, t)) }, uNc: { value: NORTH.map((q) => c3(q[3])) } };
  const glsl = `
varying vec3 vWP; uniform vec3 uSun, uSky; uniform vec3 uW[4], uWc[4], uN[3], uNc[3];
float shut(vec3 p, vec3 d, float z, vec4 r){ if (p.y > z - 0.02 || d.y < 1e-4) return 1.0; vec3 q = p + d * ((z - p.y) / d.y); return (q.x > r.x && q.x < r.y && -q.z > r.z && -q.z < r.w) ? 0.0 : 1.0; }
float open3(vec3 p, vec3 d){ return shut(p, d, -3.95, vec4(-0.1, 4.07, 31.04, 35.64)) * shut(p, d, -2.6, vec4(-0.1, 4.07, 27.54, 31.29)) * shut(p, d, -1.25, vec4(3.85, 7.9, 27.54, 35.64)); }
vec3 stained(vec3 p, vec3 n){
  if (p.x > 8.6 || p.y < -5.6 || p.y > 3.4 || -p.z < 26.9) return vec3(0.0);
  vec3 s = vec3(0.0); float bar = 0.035;
  { float t = (-0.6 - p.x) / uSun.x; vec3 q = p + uSun * t; float y = -q.z, k = max(dot(n, uSun), 0.0) * open3(p + n * 0.01, uSun);
    if (t > 0.0) for (int i = 0; i < 4; i++) { float e = smoothstep(0.0, 0.03, y - uW[i].x - bar) * smoothstep(0.0, 0.03, uW[i].y - bar - y); s += uWc[i] * e * smoothstep(0.0, 0.05, uW[i].z - q.y) * k * 2.6; } }
  { float t = (-36.05 - p.z) / uSky.z; vec3 q = p + uSky * t; float k = max(dot(n, uSky), 0.0) * open3(p + n * 0.01, uSky) * exp(-t * 0.1);
    if (t > 0.0) for (int i = 0; i < 3; i++) { float e = smoothstep(0.0, 0.25, q.x - uN[i].x) * smoothstep(0.0, 0.25, uN[i].y - q.x); s += uNc[i] * e * smoothstep(0.0, 0.3, uN[i].z - q.y) * k * 1.9; } }
  return s;
}`;
  const patch = (m) => {
    if (!m || m.userData.stained || m.isMeshBasicMaterial) return; m.userData.stained = true;
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 wp_ = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nwp_ = instanceMatrix * wp_;\n#endif\nvWP = (modelMatrix * wp_).xyz; }');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + glsl).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ vec3 wn_ = normalize(cross(dFdx(vWP), dFdy(vWP))); vec3 st_ = stained(vWP, wn_); totalEmissiveRadiance += diffuseColor.rgb * st_; }');
    };
    m.customProgramCacheKey = () => 'stained'; m.needsUpdate = true;
  };
  const art = new Set(); g.traverse((o) => art.add(o));
  info.groups.StairGroup.traverse((o) => { if (o.isMesh && !art.has(o)) for (const m of [].concat(o.material)) if (!/glass|metal/.test(m.name || '') && !m.transparent) patch(m); });
  info.groups.F1Group.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material)) if (/^S_(wall|concrete)\|F1$/.test(m.name || '')) patch(m); });

  // ── 계단 길잡이 띠 (검토 10차 · 2안): 1F 첫 단 → B1 도착 지점까지만. 곧은 띠 세 줄이 맞붙고, 색 블록의 앞머리가 내려가는 쪽을 가리킨다 ──
  //   꺾이는 곳은 45° 로 맞댄 모서리, 글자 · 화살표는 평평한 계단참에만. 디딤판과 챌판을 그대로 타고 내려간다
  const PTS = [[7.7, 34.5], [4.75, 34.5], [4.75, 28.7], [1.0, 28.7], [1.0, 30.35], [3.0, 30.35], [3.0, 34.5], [9.6, 34.5]], LW = 0.23, HW = LW * 1.5, CAP = 0.42, ds = 0.02, LIFT = 0.008;
  const treads = []; info.groups.StairGroup.updateMatrixWorld(true);
  info.groups.StairGroup.traverse((o) => { if (o.isMesh && !art.has(o) && o.parent.name !== 'stairGuard' && ![].concat(o.material).some((m) => /glass|metal/.test(m.name || '') || m.transparent)) treads.push(o); });
  const rc = new THREE.Raycaster(), dn = new THREE.Vector3(0, -1, 0), o3 = new THREE.Vector3();
  const seg = [], corner = []; let S0 = 0;
  for (let i = 1; i < PTS.length; i++) { const p = PTS[i - 1], q = PTS[i], L = Math.hypot(q[0] - p[0], q[1] - p[1]), d = [(q[0] - p[0]) / L, (q[1] - p[1]) / L]; seg.push({ p, d, n: [-d[1], d[0]], L, s: S0 }); S0 += L; if (i < PTS.length - 1) corner.push(S0); }
  for (let i = 0; i < seg.length; i++) { const cr = (u, v) => u[0] * v[1] - u[1] * v[0]; seg[i].k1 = i < seg.length - 1 ? -cr(seg[i].d, seg[i + 1].d) : 0; seg[i].k0 = i ? cr(seg[i - 1].d, seg[i].d) : 0; }   // 모서리: t 끝 = L + k·off
  // 가운데 선의 높이
  const H = []; let h = 0, floorS = null;
  for (const q of seg) for (let k = 0; k < Math.round(q.L / ds); k++) { const s = q.s + k * ds, x = q.p[0] + q.d[0] * k * ds, y = q.p[1] + q.d[1] * k * ds; rc.set(o3.set(x, h + 0.12, -y), dn); rc.far = 0.6; const r = rc.intersectObjects(treads, false)[0]; if (r) h = r.point.y; else if (h < -4.9) h = -5.4; if (h < -5.38 && floorS === null) floorS = s; H.push(h); }
  const END = Math.min(S0 - 0.3, (floorS ?? S0 - 1) + 0.75), hAt = (s) => H[Math.max(0, Math.min(H.length - 1, Math.round(s / ds)))];
  const flat = (p, q) => { for (let s = p; s <= q; s += 0.04) if (Math.abs(hAt(s) - hAt(p)) > 0.01) return false; return true; };
  // 색 블록 그림: 가로 = 걷는 길이, 위 = 걷는 사람의 왼쪽
  const CW = 8192, CH = 256, px = CW / S0, lh = CH / 3, cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; const c = cv.getContext('2d');
  const PAL = [['#1f47d6', '#ffffff'], ['#e4462c', '#ffffff'], ['#f2c400', '#1d1d1b'], ['#f2a0b5', '#1d1d1b'], ['#8fd3bd', '#1d1d1b'], ['#1d1d1b', '#ffffff'], ['#f7f1e2', '#1d1d1b']];
  const LENS = [[1.3, 2.3, 0.8, 1.9, 1.2, 2.5], [0.7, 1.9, 2.6, 1.0, 1.6, 2.1], [1.9, 0.9, 2.4, 1.4, 2.2, 0.8]], ORD = [[0, 3, 5, 1, 4, 2], [2, 1, 6, 0, 3, 4], [4, 5, 2, 3, 1, 0]], WORDS = ['SANGSANG CAVE', 'B1', 'SANGSANG CAVE']; let wi = 0;
  for (let l = 0; l < 3; l++) {
    const B = []; let s = 0, i = 0; while (s < S0) { let e = s + LENS[l][i % 6]; for (const k of corner) if (Math.abs(e - k) < 0.62) e = k + 0.66; B.push([s, Math.min(e, S0 + 1), ORD[l][(i + (i / 6 | 0)) % 6]]); s = e; i++; }
    const y0 = l * lh, tip = lh * 0.5;
    for (const [p, q, k] of [...B].reverse()) { c.fillStyle = PAL[k][0]; c.beginPath(); c.moveTo(p * px - tip, y0); c.lineTo(q * px - tip * 0.5, y0); c.lineTo(q * px + tip * 0.5, y0 + lh / 2); c.lineTo(q * px - tip * 0.5, y0 + lh); c.lineTo(p * px - tip, y0 + lh); c.closePath(); c.fill(); }
    for (const [p, q, k] of B) { // 평평한 구간에만 글자 · 화살표
      const cut = [p + 0.22, ...corner.filter((v) => v > p && v < q).flatMap((v) => [v - 0.4, v + 0.4]), Math.min(q, END) - 0.22]; let best = [0, 0]; for (let j = 0; j < cut.length; j += 2) if (cut[j + 1] - cut[j] > best[1] - best[0] && flat(cut[j], cut[j + 1])) best = [cut[j], cut[j + 1]];
      const w = best[1] - best[0], m = (best[0] + best[1]) / 2 * px, y = y0 + lh / 2; if (w < 0.42) continue;
      c.fillStyle = c.strokeStyle = PAL[k][1]; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 56px Helvetica, Arial, sans-serif';
      const word = WORDS[wi % 3], tw = c.measureText(word).width; if (w * px > tw + 20 && w > 0.9) { c.fillText(word, m, y + 4); wi++; }
      else { const r = Math.min(w * px / 2, 170) - 6; c.lineWidth = 7; c.beginPath(); c.moveTo(m - r, y); c.lineTo(m + r, y); c.moveTo(m + r - 22, y - 20); c.lineTo(m + r, y); c.lineTo(m + r - 22, y + 20); c.stroke(); } }
  }
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 16;
  const pos = [], uv = [], vt = (q, tt, off, y, sx = 0) => { const x = q.p[0] + q.d[0] * (tt + sx) + q.n[0] * off, yy = q.p[1] + q.d[1] * (tt + sx) + q.n[1] * off; return [x, y + LIFT, -yy, (q.s + tt) / S0, 0.5 + off / (2 * HW)]; };
  const tri = (...v) => { for (const p of v) { pos.push(p[0], p[1], p[2]); uv.push(p[3], p[4]); } }, quad = (A, B, C, D) => tri(A, B, C, A, C, D);
  seg.forEach((q, i) => {
    const last = i === seg.length - 1, t0 = i ? CAP : 0, t1 = last ? END - q.s : q.L - CAP;
    if (i) { const hh = hAt(q.s + 0.1); quad(vt(q, q.k0 * -HW, -HW, hh), vt(q, CAP, -HW, hh), vt(q, CAP, HW, hh), vt(q, q.k0 * HW, HW, hh)); }
    if (!last) { const hh = hAt(q.s + q.L - 0.1); quad(vt(q, t1, -HW, hh), vt(q, q.L + q.k1 * -HW, -HW, hh), vt(q, q.L + q.k1 * HW, HW, hh), vt(q, t1, HW, hh)); }
    let st = t0, ph = hAt(q.s + t0);
    for (let k = t0 + ds; k <= t1 + 1e-6; k += ds) { const hh = hAt(q.s + k); if (Math.abs(hh - ph) > 0.02) { quad(vt(q, st, -HW, ph), vt(q, k, -HW, ph, 0.004), vt(q, k, HW, ph, 0.004), vt(q, st, HW, ph)); quad(vt(q, k, -HW, ph, 0.006), vt(q, k, -HW, hh, 0.006), vt(q, k, HW, hh, 0.006), vt(q, k, HW, ph, 0.006)); st = k; ph = hh; } }
    quad(vt(q, st, -HW, ph), vt(q, t1, -HW, ph), vt(q, t1, HW, ph), vt(q, st, HW, ph));
    if (last) [[-1, 0], [0, 0.26], [1, 0.12]].forEach(([l, ex]) => { const o = l * LW, A = t1 - 0.002; quad(vt(q, A, o - LW / 2, ph), vt(q, A + ex, o - LW / 2, ph), vt(q, A + ex, o + LW / 2, ph), vt(q, A, o + LW / 2, ph)); tri(vt(q, A + ex, o - LW / 2, ph), vt(q, A + ex + LW / 2, o, ph), vt(q, A + ex, o + LW / 2, ph)); });   // 화살촉으로 끝난다
  });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals();
  const nm = geo.attributes.normal; for (let i = 0; i < nm.count; i++) if (Math.abs(nm.getY(i)) > 0.5) nm.setXYZ(i, 0, 1, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tx, roughness: 0.8, side: THREE.DoubleSide })); m.receiveShadow = true; g.add(m); patch(m.material);
}
