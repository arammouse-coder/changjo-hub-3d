// 12-17 밤 3차: patch2 위에 얹는다.  node patch3.cjs
// 서가 위 목재 머리판 + 모서리를 감싸는 빛 상자 간판(분류 / 세부) · 창가 부스(얇은 좌판 + 스틸 다리) · 레드 유광 테이블(스틸 테 + 원판 받침) · 창 카운터(오크 상판 · 가죽 기둥 스툴 · 원판 램프) · READ BAR
require('./patch2.cjs');
const fs = require('fs'), f = __dirname + '/site/src/deco_1F_v3.js', hf = __dirname + '/site/index.html';
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error(n + '곳: ' + a.slice(0, 80)); s = s.replace(a, () => b); };
// 새 재질 통: O 오크 · G 유광 레드 · L 가죽(테라코타)
rep("V: [], X: [], W: [] }", "V: [], X: [], W: [], O: [], G: [], L: [] }");
rep("W: mkMat('#EFEEEB', 0.9) }\n", "W: mkMat('#EFEEEB', 0.9), O: mkMat('#C9A36E', 0.55), G: mkMat('#A82318', 0.4), L: mkMat('#A9532F', 0.6) }\n");
rep("W: '3안 벽 · 기둥 도장(벽색)' }", "W: '3안 벽 · 기둥 도장(벽색)', O: '3안 오크', G: '3안 유광 레드 상판', L: '3안 가죽 기둥' }");
// 서가 머리판 + 꺾이는 빛 상자
rep(`        for (const [p, sd] of [[a0, -1], [a1, 1]]) { const h0 = low ? H - 0.28 : H - 0.50, h1 = H - 0.02, o = p + sd * TT / 2
          B('W', Math.min(o + sd * 0.04, o + sd * 0.058), Math.max(o + sd * 0.04, o + sd * 0.058), c - Dh + 0.03, c + Dh - 0.03, h0, h1)
          for (const q of [c - Dh + 0.08, c + Dh - 0.08]) for (const hh of [h0 + 0.06, h1 - 0.06]) B('S', Math.min(o, o + sd * 0.04), Math.max(o, o + sd * 0.04), q - 0.008, q + 0.008, hh - 0.008, hh + 0.008) }
        ax === 'v' ? blk(c - Dh`, `        const WH = low ? 0.15 : 0.26, HB = H + 0.004, BH = low ? 0.09 : 0.135, BT = 0.06, hm = HB + 0.008 + WH / 2, LE = low ? 0.40 : 0.46, LS = low ? 0.42 : 0.64
        B('K', a0 - TT / 2 + 0.012, a1 + TT / 2 - 0.012, c - Dh + 0.012, c + Dh - 0.012, HB, HB + 0.008); B('O', a0 - TT / 2, a1 + TT / 2, c - Dh, c + Dh, HB + 0.008, HB + 0.008 + WH) // 그림자 줄 + 오크 머리판
        for (const [p, sd, t] of [[a0, -1, -1], [a1, 1, 1]]) { const o = p + sd * TT / 2, f = c + t * Dh, mm = (a, b) => [Math.min(a, b), Math.max(a, b)] // 대각선 두 모서리: 마구리면 + 긴 면으로 꺾임
          const [e0, e1] = mm(o, o + sd * BT), [q0, q1] = mm(f + t * BT, f - t * LE), [s0, s1] = mm(o, o - sd * LS), [r0, r1] = mm(f, f + t * BT), g = (P0, P1, Q0, Q1) => GL.cream.push(ax === 'v' ? BOXG(Q0, Q1, P0, P1, hm - BH / 2, hm + BH / 2) : BOXG(P0, P1, Q0, Q1, hm - BH / 2, hm + BH / 2))
          g(e0, e1, q0, q1); g(s0, s1, r0, r1)
          const dirP = ax === 'v' ? (sd > 0 ? 'v+' : 'v-') : (sd > 0 ? 'u+' : 'u-')
          ;(window.__cat = window.__cat || []).push({ low, c, a0, end: [...UV(o + sd * (BT + 0.002), (q0 + q1) / 2), hm, q1 - q0, BH, dirP], side: [...UV((o + sd * BT + o - sd * LS) / 2, f + t * (BT + 0.002)), hm, LS + BT, BH, face(t)] }) }
        ax === 'v' ? blk(c - Dh`);
