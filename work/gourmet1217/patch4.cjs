// 12-18 4차(사용자): 나무 전부 제외. 뒤쪽 서가 · 낮은 서가 · 렉 = 앰버/오렌지 반투명 아크릴, 콘텐츠바 책장 선반 = 미색 도장.  node patch4.cjs
require('./patch3.cjs');
const fs = require('fs'), f = __dirname + '/site/src/deco_1F_v3.js';
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error(n + '곳: ' + a.slice(0, 80)); s = s.replace(a, () => b); };
rep("O: [], G: [], L: [] }", "O: [], G: [], L: [], A: [], Q: [], Z: [] }");
rep("B: mkMat('#C9A36E', 0.55)", "B: mkMat('#EFE7D6', 0.6)"); rep("O: mkMat('#C9A36E', 0.55)", "O: mkMat('#EFE7D6', 0.5)"); // 나무 → 미색 도장
rep("    const MAT = { S:", "    const acr = (c, o) => { const m = mkMat(c, 0.2); m.transparent = true; m.opacity = o; m.depthWrite = false; m.side = T.DoubleSide; return m }\n    const MAT = { S:");
rep("L: mkMat('#A9532F', 0.6) }", "L: mkMat('#A9532F', 0.6), A: acr('#F0A030', 0.6), Q: acr('#E8741C', 0.6), Z: acr('#C64A16', 0.62) }");
rep("L: '3안 가죽 기둥' }", "L: '3안 가죽 기둥', A: '3안 앰버 아크릴', Q: '3안 오렌지 아크릴', Z: '3안 짙은 오렌지 아크릴' }");
// 렉(카트): 스틸 틀 + 오렌지 아크릴 선반 · 옆판
rep("R('B', -L / 2 + TB, L / 2 - TB, -D / 2 + TB, D / 2 - TB, h - 0.02, h) } // 자작 선반", "R('Q', -L / 2 + TB, L / 2 - TB, -D / 2 + TB, D / 2 - TB, h - 0.012, h) } // 오렌지 아크릴 선반");
rep("mkMat('#EEE8DC', 0.55, 0); fm.transparent = true; fm.opacity = 0.62", "mkMat('#F0A030', 0.25, 0); fm.transparent = true; fm.opacity = 0.6");
const i0 = s.indexOf('const unit = (ax, a0, a1, c, Dh, H, nb, low) => {'), i1 = s.indexOf('const unitAcr = ('); if (i0 < 0 || i1 < i0) throw new Error('unit');
s = s.slice(0, i0) + `const AE = [] // 아크릴 빛 받는 모서리
      const unit = (ax, a0, a1, c, Dh, H, nb, low) => {
        const B = (k, p0, p1, q0, q1, h0, h1) => (ax === 'v' ? bx(k, q0, q1, p0, p1, h0, h1) : bx(k, p0, p1, q0, q1, h0, h1)), UV = (p, q) => (ax === 'v' ? [q, p] : [p, q]), face = (s) => (ax === 'v' ? (s > 0 ? 'u+' : 'u-') : (s > 0 ? 'v+' : 'v-'))
        const E = (p0, p1, q0, q1, h0, h1) => AE.push(ax === 'v' ? BOXG(q0, q1, p0, p1, h0, h1) : BOXG(p0, p1, q0, q1, h0, h1)), RYF = { 'v-': 0, 'v+': Math.PI, 'u+': Math.PI / 2, 'u-': -Math.PI / 2 }
        const bw = (a1 - a0) / nb, TT = 0.012, n = low ? 2 : 5, y0 = 0.12, st = (H - y0) / n, HT = H + (low ? 0.16 : 0.28), KEY = ['A', 'Q', 'A', 'Z', 'Q', 'A']
        for (let i = 0; i <= nb; i++) { const p = a0 + i * bw; B(KEY[i % 6], p - TT / 2, p + TT / 2, c - Dh, c + Dh, 0.012, HT) // 세로 판: 위 선반보다 솟음
          for (const q of [c - Dh, c + Dh]) E(p - TT / 2 - 0.001, p + TT / 2 + 0.001, q - 0.0015, q + 0.0015, 0.012, HT); E(p - TT / 2 - 0.001, p + TT / 2 + 0.001, c - Dh, c + Dh, HT, HT + 0.002)
          for (const q of [c - Dh + 0.1, c + Dh - 0.1]) B('S', p - 0.016, p + 0.016, q - 0.05, q + 0.05, -0.004, 0.034) } // 스틸 발
        B('A', a0, a1, c - 0.004, c + 0.004, y0, H) // 가운데 등판
        for (let r = 0; r <= n; r++) { const h = y0 + r * st; B(r % 2 ? 'Q' : 'A', a0, a1, c - Dh + 0.002, c + Dh - 0.002, h - 0.01, h); for (const s of [-1, 1]) { const q = c + s * Dh; B('M', a0, a1, Math.min(q, q - s * 0.004), Math.max(q, q - s * 0.004), h - 0.012, h + 0.002) } } // 얇은 선반 + 스틸 앞 테
        const tilt = low ? 0.52 : 0.6
        for (let i = 0; i < nb; i++) { const pa = a0 + i * bw + TT / 2, pb = a0 + (i + 1) * bw - TT / 2, L = pb - pa
          for (let r = 0; r < n; r++) { const h = y0 + r * st, t = n - r
            for (const s of [-1, 1]) { const f = c + s * Dh
              if (low ? t === 1 : (t === 2 || t === 3)) { const bl = Math.min((st - 0.03) / Math.cos(tilt), (Dh - 0.035) / Math.sin(tilt)), g = new T.BoxGeometry(L - 0.006, bl, 0.006); g.translate(0, bl / 2, 0); g.rotateX(-tilt); const [bu, bv] = UV((pa + pb) / 2, c + s * (Dh - 0.03)); add(t === 2 ? 'Q' : 'A', [g, M4(bu, h + 0.002, bv, RYF[face(s)])]) // A 자로 기운 전시 판
                for (let j = 0; j < 3; j++) { const [u, v] = UV(pa + (L * (j + 0.5)) / 3, c + s * (Dh - 0.016)); faceOut(u, v, h, 0.2, 0.27, face(s), tilt, FO[Math.floor(rnd() * FO.length)]) } }
              else if (!low && t === 4 && i % 3 === 1) { const [u, v] = UV(pa + L * 0.36, c + s * 0.16); const z = pile(u, v, h, 2, 0, 1); GL.cream.push([new T.SphereGeometry(0.095, 28, 18), M4(u, z + 0.09, v)]); const p2 = pa + L * 0.62; shelfBooks(ax, p2, pb, h, f - s * 0.01, s, 0.24, Math.min(0.29, st - 0.07)) } // 눕힌 책 위 원형 램프
              else shelfBooks(ax, pa, pb, h, f - s * 0.01, s, 0.24, Math.min(0.3, st - 0.06)) } } }
        // 분류 간판: 솟은 끝판 모서리를 감싸고 옆 칸막이까지 꺾이는 빛 상자
        const BH = low ? 0.09 : 0.135, BT = 0.06, hm = (H + HT) / 2 + 0.01, LE = low ? 0.40 : 0.46, LS = bw
        for (const [p, sd, t] of [[a0, -1, -1], [a1, 1, 1]]) { const o = p + sd * TT / 2, f = c + t * Dh, mm = (a, b) => [Math.min(a, b), Math.max(a, b)]
          const [e0, e1] = mm(o, o + sd * BT), [q0, q1] = mm(f + t * BT, f - t * LE), [s0, s1] = mm(o, o - sd * LS), [r0, r1] = mm(f + t * 0.002, f + t * BT), g = (P0, P1, Q0, Q1) => GL.cream.push(ax === 'v' ? BOXG(Q0, Q1, P0, P1, hm - BH / 2, hm + BH / 2) : BOXG(P0, P1, Q0, Q1, hm - BH / 2, hm + BH / 2))
          g(e0, e1, q0, q1); g(s0, s1, r0, r1)
          const dirP = ax === 'v' ? (sd > 0 ? 'v+' : 'v-') : (sd > 0 ? 'u+' : 'u-')
          ;(window.__cat = window.__cat || []).push({ low, c, a0, end: [...UV(o + sd * (BT + 0.002), (q0 + q1) / 2), hm, q1 - q0, BH, dirP], side: [...UV((o + sd * BT + o - sd * LS) / 2, f + t * (BT + 0.002)), hm, LS + BT, BH, face(t)] }) }
        ax === 'v' ? blk(c - Dh, c + Dh, a0 - 0.04, a1 + 0.04) : blk(a0 - 0.04, a1 + 0.04, c - Dh, c + Dh) }
      ` + s.slice(i1);
rep("      // 그라데이션 아크릴: 높이 비율로 uv\n", "      lit(merge(AE), glow('#FFC47A', 0.95), '3안 아크릴 모서리 빛')\n      // 그라데이션 아크릴: 높이 비율로 uv\n");
fs.writeFileSync(f, s); console.log('4차 수정 완료');
