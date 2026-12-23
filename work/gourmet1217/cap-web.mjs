// 공개 앵글 페이지(1F 컬처고멧 3안)를 열어 확정 앵글 c1 만 3D 캡처한다: node cap-web.mjs <out.png>
import { createRequire } from 'node:module'; import os from 'node:os'; import fs from 'node:fs';
const r = createRequire('G:/창조산업허브/3d-space/work/report1216/'), pp = r('puppeteer-core');
const out = process.argv[2], URL_ = 'https://claude.ai/artifact/U9ksUvFJ2FwG8atoxfnMs6';
// 2026-12-17T14:16 확정값(state/final)
const C = { u: 2.8767, v: 12.1923, h: 1.7, a: 0.9404, tilt: -0.01, fov: 80, persp: 2 };
const free = os.freemem() / 2 ** 30; console.log('남은 메모리 GB', free.toFixed(1)); if (free < 2.2) process.exit(2);
const exe = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find((f) => fs.existsSync(f));
const b = await pp.launch({ executablePath: exe, headless: 'new', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-extensions'], defaultViewport: { width: 1920, height: 1080 }, protocolTimeout: 200000 });
try {
  const p = await b.newPage(); const res = await p.goto(URL_, { waitUntil: 'domcontentloaded', timeout: 45000 });
  console.log('응답', res && res.status(), await p.title());
  let F = null; const t0 = Date.now();
  while (Date.now() - t0 < 120000) {
    for (const f of p.frames()) { try { if (await f.evaluate(() => !!(window.__pl && window.__pl.ready && window.__pl.cam))) { F = f; break; } } catch {} }
    if (F) break;
    if (Date.now() - t0 > 25000 && p.frames().length < 2) { console.log('아티팩트 화면이 열리지 않음:', (await p.evaluate(() => document.body.innerText)).slice(0, 300)); break; }
    await new Promise((k) => setTimeout(k, 1500));
  }
  if (!F) { console.log('3D 준비 안 됨, 프레임', p.frames().map((f) => f.url().slice(0, 90))); process.exitCode = 3; }
  else {
    const d = await F.evaluate((c) => {
      const P = window.__pl, two = c.persp === 2; P.setPose(c.u, c.v, c.a - Math.PI / 2, two ? 0 : Math.atan(c.tilt), P.F0 + c.h); P.cam.fov = c.fov;
      const W = innerWidth, H = innerHeight; if (two) P.cam.setViewOffset(W, H, 0, (-c.tilt / Math.tan((c.fov * Math.PI) / 360)) * H / 2, W, H); P.cam.updateProjectionMatrix();
      return { img: P.capture(), W, H, pos: P.cam.position.toArray() };
    }, C);
    fs.writeFileSync(out, Buffer.from(d.img.split(',')[1], 'base64')); console.log('저장', out, d.W + 'x' + d.H, d.pos);
  }
} finally { await b.close(); }
