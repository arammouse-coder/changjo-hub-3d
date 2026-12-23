// 사용: node tools/cap1212.mjs <base> <id1,id2|walk> [qs]
//   컷 캡처: 1600×900 PNG → generated/rev1212/3d/   ·   walk: 실제 키 · 끌기 입력 시험
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root =path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const base = process.argv[2] || 'http://localhost:5212';
const what = process.argv[3] || 'b1_hall';
const qs = process.argv[4] ? '&' + process.argv[4] : '';
const outDir = path.join(root, 'generated', 'rev1212', '3d');
fs.mkdirSync(outDir, { recursive: true });

// ── PC 보호 (2026-12-11 밤: 헤드리스 셋이 동시에 돌아 PC 가 먹통 → 블루스크린 0x9F) ──
// 1) 낮은 우선순위 — 자식인 브라우저도 물려받아, 사용자가 쓰는 프로그램이 먼저 CPU 를 받는다
try { os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL); } catch { /* 못 바꿔도 진행 */ }
// 2) 메모리 여유가 모자라면 시작하지 않는다 (소프트웨어 렌더는 수 GB 를 쓴다)
if (os.freemem() < 2.8 * 2 ** 30) { console.log('메모리 여유 ' + (os.freemem() / 2 ** 30).toFixed(1) + ' GB — 2.8 GB 보다 적어 캡처를 시작하지 않는다'); process.exit(3); }
// 2-1) 배터리로 돌 때는 시작하지 않는다 — 무거운 렌더가 전원 전환(충전기 ↔ 배터리 · 화면 꺼짐)과 겹친 날 PC 가 두 번 꺼졌다. CAP_ON_BATTERY=1 로만 넘긴다
try {
  const st = execSync('powershell -NoProfile -Command "(Get-CimInstance Win32_Battery).BatteryStatus"', { encoding: 'utf8', timeout: 15000 }).trim();
  if (['1', '4', '5'].includes(st) && !process.env.CAP_ON_BATTERY) { console.log('배터리로 동작 중 — 충전기를 연결한 뒤 캡처한다'); process.exit(5); }
} catch { /* 확인하지 못하면 진행 */ }
// 3) 헤드리스 3D 는 한 번에 하나 — 잠금을 쥔 프로세스가 살아 있는 동안은 절대 풀지 않는다 (시간으로 풀지 않는다)
const lock = path.join(root, 'work', 'rev1212', 'cap.lock');
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
for (;;) {
  try { fs.writeFileSync(lock, String(process.pid), { flag: 'wx' }); break; }
  catch {
    let pid = 0;
    try { pid = +fs.readFileSync(lock, 'utf8'); } catch { continue; }
    if (!pid || !alive(pid)) { try { fs.unlinkSync(lock); } catch { /* 이미 풀림 */ } continue; }
    console.log('다른 캡처(pid ' + pid + ')가 도는 중 — 기다림'); await new Promise((r) => setTimeout(r, 8000));
  }
}
const unlock = () => { try { fs.unlinkSync(lock); } catch { /* 이미 풀림 */ } };
let browser = null;
const killBrowser = () => { try { browser?.process()?.kill(); } catch { /* 이미 끝남 */ } };
process.on('exit', () => { killBrowser(); unlock(); });
process.on('SIGINT', () => { killBrowser(); unlock(); process.exit(130); });
// 4) 전체 시간 제한 — 멈춘 브라우저가 CPU 를 붙잡고 남지 않게 (기본 25 분, CAP_LIMIT_MIN 으로 바꿈)
setTimeout(() => { console.log('시간 제한을 넘겨 캡처를 끝낸다'); killBrowser(); unlock(); process.exit(4); }, (+process.env.CAP_LIMIT_MIN || 25) * 60000).unref();

// 5) 도는 동안 감시 — 여유 메모리 1.2 GB 미만이면 바로 멈춘다 (PC 가 먹통이 되기 전에)
setInterval(() => { if (os.freemem() < 1.2 * 2 ** 30) { console.log('메모리 부족 — 캡처를 멈춘다'); killBrowser(); unlock(); process.exit(6); } }, 2000).unref();
let minFree = 99; setInterval(() => { minFree = Math.min(minFree, os.freemem() / 2 ** 30); }, 2000).unref();
process.on('exit', () => console.log('가장 적었던 여유 메모리 ' + minFree.toFixed(1) + ' GB'));

browser = await puppeteer.launch({
  executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  headless: 'new',
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'],
  protocolTimeout: 300000,
});
const page = await browser.newPage();
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('console:', m.text().slice(0, 300)); });
page.on('pageerror', (e) => console.log('pageerror:', e.message));
await page.setViewport({ width: +process.env.CAP_W || 1600, height: +process.env.CAP_H || 900, deviceScaleFactor: 1 });
const ready =() => page.waitForFunction('window.__ready === true', { timeout: 300000, polling: 500 });

