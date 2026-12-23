// 골조 단면선 뽑기 → work/rev1212/section.json   (사용: node tools/section1212.mjs [base])
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const base = process.argv[2] || 'http://localhost:5212';
const outDir = path.join(root, 'work', 'rev1212');
fs.mkdirSync(outDir, { recursive: true });
const browser = await puppeteer.launch({
  executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', headless: 'new',
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'], protocolTimeout: 600000,
});
const page = await browser.newPage();
page.on('pageerror', (e) => console.log('pageerror:', e.message));
await page.setViewport({ width: 320, height: 200, deviceScaleFactor: 1 });
await page.goto(`${base}/rev1212.html?shell&section`, { waitUntil: 'load', timeout: 180000 });
await page.waitForFunction('!!window.__sections', { timeout: 300000, polling: 500 });
const s = await page.evaluate(() => window.__sections);
fs.writeFileSync(path.join(outDir, 'section.json'), JSON.stringify(s));
console.log('B1', s.B1.length, 'F1', s.F1.length, 'stair', s.stair.length, 'columns', s.columns.length);
await browser.close();
