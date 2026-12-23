import puppeteer from 'puppeteer-core';
import os from 'os'; import path from 'path'; import { pathToFileURL } from 'url';
const g = () => os.freemem() / 2 ** 30;
console.log('free', g().toFixed(1)); if (g() < 2.8) { console.log('ABORT low RAM'); process.exit(2); }
let browser, minFree = 99;
setInterval(() => { minFree = Math.min(minFree, g()); if (g() < 1.2) { console.log('LOW RAM stop'); try { browser.process().kill(); } catch {} process.exit(6); } }, 2000).unref();
const url = pathToFileURL(path.resolve('generated/rev1212/doc/상상케이브_컬쳐고멧_3D_10차.html')).href + '?shell=1&cut=f1_ext&mood=day';
browser = await puppeteer.launch({ executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', headless: 'new', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'], protocolTimeout: 300000 });
try {
  const page = await browser.newPage(); page.on('pageerror', (e) => console.log('pageerror:', e.message));
  await page.setViewport({ width: 1600, height: 900, deviceScaleFactor: 1 });
  await page.goto(url, { waitUntil: 'load', timeout: 180000 });
  await page.waitForFunction('window.__ready === true', { timeout: 300000, polling: 500 });
  await page.evaluate(() => {
    const { THREE, scene } = window.__app;
    const M = (c) => new THREE.MeshLambertMaterial({ color: c });
    const red = M(0xd0201a), dark = M(0x8e1410), steel = M(0xc4c8cb), warm = new THREE.MeshBasicMaterial({ color: 0xffe9c8 }), glass = new THREE.MeshLambertMaterial({ color: 0xcfe6ee, transparent: true, opacity: 0.45 });
    const box = (x0, x1, y0, y1, Y0, Y1, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, Y1 - Y0, y1 - y0), m); o.position.set((x0 + x1) / 2, (Y0 + Y1) / 2, -(y0 + y1) / 2); scene.add(o); };
    // 우물: x 2.3-15.3, y 14.1-17.5 → 격자 20 x 5 칸. 모델 천장이 평평해 천장 바로 밑 0.16 에 격자를 단다
    const X0 = 2.3, X1 = 15.3, Y0 = 14.1, Y1 = 17.5, nx = 20, ny = 5;
    box(X0, X1, Y0, Y1, 3.47, 3.49, warm);
    for (let i = 0; i <= nx; i++) { const x = X0 + (X1 - X0) * i / nx; box(x - 0.06, x + 0.06, Y0, Y1, 3.28, 3.47, red); }
    for (let j = 0; j <= ny; j++) { const y = Y0 + (Y1 - Y0) * j / ny; box(X0, X1, y - 0.06, y + 0.06, 3.28, 3.47, red); }
    // 바: 13.65 x 2.4 (x 2.75-16.4, y 14.6-17.0), 둥근 모서리 — 스틸 바 + 메뉴 띠 + 빨간 기둥 둘
    const cream = M(0xf3ead8);
    const rr = (P, x0, x1, y0, y1, r) => { P.moveTo(x0 + r, y0); P.lineTo(x1 - r, y0); P.absarc(x1 - r, y0 + r, r, -Math.PI / 2, 0, false); P.lineTo(x1, y1 - r); P.absarc(x1 - r, y1 - r, r, 0, Math.PI / 2, false); P.lineTo(x0 + r, y1); P.absarc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI, false); P.lineTo(x0, y0 + r); P.absarc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5, false); return P; };
    const slab = (o, i, Ya, Yb, m) => { const S = rr(new THREE.Shape(), ...o); if (i) S.holes.push(rr(new THREE.Path(), ...i)); const g3 = new THREE.ExtrudeGeometry(S, { depth: Yb - Ya, bevelEnabled: false, curveSegments: 24 }); const q = new THREE.Mesh(g3, m); q.rotation.x = -Math.PI / 2; q.position.y = Ya; scene.add(q); };
    slab([2.83, 16.32, 14.68, 16.92, 1.1], [3.35, 15.8, 15.2, 16.4, 0.58], 0, 0.1, warm);
    slab([2.75, 16.4, 14.6, 17.0, 1.18], [3.35, 15.8, 15.2, 16.4, 0.58], 0.1, 0.82, steel);
    slab([2.75, 16.4, 14.6, 17.0, 1.18], [3.35, 15.8, 15.2, 16.4, 0.58], 0.82, 1.0, red);
    slab([2.7, 16.45, 14.55, 17.05, 1.23], [3.35, 15.8, 15.2, 16.4, 0.58], 1.0, 1.05, steel);
    slab([2.75, 16.4, 14.6, 17.0, 1.18], [2.9, 16.25, 14.75, 16.85, 1.03], 2.45, 3.0, cream);
    for (const Y of [2.43, 2.63, 2.82, 3.0]) slab([2.72, 16.43, 14.57, 17.03, 1.21], [2.9, 16.25, 14.75, 16.85, 1.03], Y, Y + 0.02, dark);
    for (const [x0, x1] of [[7.25, 8.55], [15.05, 16.2]]) { slab([x0, x1, 15.2, 16.4, 0.35], null, 1.05, 3.47, red); for (const Y of [1.4, 1.75, 2.1]) slab([x0 - 0.2, x1 + 0.2, 15.0, 16.6, 0.45], null, Y, Y + 0.03, steel); }
    for (let i = 0; i < 12; i++) { const x = 3.9 + 0.95 * i; const t = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.08, 24), red); t.position.set(x, 0.74, -17.5); scene.add(t); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 12), steel); p.position.set(x, 0.35, -17.5); scene.add(p); const d = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 24), steel); d.position.set(x, 0.01, -17.5); scene.add(d); }
    // 가운데 홀: 계단 난간 앞 부스 세 칸 + 물결 테이블
    box(0.9, 6.3, 26.75, 26.95, 0, 1.45, cream);
    for (const x of [0.9, 2.7, 4.5, 6.3]) box(x - 0.06, x + 0.06, 25.35, 26.75, 0, 1.05, red);
    for (let i = 0; i < 3; i++) { const x = 0.9 + 1.8 * i; box(x + 0.06, x + 0.5, 25.35, 26.75, 0.15, 0.45, red); box(x + 1.3, x + 1.74, 25.35, 26.75, 0.15, 0.45, red); box(x + 0.6, x + 1.2, 25.55, 26.65, 0.71, 0.75, red); box(x + 0.87, x + 0.93, 26.0, 26.1, 0, 0.71, steel); }
    { const pts = []; for (let i = 0; i <= 80; i++) { const t = i / 80; pts.push([3.2 + 10.4 * t, 22.6 + 1.0 * Math.sin(t * Math.PI * 3)]); }
      const S = new THREE.Shape(); const nrm = (i) => { const p = pts[Math.max(0, i - 1)], q = pts[Math.min(80, i + 1)]; const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy); return [-dy / L * 0.36, dx / L * 0.36]; };
      pts.forEach((p, i) => { const k = nrm(i); i ? S.lineTo(p[0] + k[0], p[1] + k[1]) : S.moveTo(p[0] + k[0], p[1] + k[1]); }); for (let i = 80; i >= 0; i--) { const k = nrm(i); S.lineTo(pts[i][0] - k[0], pts[i][1] - k[1]); }
      const q = new THREE.Mesh(new THREE.ExtrudeGeometry(S, { depth: 0.04, bevelEnabled: false }), red); q.rotation.x = -Math.PI / 2; q.position.y = 0.71; scene.add(q);
      for (const i of [6, 22, 40, 58, 74]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.71, 12), steel); l.position.set(pts[i][0], 0.355, -pts[i][1]); scene.add(l); } }
    // 남쪽 유리 앞 얇은 창가 카운터
    box(0.6, 17.2, 11.75, 12.15, 0.72, 0.76, steel);
  });
  const frames = async (n) => { const f0 = await page.evaluate(() => window.__app.frames); await page.waitForFunction((t) => window.__app.frames >= t, { timeout: 240000, polling: 200 }, f0 + n); };
  for (const [n, c] of [['south', { pos: [14.6, 1.6, -6.0], target: [9.6, 1.75, -15.6], fov: 72 }], ['inside', { pos: [14.4, 1.6, -21.6], target: [9.6, 1.75, -15.6], fov: 76 }], ['lounge', { pos: [13.6, 1.65, -19.6], target: [5.2, 1.05, -24.6], fov: 72 }]]) {
    await page.evaluate((k) => window.__app.setCam(k.pos, { target: k.target, fov: k.fov }), c); await frames(4);
    await page.screenshot({ path: `generated/rev1212/3d/bar13_${n}.png` }); console.log('saved', n);
  }
} finally { try { await browser.close(); } catch {} console.log('minFree', minFree.toFixed(1)); }
