// 앵글 잡기 공유판 — node tools/pack-angle1212.mjs [http://localhost:5214] → generated/rev1212/angle-web/{index,view}.html
// 앵글 서버(angle1212.mjs)가 켜져 있어야 한다. 저장은 claude.ai 아티팩트의 db(cams/<id>, state/final), 권한이 없으면 그 브라우저에만.
// 썸네일(th/) · 비교 이미지(img/)는 doc/img 를 320 · 1280 폭으로 줄여 둔 것.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), OUT = path.join(root, 'generated/rev1212/angle-web');
let h = await (await fetch(process.argv[2] || 'http://localhost:5214')).text();
const rep = (a, b) => { if (h.split(a).length !== 2) throw new Error(`자리가 ${h.split(a).length - 1}곳: ${a}`); h = h.replace(a, () => b); };

// ── 데이터: 저장된 앵글을 바탕값으로 합치고, 두 번 들어간 컷은 하나로
const line = h.match(/^const CUTS=.*;$/m)[0], { CUTS, SUG, VIEW, SAVED } = new Function(line + 'return {CUTS,SUG,VIEW,SAVED}')();
const has = (id) => fs.existsSync(path.join(OUT, 'img', id + '.jpg')), base = [];
for (const c of [...CUTS, ...(SAVED?.cuts || [])]) {
  if (base.some((b) => b.id === c.id)) continue;
  const m = { ...c, ...(SAVED?.cuts || []).find((s) => s.id === c.id), title: c.title.replace(' (새 컷)', '') };
  delete m.isNew; if (has(m.id)) m.img = true; base.push(m);
}
rep(line, `const CUTS=${JSON.stringify(base)},SUG=${JSON.stringify(SUG)},VIEW=${JSON.stringify(VIEW)};`.replace(/</g, '\\u003c'));

// ── 머리말 · 폰 배치
rep('<title>앵글 잡기 — 상상케이브 · 컬쳐고멧</title>', `<title>앵글 잡기 — 상상케이브 · 컬쳐고멧</title>
<meta name="claude:search" content="평면도 위에서 카메라를 옮기고 돌리며 실내 3D 시안의 뷰포인트(앵글)를 잡는 페이지. 지하 1층 상상케이브와 1층 컬쳐고멧의 컷 목록, 높이 · 기울기 · 화각 조절, 지금 이미지와 비교, 앵글 저장. Camera viewpoint picker on a floor plan.">
<meta name="viewport" content="width=device-width, initial-scale=1">`);
rep('.hint{color:#6b6558;font-size:13px}', `.hint{color:#6b6558;font-size:13px}
:root{color-scheme:light}button:focus-visible,input:focus-visible{outline:3px solid #1f5fae;outline-offset:2px}#msg.bad{color:#b23a1c}
@media(max-width:900px){html,body{height:auto}body{display:flex;flex-direction:column}#right{display:contents}header{order:0}header .sp{display:none}
#shot{order:1;position:sticky;top:0;z-index:2;max-height:none}#ctl{order:2}#plan{order:3;height:min(100vw,70vh);border:0;border-bottom:1px solid #ddd7cc}#list{order:4;overflow:visible;flex:none}
button{min-height:44px}.c{min-height:0}.row label{flex-basis:100%}input[type=range]{height:32px}}`);
rep('빨간 시야 = 서로 겹치는 컷</span>', '빨간 시야 = 서로 겹치는 컷 · 3D와 이미지는 10차 시안</span>');
rep('src="/view"', 'src="view.html" title="3D 화면"');
rep("if(SAVED)for(const s of SAVED.cuts||[]){const c=S.find((k)=>k.id===s.id);if(c)Object.assign(c,s);else S.push(s);}", '');
rep('u=w/900,', "u=w/Math.max(420,Math.min(900,$('#plan').clientWidth*1.3)),");
rep("$('#now').src='/img/'+c.id+'.jpg';$('#now').style.display=cmp?'block':'none';", "if(!c.img)cmp=false;if(cmp)$('#now').src='img/'+c.id+'.jpg';$('#now').style.display=cmp?'block':'none';");
rep("$('#cmp').style.display=c.isNew?'none':'';", "$('#cmp').style.display=c.img?'':'none';");
rep('if(!c.isNew)b.firstChild.style.backgroundImage=`url(/img/${c.id}.jpg)`;', 'if(c.img)b.firstChild.style.backgroundImage=`url(th/${c.id}.jpg)`;');
rep("if(c.isNew)cmp=false;", '');
// 새 카메라: 여러 사람이 동시에 만들어도 겹치지 않는 이름
rep("let n=1;while(S.some((c)=>c.id===(lv==='B1'?'b1':'f1')+'_new'+n))n++;const c={...clone(cur),id:(lv==='B1'?'b1':'f1')+'_new'+n,", "let n=1;while(S.some((c)=>c.title==='새 카메라 '+n))n++;const c={...clone(cur),img:false,id:(lv==='B1'?'b1':'f1')+'_new_'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),");

