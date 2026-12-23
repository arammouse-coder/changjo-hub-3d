// 사용: node tools/capture.mjs [base=http://localhost:4173] [id1,id2,...]
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const base = process.argv[2] || 'http://localhost:4173';
const only = process.argv[3] ? process.argv[3].split(',') : null;
const outDir = process.env.CAP_OUT || path.join(root, 'generated', 'story', 'v4');
const PREFIX = process.env.CAP_PREFIX ?? 'cap_';
const QS = process.env.CAP_QS ? '&' + process.env.CAP_QS : '';
fs.mkdirSync(outDir, { recursive: true });

const src = fs.readFileSync(path.join(root, 'src', 'library', 'cuts.js'), 'utf8');
const ids = only || [...src.matchAll(/\bid: '([^']+)'/g)].map((m) => m[1]);

const browser = await puppeteer.launch({
  executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  headless: 'new',
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'],
  protocolTimeout: 600000,
});
const W = +(process.env.CAP_W || 1920), H = +(process.env.CAP_H || 1080);
const CONC = +(process.env.CAP_CONC || 4);
async function shoot(id) {
  const page = await browser.newPage();
  page.on('console', (m) => { if (m.type() === 'error') console.log(`[${id}] console:`, m.text()); });
  page.on('pageerror', (e) => console.log(`[${id}] pageerror:`, e.message));
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
  const t0 = Date.now();
  await page.goto(`${base}/library.html?cut=${id}${QS}`, { waitUntil: 'load', timeout: 180000 });
  await page.waitForFunction('window.__ready === true', { timeout: +(process.env.CAP_TIMEOUT || 300000), polling: 500 });
  const out = path.join(outDir, `${PREFIX}${id}.png`);
  await page.screenshot({ path: out });
  console.log('saved', out, ((Date.now() - t0) / 1000).toFixed(1) + 's');
  await page.close();
}
const queue = [...ids];
await Promise.all(Array.from({ length: CONC }, async () => { while (queue.length) { const id = queue.shift(); try { await shoot(id); } catch (e) { console.log('fail', id, e.message); } } }));
await browser.close();
