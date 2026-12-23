// 12-17 밤 2차 수정(사용자 핀): patch.cjs 를 먼저 돌려 원본에서 다시 만든 뒤 그 위에 얹는다.  node patch2.cjs
// 간판 = 가운데 글자 라이팅박스 · 밑판/바 몸통 스틸 + 주황 빛 줄 · 바 책장 세로 스틸 · 가로 나무 · 뒤쪽 서가 미색 5단(위에서 2 · 3단 전면) · 기둥 한 면 큰 판 + 한 면 책 선반 · 카트 2대
require('./patch.cjs');
const fs = require('fs'), f = __dirname + '/site/src/deco_1F_v3.js', hf = __dirname + '/site/index.html';
let s = fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error(n + '곳: ' + a.slice(0, 70)); s = s.replace(a, () => b); };
// 바 몸통: 레드 띠 · 세로 홈 빼고 스틸, 주황 빛 줄 5
rep("add('R', plan(st(RB + 0.003), [st(RB - 0.03).reverse()], 0.80, TOP - 0.045))", "const OL = []; for (const h of [0.26, 0.42, 0.58, 0.74, 0.90]) OL.push(plan(st(RB + 0.012), [st(RB + 0.001).reverse()], h, h + 0.014)); add('S', plan(st(RB + 0.001), [st(RB - 0.03).reverse()], 0.80, TOP - 0.045))");
rep("add('M', plan(st(RB + 0.009), [st(RB - 0.01).reverse()], 0.792, 0.808)) // 띠 밑 미러 줄", '');
rep("for (let x = XA + 0.02; x <= XB - 0.02; x += gp) for (const s of [-1, 1]) bx('V',", "if (0) for (let x = XA + 0.02; x <= XB - 0.02; x += gp) for (const s of [-1, 1]) bx('V',");
rep('const na = Math.round((Math.PI * rr) / gp)', 'const na = 0');
// 간판: 판 나눔 줄 없앰, 밑판 · 관 기둥 · 봉 스틸, 아래 테에 주황 빛 줄 하나
rep("for (const h of [H0 - 0.016, H1 + 0.004]) GL.band.push(plan(st(CR + 0.026), [st(CR + 0.019).reverse()], h, h + 0.014))", "OL.push(plan(st(CR + 0.03), [st(CR + 0.012).reverse()], H0 - 0.024, H0 - 0.004)); add('S', plan(st(CR + 0.028), [st(CR - 0.02).reverse()], H0 - 0.004, H0 + 0.014)); lit(merge(OL), glow('#FF8A4A', 1.0), '3안 주황 빛 줄')");
rep("add('M', plan(st(CR + 0.024), [st(CR + 0.019).reverse()], (H0 + H1) / 2 - 0.005, (H0 + H1) / 2 + 0.005)) // 가로 줄", '');
rep("for (let i = 0; i <= 6; i++) { const x = XA + ((XB - XA) * i) / 6; for (const s of [-1, 1]) { const o", "for (let i = 0; i < 0; i++) { const x = XA + ((XB - XA) * i) / 6; for (const s of [-1, 1]) { const o");
rep("for (const a of [-Math.PI / 4, Math.PI / 4]) add('M', CYL(ux + (CR + 0.021)", "for (const a of []) add('M', CYL(ux + (CR + 0.021)");
rep("add('R', plan(st(CR + 0.02), [st(CR - 0.45).reverse()], H0 - 0.035, H0))", "add('S', plan(st(CR + 0.01), [st(CR - 0.45).reverse()], H0 - 0.035, H0))");
rep("add('R', CYL(u, cy + s * CR, 0.016, H1 + 0.02, 3.80, 10))", "add('S', CYL(u, cy + s * CR, 0.016, H1 + 0.02, 3.80, 10))");
rep("add('R', CYL(ux, cy + s * RG, 0.034, TOP - 0.005, H0 - 0.035, 16))", "add('S', CYL(ux, cy + s * RG, 0.034, TOP - 0.005, H0 - 0.035, 16))");
// 콘텐츠바 책장: 5단(컷과 같음, 위에서 2 · 3단 전면). 세로(칸막이 · 뒷판 · 옆) = 스틸, 가로(선반 · 머리 캡) = 나무
rep("bx('K', SX0, SX1, 15.79, 15.81, 0.90, HT)", "bx('S', SX0, SX1, 15.79, 15.81, 0.90, HT)");
rep("bx('S', SX0 - 0.012, SX1 + 0.012, SY0 - 0.012, SY1 + 0.012, HT, HT + 0.024)", "bx('B', SX0 - 0.012, SX1 + 0.012, SY0 - 0.012, SY1 + 0.012, HT, HT + 0.03)");
rep("bx('S', a + 0.008, b - 0.008, SY0, SY1, HS[r], HS[r] + 0.018) }", "bx('B', a + 0.008, b - 0.008, SY0 - 0.004, SY1 + 0.004, HS[r] - 0.006, HS[r] + 0.018) }");
rep("WARM.push(BOXG(a + 0.02, b - 0.02, p, q, HS[r] - 0.005, HS[r])) } // 칸 밑 호박빛(19차)", "WARM.push(BOXG(a + 0.02, b - 0.02, p, q, HS[r] - 0.011, HS[r] - 0.006)) }");
rep('HS = [1.20, 1.50, 1.80, 2.10, 2.40, 2.70], HT = 2.90', 'HS = [1.20, 1.54, 1.88, 2.22, 2.56], HT = 2.90');
rep("hm = Math.min(0.27, top - h - 0.025)", "hm = Math.min(0.28, top - h - 0.03)");
rep("const q = rnd()\n            if (r === 0) {", "const q = 0.1; if (r === 2 || r === 3) { for (let i = 0; i < 3; i++) faceOut(a + w * (i + 0.5) / 3, f - s * 0.1, h, 0.185, 0.26, face, 0.16); continue }\n            if (r === 0) {");
rep("bx('K', a + 0.05, b - 0.05, p, q, 1.53, 2.07)", "bx('K', a + 0.05, b - 0.05, p, q, 1.57, 2.17)");
rep("MP.push(BOXG(a + 0.07, b - 0.07, p, q, 1.55, 2.05))", "MP.push(BOXG(a + 0.065, b - 0.065, p, q, 1.585, 2.155))");
rep("bx('S', a + 0.05, b - 0.05, p, q, 1.512, 1.53)", "bx('S', a + 0.05, b - 0.05, p, q, 1.552, 1.57)");
// 뒤쪽 서가(보관 5열 · 낮은 서가 2): 아크릴 → 미색 5단. 위에서 2 · 3단은 표지 전면, 나머지는 책등, 칸마다 빛 줄(낮은 서가는 2단: 위 전면 · 아래 책등)
rep("const unit = (ax, a0, a1, c, Dh, H, nb, low) => {", `const unit = (ax, a0, a1, c, Dh, H, nb, low) => {
        const B = (k, p0, p1, q0, q1, h0, h1) => (ax === 'v' ? bx(k, q0, q1, p0, p1, h0, h1) : bx(k, p0, p1, q0, q1, h0, h1)), UV = (p, q) => (ax === 'v' ? [q, p] : [p, q]), face = (s) => (ax === 'v' ? (s > 0 ? 'u+' : 'u-') : (s > 0 ? 'v+' : 'v-'))
        const bw = (a1 - a0) / nb, TT = 0.024, n = low ? 2 : 5, y0 = 0.10, st = (H - 0.02 - y0) / n
        for (let i = 0; i <= nb; i++) { const p = a0 + i * bw; B('C', p - TT / 2, p + TT / 2, c - Dh, c + Dh, -0.005, H) }
        B('C', a0, a1, c - 0.006, c + 0.006, 0.02, H); B('C', a0 - TT / 2, a1 + TT / 2, c - Dh, c + Dh, H - 0.02, H + 0.004)
        for (const s of [-1, 1]) B('S', a0 + TT / 2, a1 - TT / 2, Math.min(c + s * (Dh - 0.05), c + s * (Dh - 0.045)), Math.max(c + s * (Dh - 0.05), c + s * (Dh - 0.045)), 0, y0 - 0.02)
        for (let i = 0; i < nb; i++) { const pa = a0 + i * bw + TT / 2, pb = a0 + (i + 1) * bw - TT / 2, L = pb - pa
          for (let r = 0; r < n; r++) { const h = y0 + r * st, top = h + st - 0.02, t = n - r; B('C', pa, pb, c - Dh, c + Dh, h - 0.02, h)
            for (const s of [-1, 1]) { const f = c + s * Dh, q0 = f - s * 0.015, q1 = f - s * 0.035
              GL.cream.push(ax === 'v' ? BOXG(Math.min(q0, q1), Math.max(q0, q1), pa + 0.01, pb - 0.01, top - 0.006, top) : BOXG(pa + 0.01, pb - 0.01, Math.min(q0, q1), Math.max(q0, q1), top - 0.006, top))
              if (low ? t === 1 : (t === 2 || t === 3)) { for (let j = 0; j < 3; j++) { const [u, v] = UV(pa + (L * (j + 0.5)) / 3, c + s * (Dh - 0.13)); faceOut(u, v, h, 0.21, Math.min(0.29, st - 0.08), face(s), 0.18, FO[Math.floor(rnd() * FO.length)]) } }
              else shelfBooks(ax, pa, pb, h, f - s * 0.01, s, 0.25, Math.min(0.31, st - 0.06)) } } }
        for (const [p, sd] of [[a0, -1], [a1, 1]]) { const h0 = low ? H - 0.28 : H - 0.50, h1 = H - 0.02, o = p + sd * TT / 2
          B('W', Math.min(o + sd * 0.04, o + sd * 0.058), Math.max(o + sd * 0.04, o + sd * 0.058), c - Dh + 0.03, c + Dh - 0.03, h0, h1)
          for (const q of [c - Dh + 0.08, c + Dh - 0.08]) for (const hh of [h0 + 0.06, h1 - 0.06]) B('S', Math.min(o, o + sd * 0.04), Math.max(o, o + sd * 0.04), q - 0.008, q + 0.008, hh - 0.008, hh + 0.008) }
        ax === 'v' ? blk(c - Dh, c + Dh, a0 - 0.04, a1 + 0.04) : blk(a0 - 0.04, a1 + 0.04, c - Dh, c + Dh) }
      const unitAcr = (ax, a0, a1, c, Dh, H, nb, low) => {`);