// 창 카운터: 오크 상판 + 스틸 앞 테, 발광 관 레일 대신 원판 램프, 스툴 = 원판 받침 + 스틸 기둥 + 가죽 감은 기둥
rep("B('W', x0, x1, T0, T1, TH - 0.04, TH) // 옅은 돌 상판(4cm)", "B('O', x0, x1, T0, T1, TH - 0.04, TH) // 오크 상판(4cm)");
rep("add('M', RODA(x0, x1, T1, TH - 0.02, 0.022, 16)) // 둥근 미러 앞 엣지", "B('S', x0, x1, T1, T1 + 0.004, TH - 0.04, TH - 0.002)");
rep("for (const x of fins) B('S', x - 0.01, x + 0.01, T0 + 0.04, T0 + 0.44, -0.005, TH - 0.04) // 스틸 판 다리", "for (const x of fins) B('S', x - 0.03, x + 0.03, T0 + 0.06, T0 + 0.36, -0.005, TH - 0.04) // 스틸 판 다리(넓적한 접은 판)");
rep("for (const x of fins) { add('S', CYL(...PT(x, rd), 0.012, TH, RH + 0.035, 10)); add('M', CYL(...PT(x, rd), 0.032, RH - 0.04, RH + 0.04, 14)) }", "for (let k = 0, m = Math.max(2, Math.round((x1 - x0) / 1.8)); k < m; k++) { const [u, v] = PT(x0 + (x1 - x0) * (k + 0.5) / m, T0 + 0.16); add('K', CYL(u, v, 0.045, TH, TH + 0.012, 24)); add('K', CYL(u, v, 0.006, TH + 0.01, TH + 0.40, 10)); add('K', CYL(u, v, 0.13, TH + 0.40, TH + 0.418, 36)); GL.cream.push(CYL(u, v, 0.115, TH + 0.396, TH + 0.40, 36)) }");
rep(";(WARM.done ? GL.cream : WARM).push(RODA(x0 + 0.06, x1 - 0.12, rd, RH, 0.026, 16)) // 19차: 따뜻한 발광 레일(⑨ 에서 늦게 부르면 크림 발광으로)", '');
rep("add('S', [new T.CylinderGeometry(0.17, 0.18, 0.02, 28), M4(u, 0.005, v)]); add('M', CYL(u, v, 0.045, 0.015, 0.06, 14)); add('S', CYL(u, v, 0.028, 0.015, 0.70, 14)); add('M', CYL(u, v, 0.165, 0.70, 0.715, 24))", "const [u2, v2] = PT(x0 + 0.1 + (L - 0.2) * (i + 0.5) / ns, 1.01), [u3, v3] = PT(x0 + 0.1 + (L - 0.2) * (i + 0.5) / ns, 0.90), [u4, v4] = PT(x0 + 0.1 + (L - 0.2) * (i + 0.5) / ns, 0.80)\n          add('S', [new T.CylinderGeometry(0.19, 0.2, 0.016, 32), M4(u, 0.008, v)]); add('S', CYL(u3, v3, 0.02, 0.015, 0.70, 14)); add('L', CYL(u2, v2, 0.036, 0.09, 0.64, 18)); add('S', CYL(u2, v2, 0.012, 0.015, 0.70, 10)); add('S', CYL(u, v, 0.175, 0.695, 0.715, 28)); add('S', [new T.TorusGeometry(0.09, 0.008, 8, 24).rotateX(Math.PI / 2), M4(u4, 0.28, v4)])");
// 창가 부스: 옆판 없이 얇은 좌판 · 등판 + 스틸 다리, 테이블: 유광 레드 + 스틸 테 + 기둥 + 큰 원판
rep("const bench = (G, dir, vb, s, end) => {", "const bench0 = (G, dir, vb, s, end) => {");
rep("const table = (G, dir, vc) => {", "const table0 = (G, dir, vc) => {");
rep("const row = (west, n, v0) => {", `const bench = (G, dir, vb, s) => { const ua = Math.min(G + dir * 0.12, G + dir * 1.34), ub = Math.max(G + dir * 0.12, G + dir * 1.34), R2 = (x0, x1, h0, h1, r) => rrect(Math.min(vb + s * x0, vb + s * x1), Math.max(vb + s * x0, vb + s * x1), h0, h1, r, 6)
        add('V', side(R2(0.06, 0.58, 0.365, 0.465, 0.042), ua, ub), LTH) // 좌판 10cm
        add('V', side(R2(0.02, 0.105, 0.43, 0.88, 0.04), ua, ub), LTH) // 등판 8.5cm
        add('V', side(R2(0.565, 0.588, 0.40, 0.412, 0.005), ua + 0.004, ub - 0.004), '#CDBD9F') // 좌판 앞 파이핑
        bx('S', ua + 0.03, ub - 0.03, Math.min(vb + s * 0.09, vb + s * 0.55), Math.max(vb + s * 0.09, vb + s * 0.55), 0.340, 0.366)
        for (const u of [ua + 0.05, ub - 0.05]) for (const x of [0.11, 0.53]) add('S', CYL(u, vb + s * x, 0.014, -0.004, 0.345, 12))
        ST.benchSeats += 2; blk(ua, ub, Math.min(vb, vb + s * BD), Math.max(vb, vb + s * BD)) }
      const table = (G, dir, vc) => { const uc = G + dir * 0.66, TU = 0.48, TV = 0.30, H9 = 0.74
        add('G', plan(rrect(uc - TU, uc + TU, vc - TV, vc + TV, 0.045, 6), [], H9 - 0.03, H9))
        add('M', plan(rrect(uc - TU - 0.007, uc + TU + 0.007, vc - TV - 0.007, vc + TV + 0.007, 0.052, 6), [rrect(uc - TU, uc + TU, vc - TV, vc + TV, 0.045, 6).reverse()], H9 - 0.034, H9 + 0.001))
        add('S', CYL(uc, vc, 0.036, 0.02, H9 - 0.03, 20)); add('S', CYL(uc, vc, 0.25, -0.004, 0.012, 40)); add('S', [new T.CylinderGeometry(0.05, 0.24, 0.022, 40), M4(uc, 0.023, vc)])
        const lu = G + dir * 0.32, lv = vc + 0.12, t = H9
        add('V', CYL(lu, lv, 0.05, t, t + 0.014, 24), '#EFE6D3'); add('V', CYL(lu, lv, 0.010, t + 0.012, t + 0.15, 12), '#EFE6D3')
        GL.cream.push([new T.SphereGeometry(0.085, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.78, 1), M4(lu, t + 0.145, lv)]); add('V', [new T.CircleGeometry(0.084, 24).rotateX(Math.PI / 2), M4(lu, t + 0.1445, lv)], '#F3EBDA')
        blkC(uc, vc, 0.3) }
      const row = (west, n, v0) => {`);
