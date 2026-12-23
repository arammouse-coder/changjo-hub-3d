// 확정 앵글 밑그림 캡처: node shot.mjs <out 폴더> [c1,c5,...]   앵글은 angles-done.json(아티팩트 state/final 사본)
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const ROOT = 'G:/창조산업허브/3d-space', HERE = ROOT + '/work/gourmet1217', r = createRequire(ROOT + '/work/report1216/'), pp = r('puppeteer-core');
const [out, ids] = process.argv.slice(2), free = os.freemem() / 2 ** 30; if (free < 2) { console.log('메모리 부족', free); process.exit(2); }
const cuts = ['angles-done', 'cuts-extra'].flatMap((n) => JSON.parse(fs.readFileSync(HERE + '/' + n + '.json', 'utf8')).cuts).filter((c) => c.keep && (!ids || ids.split(',').includes(c.id)));
const MT = { '.html': 'text/html', '.js': 'text/javascript' };
const srv = http.createServer((q, s) => { const u = decodeURIComponent(q.url.split('?')[0]), f = u.startsWith('/three/') ? ROOT + '/node_modules' + u : HERE + '/site' + (u === '/' ? '/index.html' : u); fs.readFile(f, (e, d) => { s.writeHead(e ? 404 : 200, { 'content-type': MT[path.extname(f)] || 'application/octet-stream' }); s.end(e ? '' : d); }); }).listen(0, '127.0.0.1');
await new Promise((k) => srv.once('listening', k));
const exe = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find((f) => fs.existsSync(f)); fs.mkdirSync(out, { recursive: true });
const b = await pp.launch({ executablePath: exe, headless: 'new', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-extensions'], defaultViewport: { width: +(process.env.SHOT_W || 1920), height: +(process.env.SHOT_H || 1080) }, protocolTimeout: 120000 });
try { const p = await b.newPage(); p.on('pageerror', (e) => console.log('오류', e.message)); p.on('console', (m) => { if (/error|warn/.test(m.type())) console.log(m.type(), m.text().slice(0, 300)); });
  await p.goto(`http://127.0.0.1:${srv.address().port}/`, { waitUntil: 'domcontentloaded' }); await p.waitForFunction('window.__done', { timeout: 60000 }); console.log(JSON.stringify(await p.evaluate('window.__info')));
  for (const c of cuts) { const d = await p.evaluate((c) => window.__shot(c), c); fs.writeFileSync(`${out}/${c.id}.png`, Buffer.from(d.split(',')[1], 'base64')); console.log(c.id, c.title); }
  if (process.argv[4]) { const q = process.argv[4].split(',').map(Number), d = await p.evaluate((q) => window.__plan(...q), q); fs.writeFileSync(out + '/plan.png', Buffer.from(d.split(',')[1], 'base64')); } // 배치 확인용 평면: u0,u1,v0,v1
} finally { await b.close(); srv.close(); }
