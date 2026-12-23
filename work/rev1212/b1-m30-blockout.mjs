// 12-16 B1 3차 「동굴의 문법 하나」 밑그림 — 얇은 흰 껍질 한 장이 방을 굽이치고 가운데서 돔이 된다. 따로 선 가구 없음
// 실행: 3d-space 에서  node work/rev1212/b1-m30-blockout.mjs [cams=entry,bay,hidden]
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
    // 12-16 m30 「벽 속 아지트」: 상상케이브 = 아이의 맨케이브. 가운데는 비우고, 가장자리 두꺼운 흰 서가 덩어리(깊이 1.1 · 높이 2.5) 속에 취향 아지트를 파 넣는다
    const { THREE, scene } = window.__app;
    const FL = -5.4, H = 2.5;
    const M = (c) => new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide });
    const B = (c) => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide });
    const white = M(0xf3f1ec), grey = M(0xcfcbc4), led = B(0xfff6ea), screen = B(0xf6c9b8), coral = B(0xf0806f), book = M(0xd9b98a), goods = B(0xfff1dc);
    const red = B(0xc4221b), pink = B(0xd4577f), tang = B(0xd9591f), yellow = B(0xe0a21e), cobalt = B(0x1f3cb4), violet = B(0x7b5cc4), green = B(0x1f6b4a), teal = B(0x1e8a84), midnight = B(0x18245e);
    const spines = [book, M(0xf3f1ec), M(0xe0a21e), M(0xd4577f), M(0x9fc3b0), M(0x7b8fd0)];
    const box = (x0, x1, y0, y1, h0, h1, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, h1 - h0, y1 - y0), m); o.position.set((x0 + x1) / 2, FL + (h0 + h1) / 2, -(y0 + y1) / 2); scene.add(o); return o; };
    // 천장 (손대지 않음)
    box(7.9, 23.7, 27.35, 35.6, 3.0, 3.05, white); box(7.88, 7.92, 27.35, 35.6, 2.7, 3.05, white);
    for (const y of [33.71, 31.51, 29.32]) for (const x of [8.4, 10.8, 13.2, 15.6, 18.0, 20.4, 22.8]) box(x - 0.3, x + 0.3, y - 0.3, y + 0.3, 2.985, 2.995, led);
    // 덩어리: axis 'x' = 북쪽 벽을 따라(u = x), 'y' = 동 · 서쪽 벽을 따라(u = y). front = 방 쪽 면, back = 벽
    const mass = (o) => {
      const dir = Math.sign(o.back - o.front), D = Math.abs(o.back - o.front);
      const bu = (u0, u1, t0, t1, h0, h1, m) => { const p0 = o.front + dir * t0, p1 = o.front + dir * t1, a = Math.min(p0, p1), b = Math.max(p0, p1);
        return o.axis === 'x' ? box(u0, u1, a, b, h0, h1, m) : box(a, b, u0, u1, h0, h1, m); };
      const put = (mesh, u, t, h) => { const p = o.front + dir * t; if (o.axis === 'x') mesh.position.set(u, FL + h, -p); else { mesh.position.set(p, FL + h, -u); mesh.rotation.y = -dir * Math.PI / 2; } if (o.axis === 'x' && dir < 0) mesh.rotation.y = Math.PI; scene.add(mesh); return mesh; };
      const books = (u0, u1, rows) => { for (const [h0, h1] of rows) { bu(u0, u1, -0.004, 0.0, h0 - 0.03, h0 - 0.01, grey); for (let u = u0 + 0.06, i = 0; u < u1 - 0.12; u += 0.12, i++) if ((i * 7 + Math.round(h0 * 10)) % 6 > 0) bu(u, u + 0.09, -0.03, 0.0, h0, h0 + (h1 - h0) * (0.7 + 0.1 * (i % 3)), spines[(i * 5 + Math.round(h0 * 7)) % 6]); } };
      const N = [...o.nooks].sort((a, b) => a.u0 - b.u0); let cur = o.u0;
      for (const n of N) {
        if (n.u0 > cur) { bu(cur, n.u0, 0, D, 0, H, white); books(cur, n.u0, [[0.35, 0.7], [0.8, 1.15], [1.25, 1.6], [1.75, 2.1], [2.15, 2.45]]); }
        if (n.h0 > 0) bu(n.u0, n.u1, 0, D, 0, n.h0, white);
        bu(n.u0, n.u1, 0, D, n.h1, H, white); if (n.h1 < 1.6) books(n.u0, n.u1, [[1.75, 2.1], [2.15, 2.45]]); else if (n.h1 < 2.0) books(n.u0, n.u1, [[2.15, 2.45]]);
        if (n.d < D) bu(n.u0, n.u1, n.d, D, n.h0, n.h1, white);
        bu(n.u0, n.u1, n.d - 0.03, n.d, n.h0, n.h1, n.m); bu(n.u0, n.u0 + 0.03, 0, n.d, n.h0, n.h1, n.m); bu(n.u1 - 0.03, n.u1, 0, n.d, n.h0, n.h1, n.m);
        bu(n.u0, n.u1, 0, n.d, n.h0, n.h0 + 0.03, n.m); bu(n.u0, n.u1, 0, n.d, n.h1 - 0.03, n.h1, n.m);
        if (n.fill) n.fill({ bu, put, n }); cur = n.u1;
      }
      if (o.u1 > cur) { bu(cur, o.u1, 0, D, 0, H, white); books(cur, o.u1, [[0.35, 0.7], [0.8, 1.15], [1.25, 1.6], [1.75, 2.1], [2.15, 2.45]]); }
      // 아지트 앞 바닥: 속 색이 조금 흘러나온 테라초 웅덩이
      for (const n of N) if (!n.nopool) { const c = new THREE.Mesh(new THREE.CircleGeometry(1, 48), n.m); c.rotation.x = -Math.PI / 2; c.scale.set((n.u1 - n.u0) / 2 + 0.3, 0.55, 1);
        const p = o.front; if (o.axis === 'x') c.position.set((n.u0 + n.u1) / 2, FL + 0.015, -p); else { c.position.set(p, FL + 0.015, -(n.u0 + n.u1) / 2); c.rotation.z = Math.PI / 2; } scene.add(c); }
    };
    const handset = (f, u, t, h) => f.put(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 0.06), white), u, t, h);
    const scr = (f, u, t, h, w = 0.55, hh = 0.7) => f.put(new THREE.Mesh(new THREE.PlaneGeometry(w, hh), screen), u, t, h);
    const cushion = (f, m) => f.bu(f.n.u0 + 0.08, f.n.u1 - 0.08, 0.05, f.n.d - 0.06, f.n.h0 + 0.03, f.n.h0 + 0.16, m);

    // 북쪽 (서쪽 구간, 벽 y 35.6 · 앞면 34.5) — 계단 발치(9.6, 33.9) 앞은 비움
    mass({ axis: 'x', u0: 10.4, u1: 15.8, front: 34.5, back: 35.58, nooks: [
      { u0: 10.7, u1: 12.0, h0: 0.4, h1: 1.55, d: 0.95, m: pink, fill: (f) => cushion(f, M(0xe48aa4)) },                                   // 걸터앉아 읽는 아지트
      { u0: 12.35, u1: 12.95, h0: 0, h1: 0.7, d: 1.05, m: midnight, nopool: true },                                                         // 아이만 들어가는 굴 (책 한 권을 누르면 열림)
      { u0: 13.3, u1: 15.5, h0: 0, h1: 1.3, d: 1.0, m: tang, fill: (f) => { cushion(f, M(0xe88a5a)); handset(f, 13.8, 0.93, 0.85); handset(f, 14.4, 0.93, 0.95); handset(f, 15.0, 0.93, 0.8);   // 바닥 높이 레코드 아지트 = 오디오북
        const d = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.03, 32), M(0x222222)); f.put(d, 14.4, 0.5, 0.2); } },
    ] });
    { const b = box(12.96, 13.04, 34.47, 34.5, 0.95, 1.2, coral); }   // 누르는 책 한 권 (코랄 책등)
    // 북쪽 (동쪽 구간, 벽 y 35.3 · 앞면 34.2) — 점검문 x 18.22–19.02 앞은 끊고 비움
    mass({ axis: 'x', u0: 15.8, u1: 18.0, front: 34.2, back: 35.28, nooks: [
      { u0: 16.0, u1: 17.8, h0: 0.35, h1: 1.65, d: 0.95, m: yellow, fill: (f) => { scr(f, 16.5, 0.9, 1.05); scr(f, 17.25, 0.9, 1.05);    // 오락실 아지트 = 웹툰
        f.bu(16.15, 17.65, 0.05, 0.32, 0.62, 0.68, M(0xf3f1ec)); for (const u of [16.35, 17.05]) { const j = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10), coral); f.put(j, u, 0.18, 0.74); } } },
    ] });
    mass({ axis: 'x', u0: 19.25, u1: 22.45, front: 34.2, back: 35.28, nooks: [
      { u0: 19.5, u1: 20.3, h0: 0.75, h1: 1.5, d: 0.75, m: cobalt, fill: (f) => { handset(f, 19.75, 0.7, 1.1); handset(f, 20.05, 0.7, 1.15); } },
      { u0: 20.65, u1: 22.2, h0: 0, h1: 1.2, d: 1.0, m: violet, fill: (f) => cushion(f, M(0x9a80d6)) },                                    // 누워서 보는 아지트
    ] });
    // 동쪽 (벽 x 23.7 · 앞면 22.6) — 북동 점검문 앞(y 33.9 위)은 비움
    mass({ axis: 'y', u0: 27.6, u1: 33.7, front: 22.6, back: 23.68, nooks: [
      { u0: 27.9, u1: 30.6, h0: 0, h1: 2.15, d: 1.0, m: teal, fill: (f) => { for (const h of [0.5, 0.95, 1.4, 1.85]) f.bu(28.0, 30.5, 0.35, 0.97, h, h + 0.025, M(0xf3f1ec));   // 숍 아지트
        for (let i = 0; i < 9; i++) for (const h of [0.53, 0.98, 1.43]) if ((i + h * 10) % 3 > 0.5) f.bu(28.15 + i * 0.26, 28.3 + i * 0.26, 0.6, 0.8, h, h + 0.12 + 0.06 * (i % 2), goods); } },
      { u0: 31.0, u1: 33.3, h0: 0.35, h1: 1.7, d: 0.95, m: green, fill: (f) => { cushion(f, M(0x2c8560)); for (let i = 0; i < 6; i++) f.put(new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.32), spines[(i + 2) % 6]), 31.3 + i * 0.35, 0.9, 1.15); } },   // 수집장 아지트 = 아트북 · 아트컬렉션
    ] });
    // 서쪽 (계단실 쪽, 앞면 x 9.0 · 뒤 7.92)
    mass({ axis: 'y', u0: 27.45, u1: 31.2, front: 9.0, back: 7.92, nooks: [
      { u0: 27.8, u1: 29.3, h0: 0.4, h1: 1.55, d: 0.95, m: red, fill: (f) => cushion(f, M(0xd84a40)) },
      { u0: 29.9, u1: 30.5, h0: 0, h1: 0.7, d: 1.05, m: midnight, nopool: true },                                                           // 굴의 다른 끝 — 아이가 불쑥 나타남
    ] });
    // 가운데: 비운 바닥 + 둥근 자리 하나 (이야기 시간에 모이는 러그 같은 테라초 원 + 낮은 펠트 방석)
    { const c = new THREE.Mesh(new THREE.CircleGeometry(1.9, 64), coral); c.rotation.x = -Math.PI / 2; c.position.set(15.6, FL + 0.015, -30.9); scene.add(c);
      for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + 0.3, s = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.38, 32), [red, pink, tang, yellow, cobalt, violet, teal][i]); s.position.set(15.6 + 1.45 * Math.cos(a), FL + 0.19, -(30.9 + 1.45 * Math.sin(a))); scene.add(s); } }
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
