// 평면 시트 검토 모드 시험 — 실제로 눌러 표시가 남고 복사 글이 나오는지 확인
// 사용: node tools/plan1212-review-test.mjs [스크린샷 경로]
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const url = pathToFileURL(path.join(root, 'generated', 'rev1212', 'plan', 'index.html')).href;
const browser = await puppeteer.launch({ executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', headless: 'new', args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 1500, height: 950 });
page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
page.on('console', (m) => { if (m.type() === 'error') console.log('console:', m.text()); });
await page.goto(url, { waitUntil: 'load' });
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: 'load' });

const center = (sel) => page.evaluate((s) => { const e = document.querySelector(s); e.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, sel);
const txt = (sel) => page.$eval(sel, (e) => e.textContent);

// 1) B1 요소 12 → 옮기기
let [x, y] = await center('#b1 svg g.tg[data-no="12"]');
await page.mouse.click(x, y);
console.log('팝업:', await txt('.rv-title'));
await page.click('.rv-acts button[data-a="move"]');
await page.type('.rv-memo', '숍 쪽으로');
await page.click('.rv-ok');
console.log('안내:', await txt('.rv-hint'));
await page.mouse.click(x + 90, y - 60);
// 2) B1 빈 자리 → 메모 (Ctrl+Enter 저장)
await page.mouse.click(x + 200, y - 250);
console.log('팝업:', await txt('.rv-title'));
await page.type('.rv-memo', '여기에 낮은 벤치 추가');
await page.keyboard.down('Control'); await page.keyboard.press('Enter'); await page.keyboard.up('Control');
if (process.argv[2]) await page.screenshot({ path: process.argv[2] });
// 3) 1F 요소 24(긴 상) 도형 → 빼기
[x, y] = await center('#f1 svg g.it[data-no="26"] rect');
await page.mouse.click(x, y);
console.log('팝업:', await txt('.rv-title'));
await page.click('.rv-acts button[data-a="del"]');
await page.click('.rv-ok');
// 4) 정하실 것
await page.evaluate(() => document.querySelector('li[data-dec="1"] .opt').scrollIntoView({ block: 'center', behavior: 'instant' }));
await page.click('li[data-dec="1"] .opt:nth-child(1)');
await page.click('li[data-dec="5"] .opt:nth-child(1)');
await page.click('li[data-dec="5"] .opt:nth-child(3)');
await page.type('li[data-dec="6"] .dmemo', '낮은 쪽이 좋음');
console.log('띠:', await txt('.rv-count'));
console.log('--- 복사 글 ---\n' + await page.$eval('.rv-text', (e) => e.value));
// 5) 새로 고침 뒤에도 남는가
await page.reload({ waitUntil: 'load' });
console.log('새로 고침 뒤:', await txt('.rv-count'), '· 핀', await page.$$eval('.rv-pin', (a) => a.length));
await page.evaluate(() => localStorage.clear());
await browser.close();
