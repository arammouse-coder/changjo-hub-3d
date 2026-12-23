// 배치 5: 천장 레일 · 노출 덕트 삭제, 집기를 하나씩 옮기고 돌릴 수 있게. node v5.cjs (배치 4 를 백업해 두고 거기서 고친다)
const fs = require('fs'), path = require('path'), W = __dirname, S = path.join(W, 'site'), B = path.join(W, 'bak-배치4'); fs.mkdirSync(B, { recursive: true });
for (const f of ['site/layout.js', 'site/goods.js', 'site/goods.html', 'angle-goods.mjs', 'angle-goods.html']) { const t = path.join(B, path.basename(f)); if (!fs.existsSync(t)) fs.copyFileSync(path.join(W, f), t); }
const rd = (f) => fs.readFileSync(path.join(B, f), 'utf8').replace(/\r\n/g, '\n'); let s;
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw Error('자리(' + n + '): ' + a.slice(0, 80)); s = s.replace(a, () => b); };

// ── layout.js
s = rd('layout.js');
s = s.replace(/  \/\/ 레일:.*\n  rails: .*\n  duct: .*\n/, '  rails: [], duct: null,                                                                       // 천장 · 조명 · 공조는 원래대로 둔다\n'); if (!s.includes('duct: null')) throw Error('레일 자리');
s = s.replace(/  zones: \[[\s\S]*?\n  \],\n/, ''); rep('tablets: [18.24, 20.16, 22.08]', 'tablets: [18.24, 20.8, 22.08]'); rep('배치 4: 나무 겹침', '배치 5: 나무 겹침');
s += `// 옮길 수 있는 집기: id, 이름, 처음 자리(u0,u1,v0,v1), 앞쪽. 옮긴 자리 · 각도는 place.json
{ const g = (typeof window === 'undefined' ? globalThis : window).GL, D = g.desk, K = g.kiosk, S = g.show, R = g.rack, B = g.bench, P = g.photo, O = g.booth;
  g.items = [
    { id: 'desk', name: '인포데스크', box: [D.u0 - 0.02, D.u1 + 0.06, D.v0 - 0.04, D.v1 + 0.04], front: '+u' },
    { id: 'kiosk', name: '키오스크', box: [K.u - 0.24, K.u + 0.16, K.v - 0.2, K.v + 0.2], front: '+u' },
    ...Array.from({ length: S.n }, (_, i) => ({ id: 'show' + i, name: '쇼케이스', box: [S.u0 + i * S.w, S.u0 + (i + 1) * S.w, S.v0, S.v1], front: '+v' })),
    { id: 'rack', name: '양면 진열대', box: [R.u0, R.u1, R.v0, R.v1] },
    ...g.island.map((b, i) => ({ id: 'table' + i, name: '작업대', box: b })),
    ...g.island.map((b, i) => ({ id: 'cart' + i, name: '수납장', box: [b[1] - 1.02, b[1] - 0.1, b[3] - 0.28, b[3] + 0.32], front: '+v' })),
    ...g.seats.map(([u, v, l], i) => ({ id: 'seat' + i, name: '벤치', box: [u - l / 2, u + l / 2, v - 0.17, v + 0.17] })),
    { id: 'bench', name: '장비대', box: [B.u0, B.u0 + B.w * B.n, B.v0, B.v1], front: '+v' },
    { id: 'photo', name: '포토존', box: [P.front, P.u, P.v0, P.v1], front: '-u' },
    { id: 'booth', name: '촬영대', box: [O.u - 0.26, O.u + 0.16, O.v - 0.24, O.v + 0.24], front: '+u' },
    ...g.pole.map((b, i) => ({ id: 'pole' + i, name: '기둥 앞 진열대', box: b, front: '+v' })),
    ...g.racks.map((b, i) => ({ id: 'store' + i, name: '창고 선반', box: b, front: '-u' })),
  ]; }
`;
fs.writeFileSync(path.join(S, 'layout.js'), s);

