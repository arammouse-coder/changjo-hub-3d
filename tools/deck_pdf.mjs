// 여러 쪽 가로 덱 HTML(@page 크기 지정) → PDF. cap.lock 을 기다려 헤드리스가 겹치지 않게 한다.
// node tools/deck_pdf.mjs <html 경로> <출력 이름(확장자 없이)>
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [src, outBase] = process.argv.slice(2);
const lock = path.join(root, 'work', 'rev1212', 'cap.lock');
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };
for (;;) {
  try { fs.writeFileSync(lock, String(process.pid), { flag: 'wx' }); break; } catch {
    let pid = 0; try { pid = +fs.readFileSync(lock, 'utf8'); } catch { continue; }
    if (!pid || !alive(pid)) { try { fs.unlinkSync(lock); } catch {} continue; }
    await new Promise((r) => setTimeout(r, 3000));
  }
}
const unlock = () => { try { fs.unlinkSync(lock); } catch {} };
process.on('exit', unlock);

const browser = await puppeteer.launch({ executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', headless: true, args: ['--no-sandbox'] });
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(path.resolve(src)).href, { waitUntil: 'networkidle0', timeout: 120000 });
  await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; }))); });
  const broken = await page.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).map((i) => i.getAttribute('src')));
  if (broken.length) console.log('빠진 그림:', broken.join(', '));
  await page.pdf({ path: outBase + '.pdf', preferCSSPageSize: true, printBackground: true });
  // 쪽마다 미리보기 PNG (첫 쪽 · 둘째 쪽만 — 확인용)
  const n = await page.evaluate(() => document.querySelectorAll('.pg').length);
  for (const i of [0, 1]) {
    if (i >= n) break;
    const el = (await page.$$('.pg'))[i];
    await el.screenshot({ path: `${outBase}_p${i + 1}.png` });
  }
  console.log('saved', outBase + '.pdf', 'pages', n);
} finally { await browser.close(); unlock(); }
