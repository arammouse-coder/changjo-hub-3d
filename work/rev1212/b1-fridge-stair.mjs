// 12-18 북 프리지 컷 계단 기준: 실제 골조(SKP) 계단만 같은 시점에서 찍는다
// 실행: 3d-space 에서  node work/rev1212/b1-fridge-stair.mjs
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
console.log('free', g().toFixed(1)); if (g() < 2.0) { console.log('ABORT low RAM'); process.exit(2); }
let browser, minFree = 99;
setInterval(() => { minFree = Math.min(minFree, g()); if (g() < 1.2) { console.log('LOW RAM stop'); try { browser.process().kill(); } catch {} process.exit(6); } }, 2000).unref();
const url = pathToFileURL(path.resolve('generated/rev1212/doc/상상케이브_컬쳐고멧_3D_10차.html')).href + '?shell=1&cut=b1_arrive&mood=day';
browser = await puppeteer.launch({ executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', headless: 'new', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'], protocolTimeout: 300000 });
try {
  const page = await browser.newPage(); page.on('pageerror', (e) => console.log('pageerror:', e.message));
  await page.setViewport({ width: 1600, height: 900 });
  await page.goto(url, { waitUntil: 'load', timeout: 300000 });
  await page.waitForFunction('window.__ready === true && !!window.__app', { timeout: 300000, polling: 500 });
  const frames = async (n) => { const f0 = await page.evaluate(() => window.__app.frames); await page.waitForFunction((t) => window.__app.frames >= t, { timeout: 240000, polling: 200 }, f0 + n); };
  const Y = (h) => -5.4 + h, arg = (k) => (process.argv.find((a) => a.startsWith(k + '=')) || '').slice(k.length + 1);
  const CAMS = JSON.parse(fs.readFileSync('work/rev1212/fridge-cams.json', 'utf8'));
  for (const [n, c] of CAMS) { await page.evaluate((k) => window.__app.setCam(k.pos, { target: k.target, fov: k.fov }), { pos: [c[0], Y(c[2]), -c[1]], target: [c[3], Y(c[5]), -c[4]], fov: c[6] }); await frames(4);
    await page.screenshot({ path: `generated/rev1212/3d/fridge_ref_${n}.png` }); console.log('saved', n); }
} finally { try { await browser.close(); } catch {} console.log('minFree', minFree.toFixed(1)); }