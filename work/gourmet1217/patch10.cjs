// 12-18 10차(사용자): 창가 카운터 상판 옆면(유리 쪽 · 실내 쪽 · 양 끝)을 주황 포인트로.  node patch10.cjs
const fs=require('fs'),f=__dirname+'/site/src/deco_1F_v3.js',b=__dirname+'/site/src/deco_1F_v3.p7.js';if(!fs.existsSync(b))fs.copyFileSync(f,b);
let s=fs.readFileSync(b,'utf8');const rep=(a,c)=>{const n=s.split(a).length-1;if(n!==1)throw new Error(n+'곳: '+a.slice(0,70));s=s.replace(a,()=>c);};
rep("B('S', x0, x1, T1, T1 + 0.004, TH - 0.04, TH - 0.002)","B('P', x0, x1, T1, T1 + 0.006, TH - 0.042, TH - 0.001); B('P', x0, x1, T0 - 0.006, T0, TH - 0.042, TH - 0.001)");
rep("for (const [p, q] of [[x0 - 0.006, x0], [x1, x1 + 0.006]]) B('S', p, q, T0, T1 + 0.02, TH - 0.07, TH + 0.002)","for (const [p, q] of [[x0 - 0.006, x0], [x1, x1 + 0.006]]) B('P', p, q, T0 - 0.006, T1 + 0.006, TH - 0.042, TH - 0.001)");
// 쇼케이스 니치 = 큐레이션 추천 자리: 선반마다 표지 책 한 점만 가운데
rep("books('u', cx - w / 2 + 0.03, cx + w / 2 - 0.03, s2 + 0.018, FV + 0.06, -1, 0.18, 0.26, 0.12)","faceOut(cx, 35.13, s2 + 0.018, 0.19, 0.25, 'v-', 0.2)");
rep("faceOut(cx - w * 0.14, 35.13, s1 + 0.018,","faceOut(cx, 35.13, s1 + 0.018,");
rep("books('v', cv - w / 2 + 0.03, cv + w / 2 - 0.03, s2 + 0.018, FU2 + 0.06, -1, 0.18, 0.26, 0.12)","faceOut(BU - 0.09, cv, s2 + 0.018, 0.19, 0.25, 'u-', 0.2)");
rep("faceOut(BU - 0.09, cv - w * 0.14, s1 + 0.018,","faceOut(BU - 0.09, cv, s1 + 0.018,");
// 12-18(사용자): 낮은 서가 1대 추가(계단실과 디지털 열람 사이) — 다른 책 색이 바뀌지 않게 난수 자리를 되돌린다
rep("unit('u', 9.10, 12.62, 19.75, 0.33, 0.92, 4, true)\n","unit('u', 9.10, 12.62, 19.75, 0.33, 0.92, 4, true)\n      { const keep = seed, b0 = ST.books; unit('u', 10.08, 12.48, 27.55, 0.33, 0.92, 3, true); console.log('낮은 서가 추가분 책', ST.books - b0); seed = keep }\n");
// 12-18(사용자): 미니바 앞 대형 아트북 거치대 — 스틸 틀 + 주황 다리(사선 · 아래 가로대)
rep("    // <<<SEC B\n",`    { const CU = 11.1, CV = 32.8, RY = -0.85, A = 0.60, FI = 0.27, Y0 = 0.84, Z0 = 0.27, PW = 0.50, PL = 0.70, Y = new T.Vector3(0, 1, 0)
      const bar = (k, a, b, t = 0.02) => { const p = new T.Vector3(...a), q = new T.Vector3(...b), d = q.clone().sub(p), g = new T.BoxGeometry(t, d.length(), t); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(Y, d.normalize())); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); add(k, [g, M4(CU, 0, CV, RY)]) }
      const sl = (x, l, up = 0) => [x, Y0 + l * Math.sin(A) + up, Z0 - l * Math.cos(A)] // 경사면 위 점(앞턱에서 l)
      for (const s of [-1, 1]) { const ft = sl(s * 0.25, 0.06, -0.03), rt = sl(s * 0.25, 0.58, -0.03), fb = [s * 0.36, 0, 0.33], rb = [s * 0.36, 0, -0.36], at = (p, q, k) => p.map((v, i) => v + (q[i] - v) * k)
        bar('S', ft, fb, 0.022); bar('S', rt, rb, 0.022); bar('S', ft, rt) // 앞다리 · 뒷다리 · 옆 윗대
        const f1 = at(fb, ft, 0.3), r1 = at(rb, rt, 0.21); bar('P', f1, r1, 0.02); bar('P', rt, at(f1, r1, 0.12), 0.02) } // 주황: 옆 아래 가로대 · 사선
      for (const l of [0.06, 0.58]) bar('S', sl(-0.25, l, -0.03), sl(0.25, l, -0.03)); bar('P', [-0.33, 0.25, -0.005], [0.33, 0.25, -0.005])
      const half = (s, w, t, l, lift, inset = 0) => { const g = new T.BoxGeometry(w, t, l); g.translate(s * (w / 2 + 0.004), lift + t / 2, -l / 2 - inset); g.rotateZ(s * FI); g.rotateX(A); g.translate(0, Y0, Z0); return g }
      const at2 = (g) => [g, M4(CU, 0, CV, RY)]
      for (const s of [-1, 1]) { add('S', at2(half(s, PW + 0.02, 0.006, PL + 0.02, 0))); add('S', at2(half(s, PW * 0.92, 0.05, 0.005, 0, -0.008))) // 받침 판 · 앞 턱
        const C = s < 0 ? ['#7A2A10', '#A63E1C', '#D9772E', '#E8B65A', '#8C3313', '#C4551F', '#6A2410'] : ['#0F5F5C', '#1E8C80', '#7DBE8C', '#D8DFA0', '#2A9C92', '#14706C', '#48B0A0']
        for (let i = 0; i < 7; i++) PB.V.push([half(s, PW - i * 0.006, 0.004, PL - 0.004 * i, 0.008 + i * 0.0085), M4(CU, 0, CV, RY), C[i]])
        const cv = document.createElement('canvas'); cv.width = 500; cv.height = 700; const x = cv.getContext('2d'), G = x.createLinearGradient(0, 0, 500, 700), el = (cx, cy, a, b, r, c) => { x.beginPath(); x.ellipse(cx, cy, a, b, r, 0, 7); x.fillStyle = c; x.fill() }
        if (s < 0) { G.addColorStop(0, '#5A1D0C'); G.addColorStop(1, '#A03A16'); x.fillStyle = G; x.fillRect(0, 0, 500, 700); el(270, 350, 185, 130, 0.5, 'rgba(214,92,36,.55)'); el(310, 370, 120, 85, 0.5, 'rgba(228,110,48,.6)'); el(340, 385, 70, 48, 0.5, 'rgba(240,150,90,.75)') }
        else { G.addColorStop(0, '#0E6E72'); G.addColorStop(1, '#35A48E'); x.fillStyle = G; x.fillRect(0, 0, 500, 700); el(255, 330, 190, 135, 0.35, 'rgba(160,205,130,.85)'); el(235, 290, 120, 85, 0.35, 'rgba(206,226,150,.9)'); el(235, 280, 78, 56, 0.35, 'rgba(250,226,170,1)') }
        const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; const pm = mkMat('#ffffff', 0.18, 0); pm.map = tx
        const pg = new T.PlaneGeometry(PW - 0.045, PL - 0.03); pg.rotateX(-Math.PI / 2); pg.translate(s * ((PW - 0.045) / 2 + 0.006), 0.0705, -(PL - 0.03) / 2 - 0.004); pg.rotateZ(s * FI); pg.rotateX(A); pg.translate(0, Y0, Z0); put(pg.applyMatrix4(M4(CU, 0, CV, RY)), pm, '3안 대형 아트북 펼친 면') }
      { const g = new T.CylinderGeometry(0.1, 0.1, 0.006, 40); g.rotateX(Math.PI / 2); g.translate(0, 0.005, 0.012); g.rotateX(A); g.translate(0, Y0, Z0); add('S', at2(g)) } // 앞 가운데 둥근 받침
      { const g = new T.BoxGeometry(0.03, 0.012, PL - 0.01); g.translate(0, 0.066, -PL / 2); g.rotateX(A); g.translate(0, Y0, Z0); PB.V.push([g, M4(CU, 0, CV, RY), '#E9D9A8']) } // 책등 속
      ST.books++; blk(CU - 0.42, CU + 0.42, CV - 0.45, CV + 0.45) }
    // <<<SEC B
`);
// 12-18(사용자): 미니바 진열 · 조명을 첨부 이미지대로 — 둥근 스틸 받침 + 칸칸이 나뉜 흰 트레이(책 2권씩), 모서리 둥근 관 갠트리 2조 + 여러 겹 날개 갓 조명 4
{ const a=s.indexOf("      { const L0 = XA + 0.2, L1 = XB - 0.2\n"),b=s.indexOf("      // 태블릿(s05_9)"); if(a<0||b<a)throw new Error('미니바');
s=s.slice(0,a)+`      { const L0 = XA + 0.12, L1 = XB - 0.12, keep = seed
        add('S', plan(stad(L0, L1, yc, 0.302), [], TOP, TOP + 0.085)); add('M', plan(stad(L0, L1, yc, 0.308), [stad(L0, L1, yc, 0.295).reverse()], TOP + 0.085, TOP + 0.095)) // 둥근 받침
        const TA = 0.66, TL = 0.33, N = 13, PT = (L1 - L0) / N, TWD = PT - 0.035, TH0 = TOP + 0.105, WT = []
        const tb = (w, t, l, x, y, z, u, s) => { const g = new T.BoxGeometry(w, t, l); g.translate(x, y, z); g.rotateX(TA); g.translate(0, TH0, 0.285); return [g, M4(u, 0, yc, s < 0 ? 0 : Math.PI)] } // 트레이 좌표: z- = 위쪽
        for (const s of [-1, 1]) for (let i = 0; i < N; i++) { const u = L0 + (i + 0.5) * PT
          WT.push(tb(TWD, 0.010, TL, 0, 0.005, -TL / 2, u, s), tb(TWD, 0.034, 0.010, 0, 0.017, 0.005, u, s)) // 판 · 앞 턱
          for (const e of [-1, 1]) WT.push(tb(0.008, 0.026, TL, e * (TWD / 2 - 0.004), 0.013, -TL / 2, u, s)) // 옆 턱
          add('S', BOXG(u - TWD * 0.32, u + TWD * 0.32, Math.min(yc + s * 0.05, yc + s * 0.24), Math.max(yc + s * 0.05, yc + s * 0.24), TOP + 0.09, TOP + 0.125)) // 밑받침
          if ([1, 4, 8, 11].includes(i)) { add('K', tb(0.262, 0.012, 0.184, 0, 0.017, -TL / 2 - 0.004, u, s)); GL.screen.push(tb(0.238, 0.002, 0.16, 0, 0.0245, -TL / 2 - 0.004, u, s)); ST.tablets = (ST.tablets || 0) + 1 } // 태블릿: 책 트레이 사이사이
          else for (const e of [-1, 1]) { const w = 0.185 + rnd() * 0.04, d = 0.215 + rnd() * 0.035; PB.V.push([...tb(w, 0.02, d, e * TWD * 0.235, 0.021, -d / 2 - 0.006, u, s), BK[Math.floor(rnd() * BK.length)]]); ST.books++ } }
        put(merge(WT), mkMat('#F3F0EA', 0.55, 0), '3안 미니바 흰 트레이')
        const GH = TOP + 0.90, GR = 0.017, RB = 0.11, FIN = [], half = (L1 - L0) / 2 - 0.2
        for (const x0 of [L0 + 0.05, L1 - 0.05 - half]) { const x1 = x0 + half, xm = (x0 + x1) / 2
          for (const x of [x0, x1]) add('S', CYL(x, yc, GR, TOP + 0.08, GH - RB, 16)); add('S', CYL(xm, yc, GR * 0.85, TOP + 0.08, GH, 16)); add('S', CYLU(x0 + RB, x1 - RB, yc, GH, GR, 16))
          add('S', [new T.TorusGeometry(RB, GR, 12, 16, Math.PI / 2), M4(x1 - RB, GH - RB, yc)]); add('S', [new T.TorusGeometry(RB, GR, 12, 16, Math.PI / 2).rotateZ(Math.PI / 2), M4(x0 + RB, GH - RB, yc)]) // 둥근 모서리
          for (const c of [(x0 + xm) / 2 + 0.02, (xm + x1) / 2 - 0.02]) { const w = half / 2 - 0.2, h0 = GH - 0.27
            glowBox('cream', c - w / 2, c + w / 2, yc - 0.05, yc + 0.05, h0, h0 + 0.135) // 빛 나는 속
            for (let k = 0; k < 5; k++) { const e = k === 2 ? 0.045 : 0.03; FIN.push(BOXG(c - w / 2 - e, c + w / 2 + e, yc - 0.115, yc + 0.115, h0 + 0.006 + k * 0.029, h0 + 0.011 + k * 0.029)) } // 날개 5겹
            bx('S', c - w * 0.42, c + w * 0.42, yc - 0.04, yc + 0.04, h0 + 0.138, h0 + 0.178) // 윗 몸체
            for (const d of [-w * 0.3, w * 0.3]) add('S', CYL(c + d, yc, 0.006, h0 + 0.178, GH, 8)) } }
        { const fm = new T.MeshBasicMaterial({ color: new T.Color('#FFF4E2').multiplyScalar(0.98), transparent: true, opacity: 0.72, depthWrite: false }); lit(merge(FIN), fm, '3안 미니바 조명 날개') }
        seed = keep; for (let i = 0; i < 60; i++) rnd() }
`+s.slice(b); }

