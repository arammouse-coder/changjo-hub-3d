// 웹 링크용 3D 한 장 — node tools/pack-web1212.mjs → generated/rev1212/web/index.html
// pack1212 와 같은 내용. 다른 점: blob import · blob fetch 를 쓰지 않는다(웹 보안 규칙), 장면 목록 접기 · 폰 걷기 버튼, 출처 표기.
import { build } from 'vite';
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const res = await build({ root, configFile: false, logLevel: 'error', publicDir: false, build: { write: false, target: 'es2022', rollupOptions: { input: path.join(root, 'src/rev1212/main.js'), output: { format: 'es', inlineDynamicImports: true } } } });
const js = [res].flat()[0].output.filter((o) => o.type === 'chunk').map((o) => o.code).join('\n');
const pub = path.join(root, 'public'), gz = (f) => zlib.gzipSync(fs.readFileSync(f), { level: 9 }).toString('base64');
const files = { '/skp/b1f1.dae': ['model/vnd.collada+xml', path.join(pub, 'skp/b1f1.dae')], '/ref/outside.jpg': ['image/jpeg', path.join(pub, 'ref/outside.jpg')] };
for (const n of ['hechi', 'hou2', 'moo']) files[`/ref/peek-${n}.png`] = ['image/png', path.join(pub, 'ref', `peek-${n}.png`)];
for (const f of fs.readdirSync(path.join(pub, 'skp/b1f1'))) files['/skp/b1f1/' + f] = ['image/jpeg', path.join(pub, 'skp/b1f1', f)];
const data = Object.entries(files).map(([u, [t, f]]) => `<script type="text/plain" data-u="${u}" data-t="${t}">${gz(f)}</script>`).join('\n');
const boot = `await (async()=>{const M={},B={};for(const s of document.querySelectorAll('script[data-u]')){const b=Uint8Array.from(atob(s.textContent),(c)=>c.charCodeAt(0));const a=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();B[s.dataset.u]=new Blob([a],{type:s.dataset.t});M[s.dataset.u]=URL.createObjectURL(B[s.dataset.u]);s.remove();}
const key=(u)=>{const s=decodeURI(String(u&&u.url||u));for(const k in M)if(s===k||s.endsWith(k)||s===M[k])return k;return null;};
const f0=window.fetch.bind(window);window.fetch=async(r,o)=>{const k=key(r);return k?new Response(B[k],{status:200,headers:{'Content-Type':B[k].type}}):f0(r,o);};
const d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');Object.defineProperty(HTMLImageElement.prototype,'src',{...d,set(v){const k=key(v);d.set.call(this,k?M[k]:v);}});})();`;
const after = `while(!window.__app)await new Promise((r)=>setTimeout(r,60));{const c=document.getElementById('cuts'),G=[['한눈에',[]],['1F 컬쳐고멧',[]],['계단실',[]],['B1 상상케이브',[]]];
for(const b of [...c.children]){const t=b.textContent;G[/한눈/.test(t)?0:/계단으로|계단실|올려다본 계단/.test(t)?2:/^1F/.test(t)?1:3][1].push(b);}
for(const [n,l] of G){const h=document.createElement('b');h.textContent=n;c.append(h,...l);}
const p=document.getElementById('panel'),tg=document.getElementById('toggle'),set=(o)=>{p.hidden=!o;tg.textContent=o?'장면 닫기':'장면 고르기';tg.setAttribute('aria-expanded',o);};
set(innerWidth>760);tg.onclick=()=>set(p.hidden);c.addEventListener('click',(e)=>{if(e.target.tagName==='BUTTON'&&innerWidth<=760)set(false);});
for(const b of document.querySelectorAll('#pad button')){const k=(t)=>(e)=>{e.preventDefault();dispatchEvent(new KeyboardEvent(t,{code:b.dataset.k}));};b.addEventListener('pointerdown',(e)=>{b.setPointerCapture(e.pointerId);k('keydown')(e);});for(const n of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,k('keyup'));b.addEventListener('contextmenu',(e)=>e.preventDefault());}
document.body.classList.add('ready');}`;
const css = `
    #ui { max-height: calc(100dvh - 36px); display: flex; flex-direction: column; z-index: 2; }
    #ui > * { flex: none; } #ui #panel { flex: 0 1 auto; min-height: 0; overflow-y: auto; } #panel[hidden] { display: none; }
    #cuts b { font-size: 12px; margin-top: 8px; } #ui button { min-height: 32px; text-align: left; }
    #ui button:focus-visible, #pad button:focus-visible { outline: 3px solid #f2c400; outline-offset: 2px; }
    #ui, #pad, #credit { visibility: hidden; } .ready #ui, .ready #pad, .ready #credit { visibility: visible; }
    #ui .hint, #ui .label { opacity: 0.9; } #ui h1, #ui .label, #ui .hint, #cuts b, #credit { text-shadow: 0 1px 4px #000; }
    #credit { position: fixed; right: 14px; bottom: 10px; font-size: 11px; color: #f4efe6; text-align: right; pointer-events: none; }
    #pad { position: fixed; right: 18px; bottom: 40px; display: none; grid-template-columns: repeat(3, 52px); gap: 6px; touch-action: none; user-select: none; -webkit-user-select: none; z-index: 1; }
    #pad button { height: 52px; border: 0; border-radius: 14px; font-size: 20px; background: rgba(255,255,255,0.85); color: #16161a; touch-action: none; }
    #pad button:first-child { grid-column: 2; } #pad button:nth-child(2) { grid-column: 1; }
    @media (pointer: coarse) { #pad { display: grid; } #ui button { min-height: 40px; } .keys { display: none; } }
    @media (pointer: fine) { .touch { display: none; } }
  </style>`;