// ── 저장
const a0 = h.indexOf('function changed(){'), a1 = h.indexOf("for(const k of['h','tilt','fov'])$('#'+k).oninput"); if (a0 < 0 || a1 < a0) throw new Error('저장 자리 없음');
h = h.slice(0, a0) + `const NUM=['x','y','h','a','tilt','fov'],DK='angle1212-draft',KEY_OK=/^(b1|f1)_[a-z0-9_]{1,60}$/i;
const packCam=(c)=>{const o={id:c.id,fl:c.fl,title:c.title,keep:!!c.keep,isNew:!!c.isNew};for(const k of NUM)o[k]=Math.round(c[k]*1e4)/1e4;return o;};
const keyOf=(c)=>{const o=packCam(c);return JSON.stringify([o.id,o.fl,o.title,o.keep,o.isNew,...NUM.map((k)=>o[k])]);};
const okCam=(o)=>o&&KEY_OK.test(o.id)&&VIEW[o.fl]&&NUM.every((k)=>Number.isFinite(o[k]));
const take=(o)=>{const p=packCam({...o,title:String(o.title||'카메라').slice(0,80)}),c=S.find((k)=>k.id===p.id);if(c)Object.assign(c,p);else S.push(p);};
const last={};for(const c of S)last[c.id]=keyOf(c);           // 공유 저장소에 있다고 아는 값
const dirty=(c)=>keyOf(c)!==last[c.id];
let db=null,live=false,mode='wait',writing=false,edited=false;  // mode: wait → shared | local
const say=(t,bad)=>{$('#msg').textContent=t;$('#msg').classList.toggle('bad',!!bad);};
const draft=()=>{try{localStorage.setItem(DK,JSON.stringify(S.filter(dirty).map(packCam)));return true;}catch{return false;}};
try{for(const o of JSON.parse(localStorage.getItem(DK)||'[]'))if(okCam(o))take(o);}catch{/* 저장 없음 */}
function setMode(m){mode=m;$('#done').textContent=m==='local'?'앵글 값 복사':'이 앵글로 확정';}
function saved(){const ok=draft();if(mode==='shared')flush();else if(mode==='local')say(ok?'이 브라우저에만 저장됨 · 보내려면 「앵글 값 복사」':'이 브라우저에 저장할 수 없습니다 · 「앵글 값 복사」로 남겨 주세요',!ok);else say('저장 중…');}
function changed(){edited=true;drawPlan();panel();list();clearTimeout(tm);tm=setTimeout(saved,400);}
const refused=(e)=>{if(e&&e.code==='invalid_argument'){setMode('local');saved();}else say('공유 저장 실패 · 이 브라우저에는 남아 있습니다. 잠시 뒤 다시 움직여 보세요',true);};
async function flush(){
  if(writing||!live||mode!=='shared')return;writing=true;
  try{for(let c;(c=S.find(dirty));){say('저장 중…');const p=packCam(c),k=keyOf(c);await db.doc('cams/'+c.id).set(p);last[c.id]=k;}draft();say('저장됨 · 링크를 연 사람에게도 보입니다');}
  catch(e){refused(e);}finally{writing=false;}
}
function pulled(snap){
  let hit=false;
  for(const d of snap.docs){const o=d.data();if(!okCam(o)||o.id!==d.id)continue;const c=S.find((k)=>k.id===o.id),k=keyOf({...o,title:String(o.title||'카메라').slice(0,80)});
    const mine=c&&dirty(c);last[o.id]=k;if(!mine&&(!c||keyOf(c)!==k)){take(o);hit=true;}}
  if(hit){drawPlan();panel();list();apply();}
  if(!snap.metadata.fromCache&&!live){live=true;if(edited)flush();}
}
(async()=>{
  const slow=setTimeout(()=>{if(mode==='wait'){setMode('local');if(edited)saved();}},10000);
  const use=(n)=>window.claude&&window.claude.use?window.claude.use(n).catch(()=>null):null;
  db=await use('db');if(!db){clearTimeout(slow);setMode('local');if(edited)saved();return;}
  const user=await use('user'),can=user?await user.can('data.write').catch(()=>null):null;
  clearTimeout(slow);setMode(can===false?'local':'shared');
  db.collection('cams').onSnapshot(pulled,()=>{live=false;setMode('local');say('공유 저장소 연결이 끊겼습니다 · 이 브라우저에만 저장됩니다',true);});
})();
` + h.slice(a1);
const d0 = h.indexOf("$('#done').onclick="), d1 = h.indexOf('\n', d0); if (d0 < 0) throw new Error('확정 자리 없음');
h = h.slice(0, d0) + `$('#done').onclick=async()=>{
  const all={at:new Date().toISOString(),cuts:S.map(packCam)};
  if(mode==='local'){try{await navigator.clipboard.writeText(JSON.stringify(all));say('앵글 값을 복사했습니다 · 메신저에 붙여넣어 보내 주세요');}catch{say('복사하지 못했습니다 · 다시 눌러 주세요',true);}return;}
  if(!live){say('공유 저장소에 연결하는 중입니다 · 잠시 뒤 다시 눌러 주세요',true);return;}
  say('확정하는 중…');try{await db.doc('state/final').set(all);say('확정했습니다 · Claude 에게 「확정했어」라고 알려 주세요');}catch(e){refused(e);}
};` + h.slice(d1);