// ── goods.js
s = rd('goods.js');
rep('const T = this.T, bag = new Map(), PX = .85', 'let bag = new Map(), soft = []; const T = this.T, PX = .85');
s = s.replace(/const me = new T\.Mesh\(new T\.PlaneGeometry\(w, d\), M\.shadow\);.*?group\.add\(me\) \}/, () => 'const q = new T.PlaneGeometry(w, d); q.rotateX(-Math.PI / 2); q.translate((u0 + u1) / 2, .006, -(v0 + v1) / 2); const me = new T.Mesh(q, M.shadow); me.userData.ghost = 1; soft.push(me) }'); if (!s.includes('soft.push(me)')) throw Error('그림자 자리');
rep('      this.spots = []\n', `      this.spots = []; this.items = {}; this.meshes = []; const sum = { meshes: 0, tris: 0, bad: [] }, PLACE = window.PLACE || {}
      const flush = (b, sh, fit) => { const out = []
        for (const [k, g] of b) { if (g.p.some((x) => !Number.isFinite(x)) || g.n.some((x) => !Number.isFinite(x))) sum.bad.push(k); const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(g.p, 3)); q.setAttribute('normal', new T.Float32BufferAttribute(g.n, 3)); q.setAttribute('uv', new T.Float32BufferAttribute(g.t, 2)); q.setIndex(g.i); if (fit) fit(q); const me = new T.Mesh(q, M[k]); me.name = '굿즈 ' + k; group.add(me); this.meshes.push(me); out.push(me); sum.meshes++; sum.tris += g.i.length / 3 }
        for (const me of sh) { if (fit) fit(me.geometry); group.add(me); out.push(me) } return out }
      // 옮길 수 있는 집기 하나: place.json 의 자리 · 각도로 놓는다. 앵글 페이지에서는 GOODS.move 로 바로 옮긴다
      const I = (id, fn) => { const f = L.items.find((x) => x.id === id); if (!f) throw Error('집기 없음 ' + id); const kb = bag, ks = soft, n0 = this.spots.length; bag = new Map(); soft = []; fn()
        const c = [(f.box[0] + f.box[1]) / 2, (f.box[2] + f.box[3]) / 2], p = { u: c[0], v: c[1], r: 0, off: false, ...PLACE[id] }, co = Math.cos(p.r), si = Math.sin(p.r), tf = (u, v) => [u * co - v * si, u * si + v * co]
        for (const w of this.spots.slice(n0)) { const [x, y] = tf(w.p[0] - c[0], w.p[2] - c[1]), [dx, dy] = tf(w.d[0], w.d[2]); w.p = [p.u + x, w.p[1], p.v + y]; w.d = [dx, w.d[1], dy]; if (p.off) w.I = 0 }
        const meshes = flush(bag, soft, (q) => { q.translate(-c[0], 0, c[1]); q.rotateY(p.r); q.translate(p.u, 0, -p.v) }); for (const m of meshes) m.visible = !p.off
        this.items[id] = { p, meshes }; bag = kb; soft = ks }
`);
// 인포데스크 · 키오스크
rep("s = D.split - .06, hi = D.hi\n", "s = D.split - .06, hi = D.hi\n        I('desk', () => {\n");
rep("        shadow(D.u0, g, D.v0, D.v1)\n        const K = L.kiosk; ", "        shadow(D.u0, g, D.v0, D.v1) })\n        I('kiosk', () => { const K = L.kiosk; ");
rep("shadow(K.u - .2, K.u + .14, K.v - .16, K.v + .16, .15) }", "shadow(K.u - .2, K.u + .14, K.v - .16, K.v + .16, .15) }) }");
// 쇼케이스
rep("for (let i = 0; i < S.n; i++) { const a = S.u0 + i * S.w + .015,", "for (let i = 0; i < S.n; i++) I('show' + i, () => { const a = S.u0 + i * S.w + .015,");
rep("'+v', S.v1 - .03, p + .27, .39, .16, .042) } }\n        for (const u of L.tablets) tablet(u, S.h, S.v0 + .26, '+v'); shadow(S.u0, S.u0 + S.w * S.n, S.v0, S.v1) }", "'+v', S.v1 - .03, p + .27, .39, .16, .042) }\n          for (const u of L.tablets) if (u > a && u < b) tablet(u, S.h, S.v0 + .26, '+v'); shadow(a, b, S.v0, S.v1, .2) }) }");
// 양면 진열대
rep("d0 = K.v0 + .02, d1 = K.v1 - .02\n", "d0 = K.v0 + .02, d1 = K.v1 - .02\n        I('rack', () => {\n"); rep("        shadow(K.u0, K.u1, K.v0, K.v1) }", "        shadow(K.u0, K.u1, K.v0, K.v1) }) }");
// 작업대 · 이동 수납장 · 벤치
rep("L.island.forEach(([a, b, c, d], n) => { const H", "L.island.forEach(([a, b, c, d], n) => I('table' + n, () => { const H"); rep("        shadow(a + .05, b - .05, c + .08, d - .08) })", "        shadow(a + .05, b - .05, c + .08, d - .08) }))");
rep("        { const p = b - 1.0, q = b - .12,", "        I('cart' + n, () => { const p = b - 1.0, q = b - .12,"); rep("shadow(p, q, y0, y1, .16) }", "shadow(p, q, y0, y1, .16) })");
rep("for (const [u, v, l] of L.seats) seat(u, v, l)", "L.seats.forEach(([u, v, l], i) => I('seat' + i, () => seat(u, v, l)))");
// 장비대(덕트는 값이 있을 때만)
rep("      { const B = L.bench, end", "      I('bench', () => { const B = L.bench, end"); rep("        shadow(B.u0, end, B.v0, B.v1)\n        const D = L.duct;", "        shadow(B.u0, end, B.v0, B.v1) })\n      if (L.duct) { const D = L.duct;");
// 포토존 · 촬영대 · 기둥 앞 진열대 · 창고 선반
rep("v1 = H.v1 - .03; pframe([u - .5, u]", "v1 = H.v1 - .03; I('photo', () => { pframe([u - .5, u]"); rep("[u - .5, H.h - .045, v1 - .1], .011, 12)\n        const K = L.booth; ", "[u - .5, H.h - .045, v1 - .1], .011, 12); for (const t of [.2, .5, .8]) this.spots.push({ p: [H.u - .5, 2.3, H.v0 + 2.7 * t], d: [0, -1, 0], I: .9, c: -2 }) })\n        I('booth', () => { const K = L.booth; ");
rep("shadow(K.u - .2, K.u + .14, K.v - .2, K.v + .2, .15) }", "shadow(K.u - .2, K.u + .14, K.v - .2, K.v + .2, .15) }) }");
rep("L.pole.forEach(([a, b, c, d], n) => { const us", "L.pole.forEach(([a, b, c, d], n) => I('pole' + n, () => { const us"); rep("shadow(a, b, c, d, .2) })", "shadow(a, b, c, d, .2) }))");
rep("for (const [a, b, c, d] of L.racks) { for (const u", "L.racks.forEach(([a, b, c, d], i) => I('store' + i, () => { for (const u"); rep("shadow(a, b, c, d) }\n", "shadow(a, b, c, d) }))\n");
s = s.replace(/      for \(const t of \[\.2, \.5, \.8\]\) this\.spots\.push\(\{ p: \[L\.photo\.u.*\n/, '');
{ const a = s.lastIndexOf('      this.meshes = []\n'), e = s.indexOf('    },\n', a); if (a < 0 || e < a) throw Error('끝 자리'); s = s.slice(0, a) + '      flush(bag, soft); window.__goods = { ...sum, items: Object.keys(this.items).length }\n' + s.slice(e); }
rep('    // 레일 스팟 · 갓등의 빛을', `    // 집기 하나를 새 자리 · 각도로(만든 자리와의 차이만큼 메시를 옮긴다. 빛은 다음에 열 때 다시 계산)
    move(id, u, v, r, off) { const it = this.items[id]; if (!it) return false; const d = r - it.p.r, c = Math.cos(d), s = Math.sin(d), U = it.p.u, V = it.p.v; for (const m of it.meshes) { m.rotation.y = d; m.position.set(u - (U * c - V * s), 0, -v + U * s + V * c); m.visible = !off } return true },
    // 레일 스팟 · 갓등의 빛을`);
fs.writeFileSync(path.join(S, 'goods.js'), s);

// ── goods.html: 옮긴 자리 먼저 읽기
s = rd('goods.html'); rep('<script src="layout.js"></script>', '<script src="layout.js"></script><script src="place.js"></script>'); fs.writeFileSync(path.join(S, 'goods.html'), s);

// ── angle-goods.mjs
s = rd('angle-goods.mjs');
rep("  for (const z of L.zones) R(z.box, 'fill=\"#f3ecda\" stroke=\"none\"');\n", '');
{ const a = s.indexOf("  const F = 'fill="), e = s.indexOf('  for (const b of [[23.4, 24.0'); if (a < 0 || e < a) throw Error('평면 자리'); s = s.slice(0, a) + "  const F = 'fill=\"#efe6d2\" stroke=\"#6f6b62\" stroke-width=\"1.2\"', w = L.peg; R([w.u0, w.u0 + .07, w.v0, w.v0 + w.n * w.bay], F); R([L.back.u0, L.back.u1, L.back.v0, L.back.v1], F); R([L.guide.u - .05, L.guide.u, L.guide.v0, L.guide.v1], F);\n" + s.slice(e); }
s = s.replace(/  t\(17\.3, 9\.45.*\n/, "  t(16.9, 9.45, '전시벽', 13); t(48.4, 8.75, '창고'); t(31.5, 9.45, '폴딩도어'); t(28, 10.9, '복도', 15, '#8a8578');\n"); if (!s.includes("'전시벽', 13")) throw Error('이름 자리');
rep('const page = () =>', `// 가구가 겹치면 안 되는 곳(벽 · 기둥 · 창)
const FIX = [[23.4, 24.0, 3.65, 4.25], [31.35, 31.84, 3.72, 4.18], [31.4, 31.79, 7.72, 8.08], [39.27, 39.72, 7.72, 8.08], [23.36, 24.02, -.5, .42], [27.34, 28.0, -.5, .42], [31.28, 31.94, -.5, .42], [39.2, 39.86, -.5, .42], [28.2, 31.07, -.5, 2.0], [46.95, 47.1, 4.27, 6.45], [46.95, 47.1, 7.35, 9.19], [14, 16.16, -2, 10], [14, 50, -2, -.42], [14, 50, 9.1, 10], [46.95, 50, -2, 4.3], [49.68, 51, -2, 10]];
const PLACE = path.join(W, 'place.json'), place = () => { try { return JSON.parse(fs.readFileSync(PLACE, 'utf8')); } catch { return {}; } };
const page = () =>`);
rep('SAVED=${JSON.stringify(saved)};', 'SAVED=${JSON.stringify(saved)},ITEMS=${JSON.stringify(layout().items)},FIX=${JSON.stringify(FIX)},PLACE0=${JSON.stringify(place())};');
rep("const j = JSON.stringify(JSON.parse(Buffer.concat(b).toString('utf8')), null, 1);", "const o = JSON.parse(Buffer.concat(b).toString('utf8')), j = JSON.stringify(o, null, 1); if (o.place) fs.writeFileSync(PLACE, JSON.stringify(o.place, null, 1));");
rep("  const f = path.normalize(", "  if (u.pathname === '/place.js') return send(TYPE['.js'], 'window.PLACE=' + JSON.stringify(place()));\n  const f = path.normalize(");
fs.writeFileSync(path.join(W, 'angle-goods.mjs'), s);

// ── angle-goods.html
s = rd('angle-goods.html');
rep('<title>앵글 잡기 — 2F 굿즈 추가 안</title>', '<title>앵글 · 가구 배치 — 2F 굿즈 추가 안</title>'); rep('<b>2F 굿즈 추가 안 · 앵글 잡기</b>', '<b>2F 굿즈 추가 안 · 앵글과 가구 배치</b>');
rep('점 = 카메라 자리(끌어서 이동) · 흰 손잡이 = 보는 방향(끌어서 회전) · 빨간 시야 = 서로 겹치는 컷', '<b style="font-size:13px;color:#1f5fae;margin:0">번호 점 = 카메라</b> 끌어서 이동, 흰 손잡이로 회전 · <b style="font-size:13px;color:#c4561a;margin:0">네모 = 가구</b> 끌어서 이동, 누르면 나오는 주황 손잡이로 회전(15°씩, Shift 는 1°씩) · 화살표 키 5cm');
rep('이 앵글로 확정</button>', '이 앵글 · 배치로 확정</button>');
rep('<g id="cams"></g>', '<g id="furn"></g><g id="cams"></g>');
rep('.hint{color:#6b6558;font-size:13px}', '.hint{color:#6b6558;font-size:13px}\n#fctl{padding:9px 14px;background:#fff7f0;border-bottom:1px solid #ecd9c8;flex:none;display:flex;gap:7px;flex-wrap:wrap;align-items:center}#fctl b{font-size:15px;margin-right:4px}#fctl span{color:#8a5a37;font-size:13px;font-variant-numeric:tabular-nums;margin-right:auto}#fctl button{padding:6px 11px}#fctl button:disabled{opacity:.4;cursor:default}');
rep('<div id="list"></div></div>', '<div id="fctl"><b id="fname"></b><span id="finfo"></span><button id="fl">↺ 15°</button><button id="fr">↻ 15°</button><button id="f90">90° 돌리기</button><button id="foff">빼기</button><button id="fre">처음 자리로</button><button id="undo">되돌리기</button><button id="fall">가구 전체 처음으로</button></div>\n<div id="list"></div></div>');
rep('function drag(e0,kind){\n', `// ── 가구: 자리 · 각도 · 빼기
const PL=clone((SAVED&&SAVED.place)||PLACE0||{}),undo=[];let fcur=null;const D15=Math.PI/12;
const mid=(f)=>({u:(f.box[0]+f.box[1])/2,v:(f.box[2]+f.box[3])/2,r:0,off:false}),fp=(f)=>({...mid(f),...PL[f.id]});
const rect=(u,v,w,d,r)=>{const c=Math.cos(r),s=Math.sin(r);return[[-w,-d],[w,-d],[w,d],[-w,d]].map(([x,y])=>[u+x*c-y*s,v+x*s+y*c]);};
const poly=(f,m=0)=>{const p=fp(f);return rect(p.u,p.v,(f.box[1]-f.box[0])/2-m,(f.box[3]-f.box[2])/2-m,p.r);};
const hitP=(A,B)=>{for(const Q of[A,B])for(let i=0;i<4;i++){const a=Q[i],b=Q[(i+1)%4],n=[a[1]-b[1],b[0]-a[0]],pr=(P)=>P.map((p)=>p[0]*n[0]+p[1]*n[1]),x=pr(A),y=pr(B);if(Math.max(...x)<=Math.min(...y)||Math.max(...y)<=Math.min(...x))return false;}return true;};
const under=(a,b)=>{const t=(x)=>/^(table|cart|seat)/.test(x.id),z=(x)=>/^table/.test(x.id);return t(a)&&t(b)&&z(a)!==z(b);}; // 수납장 · 벤치는 작업대 밑에 들어가도 된다
const clash=(f)=>{if(fp(f).off)return false;const A=poly(f,.02);return FIX.some((b)=>hitP(A,rect((b[0]+b[1])/2,(b[2]+b[3])/2,(b[1]-b[0])/2,(b[3]-b[2])/2,0)))||ITEMS.some((g)=>g!==f&&!fp(g).off&&!under(f,g)&&hitP(A,poly(g,.02)));};
const push3d=(f)=>{if(!ready)return;const p=fp(f);$('#v').contentWindow.GOODS.move(f.id,p.u,p.v,p.r,p.off);};
const keepU=()=>{undo.push(JSON.stringify(PL));if(undo.length>60)undo.shift();};
const setF=(f,o)=>{PL[f.id]={...fp(f),...o};push3d(f);drawF();};
const norm=(r)=>{r%=2*Math.PI;if(r>Math.PI)r-=2*Math.PI;if(r<=-Math.PI)r+=2*Math.PI;return Math.abs(r)<1e-6?0:r;};
function drawF(){
  const g=$('#furn');g.textContent='';const u=(VIEW.x1-VIEW.x0)*VIEW.s/1500,P=(q)=>q.map(([x,y])=>X(x).toFixed(1)+','+Y(y).toFixed(1)).join(' ');
  const z=(f)=>f===fcur?3:/^(cart|seat)/.test(f.id)?2:1;
  for(const f of[...ITEMS].sort((a,b)=>z(a)-z(b))){
    const p=fp(f),q=poly(f),on=f===fcur,bad=clash(f),e=el('g',{style:'cursor:move',opacity:p.off?.35:1},g);
    el('polygon',{points:P(q),fill:bad?'#ffd9cf':/^seat/.test(f.id)?'#f5b98f':on?'#ffe9d6':'#fff',stroke:bad?'#d9201f':on?'#e35f1b':'#6f6b62','stroke-width':(on?2.6:1.4)*u,'stroke-dasharray':p.off?'5 4':'none'},e);
    const k={'+v':[2,3],'-v':[0,1],'+u':[1,2],'-u':[3,0]}[f.front];if(k)el('line',{x1:X(q[k[0]][0]),y1:Y(q[k[0]][1]),x2:X(q[k[1]][0]),y2:Y(q[k[1]][1]),stroke:'#e35f1b','stroke-width':3.5*u,'pointer-events':'none'},e);
    const w=f.box[1]-f.box[0],d=f.box[3]-f.box[2],L=Math.max(w,d),big=L>1&&!/^store/.test(f.id);if(big||on){let a=-(p.r+(d>w?Math.PI/2:0))*180/Math.PI;a=((a%180)+180)%180;if(a>90)a-=180;const fs=Math.min(13,Math.max(8.5,L*46/(f.name.length+1)))*u,t=el('text',{x:X(p.u),y:Y(p.v),'text-anchor':'middle','dominant-baseline':'central','font-size':fs,'font-weight':700,fill:'#3a3833','pointer-events':'none',transform:'rotate('+a.toFixed(1)+' '+X(p.u)+' '+Y(p.v)+')'},e);t.textContent=f.name;}
    e.addEventListener('pointerdown',(ev)=>{ev.preventDefault();ev.stopPropagation();fcur=f;drawF();dragF(ev,'move');});
    if(on&&!p.off){const r=Math.max(w,d)/2+.55,hx=p.u+Math.cos(p.r)*r,hy=p.v+Math.sin(p.r)*r;el('line',{x1:X(p.u),y1:Y(p.v),x2:X(hx),y2:Y(hy),stroke:'#e35f1b','stroke-width':1.6*u,'stroke-dasharray':'4 3','pointer-events':'none'},g);
      const h=el('circle',{cx:X(hx),cy:Y(hy),r:12*u,fill:'#e35f1b',stroke:'#fff','stroke-width':2.5*u,style:'cursor:grab'},g);h.addEventListener('pointerdown',(ev)=>{ev.preventDefault();ev.stopPropagation();dragF(ev,'turn');});}
  }
  const n=ITEMS.filter(clash).length,p=fcur&&fp(fcur);$('#fname').textContent=fcur?fcur.name:'가구';
  $('#finfo').textContent=fcur?(Math.round(norm(p.r)*180/Math.PI)+'°'+(p.off?' · 뺀 가구':clash(fcur)?' · 벽이나 다른 가구와 겹침':'')):n?'빨간 가구 '+n+'개가 벽이나 다른 가구와 겹칩니다':'평면에서 가구를 누르세요';
  for(const b of['fl','fr','f90','foff','fre'])$('#'+b).disabled=!fcur;$('#undo').disabled=!undo.length;$('#foff').textContent=p&&p.off?'다시 넣기':'빼기';
}
function dragF(e0,kind){
  const at=(e)=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform($('#ov').getScreenCTM().inverse()),V=VIEW;return[p.x/V.s+V.x0,V.y1-p.y/V.s];},f=fcur,o=fp(f),[x0,y0]=at(e0);let moved=false;$('#v').style.pointerEvents='none';
  const mv=(e)=>{const[x,y]=at(e);if(!moved){if(Math.hypot(x-x0,y-y0)<.04)return;moved=true;keepU();}
    if(kind==='move')setF(f,{u:Math.round((o.u+x-x0)*20)/20,v:Math.round((o.v+y-y0)*20)/20});else{const st=e.shiftKey?Math.PI/180:D15;setF(f,{r:norm(Math.round(Math.atan2(y-o.v,x-o.u)/st)*st)});}};
  const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);$('#v').style.pointerEvents='';if(moved)changed();};
  addEventListener('pointermove',mv);addEventListener('pointerup',up);
}
const actF=(o)=>{if(!fcur)return;keepU();const p=fp(fcur);setF(fcur,o(p));changed();};
$('#plan').addEventListener('pointerdown',()=>{if(fcur){fcur=null;drawF();}});
$('#fl').onclick=()=>actF((p)=>({r:norm(p.r+D15)}));$('#fr').onclick=()=>actF((p)=>({r:norm(p.r-D15)}));$('#f90').onclick=()=>actF((p)=>({r:norm(p.r+Math.PI/2)}));
$('#foff').onclick=()=>actF((p)=>({off:!p.off}));$('#fre').onclick=()=>actF(()=>mid(fcur));
const back=(j)=>{for(const k in PL)delete PL[k];Object.assign(PL,j);ITEMS.forEach(push3d);drawF();changed();};
$('#undo').onclick=()=>{if(undo.length)back(JSON.parse(undo.pop()));};$('#fall').onclick=()=>{keepU();back({});};
addEventListener('keydown',(e)=>{if((e.ctrlKey||e.metaKey)&&e.code==='KeyZ'){e.preventDefault();$('#undo').click();return;}
  if(!fcur||e.target.type==='range')return;const d={ArrowLeft:[-.05,0],ArrowRight:[.05,0],ArrowUp:[0,.05],ArrowDown:[0,-.05]}[e.code];if(d){e.preventDefault();actF((p)=>({u:+(p.u+d[0]).toFixed(3),v:+(p.v+d[1]).toFixed(3)}));}});
function drag(e0,kind){
`);
rep("d.addEventListener('pointerdown',(e)=>{e.preventDefault();", "d.addEventListener('pointerdown',(e)=>{e.preventDefault();e.stopPropagation();"); rep("k.addEventListener('pointerdown',(e)=>{e.preventDefault();drag", "k.addEventListener('pointerdown',(e)=>{e.preventDefault();e.stopPropagation();drag");
rep('JSON.stringify({at:new Date().toISOString(),cuts:S})', 'JSON.stringify({at:new Date().toISOString(),cuts:S,place:PL})');
rep("'확정했습니다. 이 앵글로 이미지를 만듭니다.'", "'확정했습니다. 이 앵글과 배치로 이미지를 만듭니다.'");
rep("setInterval(()=>{if(busy)pull();},90);apply();},300);\npick(cur);", "setInterval(()=>{if(busy)pull();},90);ITEMS.forEach(push3d);apply();},300);\npick(cur);drawF();");
fs.writeFileSync(path.join(W, 'angle-goods.html'), s); console.log('배치 5 준비 끝');
