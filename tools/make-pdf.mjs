// Renders storybook/storybook.html to output/콘텐츠라이브러리&숍_스토리북.pdf via Edge (puppeteer-core)
import puppeteer from 'puppeteer-core';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const htmlPath = path.join(root, 'storybook', 'storybook.html');
const outDir = path.join(root, 'output');
fs.mkdirSync(outDir, { recursive: true });
const outPath = path.join(outDir, process.argv[2] || '콘텐츠라이브러리&숍_스토리북.pdf');

const browser = await puppeteer.launch({
  executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  headless: true,
  args: ['--allow-file-access-from-files', '--disable-web-security'],
});
const page = await browser.newPage();
await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'networkidle0', timeout: 120000 });
await page.evaluate(async () => {
  await document.fonts.ready;
  await Promise.all([...document.images].map((im) => im.complete ? 0 : new Promise((r) => { im.onload = im.onerror = r; })));
});
const info = await page.evaluate(() => ({
  fonts: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.weight),
  broken: [...document.images].filter((im) => !im.naturalWidth).map((im) => im.src),
  pages: document.querySelectorAll('.pg').length,
}));
console.log(JSON.stringify(info));
await page.pdf({ path: outPath, width: '338.67mm', height: '190.5mm', printBackground: true, preferCSSPageSize: true });
await browser.close();
console.log(outPath);