rep("put(gradGeo(ACR), am,", "if (ACR.length) put(gradGeo(ACR), am,"); rep("lit(gradGeo(EDG), em,", "if (EDG.length) lit(gradGeo(EDG), em,"); rep("put(merge(CLR), cm, '서가 투명", "if (CLR.length) put(merge(CLR), cm, '서가 투명");
// 걸린 주문표(사용자 12-17 「꼭 살려줘」): 책장 아래 막힌 판 앞, 두 메뉴 판 사이를 잇는 스틸 봉 + 흰 주문표, 양면
rep("lit(merge(MP), glow('#F2763A', 0.95), '3안 메뉴 판(무지)')", `for (const s of [-1, 1]) { const rv = (s < 0 ? SY0 : SY1) + s * 0.05, tv = rv + s * 0.008
        add('M', CYLU(6.72, 9.08, rv, 1.182, 0.008, 12)); for (const x of [6.76, 7.45, 8.35, 9.04]) bx('S', x - 0.006, x + 0.006, Math.min(rv, rv - s * 0.05), Math.max(rv, rv - s * 0.05), 1.176, 1.188)
        for (let x = 6.82, i = 0; x < 9.0; x += 0.135, i++) { const l = 0.092 + (i * 7 % 3) * 0.008; PB.V.push([...BOXG(x - 0.032, x + 0.032, Math.min(tv, tv + s * 0.002), Math.max(tv, tv + s * 0.002), 1.178 - l, 1.180), '#FBF9F4']) } }
      lit(merge(MP), glow('#F2763A', 0.95), '3안 메뉴 판(무지)')`);
