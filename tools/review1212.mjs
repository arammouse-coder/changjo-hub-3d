// 콘텐츠라이브러리 수정 요청 — 로컬 서버 (Node 내장 모듈만)
// node tools/review1212.mjs [port=5213]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const PORT = Number(process.argv[2]) || 5213;
const HTML = path.join(HERE, 'review1212.html');
const DOC = path.join(ROOT, 'generated', 'rev1212', 'doc');
const IMG = path.join(DOC, 'img');
const BOOK = path.join(DOC, 'book.html');
const FB = path.join(ROOT, 'work', 'rev1212', 'feedback');
const INBOX = path.join(FB, 'inbox');
const DONE = path.join(FB, 'done');
const ATT = path.join(FB, 'att');
const DRAFT = path.join(FB, 'draft.json');
const STATUS = path.join(FB, 'status.json');
const MAX_BODY = 15 * 1024 * 1024;
const IMG_EXT = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif' };

for (const d of [FB, INBOX, DONE, ATT]) fs.mkdirSync(d, { recursive: true });

const pad = n => String(n).padStart(2, '0');
function stamp(d = new Date()) {
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
}
function isoLocal(d = new Date()) {
  const off = -d.getTimezoneOffset();
  const s = off >= 0 ? '+' : '-';
  const a = Math.abs(off);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}${s}${pad(Math.floor(a / 60))}:${pad(a % 60)}`;
}
function readJson(f, dflt) {
  try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch { return dflt; }
}
function writeJson(f, obj) {
  const tmp = f + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(obj, null, 2), 'utf8');
  fs.renameSync(tmp, f);
}
function mtimeOf(f) {
  try { return Math.round(fs.statSync(f).mtimeMs); } catch { return 0; }
}
const rel = f => path.relative(ROOT, f).split(path.sep).join('/');

// book.html 의 const S=[ … ]; 에서 컷 목록
function readCuts() {
  let src = '';
  try { src = fs.readFileSync(BOOK, 'utf8'); } catch { return []; }
  const i = src.indexOf('const S=[');
  if (i < 0) return [];
  const j = src.indexOf('}];', i);
  const block = src.slice(i, j < 0 ? undefined : j + 3);
  const re = /\{id:'([^']+)',c:'[^']*',fl:'([^']+)',no:'([^']+)',t:'([^']*)'/g;
  const out = [];
  let m;
  while ((m = re.exec(block))) {
    const [, id, fl, no, title] = m;
    // 생성 그림이 아직 없으면 book1212 가 복사해 둔 3D 캡처(_cap.png)로
    let file = `${id}_img.jpg`;
    if (!fs.existsSync(path.join(IMG, file)) && fs.existsSync(path.join(IMG, `${id}_cap.png`))) file = `${id}_cap.png`;
    out.push({ id, fl, no, title, img: `/img/${file}`, mtime: mtimeOf(path.join(IMG, file)) });
  }
  return out;
}
function extras() {
  return [
    { id: 'plan_b1', fl: 'B1', no: '평면', title: '평면 B1', img: '/img/plan-B1.png', mtime: mtimeOf(path.join(IMG, 'plan-B1.png')) },
    { id: 'plan_f1', fl: '1F', no: '평면', title: '평면 1F', img: '/img/plan-F1.png', mtime: mtimeOf(path.join(IMG, 'plan-F1.png')) },
  ];
}
function general() {
  return { id: 'general', fl: '', no: '', title: '공통 · 전체 (ISO)', img: '/img/iso.png', mtime: mtimeOf(path.join(IMG, 'iso.png')) };
}
function readRounds() {
  const list = [];
  for (const [dir, where] of [[INBOX, 'inbox'], [DONE, 'done']]) {
    let names = [];
    try { names = fs.readdirSync(dir).filter(n => n.endsWith('.json')); } catch {}
    for (const n of names) {
      const r = readJson(path.join(dir, n), null);
      if (!r) continue;
      const items = Array.isArray(r.items) ? r.items : [];
      list.push({ round: r.round || n.replace(/\.json$/, ''), sentAt: r.sentAt || '', count: items.length, where, items });
    }
  }
  list.sort((a, b) => (a.round < b.round ? 1 : a.round > b.round ? -1 : 0));
  return list.slice(0, 20);
}

function send(res, code, body, type = 'application/json; charset=utf-8') {
  const buf = Buffer.isBuffer(body) ? body : Buffer.from(typeof body === 'string' ? body : JSON.stringify(body), 'utf8');
  res.writeHead(code, { 'Content-Type': type, 'Content-Length': buf.length, 'Cache-Control': 'no-store' });
  res.end(buf);
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', c => {
      size += c.length;
      if (size > MAX_BODY + 1024 * 1024) { reject(Object.assign(new Error('too large'), { code: 413 })); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      const s = Buffer.concat(chunks).toString('utf8').replace(/^﻿/, '');
      try { resolve(s ? JSON.parse(s) : {}); } catch { reject(Object.assign(new Error('bad json'), { code: 400 })); }
    });
    req.on('error', reject);
  });
}
function serveFile(res, dir, name) {
  let n;
  try { n = decodeURIComponent(name); } catch { return send(res, 400, { error: 'bad path' }); }
  if (!n || n.includes('/') || n.includes('\\') || n.includes('..') || n.includes('\0')) return send(res, 400, { error: 'bad path' });
  const ext = path.extname(n).toLowerCase();
  if (!IMG_EXT[ext]) return send(res, 400, { error: 'bad type' });
  const f = path.resolve(dir, n);
  if (path.dirname(f) !== path.resolve(dir)) return send(res, 400, { error: 'bad path' });
  fs.readFile(f, (err, buf) => {
    if (err) return send(res, 404, { error: 'not found' });
    res.writeHead(200, { 'Content-Type': IMG_EXT[ext], 'Content-Length': buf.length, 'Cache-Control': 'no-cache' });
    res.end(buf);
  });
}

// 내용 있는 항목만 라운드 꼴로
function buildItems(draft) {
  const cards = [general(), ...readCuts(), ...extras()];
  const byId = Object.fromEntries(cards.map(c => [c.id, c]));
  const order = cards.map(c => c.id);
  const src = draft && typeof draft.items === 'object' && draft.items ? draft.items : {};
  const ids = [...order.filter(id => src[id]), ...Object.keys(src).filter(id => !byId[id])];
  const items = [];
  for (const id of ids) {
    const d = src[id] || {};
    const text = typeof d.text === 'string' ? d.text.trim() : '';
    const pins = (Array.isArray(d.pins) ? d.pins : [])
      .filter(p => p && Number.isFinite(+p.x) && Number.isFinite(+p.y))
      .map((p, i) => ({ n: i + 1, x: +(+p.x).toFixed(3), y: +(+p.y).toFixed(3), text: typeof p.text === 'string' ? p.text.trim() : '' }));
    const attachments = (Array.isArray(d.attachments) ? d.attachments : [])
      .map(a => (typeof a === 'string' ? a : a && a.file))
      .filter(a => typeof a === 'string' && a);
    if (!text && !pins.length && !attachments.length) continue;
    const c = byId[id];
    let title = id, image = '';
    if (c) {
      title = c.id === 'general' ? c.title : c.id.startsWith('plan_') ? c.title : `${c.fl} ${c.no} ${c.title}`;
      image = rel(path.join(IMG, c.img.replace('/img/', '')));
    }
    items.push({ id, title, image, text, pins, attachments });
  }
  return items;
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    const p = url.pathname;
    if (req.method === 'GET' && (p === '/' || p === '/index.html')) {
      return fs.readFile(HTML, (err, buf) => (err ? send(res, 500, { error: 'no html' }) : send(res, 200, buf, 'text/html; charset=utf-8')));
    }
    if (req.method === 'GET' && p.startsWith('/img/')) return serveFile(res, IMG, p.slice(5));
    if (req.method === 'GET' && p.startsWith('/att/')) return serveFile(res, ATT, p.slice(5));
    if (req.method === 'GET' && p === '/api/state') {
      return send(res, 200, {
        general: general(),
        cuts: readCuts(),
        extras: extras(),
        draft: readJson(DRAFT, { items: {} }),
        status: readJson(STATUS, null),
        rounds: readRounds(),
      });
    }
    if (req.method === 'POST' && p === '/api/draft') {
      const body = await readBody(req);
      if (!body || typeof body !== 'object') return send(res, 400, { error: 'bad draft' });
      body.savedAt = isoLocal();
      writeJson(DRAFT, body);
      return send(res, 200, { ok: true, savedAt: body.savedAt });
    }
    if (req.method === 'POST' && p === '/api/attach') {
      const body = await readBody(req);
      const m = typeof body.dataUrl === 'string' && body.dataUrl.match(/^data:image\/(png|jpe?g|webp|gif);base64,([A-Za-z0-9+/=\r\n]+)$/);
      if (!m) return send(res, 400, { error: '이미지 data URL 만 받습니다' });
      const buf = Buffer.from(m[2], 'base64');
      if (!buf.length || buf.length > MAX_BODY) return send(res, 413, { error: '15 MB 이하만 받습니다' });
      const ext = m[1] === 'jpeg' ? 'jpg' : m[1];
      const base = stamp();
      let n = 1, name;
      do { name = `${base}-${n}.${ext}`; n++; } while (fs.existsSync(path.join(ATT, name)));
      fs.writeFileSync(path.join(ATT, name), buf);
      return send(res, 200, { file: rel(path.join(ATT, name)), url: `/att/${name}` });
    }
    if (req.method === 'POST' && p === '/api/send') {
      const draft = readJson(DRAFT, { items: {} });
      const items = buildItems(draft);
      if (!items.length) return send(res, 400, { error: '보낼 내용이 없습니다' });
      const now = new Date();
      let round = stamp(now), k = 2;
      while (fs.existsSync(path.join(INBOX, round + '.json')) || fs.existsSync(path.join(DONE, round + '.json'))) round = `${stamp(now)}-${k++}`;
      const doc = { round, sentAt: isoLocal(now), items };
      writeJson(path.join(INBOX, round + '.json'), doc);
      writeJson(DRAFT, { items: {}, savedAt: isoLocal(now) });
      writeJson(STATUS, { round, state: '보냄', message: 'Claude 가 곧 확인합니다', updatedAt: isoLocal(now) });
      return send(res, 200, { ok: true, round, count: items.length });
    }
    send(res, 404, { error: 'not found' });
  } catch (e) {
    send(res, e.code === 413 ? 413 : e.code === 400 ? 400 : 500, { error: String(e.message || e) });
  }
});

server.listen(PORT, '127.0.0.1', () => console.log(`review server http://localhost:${PORT}`));
