// 12-16 B1 「겉은 갤러리, 속은 아지트」 밑그림 — 골조(쉘) 위에 도면 천장 + 새 배치 덩어리를 얹어 찍는다
// 실행: 3d-space 에서  node work/rev1212/b1-m25-blockout.mjs [shell]   (shell = 덩어리 없이 골조만)
import puppeteer from 'puppeteer-core';
import os from 'os'; import path from 'path'; import { pathToFileURL } from 'url';
import fs from 'fs';
const SHELL_ONLY = process.argv.includes('shell');
// 헤드리스 3D 는 한 번에 하나 — tools/cap1212.mjs 와 같은 잠금(work/rev1212/cap.lock)
const lock = path.resolve('work/rev1212/cap.lock');
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
for (;;) {
  try { fs.writeFileSync(lock, String(process.pid), { flag: 'wx' }); break; }
  catch {
    let pid = 0;
    try { pid = +fs.readFileSync(lock, 'utf8'); } catch { continue; }
    if (!pid || !alive(pid)) { try { fs.unlinkSync(lock); } catch {} continue; }
    console.log('다른 캡처(pid ' + pid + ')가 도는 중 — 기다림'); await new Promise((r) => setTimeout(r, 8000));
  }
}
const unlock = () => { try { if (+fs.readFileSync(lock, 'utf8') === process.pid) fs.unlinkSync(lock); } catch {} };
process.on('exit', unlock); for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(1));
const g = () => os.freemem() / 2 ** 30;
console.log('free', g().toFixed(1)); if (g() < 2.8) { console.log('ABORT low RAM'); process.exit(2); }
let browser, minFree = 99;
setInterval(() => { minFree = Math.min(minFree, g()); if (g() < 1.2) { console.log('LOW RAM stop'); try { browser.process().kill(); } catch {} process.exit(6); } }, 2000).unref();
const url = pathToFileURL(path.resolve('generated/rev1212/doc/상상케이브_컬쳐고멧_3D_10차.html')).href + '?shell=1&cut=b1_arrive&mood=day';
browser = await puppeteer.launch({ executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', headless: 'new', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'], protocolTimeout: 300000 });
try {
  const page = await browser.newPage(); page.on('pageerror', (e) => console.log('pageerror:', e.message));
  await page.setViewport({ width: 1600, height: 900, deviceScaleFactor: 1 });
  await page.goto(url, { waitUntil: 'load', timeout: 180000 });
  await page.waitForFunction('window.__ready === true', { timeout: 300000, polling: 500 });
  const frames = async (n) => { const f0 = await page.evaluate(() => window.__app.frames); await page.waitForFunction((t) => window.__app.frames >= t, { timeout: 240000, polling: 200 }, f0 + n); };
  const Y = (h) => -5.4 + h;
  const CAMS = [
    ['entry', { pos: [18.3, Y(1.5), -28.0], target: [11.0, Y(1.2), -31.2], fov: 74 }],      // 주출입구에서 서쪽
    ['arrive', { pos: [9.2, Y(1.5), -34.3], target: [17.0, Y(1.1), -30.8], fov: 76 }],      // 계단 발치에서 동쪽
    ['door', { pos: [11.6, Y(1.4), -30.4], target: [7.9, Y(1.2), -29.0], fov: 72 }],        // 서쪽 벽 자판기 문
    ['digital', { pos: [16.6, Y(1.5), -30.6], target: [22.0, Y(1.1), -33.6], fov: 72 }],    // 디지털 · 숍
    ['stair', { pos: [9.6, Y(1.5), -32.9], target: [5.89, Y(1.65), -34.39], fov: 70 }],     // 계단 · 계단참 A 밑
    ['objects', { pos: [16.2, Y(1.5), -30.0], target: [22.4, Y(1.1), -32.2], fov: 70 }],    // v2 게임기 · 수화기 · 서랍장
  ];
  // 인자: tag=m26 (파일 머리) · cams=door,objects (찍을 컷만) · noshell (골조 컷 생략)
  const arg = (k) => (process.argv.find((a) => a.startsWith(k + '=')) || '').slice(k.length + 1);
  const TAG = arg('tag') || 'm25', ONLY = arg('cams').split(',').filter(Boolean);
  const shoot = async (tag) => { for (const [n, c] of CAMS) { if (ONLY.length && !ONLY.includes(n)) continue;
    await page.evaluate((k) => window.__app.setCam(k.pos, { target: k.target, fov: k.fov }), c); await frames(4);
    await page.screenshot({ path: `generated/rev1212/3d/${TAG}_b1_${tag}${n}.png` }); console.log('saved', tag + n); } };
  if (!process.argv.includes('noshell')) await shoot('shell_');
  if (!SHELL_ONLY) await page.evaluate(() => {
    const { THREE, scene } = window.__app;
    const FL = -5.4;
    const M = (c) => new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide });
    const B = (c) => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide });
    const white = M(0xf3f1ec), coral = B(0xf0806f), tang = B(0xe0662a), cobalt = B(0x2244c0), midnight = B(0x1b2e8c), grey = M(0xcfcbc4), led = B(0xfff6ea), book = M(0xd9b98a);
    const box = (x0, x1, y0, y1, h0, h1, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, h1 - h0, y1 - y0), m); o.position.set((x0 + x1) / 2, FL + (h0 + h1) / 2, -(y0 + y1) / 2); scene.add(o); return o; };
    const disc = (x, y, h, r, m) => { const o = new THREE.Mesh(new THREE.CircleGeometry(r, 48), m); o.rotation.x = -Math.PI / 2; o.position.set(x, FL + h, -y); scene.add(o); return o; };
    // ── 도면 천장: CH 3,000 (x 7.9–23.7 · y 27.35–35.6), LED 600 각 21 개, 디퓨저 Ø480 10 개
    box(7.9, 23.7, 27.35, 35.6, 3.0, 3.05, white);
    box(7.88, 7.92, 27.35, 35.6, 2.7, 3.05, white);
    for (const y of [33.71, 31.51, 29.32]) for (const x of [8.4, 10.8, 13.2, 15.6, 18.0, 20.4, 22.8]) box(x - 0.3, x + 0.3, y - 0.3, y + 0.3, 2.985, 2.995, led);
    for (const x of [9.6, 12.0, 14.4, 19.2, 21.6]) for (const y of [33.71, 29.32]) { const d = disc(x, y, 2.99, 0.24, M(0xd8d6d0)); d.rotation.x = Math.PI / 2; }
    // ── 숨은 방 껍질: 계단참 B(머리 위 2.70) · C 남쪽(4.05) 밑을 흰 벽으로 감싼다
    box(7.8, 7.95, 27.4, 28.7, 0, 4.05, white); box(7.8, 7.95, 29.7, 31.3, 0, 4.05, white); box(7.8, 7.95, 28.7, 29.7, 2.1, 4.05, white);   // 동쪽 면 (자판기 문 개구 1,000 × 2,100)
    box(4.07, 7.95, 31.2, 31.32, 0, 4.05, white);    // 북쪽 면 — C 밑
    box(-0.1, 4.07, 31.0, 31.12, 0, 2.7, white);     // 북쪽 면 — A 굴과 사이 (꼬마 문 자리)
    box(7.55, 7.8, 28.7, 29.7, 0, 2.1, midnight);    // 열린 문 속 (코발트 방)
    { const d = box(0, 1.0, 0, 0.12, 0, 2.1, white); d.position.set(8.33, FL + 1.05, -28.32); d.rotation.y = Math.PI / 4; }   // 45° 열린 자판기 문
    // v2(12-16): 자판기 문 → 커다란 전등 스위치. 판 1.8 × 2.7 이 벽에서 40 나오고, 가운데 로커(1.0 × 2.1)가 곧 문
    { const plate = M(0xe6e2da); box(7.95, 7.99, 28.3, 28.7, 0, 2.7, plate); box(7.95, 7.99, 29.7, 30.1, 0, 2.7, plate); box(7.95, 7.99, 28.7, 29.7, 2.1, 2.7, plate);
      const s = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 20), grey); s.rotation.z = Math.PI / 2; s.position.set(8.0, FL + 2.42, -29.2); scene.add(s); }
    box(1.6, 2.4, 31.12, 31.16, 0, 1.2, tang);       // 꼬마 비밀 문 (A 굴 → 숨은 방)
    // ── 계단참 A 밑(1.34) 꼬마 굴: 회색 누빔 등고선 쿠션
    for (const [x, y, r, h] of [[1.2, 33.0, 0.95, 0.15], [1.3, 33.1, 0.6, 0.3], [2.9, 34.2, 0.8, 0.15], [2.8, 34.3, 0.45, 0.32], [2.7, 32.2, 0.7, 0.15]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 40), grey); c.position.set(x, FL + h / 2, -y); scene.add(c); }
    // ── 가운데 돔: 지름 3.6 · 높이 2.3, 중심 (13.6, 31.8). 문은 남동쪽
    const DC = [13.6, 31.8], R = 1.8, DH = 2.3;
    { const s = new THREE.Mesh(new THREE.SphereGeometry(R, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), white); s.scale.y = DH / R; s.position.set(DC[0], FL, -DC[1]); scene.add(s); }
    const hole = (azDeg, h, r) => { const a = azDeg * Math.PI / 180, k = Math.sqrt(Math.max(0, 1 - (h / DH) ** 2)) * R + 0.02; const o = new THREE.Mesh(new THREE.CircleGeometry(r, 32), tang); o.position.set(DC[0] + k * Math.cos(a), FL + h, -(DC[1] + k * Math.sin(a))); o.lookAt(DC[0] + 9 * k * Math.cos(a), FL + h + 2.2 * h, -(DC[1] + 9 * k * Math.sin(a))); scene.add(o); };
    for (const [a, h, r] of [[-45, 0.95, 0.62], [-45, 0.45, 0.6], [20, 1.0, 0.3], [70, 0.7, 0.22], [110, 1.3, 0.35], [160, 0.8, 0.28], [200, 1.4, 0.2], [235, 0.9, 0.32], [-95, 1.25, 0.25], [-10, 1.6, 0.18]]) hole(a, h, r);
    for (const [dx, dy, r] of [[-0.5, 0.2, 0.2], [0.1, -0.3, 0.14], [0.5, 0.3, 0.17], [-0.1, 0.6, 0.11], [0.7, -0.4, 0.1], [-0.7, -0.5, 0.12]]) { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), led); s.position.set(DC[0] + dx, FL + 3.0 - r, -(DC[1] + dy)); scene.add(s); }
    // ── 코랄 띠 (바닥 도장): 계단 발치 → 돔 둘레 → 서쪽 자판기 문 · 동쪽 디지털/숍
    disc(DC[0], DC[1], 0.012, 2.55, coral);
    const strip = (pts, w) => { const n = pts.length - 1, nr = (i) => { const p = pts[Math.max(0, i - 1)], q = pts[Math.min(n, i + 1)], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy); return [-dy / L * w / 2, dx / L * w / 2]; };
      const S = new THREE.Shape(); pts.forEach((p, i) => { const k = nr(i); i ? S.lineTo(p[0] + k[0], p[1] + k[1]) : S.moveTo(p[0] + k[0], p[1] + k[1]); }); for (let i = n; i >= 0; i--) { const k = nr(i); S.lineTo(pts[i][0] - k[0], pts[i][1] - k[1]); }
      const q = new THREE.Mesh(new THREE.ShapeGeometry(S), coral); q.rotation.x = -Math.PI / 2; q.position.y = FL + 0.012; scene.add(q); };
    const curve = (P, n = 40) => new THREE.CatmullRomCurve3(P.map(([x, y]) => new THREE.Vector3(x, y, 0))).getPoints(n).map((v) => [v.x, v.y]);
    strip(curve([[9.7, 33.9], [10.8, 33.7], [11.4, 33.0], [12.2, 32.6]]), 0.7);
    strip(curve([[11.6, 30.6], [10.6, 29.6], [9.6, 29.2], [8.0, 29.2]]), 0.8);
    strip(curve([[15.6, 31.4], [17.0, 30.6], [18.6, 30.9], [20.2, 31.9], [21.6, 32.2]]), 0.8);
    // ── 북쪽 벽 x 8.6–15.4: 흰 책장 벽 + 둥근 열람 구멍 셋
    box(8.6, 15.4, 35.2, 35.6, 0, 3.0, white);
    for (let j = 0; j < 6; j++) box(8.7, 15.3, 35.17, 35.2, 0.45 + 0.42 * j, 0.47 + 0.42 * j, grey);
    for (let i = 0; i < 16; i++) for (let j = 0; j < 5; j++) if ((i * 7 + j * 3) % 4 !== 0) box(8.8 + 0.41 * i, 9.05 + 0.41 * i, 35.15, 35.19, 0.5 + 0.42 * j + (j < 2 ? 0.84 : 0), 0.78 + 0.42 * j + (j < 2 ? 0.84 : 0), book);
    for (const x of [10.0, 12.0, 14.0]) { const o = new THREE.Mesh(new THREE.CircleGeometry(0.5, 40), tang); o.position.set(x, FL + 0.68, -35.16); o.rotation.y = Math.PI; scene.add(o); }
    // ── 남쪽 벽기둥 앞: 코인 로커는 서쪽 벽으로 갔으므로 세탁기 소독기만 (입구 서쪽 벽 x 15.9–17.2)
    box(16.2, 17.0, 27.42, 27.5, 0.8, 1.6, white); { const o = new THREE.Mesh(new THREE.CircleGeometry(0.27, 32), B(0xb9a8e8)); o.position.set(16.6, FL + 1.2, -27.52); scene.add(o); }
    // ── v2(12-16) 스케일 반전 — 물건이 커져서 공간이 된다 (v1 의 흰 복제품 줄 세우기는 「전형적」이라 폐기)
    const cyl = (x, y, r, h0, h1, m) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h1 - h0, 40), m); o.position.set(x, FL + (h0 + h1) / 2, -y); scene.add(o); return o; };
    // 게임기 = 웹툰 존: 2.0 × 2.7 × 0.3 판이 북쪽 벽(점검문 사이 x 19.75–21.75)에 15° 기대 선다. 화면 1.5 × 1.1. 십자키 · 단추는 바닥으로 나와 앉는 자리
    { const s = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.7, 0.3), white); s.position.set(20.75, FL + 1.3, -34.9); s.rotation.x = -0.26; scene.add(s);
      const sc = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.1), B(0xf6c9b8)); sc.position.set(0, 0.5, 0.152); s.add(sc);
      for (const [dx, dy, r] of [[-0.45, -0.6, 0.2], [0.35, -0.5, 0.12], [0.62, -0.72, 0.12]]) { const h = new THREE.Mesh(new THREE.CircleGeometry(r, 24), grey); h.position.set(dx, dy, 0.152); s.add(h); } }
    box(19.5, 20.7, 33.0, 33.4, 0, 0.4, white); box(19.9, 20.3, 32.6, 33.8, 0, 0.4, white);     // 십자키 벤치
    cyl(21.2, 33.45, 0.27, 0, 0.42, coral); cyl(21.7, 33.0, 0.27, 0, 0.42, coral);               // 단추 걸상
    // 수화기 = 오디오북: 엎어 놓은 수화기. 컵 둘(Ø1.0 · 높이 0.9)이 바닥에 닿고 손잡이가 아치(꼭대기 2.3). 동쪽 벽 앞 x 23.0, y 31.3–33.7
    { const t = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.2, 16, 48, Math.PI), white); t.rotation.y = Math.PI / 2; t.position.set(23.0, FL + 0.9, -32.5); scene.add(t);
      for (const y of [31.3, 33.7]) { cyl(23.0, y, 0.5, 0, 0.9, white); const d = new THREE.Mesh(new THREE.CircleGeometry(0.34, 32), cobalt); d.rotation.y = -Math.PI / 2; d.position.set(22.49, FL + 0.5, -y); scene.add(d); } }
    // 서랍장 = 숍: 동쪽 벽 몸통 2.7 × 0.5 × 2.4, 서랍 셋을 1.2 / 0.8 / 0.4 빼서 계단식 진열. 따로 뺀 서랍 하나가 가운데 아일랜드
    box(23.2, 23.7, 27.9, 30.6, 0, 2.4, white);
    for (const [x0, h0, h1] of [[22.0, 0.05, 0.6], [22.4, 0.65, 1.2], [22.8, 1.25, 1.8]]) { box(x0, 23.2, 27.95, 30.55, h0, h1, white); box(x0 + 0.06, 23.2, 28.01, 30.49, h1 - 0.02, h1 + 0.005, book);
      for (const y of [28.6, 29.9]) { const k = new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 14), coral); k.position.set(x0 - 0.05, FL + (h0 + h1) / 2, -y); scene.add(k); } }
    box(23.17, 23.2, 27.95, 30.55, 1.85, 2.35, grey);
    box(19.6, 20.7, 28.6, 29.6, 0, 0.8, white); box(19.66, 20.64, 28.66, 29.54, 0.78, 0.805, book);
    for (const y of [28.85, 29.35]) { const k = new THREE.Mesh(new THREE.SphereGeometry(0.08, 20, 14), coral); k.position.set(19.55, FL + 0.45, -y); scene.add(k); }
  });
  if (!SHELL_ONLY) await shoot('');
} finally { try { await browser.close(); } catch {} console.log('minFree', minFree.toFixed(1)); }
