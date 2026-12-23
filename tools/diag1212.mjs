// 진단: 페이지가 어디서 막히는지 (빌드 · 첫 프레임) — 작은 화면 · 낮은 우선순위 · 캡처와 같은 잠금. 사용: node tools/diag1212.mjs [cut] [초]
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cut = process.argv[2] || 'b1_hall';
const limit = +(process.argv[3] || 150) * 1000;
try { os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL); } catch { /* 진행 */ }
if (os.freemem() < 3.5 * 2 ** 30) { console.log('메모리 여유 부족 — 시작하지 않는다'); process.exit(3); }
const lock = path.join(root, 'work', 'rev1212', 'cap.lock');
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
try { fs.writeFileSync(lock, String(process.pid), { flag: 'wx' }); }
catch { const pid = +fs.readFileSync(lock, 'utf8'); if (pid && alive(pid)) { console.log('다른 캡처(pid ' + pid + ')가 도는 중 — 진단을 시작하지 않는다'); process.exit(2); } fs.writeFileSync(lock, String(process.pid)); }
let browser = null;
const done = () => { try { browser?.process()?.kill(); } catch { /* 끝남 */ } try { fs.unlinkSync(lock); } catch { /* 풀림 */ } };
process.on('exit', done);
setTimeout(() => { console.log('시간 제한'); done(); process.exit(4); }, limit + 60000).unref();
browser = await puppeteer.launch({
  executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', headless: 'new',
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'], protocolTimeout: 30000,
});
const page = await browser.newPage();
const t0 = Date.now(), T = () => ((Date.now() - t0) / 1000).toFixed(0) + 's';
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log(T(), 'console:', m.text().slice(0, 400)); });
page.on('pageerror', (e) => console.log(T(), 'pageerror:', e.message.slice(0, 400)));
await page.setViewport({ width: 320, height: 180, deviceScaleFactor: 1 });
try { await page.goto(`http://localhost:5212/rev1212.html?cut=${cut}`, { waitUntil: 'load', timeout: 120000 }); console.log(T(), 'load'); } catch (e) { console.log(T(), 'goto:', e.message); }
let last = '';
while (Date.now() - t0 < limit) {
  let s;
  try { s = await page.evaluate(() => { const a = window.__app; if (!a) return 'app 없음 (빌드 중이거나 실패)'; let n = 0, tri = 0, lights = 0; a.scene.traverse((o) => { if (o.isMesh) { n++; const g = o.geometry; tri += ((g.index ? g.index.count : g.attributes.position.count) / 3) * (o.isInstancedMesh ? o.count : 1); } if (o.isLight) lights++; }); return JSON.stringify({ frames: a.frames, ready: !!window.__ready, meshes: n, tri: Math.round(tri), lights, calls: a.renderer.info.render.calls, programs: a.renderer.info.programs ? a.renderer.info.programs.length : -1, geo: a.renderer.info.memory.geometries, tex: a.renderer.info.memory.textures }); }); }
  catch (e) { s = 'evaluate 막힘: ' + e.message.slice(0, 80); }
  if (s !== last) { console.log(T(), s, 'free GB', (os.freemem() / 2 ** 30).toFixed(1)); last = s; }
  if (s.includes('"ready":true')) break;
  await new Promise((r) => setTimeout(r, 5000));
}
await browser.close();