// 기둥: 한 면은 큰 판, 한 면은 책 선반
rep("B(P0 + 0.03, P1 - 0.03, 0.05, 0.068, 0.98, 1.86, 'M'); B(P0 + 0.045, P1 - 0.045, 0.066, 0.072, 0.995, 1.845, 'C')", "B(P0 + 0.03, P1 - 0.03, 0.05, 0.068, 0.82, 1.94, 'M'); B(P0 + 0.045, P1 - 0.045, 0.066, 0.072, 0.835, 1.925, 'C')");
rep("B(P0, P1, 0.035, 0.05, 1.86, 1.875)", "B(P0, P1, 0.035, 0.05, 1.94, 1.955)");
rep("colDisp(15.53, 16.07, 15.58, 16.02, ['u-'])", "colDisp(15.53, 16.07, 15.58, 16.02, ['u-', 'v-'], ['v-'])");
// 카트 2대: 서쪽 빈 바닥(창가 부스 줄 앞 ~ 바 사이), 길이 방향 = 동서
rep("cart(0.47, 16.62, true)", "cart(1.95, 16.45, false); cart(1.95, 17.52, false); cart(0.47, 16.62, true)");
rep("colDisp(15.52, 16.08, 19.53, 19.97, ['u-'], ['u-'])", "colDisp(15.52, 16.08, 19.53, 19.97, ['u-'], ['u-']); colDisp(-0.3, 0.3, 27.3, 27.9, ['u+', 'v-'], ['v-'])");
rep('[[6.0, -1], [9.7, -1], [6.9, 1], [10.0, 1]]', '[[6.7, -1], [10.1, -1], [6.9, 1], [10.0, 1]]');
rep('0.10, 0.794) // 판 줄눈', '0.10, 0.99) // 판 줄눈');
fs.writeFileSync(f, s);

