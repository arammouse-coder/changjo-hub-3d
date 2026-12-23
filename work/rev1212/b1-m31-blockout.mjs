// 12-16 B1 3차 「동굴의 문법 하나」 밑그림 — 얇은 흰 껍질 한 장이 방을 굽이치고 가운데서 돔이 된다. 따로 선 가구 없음
// 실행: 3d-space 에서  node work/rev1212/b1-m31-blockout.mjs [cams=entry,bay,hidden]
import puppeteer from 'puppeteer-core';
import fs from 'fs'; import os from 'os'; import path from 'path'; import { pathToFileURL } from 'url';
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
  await page.evaluate(() => {
    // 12-16 m31 「넘겨진 바닥」: 바닥(유일하게 바꿀 수 있는 면) 몇 장이 책장처럼 말려 올라가고, 그 밑이 아지트. 넘겨진 자리엔 다음 장의 색, 페이지 뒷면도 색
    const { THREE, scene } = window.__app;
    const FL = -5.4;
    const M = (c) => new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide });
    const B = (c) => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide });
    const white = M(0xf4f2ee), grey = M(0xcfcbc4), led = B(0xfff6ea), book = M(0xd9b98a);
    const red = B(0xc4221b), pink = B(0xd4577f), tang = B(0xd9591f), yellow = B(0xe0a21e), cobalt = B(0x1f3cb4), violet = B(0x7b5cc4), green = B(0x1f6b4a), teal = B(0x1e8a84), coral = B(0xf0806f);
    const spines = [book, M(0xf3f1ec), M(0xe0a21e), M(0xd4577f), M(0x9fc3b0), M(0x7b8fd0)];
    const box = (x0, x1, y0, y1, h0, h1, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, h1 - h0, y1 - y0), m); o.position.set((x0 + x1) / 2, FL + (h0 + h1) / 2, -(y0 + y1) / 2); scene.add(o); return o; };
    box(7.9, 23.7, 27.35, 35.6, 3.0, 3.05, white); box(7.88, 7.92, 27.35, 35.6, 2.7, 3.05, white);
    for (const y of [33.71, 31.51, 29.32]) for (const x of [8.4, 10.8, 13.2, 15.6, 18.0, 20.4, 22.8]) box(x - 0.3, x + 0.3, y - 0.3, y + 0.3, 2.985, 2.995, led);
    // 페이지: axis 'x' = 접힌 선이 x 방향(넘기는 방향 y), 'y' = 접힌 선이 y 방향(넘기는 방향 x). s0 = 접힌 선, dir = 넘기는 쪽
    const page = (o) => {
      const W = (s, z, u) => o.axis === 'x' ? new THREE.Vector3(u, FL + z, -(o.s0 + o.dir * s)) : new THREE.Vector3(o.s0 + o.dir * s, FL + z, -u);
      const P = [], T = o.deg * Math.PI / 180, n = 72;
      for (let i = 0; i <= n; i++) { const t = T * i / n, nx = -o.rx * Math.sin(t), nz = o.ry * Math.cos(t), L = Math.hypot(nx, nz) || 1; P.push([o.p + o.rx * Math.sin(t), o.ry - o.ry * Math.cos(t), nx / L, nz / L]); }
      if (o.vert) { const l = P[P.length - 1]; for (let k = 1; k <= 8; k++) P.push([l[0], l[1] + o.vert * k / 8, l[2], l[3]]); }
      let len = 0; for (let i = 1; i < P.length; i++) len += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
      for (const [off, m] of [[0, white], [0.04, o.under]]) {
        const v = [], idx = [];
        P.forEach(([s, z, nx, nz], i) => { for (const u of [o.u0, o.u1]) { const q = W(s + nx * off, z + nz * off, u); v.push(q.x, q.y, q.z); } if (i) { const k = 2 * i; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); } });
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(idx); g.computeVertexNormals(); scene.add(new THREE.Mesh(g, m));
      }
      // 종이 두께 모서리 (양 끝)
      for (const u of [o.u0, o.u1]) { const v = [], idx = []; P.forEach(([s, z, nx, nz], i) => { const a = W(s, z, u), b = W(s + nx * 0.04, z + nz * 0.04, u); v.push(a.x, a.y, a.z, b.x, b.y, b.z); if (i) { const k = 2 * i; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); } });
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(idx); scene.add(new THREE.Mesh(g, grey)); }
      const sb = (s0, s1, h0, h1, m) => { const a = o.s0 + o.dir * s0, b = o.s0 + o.dir * s1; return o.axis === 'x' ? box(o.u0, o.u1, Math.min(a, b), Math.max(a, b), h0, h1, m) : box(Math.min(a, b), Math.max(a, b), o.u0, o.u1, h0, h1, m); };
      sb(0, o.p, 0, 0.03, white);                                       // 아직 바닥에 붙은 부분
      sb(o.p, Math.min(o.p + len, o.footMax || 99), 0, 0.012, o.foot);   // 넘겨진 자리 = 다음 장의 색
      return { W, P };
    };
    // ① 큰 페이지 — 방 가운데, 남쪽(주출입구 쪽)으로 입을 벌린 아지트. 높이 2.1, 입 높이 1.5
    page({ axis: 'x', u0: 11.0, u1: 15.6, s0: 28.4, dir: 1, p: 1.45, rx: 1.45, ry: 1.05, deg: 232, under: tang, foot: yellow });
    // ② 계단 발치 쪽 작은 페이지 — 아이만 기어드는 높이 1.0
    page({ axis: 'x', u0: 9.2, u1: 10.9, s0: 27.55, dir: 1, p: 0.3, rx: 0.75, ry: 0.5, deg: 240, under: red, foot: pink });
    // ③ 동쪽 페이지 — 벽 쪽으로 말려 생긴 굴, 뒷면에 웹툰 화면. 높이 1.6
    page({ axis: 'y', u0: 29.9, u1: 33.2, s0: 23.55, dir: -1, p: 0.75, rx: 1.0, ry: 0.8, deg: 235, under: violet, foot: cobalt });
    // ④ 북동 모서리 — 넘기다 벽에 기대 선 페이지, 뒷면이 초록 서가 (데드스페이스 해소, 점검문 앞은 비움)
    const p4 = page({ axis: 'x', u0: 19.3, u1: 22.4, s0: 32.7, dir: 1, p: 1.15, rx: 0.85, ry: 0.85, deg: 90, vert: 1.55, under: green, foot: green, footMax: 2.55 });
    for (let x = 19.45, i = 0; x < 22.25; x += 0.13, i++) for (let j = 0; j < 5; j++) if ((i * 5 + j * 3) % 7 > 1) box(x, x + 0.1, 34.62 - 0.07, 34.62 - 0.04, 1.0 + 0.3 * j, 1.0 + 0.3 * j + 0.2 + 0.04 * (i % 3), spines[(i * 3 + j) % 6]);
    // ⑤ 남서 입구 쪽 작은 귀퉁이 접힘(도그이어) 셋 — 앉는 자리 겸 「여기도 넘겨진다」는 신호
    page({ axis: 'y', u0: 32.3, u1: 33.3, s0: 15.6, dir: -1, p: 0.05, rx: 0.35, ry: 0.22, deg: 180, under: coral, foot: coral });
    page({ axis: 'x', u0: 19.6, u1: 20.6, s0: 28.0, dir: 1, p: 0.05, rx: 0.35, ry: 0.22, deg: 180, under: teal, foot: teal });
    // 누르는 단추 (바닥에 박힌 코랄 원 하나)
    { const c = new THREE.Mesh(new THREE.CircleGeometry(0.09, 24), coral); c.rotation.x = -Math.PI / 2; c.position.set(16.3, FL + 0.035, -28.9); scene.add(c); }
  });
  // 조감: 바닥에서 2.75 위를 전부 잘라 낸다 (천장 · 위층 · 계단참 B · C). 껍질(2.3) · 숨은 굴 벽(2.7)은 남는다
  const clip = (on) => page.evaluate((k) => { const { THREE, renderer } = window.__app; renderer.clippingPlanes = k ? [new THREE.Plane(new THREE.Vector3(0, -1, 0), -5.4 + 2.75)] : []; }, on);
  const frames = async (n) => { const f0 = await page.evaluate(() => window.__app.frames); await page.waitForFunction((t) => window.__app.frames >= t, { timeout: 240000, polling: 200 }, f0 + n); };
  const Y = (h) => -5.4 + h;
  const CAMS = [
    ['entry', { pos: [18.4, Y(1.5), -28.5], target: [15.2, Y(1.1), -33.0], fov: 76 }],      // 주출입구에서 — 돔 · 듣고 보는 굴 · 멀리 숨은 굴
    ['bay', { pos: [17.6, Y(1.4), -30.0], target: [17.6, Y(1.2), -33.6], fov: 66 }],        // 듣고 보는 굴 정면
    ['hidden', { pos: [11.4, Y(1.4), -29.3], target: [7.9, Y(1.2), -29.4], fov: 72 }],      // 숨은 굴 — 초인종 · 돌아가는 껍질 조각
    ['arrive', { pos: [9.3, Y(1.5), -34.2], target: [14.0, Y(1.1), -31.0], fov: 78 }],      // 계단 발치에서 — 아치 · 돔
    ['corner', { pos: [16.6, Y(1.5), -29.4], target: [22.6, Y(1.2), -34.0], fov: 74 }],     // 북동 모서리 — 초록 서가
    ['aerial', { pos: [12.2, Y(17.5), -21.6], target: [12.0, Y(0), -31.6], fov: 46, clip: true }],   // 조감 — 남쪽 위에서, 천장을 걷어 냄
  ];
  const arg = (k) => (process.argv.find((a) => a.startsWith(k + '=')) || '').slice(k.length + 1);
  const ONLY = arg('cams').split(',').filter(Boolean);
  for (const [n, c] of CAMS) { if (ONLY.length && !ONLY.includes(n)) continue;
    await clip(!!c.clip);
    await page.evaluate((k) => window.__app.setCam(k.pos, { target: k.target, fov: k.fov }), c); await frames(4);
    await page.screenshot({ path: `generated/rev1212/3d/${arg('tag') || 'm28'}_b1_${n}.png` }); console.log('saved', n); }
} finally { try { await browser.close(); } catch {} console.log('minFree', minFree.toFixed(1)); }
