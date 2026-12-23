// 12-16 B1 3차 「동굴의 문법 하나」 밑그림 — 얇은 흰 껍질 한 장이 방을 굽이치고 가운데서 돔이 된다. 따로 선 가구 없음
// 실행: 3d-space 에서  node work/rev1212/b1-m27-blockout.mjs [cams=entry,bay,hidden]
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
    const { THREE, scene } = window.__app;
    const FL = -5.4, SH = 2.3;   // 껍질 높이 2.3 (천장 3.0 에 닿지 않음)
    const M = (c) => new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide });
    const B = (c) => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide });
    const white = M(0xf3f1ec), tang = B(0xe0662a), cobalt = B(0x2244c0), midnight = B(0x1b2e8c), grey = M(0xcfcbc4), led = B(0xfff6ea), book = M(0xd9b98a), screen = B(0xf6c9b8), coral = B(0xf0806f), goods = B(0xfff1dc);
    // 색 이야기 (12-16): 1F 레드 → 계단실에서 갈라짐 → B1 구멍마다 한 색씩. 계단 쪽부터 레드 · 분홍 · 오렌지(돔) · 노랑(서가) · 코발트(듣기) · 보라(보기) · 청록(숍), 숨은 방 = 밤색 + 모든 색
    const red = B(0xc4221b), pink = B(0xd4577f), yellow = B(0xe0a21e), violet = B(0x7b5cc4), teal = B(0x1e8a84);
    const box = (x0, x1, y0, y1, h0, h1, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, h1 - h0, y1 - y0), m); o.position.set((x0 + x1) / 2, FL + (h0 + h1) / 2, -(y0 + y1) / 2); scene.add(o); return o; };
    // ── 도면 천장 (손대지 않음): CH 3,000, LED 600 각 21, 디퓨저 10
    box(7.9, 23.7, 27.35, 35.6, 3.0, 3.05, white); box(7.88, 7.92, 27.35, 35.6, 2.7, 3.05, white);
    for (const y of [33.71, 31.51, 29.32]) for (const x of [8.4, 10.8, 13.2, 15.6, 18.0, 20.4, 22.8]) box(x - 0.3, x + 0.3, y - 0.3, y + 0.3, 2.985, 2.995, led);
    for (const x of [9.6, 12.0, 14.4, 19.2, 21.6]) for (const y of [33.71, 29.32]) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.24, 32), M(0xd8d6d0)); d.rotation.x = Math.PI / 2; d.position.set(x, FL + 2.99, -y); scene.add(d); }
    // ── 껍질: 중심선을 따라 두께 80 의 벽 + 둥근 윗모서리
    const sample = (P, n = 120) => new THREE.CatmullRomCurve3(P.map(([x, y]) => new THREE.Vector3(x, 0, -y))).getSpacedPoints(n);
    // m28: 윗선이 오르내린다 — h1 에 함수(t 0…1)를 주면 구간마다 높이가 다르다. 대부분 1.1 (어른은 넘겨다봄)
    const ss = (a, b, t) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
    const shell = (P, h0 = 0, h1 = SH, straight = false) => {
      const S = straight ? P.map(([x, y]) => new THREE.Vector3(x, 0, -y)) : sample(P);
      const H = S.map((_, i) => typeof h1 === 'function' ? h1(i / (S.length - 1)) : h1);
      for (const off of [-0.04, 0.04]) {
        const v = [], idx = [];
        S.forEach((p, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)], tx = b.x - a.x, tz = b.z - a.z, L = Math.hypot(tx, tz) || 1, nx = -tz / L, nz = tx / L;
          v.push(p.x + nx * off, FL + h0, p.z + nz * off, p.x + nx * off, FL + H[i], p.z + nz * off); if (i) { const k = 2 * i; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); } });
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.setIndex(idx); geo.computeVertexNormals(); scene.add(new THREE.Mesh(geo, white));
      }
      const top = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(S.map((p, i) => new THREE.Vector3(p.x, FL + H[i], p.z)), false, 'catmullrom', straight ? 0 : 0.5), S.length * 2, 0.045, 8), white); scene.add(top);
      return S;
    };
    // 껍질 면 위에 무언가 붙이기: 중심선에서 가장 가까운 점의 법선 방향(side = ±1)으로 5 cm 띄움
    const at = (S, x, y, side) => { let bi = 0, bd = 1e9; S.forEach((p, i) => { const d = (p.x - x) ** 2 + (p.z + y) ** 2; if (d < bd) { bd = d; bi = i; } });
      const a = S[Math.max(0, bi - 1)], b = S[Math.min(S.length - 1, bi + 1)], tx = b.x - a.x, tz = b.z - a.z, L = Math.hypot(tx, tz) || 1; return { p: S[bi], nx: -tz / L * side, nz: tx / L * side }; };
    const put = (mesh, S, x, y, side, h, out = 0.05) => { const k = at(S, x, y, side); mesh.position.set(k.p.x + k.nx * out, FL + h, k.p.z + k.nz * out); mesh.lookAt(k.p.x + k.nx * 9, FL + h, k.p.z + k.nz * 9); scene.add(mesh); return k; };
    const hole = (S, x, y, side, h, r, m) => put(new THREE.Mesh(new THREE.CircleGeometry(r, 36), m), S, x, y, side, h);
    const both = (S, x, y, h, r, m) => { hole(S, x, y, 1, h, r, m); hole(S, x, y, -1, h, r, m); };

    // ① 서쪽 — 숨은 굴의 껍질 (x 7.9, 천장 끝단 2.7 까지). 가운데 1.0 × 2.1 조각이 돌아가는 문
    const W1 = shell([[7.9, 27.45], [7.9, 28.7]], 0, 2.7, true), W2 = shell([[7.9, 29.7], [7.9, 31.3]], 0, 2.7, true); shell([[7.9, 28.7], [7.9, 29.7]], 2.1, 2.7, true);
    box(7.55, 7.84, 28.7, 29.7, 0, 2.1, midnight);
    { const d = box(0, 1.0, 0, 0.09, 0, 2.1, white); d.position.set(8.3, FL + 1.05, -28.35); d.rotation.y = Math.PI / 4;      // 45° 열린 껍질 조각 — 구멍도 같이 돈다
      for (const [u, h, r] of [[-0.2, 1.5, 0.16], [0.18, 0.9, 0.22], [-0.15, 0.45, 0.12]]) { const c = new THREE.Mesh(new THREE.CircleGeometry(r, 28), midnight); c.position.set(u, h - 1.05, 0.05); d.add(c); const c2 = c.clone(); c2.position.z = -0.05; d.add(c2); } }
    for (const [y, h, r] of [[28.1, 1.45, 0.2], [28.35, 0.7, 0.13], [30.2, 1.2, 0.26], [30.75, 0.6, 0.16], [30.8, 1.75, 0.12]]) { const c = new THREE.Mesh(new THREE.CircleGeometry(r, 28), midnight); c.rotation.y = Math.PI / 2; c.position.set(7.95, FL + h, -y); scene.add(c); }   // 숨은 방이 비치는 구멍
    { const c = new THREE.Mesh(new THREE.CircleGeometry(0.045, 20), coral); c.rotation.y = Math.PI / 2; c.position.set(7.967, FL + 1.0, -29.95); scene.add(c); box(7.94, 7.96, 29.88, 30.02, 0.9, 1.1, grey); }   // 초인종 (실제 크기)
    // 숨은 방의 나머지 벽 (계단 보이드 쪽, 계단참 밑까지)
    box(4.07, 7.95, 31.2, 31.32, 0, 4.05, white); box(-0.1, 4.07, 31.0, 31.12, 0, 2.7, white); box(7.86, 7.94, 27.4, 31.3, 2.7, 4.05, white);
    box(1.6, 2.4, 31.12, 31.16, 0, 1.2, tang);
    for (const [x, y, r, h] of [[1.2, 33.0, 0.95, 0.15], [1.3, 33.1, 0.6, 0.3], [2.9, 34.2, 0.8, 0.15], [2.8, 34.3, 0.45, 0.32], [2.7, 32.2, 0.7, 0.15]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 40), grey); c.position.set(x, FL + h / 2, -y); scene.add(c); }

    // ② 껍질 S1: 숨은 굴 모서리 → 돔. 계단에서 내려온 사람이 지나가는 아치(폭 1.2)
    // m28: 아치 머리 없음(낮은 벽 사이 1.2 틈), 칸막이에서 2.3 → 1.1 로 내려오고 돔 앞에서 1.7 로 다시 오른다
    const S1a = shell([[7.9, 31.3], [8.4, 31.55], [9.0, 31.6]], 0, (t) => 2.3 - 1.2 * ss(0.05, 0.95, t)), S1b = shell([[10.2, 31.3], [11.0, 30.92], [11.8, 30.75], [12.67, 30.84]], 0, (t) => 1.1 + 0.6 * ss(0.6, 1, t));
    both(S1b, 10.9, 30.95, 0.55, 0.36, pink); both(S1b, 11.6, 30.78, 0.7, 0.18, pink); both(S1a, 8.3, 31.5, 1.2, 0.22, red);
    // m28 바닥: 구멍 속 색이 새어 나와 바닥에 고인 웅덩이 (테라초 상감). 껍질 밑을 지나 반대편까지 이어진다
    const pool = (x, y, rx, ry, rot, m) => { const c = new THREE.Mesh(new THREE.CircleGeometry(1, 64), m); c.rotation.x = -Math.PI / 2; c.rotation.z = rot; c.scale.set(rx, ry, 1); c.position.set(x, FL + 0.02, -y); scene.add(c); };
    pool(9.5, 32.3, 1.45, 1.2, 0.3, pink); pool(14.0, 31.15, 2.3, 1.75, -0.87, tang); pool(12.0, 34.75, 3.1, 0.85, 0, yellow);
    pool(16.5, 32.75, 1.2, 0.95, 0.45, cobalt); pool(19.05, 32.6, 1.15, 0.95, -0.3, violet); pool(21.8, 29.4, 1.85, 2.0, 0, teal);
    // 조감에서 보이는 속: 숨은 방 바닥(밤색)과 색색 자리, 돔 속 바닥(오렌지)
    box(-0.05, 7.8, 27.5, 31.0, 0, 0.02, midnight);
    [[1.4, 29.6, 0.6, red], [2.9, 28.6, 0.45, yellow], [4.3, 29.9, 0.55, pink], [5.6, 28.7, 0.7, tang], [6.7, 30.2, 0.4, teal], [3.4, 30.3, 0.35, violet]].forEach(([x, y, r, m]) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.4, 36), m); c.position.set(x, FL + 0.2, -y); scene.add(c); });

    // ③ 돔 (m28): 지름 3.0 으로 줄이고 0.2 남쪽으로. 높이 2.3 · 꼭대기 Ø1.2 열림, 문은 남동(주출입구 쪽) + 북서(계단 쪽) — 꿰뚫어 보인다
    const DC = [13.6, 31.6], R = 1.5;
    { const s = new THREE.Mesh(new THREE.SphereGeometry(R, 48, 24, 0, Math.PI * 2, 0.42, Math.PI / 2 - 0.42), white); s.scale.y = SH / R; s.position.set(DC[0], FL, -DC[1]); scene.add(s);
      const o = new THREE.Mesh(new THREE.RingGeometry(0.58, 0.64, 40), grey); o.rotation.x = -Math.PI / 2; o.position.set(DC[0], FL + SH * Math.cos(0.42) + 0.005, -DC[1]); scene.add(o); }
    const dh = (az, h, r, m = tang) => { const a = az * Math.PI / 180, k = Math.sqrt(Math.max(0, 1 - (h / SH) ** 2)) * R + 0.02; const o = new THREE.Mesh(new THREE.CircleGeometry(r, 32), m); o.position.set(DC[0] + k * Math.cos(a), FL + h, -(DC[1] + k * Math.sin(a))); o.lookAt(DC[0] + 9 * k * Math.cos(a), FL + h + 2.2 * h, -(DC[1] + 9 * k * Math.sin(a))); scene.add(o); };
    for (const [a, h, r] of [[-50, 1.05, 0.72], [-50, 0.5, 0.7], [130, 1.0, 0.6], [130, 0.48, 0.58], [50, 1.0, 0.24], [85, 0.7, 0.18], [175, 1.3, 0.18], [-100, 1.25, 0.22], [-5, 1.55, 0.15]]) dh(a, h, r);
    dh(-12, 0.95, 0.17, B(0xb9a8e8));   // 책 소독기 — 둥근 투입구 하나

    // ④ 껍질 S2: 돔 → 동쪽. 주출입구를 향해 오목한 「듣고 보는 굴」
    // m28: 수화기 구간만 1.9, 화면 구간은 1.4 (화면을 아이 눈높이로 내림), 동쪽 끝은 1.1
    const S2 = shell([[14.71, 32.06], [15.7, 32.75], [16.8, 33.3], [17.9, 33.5], [18.9, 33.25], [19.6, 32.7], [19.95, 32.1]], 0, (t) => 1.9 - 0.5 * ss(0.48, 0.62, t) - 0.3 * ss(0.85, 1, t));
    // 법선 부호: 서→동으로 그린 껍질은 side +1 = 남쪽 면(주출입구 쪽 오목면), −1 = 북쪽 면
    for (const [x, y, h, r] of [[16.15, 33.0, 1.25, 0.24], [16.6, 33.25, 0.75, 0.2], [17.05, 33.4, 1.4, 0.22]]) { hole(S2, x, y, 1, h, r, cobalt);       // 메아리 구멍 + 수화기
      const hs = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.22, 12), white); put(hs, S2, x, y, 1, h, 0.09); hs.rotation.set(0, 0, 0.3); }
    for (const [x, y] of [[18.0, 33.5], [19.05, 33.15]]) { put(new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.72), screen), S2, x, y, 1, 0.96);            // 벽화 = 웹툰 화면
      const dk = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.08, 0.3), white); put(dk, S2, x, y, 1, 0.48, 0.18);                                              // 조작판 — 벽에서 돋음
      const js = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), coral); put(js, S2, x - 0.14, y, 1, 0.58, 0.24); const bt = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 16), coral); put(bt, S2, x + 0.16, y, 1, 0.535, 0.24); bt.rotation.set(0, 0, 0); }
    both(S2, 15.5, 32.6, 1.2, 0.16, yellow); hole(S2, 19.75, 32.45, 1, 0.6, 0.38, violet); hole(S2, 17.5, 33.45, -1, 1.2, 0.2, cobalt); hole(S2, 18.5, 33.4, -1, 0.7, 0.3, violet);

    // ⑤ 껍질 S3: 숍 — 남동 모서리에서 말려 들어간 굴. 안쪽 면의 작은 구멍마다 굿즈, 가운데 낮은 원통이 아일랜드
    const arc = (cx, cy, r, a0, a1, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
    // m28: 양 끝은 1.1, 동쪽 등만 2.0 — 문에서 숍 속이 들여다보인다
    const p3 = (t) => 1.1 + 0.9 * ss(0.15, 0.35, t) - 0.9 * ss(0.75, 0.95, t);
    const SC = [21.9, 29.4], S3 = shell(arc(SC[0], SC[1], 1.7, 120, -70), 0, p3);
    for (let i = 0; i < 8; i++) for (const h of [0.85, 1.35, 1.85]) { const deg = 105 - 22 * i - (h === 1.35 ? 11 : 0), a = deg * Math.PI / 180; if (h + 0.23 > p3((120 - deg) / 190)) continue; hole(S3, SC[0] + 1.7 * Math.cos(a), SC[1] + 1.7 * Math.sin(a), 1, h, 0.15, teal); }
    { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.85, 40), white); c.position.set(SC[0] - 0.1, FL + 0.425, -SC[1]); scene.add(c); const t = new THREE.Mesh(new THREE.CircleGeometry(0.52, 40), goods); t.rotation.x = -Math.PI / 2; t.position.set(SC[0] - 0.1, FL + 0.856, -SC[1]); scene.add(t); }
    // 주문 · 결제 화면은 아일랜드 윗면에 (m28: 껍질 끝이 낮아져서)

    // ⑥ 북쪽 벽 x 8.6–15.4: 파낸 듯한 흰 서가 벽 + 둥근 열람 구멍
    box(8.6, 15.4, 35.2, 35.6, 0, 3.0, white);
    for (let j = 0; j < 6; j++) box(8.7, 15.3, 35.17, 35.2, 0.45 + 0.42 * j, 0.47 + 0.42 * j, grey);
    for (let i = 0; i < 16; i++) for (let j = 0; j < 5; j++) if ((i * 7 + j * 3) % 4 !== 0) box(8.8 + 0.41 * i, 9.05 + 0.41 * i, 35.15, 35.19, 0.5 + 0.42 * j + (j < 2 ? 0.84 : 0), 0.78 + 0.42 * j + (j < 2 ? 0.84 : 0), book);
    for (const x of [10.0, 12.0, 14.0]) { const o = new THREE.Mesh(new THREE.CircleGeometry(0.5, 40), yellow); o.position.set(x, FL + 0.68, -35.16); o.rotation.y = Math.PI; scene.add(o); }

    // ⑦ m29 북동 모서리(데드스페이스였던 곳): 초록 웅덩이가 벽을 타고 올라 ㄱ자 서가가 된다. 점검문 두 짝은 같은 초록으로 칠한 문(앞 비움). 천장은 그대로 — 서가 2.6 에서 멈춤
    const green = B(0x1f6b4a), green2 = B(0x2c8560), spine = [book, B(0xf3f1ec), B(0xe0a21e), B(0xd4577f), B(0x9fc3b0)];
    for (const [rx, ry] of [[8.0, 1.7], [2.6, 3.7]]) { const c = new THREE.Mesh(new THREE.CircleGeometry(1, 64, Math.PI, Math.PI / 2), green); c.rotation.x = -Math.PI / 2; c.scale.set(rx, ry, 1); c.position.set(23.7, FL + 0.02, -35.3); scene.add(c); }
    for (const [x0, x1] of [[15.8, 18.1], [19.15, 22.45]]) { box(x0, x1, 35.0, 35.3, 0, 2.6, green);
      for (let j = 0; j < 7; j++) box(x0, x1, 34.98, 35.0, 0.28 + 0.36 * j, 0.3 + 0.36 * j, green2);
      for (let x = x0 + 0.08, i = 0; x < x1 - 0.2; x += 0.14, i++) for (let j = 0; j < 6; j++) if ((i * 5 + j * 3) % 7 > 1) box(x, x + 0.11, 34.96, 34.99, 0.31 + 0.36 * j, 0.53 + 0.36 * j + 0.05 * ((i + j) % 3), spine[(i * 3 + j) % 5]); }
    for (const [x0, x1] of [[18.1, 19.15], [22.45, 23.7]]) box(x0, x1, 35.0, 35.3, 2.1, 2.6, green);
    for (const [x0, x1] of [[18.22, 19.02], [22.58, 23.36]]) box(x0, x1, 35.26, 35.29, 0, 2.1, green2);
    box(23.4, 23.7, 31.6, 35.0, 0, 2.6, green);
    for (let j = 0; j < 7; j++) box(23.38, 23.4, 31.6, 35.0, 0.28 + 0.36 * j, 0.3 + 0.36 * j, green2);
    for (let y = 31.7, i = 0; y < 34.8; y += 0.14, i++) for (let j = 0; j < 6; j++) if ((i * 5 + j * 3) % 7 > 1 && !(Math.abs(y - 33.2) < 0.62 && j < 3)) box(23.36, 23.39, y, y + 0.11, 0.31 + 0.36 * j, 0.53 + 0.36 * j + 0.05 * ((i + j) % 3), spine[(i * 3 + j) % 5]);
    { const o = new THREE.Mesh(new THREE.CircleGeometry(0.5, 40), green2); o.position.set(23.35, FL + 0.68, -33.2); o.rotation.y = -Math.PI / 2; scene.add(o); }
    for (const [x, y, r, m] of [[21.5, 33.7, 0.42, green2], [22.3, 33.0, 0.3, coral]]) { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 20), m); s.position.set(x, FL + r * 0.92, -y); scene.add(s); }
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