let h = fs.readFileSync(hf, 'utf8').replace(/\r\n/g, '\n');
h = h.replace(/\/\* 글자판 \*\/[\s\S]*?\/\* 글자판 끝 \*\/\n/, '');
const A = 'window.__shot='; if (h.split(A).length !== 2) throw new Error('__shot');
h = h.replace(A, () => `/* 글자판 */
const sign=(u,v,hh,w,ht,draw)=>{const c=document.createElement('canvas');c.width=Math.round(w*700);c.height=Math.round(ht*700);const x=c.getContext('2d');draw(x,c.width,c.height);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(w,ht),new T.MeshBasicMaterial({map:t,transparent:true,toneMapped:false}));m.position.set(u,hh,-v);scene.add(m);};
const FT='Bahnschrift, "Arial Narrow", Arial';
sign(7.9,14.672,3.295,5.7,.2,(x,W,H)=>{x.font='500 '+H*.94+'px '+FT;x.letterSpacing='3px';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#ff8a4a';x.fillText("ART BOOKS  /  LP  /  ZINE  /  OBJECTS  /  TODAY'S SPECIAL",W/2,H*.54);});
const menu=(u,L,big)=>sign(u,15.512,1.87,.615,.57,(x,W,H)=>{x.fillStyle='#ff9a4e';x.fillRect(0,0,W,H);x.fillStyle='#2a1712';x.strokeStyle='#2a1712';x.lineWidth=1.5;x.textBaseline='alphabetic';L.forEach(([a,b],i)=>{const y=H*(.13+i*.135);x.font='500 '+H*.1+'px '+FT;x.textAlign='left';x.fillText(a,W*.07,y);x.textAlign='right';x.fillText(b,W*.93,y);x.beginPath();x.moveTo(W*.07,y+H*.03);x.lineTo(W*.93,y+H*.03);x.stroke();});if(big){x.font='700 '+H*.22+'px '+FT;x.textAlign='center';x.fillText(big,W/2,H*.93,W*.86);}});
menu(6.5675,[['Essay','220p'],['Short Story','96p'],['Novel','384p'],['Poetry','120p'],['Comics','180p']]); menu(9.2325,[['Art','240p'],['Science','312p'],['Picture Book','40p'],['Travel','260p']],'GOURMET');
sign(7.9,15.455,2.05,.36,.1,(x,W,H)=>{x.font='600 '+H*.62+'px '+FT;x.textAlign='center';x.textBaseline='middle';x.fillStyle='#2a1712';x.fillText('Order Here',W/2,H*.54);});
window.__plan=(u0,u1,v0,v1)=>{const o=new T.OrthographicCamera(-(u1-u0)/2,(u1-u0)/2,(u1-u0)/2*innerHeight/innerWidth,-(u1-u0)/2*innerHeight/innerWidth,.1,20);o.position.set((u0+u1)/2,2.6,-(v0+v1)/2);o.up.set(0,0,-1);o.lookAt((u0+u1)/2,0,-(v0+v1)/2);o.updateMatrixWorld(true);r.render(scene,o);return r.domElement.toDataURL('image/png');};
/* 글자판 끝 */
` + A);
if (!h.includes('cam.near=c.near')) h = h.replace('cam.fov=c.fov;', 'cam.fov=c.fov; cam.near=c.near||.05;');
fs.writeFileSync(hf, h); console.log('2차 수정 완료');