// 앵글 페이지 + 3D 를 숫자로 확인(그림은 찍지 않는다). node check.mjs
import { createRequire } from 'node:module'; import os from 'node:os'; import fs from 'node:fs';
const r = createRequire('G:/창조산업허브/3d-space/work/report1216/'); const pp = r('puppeteer-core');
const free = () => os.freemem() / 2 ** 30; console.log('여유 메모리', free().toFixed(1), 'GB'); if (free() < 2.2) { console.log('메모리 부족 — 중단'); process.exit(2); }
const exe = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find((f) => fs.existsSync(f));
const b = await pp.launch({ executablePath: exe, headless: 'new', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-extensions', '--window-size=1500,900'], defaultViewport: { width: 1500, height: 900 }, protocolTimeout: 240000 });
const low = setInterval(() => { if (free() < 1) { console.log('메모리 1GB 미만 — 멈춤'); b.process().kill(); process.exit(3); } }, 1500);
try {
  const p = await b.newPage(), err = []; p.on('pageerror', (e) => err.push('오류 ' + e.message)); p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warn') err.push(m.type() + ' ' + m.text().slice(0, 300)); else if (/relight/.test(m.text())) console.log(m.text()); });
  const t0 = Date.now(); await p.goto('http://localhost:5215/', { waitUntil: 'domcontentloaded' });
  const fr = async () => p.frames().find((f) => /\/view/.test(f.url()));
  let f, st; for (let i = 0; i < 240; i++) { f = await fr(); st = f && await f.evaluate(() => window.__pl?.error ? 'E:' + window.__pl.error : window.__ready ? 'ok' : '').catch(() => ''); if (st) break; await new Promise((r) => setTimeout(r, 500)); }
  console.log('준비', st, ((Date.now() - t0) / 1000).toFixed(1) + '초'); if (st !== 'ok') { console.log(err.join('\n')); process.exitCode = 1; } else {
    await new Promise((r) => setTimeout(r, 2500));
    console.log(JSON.stringify(await f.evaluate(() => { const P = window.__pl, T = P.THREE, L = window.GL;
      const ray = (u, v, h, du, dv, dh = 0) => { const R = new T.Raycaster(new T.Vector3(u, P.F0 + h, -v), new T.Vector3(du, dh, -dv).normalize(), .02, 60); R.camera = P.cam; const x = R.intersectObjects(P.scene.children, true).filter((q) => q.object.visible && !q.object.userData.ghost); return x.slice(0, 3).map((q) => +q.distance.toFixed(2) + ' ' + (q.object.name || q.object.parent?.name || (P.data.mats[P.data.parts[q.object.userData.p]?.m]?.name ?? '?'))); };
      return { goods: window.__goods, fps: P.fps, tri: P.info.triangles, calls: P.info.calls, warnings: P.warnings, 가로대지움: P.removed.filter((x) => /ㄷ자/.test(x[0])),
        'ㄷ자 h.78': ray(29.1, 3.2, .78, 0, -1), 'ㄷ자 h1.4': ray(29.1, 3.2, 1.4, 0, -1), 'ㄷ자 가운데': ray(29.625, 3.2, 1.4, 0, -1), '기둥 23.7/3.95': ray(21, 3.95, 1.2, 1, 0), '전경→진열장': ray(22, 1.2, 1.5, -1, 0), '창고벽 패널': ray(44, 5.3, 1.4, 1, 0) }; }), null, 1));
    // 시작 카메라가 집기 · 벽 속인지, 평면에서 고르면 3D 카메라가 따라오는지
    const cams = await p.evaluate(async () => { const o = []; for (const c of S) { pick(c); await new Promise((r) => setTimeout(r, 120)); const w = document.querySelector('#v').contentWindow, P = w.__pl, k = P.cam.position; o.push([c.title, [c.x, c.y, c.h].join(','), [k.x, -k.z, k.y - P.F0].map((x) => x.toFixed(2)).join(','), '끼임 ' + P.hit(c.x, c.y), 'fov ' + P.cam.fov]); } pick(S[0]); return o; }); console.log(cams.map((x) => x.join(' | ')).join('\n'));
    // 실제 키 입력: 3D 안을 누른 뒤 W 를 0.8초
    const box = await (await p.$('#v')).boundingBox(); await p.mouse.click(box.x + box.width / 2, box.y + box.height / 2); const pos = () => f.evaluate(() => window.__pl.pos().map((x) => +x.toFixed(2))); const a = await pos(); await p.keyboard.down('KeyW'); await new Promise((r) => setTimeout(r, 800)); await p.keyboard.up('KeyW'); await new Promise((r) => setTimeout(r, 300)); const c = await pos();
    console.log('W 키', a, '→', c, '평면 카메라', await p.evaluate(() => [cur.x, cur.y].map((x) => +x.toFixed(2))));
    // 평면의 점을 끌기
    const d0 = await p.evaluate(() => { const e = document.querySelector('#cams g:last-of-type circle').getBoundingClientRect(); return [e.x + e.width / 2, e.y + e.height / 2]; }); await p.mouse.move(...d0); await p.mouse.down(); await p.mouse.move(d0[0] + 40, d0[1], { steps: 4 }); await p.mouse.up(); await new Promise((r) => setTimeout(r, 900)); console.log('점 끌기', await pos(), await p.evaluate(() => document.querySelector('#msg').textContent));
    console.log('오류', err.length ? err.join('\n') : 0);
  }
} finally { clearInterval(low); await b.close(); }
