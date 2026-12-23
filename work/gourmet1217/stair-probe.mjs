// 계단실 밑그림: 1F 를 비운 11차 3D 에서 필름 · 바닥 띠 색만 1F 주황 → B1 네이비 톤으로 바꿔, 사용자가 고른 카메라(f1_stair_light)로 찍는다.  node stair-shot.mjs <out.png>
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import os from 'node:os';
const ROOT = 'G:/창조산업허브/3d-space', r = createRequire(ROOT + '/work/report1216/'), pp = r('puppeteer-core'), out = process.argv[2], free = os.freemem() / 2 ** 30;
if (free < 2) { console.log('메모리 부족', free.toFixed(2)); process.exit(2); }
let s = fs.readFileSync(ROOT + '/generated/rev1212/doc/컬쳐고멧_비운1층_3D_11차.html', 'utf8');
const one = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error(n + '곳: ' + a); s = s.replace(a, () => b); };
// 유리 필름: 1F 에서 내려서는 쪽(북쪽 창) 주황 → 모서리 코랄 → 서쪽 창 안쪽으로 갈수록 코발트 네이비
one('[27.2,29.1,2.35,0xe0218a]', '[27.2,29.1,2.35,0x2340c8]'); one('[29.1,31.1,1.25,0xf0502a]', '[29.1,31.1,1.25,0x3f6cf0]'); one('[31.1,33.5,2.35,0xf79a1e]', '[31.1,33.5,2.35,0x8a4fd6]'); one('[33.5,36.05,.7,0xf7cf1d]]', '[33.5,36.05,.7,0xf0527e]]');
one('[-.6,1.7,.7,0xf7cf1d]', '[-.6,1.7,.7,0xf0527e]'); one('[3.9,5.9,2.35,8013252]', '[3.9,5.9,2.35,0xf9b21c]'); one('[5.9,7.8,1.25,1484472]', '[5.9,7.8,1.25,0xf25c14]');
// 바닥 길잡이 띠
one('N=[[`#1f47d6`,`#ffffff`],[`#e4462c`,`#ffffff`],[`#f2c400`,`#1d1d1b`],[`#f2a0b5`,`#1d1d1b`],[`#8fd3bd`,`#1d1d1b`],[`#1d1d1b`,`#ffffff`],[`#f7f1e2`,`#1d1d1b`]]', 'N=[[`#2740a4`,`#ffffff`],[`#f0661a`,`#ffffff`],[`#f58a3e`,`#16235f`],[`#ee8460`,`#16235f`],[`#f6cdb4`,`#16235f`],[`#16235f`,`#ffffff`],[`#f7f1e2`,`#16235f`]]');
const srv = http.createServer((q, a) => { const ok = q.url.split('?')[0] === '/'; a.writeHead(ok ? 200 : 404, { 'content-type': 'text/html; charset=utf-8' }); a.end(ok ? s : ''); }).listen(0, '127.0.0.1'); await new Promise((k) => srv.once('listening', k));
const exe = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find((f) => fs.existsSync(f));
const b = await pp.launch({ executablePath: exe, headless: 'new', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-extensions'], defaultViewport: { width: 1920, height: 1080 }, protocolTimeout: 300000 });
try { const p = await b.newPage(); p.on('pageerror', (e) => console.log('오류', e.message.slice(0, 300)));
  await p.goto(`http://127.0.0.1:${srv.address().port}/?cut=custom&mood=day&cam=8.1,2.2,-28.5,7.3398,1.7024,-29.1497,78`, { waitUntil: 'domcontentloaded' }); await p.waitForFunction('window.__ready === true', { timeout: 240000, polling: 500 });
  await p.addStyleTag({ content: '#ui,#cuts,.hint{display:none!important}' }); console.log(JSON.stringify(await p.evaluate(() => ({ p: window.__app.camera.position.toArray(), fov: window.__app.camera.fov }))));
  console.log(await p.evaluate(() => { const A = window.__app, T = A.THREE, out = [], B = new T.Box3(), R = new T.Raycaster(), res = []; A.scene.updateMatrixWorld(true);
    const hit = []; A.scene.traverse((o) => { if (o.isMesh || o.isInstancedMesh) { B.setFromObject(o); let v = true; for (let q = o; q; q = q.parent) if (!q.visible) v = false; if (!v) return; hit.push(o); const f = (n) => n.toFixed(1); if (B.min.x < -0.9 || B.min.z < -36.3) out.push([o.name || o.parent?.name || '?', o.material?.name || '', (o.material?.color ? o.material.color.getHexString() : ''), f(B.min.x), f(B.max.x), 'y', f(B.min.y), f(B.max.y), 'v', f(-B.max.z), f(-B.min.z)].join(' ')); } });
    for (const [x, y] of [[0.45, 0.7], [0.6, 0.55], [0.72, 0.51], [0.25, 0.75], [0.2, 0.9], [0.35, 0.45], [0.42, 0.42], [0.66, 0.4], [0.76, 0.35], [0.68, 0.2], [0.2, 0.2]]) { R.setFromCamera(new T.Vector2(x * 2 - 1, 1 - y * 2), A.camera); const h = R.intersectObjects(hit, false).slice(0, 6); res.push(x + ',' + y + ': ' + h.map((q) => (q.object.name || q.object.parent?.name || '?') + '@' + q.point.x.toFixed(2) + ',' + q.point.y.toFixed(2) + ',v' + (-q.point.z).toFixed(2)).join(' | ')); }
    return out.join('\n') + '\n---\n' + res.join('\n'); }));
  const d = await p.evaluate(() => window.__app.renderer.domElement.toDataURL('image/png')); if (0) fs.writeFileSync(out, Buffer.from(d.split(',')[1], 'base64')); console.log('저장', out);
} finally { await b.close(); srv.close(); }
