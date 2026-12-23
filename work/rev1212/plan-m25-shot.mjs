// plan-B1-m25.html → PNG (WebGL 없음). 실행: 3d-space 에서 node work/rev1212/plan-m25-shot.mjs — 3D 캡처가 끝난 뒤에만
import puppeteer from 'puppeteer-core';
import fs from 'fs'; import path from 'path'; import { pathToFileURL } from 'url';
const lock = path.resolve('work/rev1212/cap.lock');
if (fs.existsSync(lock)) { console.log('다른 캡처가 도는 중 — 중단'); process.exit(3); }
const browser = await puppeteer.launch({ executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', headless: 'new', args: ['--disable-gpu', '--no-sandbox'] });
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1872, height: 1100, deviceScaleFactor: 1.5 });
  await page.goto(pathToFileURL(path.resolve('generated/rev1212/plan/plan-B1-m25.html')).href, { waitUntil: 'load' });
  await page.screenshot({ path: 'generated/rev1212/plan/plan-B1-m25.png', fullPage: true });
  console.log('saved plan');
} finally { await browser.close(); }