// 재질 통일(사용자 12-18 「책장이 다른 곳이랑 재질감이 안 맞음」): 바 책장과 같은 규칙 = 세로 · 테 스틸 / 선반 · 머리판 오크 / 미색은 안쪽 뒤판 · 마구리 판만. 나무는 오크 한 종류
rep("for (let i = 0; i <= nb; i++) { const p = a0 + i * bw; B('C', p - TT / 2, p + TT / 2, c - Dh, c + Dh, -0.005, H) }", `for (let i = 1; i < nb; i++) { const p = a0 + i * bw; B('S', p - 0.006, p + 0.006, c - Dh, c + Dh, 0.02, H) }
        for (const [p, sd] of [[a0, -1], [a1, 1]]) { const x0 = p - TT / 2, x1 = p + TT / 2, o = p + sd * TT / 2; B('S', x0, x1, c - Dh, c - Dh + 0.03, -0.005, H); B('S', x0, x1, c + Dh - 0.03, c + Dh, -0.005, H); B('S', x0, x1, c - Dh + 0.03, c + Dh - 0.03, H - 0.03, H); B('S', x0, x1, c - Dh + 0.03, c + Dh - 0.03, 0.02, 0.06); B('C', p - TT / 2 + 0.004, p + TT / 2 - 0.004, c - Dh + 0.03, c + Dh - 0.03, 0.06, H - 0.03) }`);
