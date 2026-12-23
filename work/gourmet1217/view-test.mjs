// 보기 페이지 점검(그림 없이 숫자 · 로그만): node view-test.mjs   먼저 node start.mjs 5216 을 켜 둔다
import { createRequire } from 'node:module'; import fs from 'node:fs'; import os from 'node:os';
const pp = createRequire('G:/창조산업허브/3d-space/work/report1216/')('puppeteer-core'); if (os.freemem() / 2 ** 30 < 2) { console.log('메모리 부족'); process.exit(2); }
const exe = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find((f) => fs.existsSync(f));
const b = await pp.launch({ executablePath: exe, headless: 'new', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-extensions'], defaultViewport: { width: 1280, height: 720 }, protocolTimeout: 120000 });
try { const p = await b.newPage(); p.on('pageerror', (e) => console.log('오류', e.message)); p.on('console', (m) => { if (m.type() === 'error') console.log('콘솔', m.text().slice(0, 200), m.location().url); });
  await p.goto('http://localhost:5216/?view', { waitUntil: 'domcontentloaded' }); await p.waitForFunction('window.__view', { timeout: 60000 }); const S = () => p.evaluate(() => { const c = window.__pl.cam; return { u: +c.position.x.toFixed(2), v: +(-c.position.z).toFixed(2), h: +c.position.y.toFixed(2), yaw: +c.rotation.y.toFixed(3), fov: c.fov }; });
  console.log('정보', JSON.stringify(await p.evaluate('window.__info')), '버튼', await p.$$eval('#cuts button', (x) => x.map((y) => y.textContent).join(' | ')));
  const s0 = await S(); await p.keyboard.down('KeyW'); await new Promise((k) => setTimeout(k, 1200)); await p.keyboard.up('KeyW'); const s1 = await S(); await p.keyboard.down('KeyD'); await new Promise((k) => setTimeout(k, 800)); await p.keyboard.up('KeyD'); const s2 = await S();
  await p.mouse.move(800, 400); await p.mouse.down(); await p.mouse.move(900, 400, { steps: 5 }); await p.mouse.up(); await new Promise((k) => setTimeout(k, 200)); const s3 = await S(); console.log('시작', s0, '\nW', s1, '\nD', s2, '\n끌기', s3);
  await p.evaluate(() => document.querySelectorAll('#cuts button')[3].click()); console.log('앵글 4번', await S()); await p.evaluate(() => document.querySelector('#ceil').click()); console.log('천장', await p.evaluate(() => window.__pl.G.ceiling.visible));
  const fps = await p.evaluate(() => new Promise((ok) => { let n = 0; const t0 = performance.now(), f = () => { n++; performance.now() - t0 > 2000 ? ok(Math.round(n / 2)) : requestAnimationFrame(f); }; dispatchEvent(new WheelEvent('wheel')); f(); })); console.log('초당 프레임', fps);
} finally { await b.close(); }