if (what === 'eval') { // 모델에서 값 재기: node tools/cap1212.mjs <base> eval <식이 든 js 파일>
  await page.setViewport({ width: 320, height: 180, deviceScaleFactor: 1 });
  await page.goto(base + "/rev1212.html?cut=f1_stair", { waitUntil: 'load', timeout: 180000 }); await ready();
  console.log(JSON.stringify(await page.evaluate(fs.readFileSync(process.argv[4], 'utf8'))));
} else if (what === 'walk') {
  await page.setViewport({ width: 640, height: 360, deviceScaleFactor: 1 });
  await page.goto(`${base}/rev1212.html`, { waitUntil: 'load', timeout: 180000 });
  await ready();
  { const bl = await page.evaluate(() => window.__bookLog || []); (await import('node:fs')).writeFileSync('work/rev1212/books.json', JSON.stringify(bl)); console.log('books', bl.length); }
  const snap = () => page.evaluate(() => { const a = window.__app; return { x: a.camera.position.x, y: a.camera.position.y, z: a.camera.position.z, yaw: a.yaw, floor: a.floor }; });
  // 헤드리스는 프레임이 느리다 — 시간이 아니라 프레임 수로 기다린다
  const frames = async (n) => { const f0 = await page.evaluate(() => window.__app.frames); await page.waitForFunction((t) => window.__app.frames >= t, { timeout: 240000, polling: 200 }, f0 + n); };
  const p0 = await snap();
  await page.keyboard.down('KeyW'); await frames(8); await page.keyboard.up('KeyW');
  const p1 = await snap();
  await page.mouse.move(320, 180); await page.mouse.down(); await page.mouse.move(520, 180, { steps: 8 }); await page.mouse.up(); await frames(2);
  const p2 = await snap();
  await page.keyboard.down('ArrowLeft'); await frames(6); await page.keyboard.up('ArrowLeft');
  const p3 = await snap();
  const moved = Math.hypot(p1.x - p0.x, p1.z - p0.z), strafed = Math.hypot(p3.x - p1.x, p3.z - p1.z);
  console.log(JSON.stringify({ start: p0, afterW: p1, afterDrag: p2, afterLeft: p3, moved: +moved.toFixed(2), yawDelta: +(p2.yaw - p1.yaw).toFixed(3), strafed: +strafed.toFixed(2) }, null, 1));
  console.log(moved > 0.3 && Math.abs(p2.yaw - p1.yaw) > 0.3 && p2.yaw < p1.yaw && strafed > 0.2 ? 'WALK OK' : 'WALK FAIL');
} else {
  let loaded = false;
  for (const id of what.split(',')) {
    const t0 = Date.now();
    // 빠른 길: 이미 열린 화면에서 컷만 바꾼다. 안 되면(첫 컷 · 화면이 새로 고쳐짐 · 옛 main.js) 페이지를 다시 연다
    if (id.startsWith('view:')) { // 도면 시점(평면 · 천장평면 · 조감 · ISO): node tools/cap1212.mjs <base> view:F1_iso 'm1215=1&isofrom=sw'
      const vid = id.slice(5);
      if (!loaded) { await page.goto(`${base}/rev1212.html?cut=${process.env.CAP_BASECUT || 'm24_barset'}${qs}`, { waitUntil: 'load', timeout: 180000 }); await ready(); loaded = true; }
      const ok = await page.evaluate((k) => window.__view(k), vid); await ready();
      const out = path.join(outDir, `${vid}${process.env.CAP_SUFFIX || ''}.png`);
      await page.screenshot({ path: out });
      console.log(ok ? 'saved' : '시점 없음 —', out, ((Date.now() - t0) / 1000).toFixed(1) + 's');
      continue;
    }
    let fast = false;
    if (loaded && !process.env.CAP_SLOW) {
      try {
        fast = await page.evaluate((k) => typeof window.__goCut === 'function' && window.__goCut(k), id);
        if (fast) { await ready(); fast = await page.evaluate((k) => window.__cutNow === k, id); }
      } catch { fast = false; }
    }
    if (!fast) {
      await page.goto(`${base}/rev1212.html?cut=${id}${qs}`, { waitUntil: 'load', timeout: 180000 });
      await ready();
      loaded = true;
    }
    const out = path.join(outDir, `${id}${process.env.CAP_SUFFIX || ''}.png`);
    try { await page.screenshot({ path: out }); }
    catch (e) { // 찍는 순간 화면이 새로 고쳐지면(소스 저장) 끊긴다 — 다시 열어 한 번 더
      console.log('스크린샷 실패 — 다시 열어 한 번 더:', String(e.message).slice(0, 80));
      await page.goto(`${base}/rev1212.html?cut=${id}${qs}`, { waitUntil: 'load', timeout: 180000 });
      await ready(); loaded = true;
      await page.screenshot({ path: out });
    }
    console.log('saved', out, ((Date.now() - t0) / 1000).toFixed(1) + 's');
  }
}
await browser.close();
