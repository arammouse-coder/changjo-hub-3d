// 문서 HTML → PDF + 장면 모음 보드 PNG. 사용: node tools/print1212.mjs [--shots 2,4,7 --shotdir <폴더>]
// 다시 굽기: node tools/book1212.mjs; node tools/print1212.mjs
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(ROOT, 'generated', 'rev1212', 'doc');
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const shots = (arg('--shots') || '').split(',').filter(Boolean).map(Number);
const shotdir = arg('--shotdir');

const browser = await puppeteer.launch({
  executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  headless: true,
});
const page = await browser.newPage();
await page.setViewport({ width: 1600, height: 900 });
await page.goto(pathToFileURL(path.join(dir, 'book.html')).href, { waitUntil: 'networkidle0', timeout: 180000 });
await page.evaluate(() => Promise.all([...document.images].map((i) => i.complete || new Promise((r) => { i.onload = i.onerror = r; }))));
const bad = await page.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).map((i) => i.getAttribute('src')));
if (bad.length) console.log('빠진 그림:', bad.join(', '));
// 넘침 검사: 쪽 밖으로 나간 글 상자
const over = await page.evaluate(() => [...document.querySelectorAll('section.pg')].map((s, i) => {
  const r = s.getBoundingClientRect();
  const o = [...s.querySelectorAll('.txt,.side1,.sideb,.left,.cols,.bwrap,.hd,.box')].some((e) => { const b = e.getBoundingClientRect(); return b.bottom > r.bottom - 34 || b.right > r.right + 1 || e.scrollHeight > e.clientHeight + 2 && getComputedStyle(e).overflow !== 'visible'; });
  return o ? i + 1 : 0;
}).filter(Boolean));
if (over.length) console.log('넘침 의심 쪽:', over.join(', '));
const pages = await page.$$('section.pg');
await pages[1].screenshot({ path: path.join(dir, '콘텐츠라이브러리_한눈에보기_보드_10차.png') });
if (shotdir) {
  fs.mkdirSync(shotdir, { recursive: true });
  for (const k of shots) if (pages[k - 1]) await pages[k - 1].screenshot({ path: path.join(shotdir, `p${String(k).padStart(2, '0')}.png`) });
}
await page.pdf({ path: path.join(dir, '콘텐츠라이브러리_한눈에보기_10차.pdf'), preferCSSPageSize: true, printBackground: true, timeout: 300000 });
console.log('pages', pages.length, 'saved', dir);
await browser.close();