// ── 3D 연결: 막힌 브라우저에서도 평면도 · 이미지는 쓸 수 있게
rep("const wait=setInterval(()=>{const w=$('#v').contentWindow;if(!w||!w.__ready||!w.__app)return;clearInterval(wait);", "const wait=setInterval(()=>{const w=$('#v').contentWindow;try{if(!w||!w.__ready||!w.__app)return;}catch{clearInterval(wait);$('#wait').textContent='이 브라우저에서는 3D 화면을 연결하지 못했습니다. 평면도와 이미지는 쓸 수 있습니다.';$('#wait').style.padding='16px';return;}clearInterval(wait);");
rep('#ui,#loading{display:none!important}', '#ui,#loading,#pad{display:none!important}');
rep("if(mb&&/무드/.test(mb.textContent))mb.click();", "if(mb&&/무드/.test(mb.textContent))mb.click();addEventListener('resize',drawPlan);");
if (/["'(]\/(img|view|save|done)\b/.test(h)) throw new Error('로컬 주소가 남음');
fs.writeFileSync(path.join(OUT, 'index.html'), h); fs.copyFileSync(path.join(root, 'generated/rev1212/web/index.html'), path.join(OUT, 'view.html'));
fs.rmSync(path.join(OUT, 'img/overview.jpg'), { force: true }); fs.rmSync(path.join(OUT, 'th/overview.jpg'), { force: true });
console.log('saved', OUT, (h.length / 1024).toFixed(0) + ' KB', '컷', base.length, '이미지 없는 컷', base.filter((c) => !c.img).map((c) => c.id).join(','));