// 12-18(사용자): 러그 = 양 끝이 둥근 긴 타원, 미니바 몸체 디테일(내민 상판 + 두꺼운 스틸 테 · 아래 스틸 굽 · 빛 줄 두 겹 · 끝에 펼쳐 둔 책)
rep("plan(rrect(11.25, 20.75, 30.35, 32.85, 0.04), [], -0.003, 0.006)","plan(stad(XA + 0.3, XB - 0.3, yc, 1.25, true, true, 48), [], -0.003, 0.008)");
{ const a=s.indexOf("      add('K', plan(stad(XA, XB, yc, RE - 0.07), [], -0.005, 0.10))"),b=s.indexOf("      // 발 레일(긴 두 변)"); if(a<0||b<a)throw new Error('미니바 몸체');
s=s.slice(0,a)+`      const ST2 = (r) => stad(XA, XB, yc, r, true, true, 40)
      add('K', plan(ST2(RE - 0.09), [], -0.005, 0.2)); GL.band.push(plan(ST2(RE - 0.05), [ST2(RE - 0.08).reverse()], 0.009, 0.036)) // 속 · 굽 아래 빛 줄
      add('S', plan(ST2(RE - 0.005), [], 0.036, 0.138)); GL.band.push(plan(ST2(RE - 0.045), [ST2(RE - 0.07).reverse()], 0.138, 0.156)) // 스틸 굽 · 빛 줄
      add('S', plan(ST2(RE - 0.03), [], 0.156, TOP - 0.06)) // 헤어라인 스틸 몸통
      add('S', plan(ST2(RE + 0.085), [], TOP - 0.062, TOP - 0.02)); add('R', plan(ST2(RE + 0.078), [], TOP - 0.02, TOP)); add('S', plan(ST2(RE + 0.095), [ST2(RE + 0.078).reverse()], TOP - 0.064, TOP + 0.003)) // 내민 상판 · 두꺼운 스틸 테
      for (const s of [-1, 1]) { const g = new T.BoxGeometry(0.19, 0.012, 0.26); g.translate(s * 0.097, 0.008, 0); g.rotateZ(s * 0.05); PB.V.push([g, M4(11.78, TOP, 31.72, -1.25), '#F2EEE6']) } ST.books++ // 펼쳐 둔 책
`+s.slice(b); }
// 12-18(사용자): 상판 위 태블릿 · 레일 · 홈은 뺀다(태블릿은 트레이 사이로) — 스툴은 그대로
{ const a=s.indexOf("      // 태블릿(s05_9)"),b=s.indexOf("      // (13차 핀 5)"); if(a<0||b<a)throw new Error('태블릿');
s=s.slice(0,a)+"      for (let i = 0; i < 11; i++) for (const s of [-1, 1]) bstool(XA + 0.35 + 0.70 * i, yc + s * 0.86, -s)\n"+s.slice(b); }
fs.writeFileSync(f,s);console.log('10차 수정 완료');
