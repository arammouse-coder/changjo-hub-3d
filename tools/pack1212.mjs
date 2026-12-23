// 걷는 3D 를 HTML 파일 하나로 묶는다 (서버 없이 더블클릭) — node tools/pack1212.mjs → generated/rev1212/doc/상상케이브_컬쳐고멧_3D_10차.html
import { build } from 'vite';
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const res = await build({ root, configFile: false, logLevel: 'warn', publicDir: false, build: { write: false, target: 'es2022', rollupOptions: { input: path.join(root, 'src/rev1212/main.js'), output: { format: 'es', inlineDynamicImports: true } } } });
const js = [res].flat()[0].output.filter((o) => o.type === 'chunk').map((o) => o.code).join('\n');
const pub = path.join(root, 'public'), gz = (f) => zlib.gzipSync(fs.readFileSync(f), { level: 9 }).toString('base64');
const files = { '/skp/b1f1.dae': ['model/vnd.collada+xml', path.join(pub, 'skp/b1f1.dae')], '/ref/outside.jpg': ['image/jpeg', path.join(pub, 'ref/outside.jpg')] };
for (const f of fs.readdirSync(path.join(pub, 'ref'))) if (f.endsWith('.png')) files['/ref/' + f] = ['image/png', path.join(pub, 'ref', f)];
for (const f of fs.readdirSync(path.join(pub, 'skp/b1f1'))) files['/skp/b1f1/' + f] = ['image/jpeg', path.join(pub, 'skp/b1f1', f)];
const data = Object.entries(files).map(([u, [t, f]]) => `<script type="text/plain" data-u="${u}" data-t="${t}">${gz(f)}</script>`).join('\n');
// 안에 든 파일을 풀어 주소를 바꿔치기한 뒤 본 코드를 실행한다
const boot = `const M={};for(const s of document.querySelectorAll('script[data-u]')){const b=Uint8Array.from(atob(s.textContent),(c)=>c.charCodeAt(0));const r=new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip')));M[s.dataset.u]=URL.createObjectURL(new Blob([await r.arrayBuffer()],{type:s.dataset.t}));s.remove();}
const fix=(u)=>{const s=decodeURI(String(u&&u.url||u));for(const k in M)if(s===k||s.endsWith(k))return M[k];return null;};
const f0=window.fetch.bind(window);window.fetch=(r,o)=>{const m=fix(r);return m?f0(m,o):f0(r,o);};
const d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');Object.defineProperty(HTMLImageElement.prototype,'src',{...d,set(v){d.set.call(this,fix(v)||v);}});
const c=document.getElementById('app-code');await import(URL.createObjectURL(new Blob([c.textContent],{type:'text/javascript'})));`;
const BARE = process.argv[2] === 'bare';
const html = fs.readFileSync(path.join(root, 'rev1212.html'), 'utf8').replace(/<script type="module"[^>]*><\/script>/, () => `${BARE ? '<script>window.__BARE=true</script>\n' : ''}${data}\n<script type="text/plain" id="app-code">${js.replace(/<\/script/gi, '<\\/script')}</script>\n<script type="module">${boot}</script>`);
const out = path.join(root, BARE ? 'generated/rev1212/doc/컬쳐고멧_비운1층_3D_11차.html' : 'generated/rev1212/doc/상상케이브_컬쳐고멧_3D_10차.html');
fs.writeFileSync(out, html); console.log('saved', out, (html.length / 1048576).toFixed(1) + ' MB');