rep("B('C', pa, pb, c - Dh, c + Dh, h - 0.02, h)", "B('O', pa - 0.006, pb + 0.006, c - Dh + 0.004, c + Dh - 0.004, h - 0.02, h); for (const q of [c - Dh, c + Dh - 0.004]) B('S', pa, pb, q, q + 0.004, h - 0.02, h + 0.006)");
rep("B('C', a0 - TT / 2, a1 + TT / 2, c - Dh, c + Dh, H - 0.02, H + 0.004)", "B('S', a0 - TT / 2, a1 + TT / 2, c - Dh, c + Dh, H - 0.012, H + 0.004)");
rep("HB + 0.008, HB + 0.008 + WH) // 그림자 줄 + 오크 머리판", "HB + 0.008, HB + WH); B('S', a0 - TT / 2 - 0.003, a1 + TT / 2 + 0.003, c - Dh - 0.003, c + Dh + 0.003, HB + WH, HB + WH + 0.008) // 그림자 줄 + 오크 머리판 + 스틸 윗테");
rep("B: mkMat(BIR, 0.6)", "B: mkMat('#C9A36E', 0.55)");
fs.writeFileSync(f, s);

// 글자: 분류 간판(마구리 = 큰 글자 세리프, 꺾인 면 = 세부 분류) · READ BAR
let h = fs.readFileSync(hf, 'utf8').replace(/\/\* 글자판2 \*\/[\s\S]*?\/\* 글자판2 끝 \*\/\n/, '');
const A = '/* 글자판 끝 */\n'; if (h.split(A).length !== 2) throw new Error('글자판 끝');
h = h.replace(A, () => A + `/* 글자판2 */
const RY={'v-':0,'v+':Math.PI,'u+':Math.PI/2,'u-':-Math.PI/2};
const tag=([u,v,hh,w,ht,face],txt,font,k,sp=0)=>{const c=document.createElement('canvas'),q=1600;c.width=Math.round(w*q);c.height=Math.round(ht*q);const x=c.getContext('2d');let z=c.height*k;x.letterSpacing=sp+'px';x.font=font.replace('#',z);const m=x.measureText(txt).width;if(m>c.width*.86){z*=c.width*.86/m;x.font=font.replace('#',z);}x.textAlign='center';x.textBaseline='middle';x.fillStyle='#241a14';x.fillText(txt,c.width/2,c.height*.54);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const o=new T.Mesh(new T.PlaneGeometry(w,ht),new T.MeshBasicMaterial({map:t,transparent:true,toneMapped:false}));o.position.set(u,hh,-v);o.rotation.y=RY[face];scene.add(o);};
const TALL=[['Essay','MEMOIR / LETTERS'],['Novel','CLASSIC / MODERN'],['Poetry','VERSE / LYRIC'],['Picture Book','STORY / ART'],['Art','DESIGN / PHOTO']],LOW=[['Comics','GRAPHIC NOVEL'],['Zine','INDEPENDENT']];
{const L=(window.__cat||[]),us=[...new Set(L.filter(q=>!q.low).map(q=>q.c))].sort((a,b)=>a-b),ls=[...new Set(L.filter(q=>q.low).map(q=>q.a0))].sort((a,b)=>a-b);
for(const q of L){const [a,b]=q.low?LOW[ls.indexOf(q.a0)]:TALL[us.indexOf(q.c)];tag(q.low?q.side:q.end,a,'400 #px "Bodoni MT", Didot, Georgia, serif',.82);tag(q.low?q.end:q.side,b,'500 #px "Bahnschrift Condensed", Bahnschrift, Arial',.56,6);}}
for(const xc of [7.78,15.68]) for(const [d,f] of [[-.0175,'u-'],[.0175,'u+']]) tag([xc+d,12.38,2.71,.30,.116,f],'READ BAR','500 #px Georgia, serif',.5,10);
/* 글자판2 끝 */
`);
fs.writeFileSync(hf, h); console.log('3차 수정 완료');