const rep = (s, a, b) => { if (!(a instanceof RegExp ? a.test(s) : s.includes(a))) throw new Error('자리 없음: ' + a); return s.replace(a, () => b); };
let h = fs.readFileSync(path.join(root, 'rev1212.html'), 'utf8');
h = rep(h, /<title>.*?<\/title>/, `<title>상상케이브 · 컬쳐고멧 3D</title>
  <meta name="claude:search" content="걸어 다니며 보는 실내 3D 시안. 1층 라이브러리 컬쳐고멧과 지하 1층 어린이 공간 상상케이브를 마우스로 둘러보고 키보드나 화면 버튼으로 걷는다. 장면 버튼으로 책장 비밀 문, 이야기 굴, 콘텐츠바 같은 자리로 바로 이동한다. Walkable 3D interior walkthrough of a library." />`);
h = rep(h, '  </style>', css);
h = rep(h, ' · 검토 10차', '');
h = rep(h, '골조 불러오는 중…', '공간을 불러오는 중입니다. 1분쯤 걸릴 수 있어요.');
h = rep(h, '<div id="cuts"></div>', '<div class="row"><button id="toggle" aria-controls="panel">장면 고르기</button></div>\n    <div id="panel"><div id="cuts"></div></div>');
h = rep(h, /<div class="hint">.*?<\/div>/, '<div class="hint"><span class="keys">끌어서 둘러보기 · WASD/화살표 걷기 · Shift 빠르게 · L 조명 전환</span><span class="touch">끌어서 둘러보기 · 오른쪽 아래 버튼으로 걷기</span><br>걸음이 막히면 위의 층 버튼을 누르세요.</div>');
h = rep(h, /<script type="module"[^>]*><\/script>/, `<div id="pad"><button data-k="KeyW" aria-label="앞으로">▲</button><button data-k="KeyA" aria-label="왼쪽으로">◀</button><button data-k="KeyS" aria-label="뒤로">▼</button><button data-k="KeyD" aria-label="오른쪽으로">▶</button></div>
  <div id="credit">해치와 소울프렌즈 © 서울특별시 · 검토용 시안</div>
${data}\n<script type="module">${boot}\n${js.replace(/<\/script/gi, '<\\/script')}\n${after}</script>`);
const out = path.join(root, 'generated/rev1212/web/index.html'); fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, h); console.log('saved', out, (h.length / 1048576).toFixed(1) + ' MB', 'import문', (js.match(/^\s*import[\s{*"']/gm) || []).length, 'import.meta', (js.match(/import\.meta/g) || []).length);
