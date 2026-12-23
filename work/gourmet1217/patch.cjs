// 3안 가구 코드 사본에 12-17 밤 수정 얹기(원본은 deco_1F_v3.orig.js): 큐브 라이팅박스 비스듬히 · 굵은 플루트 · 바 위 우물 흰색
const fs = require('fs'), d = __dirname + '/site/src/', o = d + 'deco_1F_v3.orig.js', f = d + 'deco_1F_v3.js';
if (!fs.existsSync(o)) fs.copyFileSync(f, o);
let s = fs.readFileSync(o, 'utf8');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error(n + '곳: ' + a.slice(0, 60)); s = s.replace(a, () => b); };
rep('FP = 0.07, FR = 0.029,', 'FP = 0.15, FR = 0.066,'); // 골 간격: 원본 컷(m19)의 굵은 둥근 골
rep("bx('R', cu0, cu1, v0, v1, c0, c1)", "const D = 0.42, W = 0.48, H = c1 - c0, B = M4(24.07, (c0 + c1) / 2, (v0 + v1) / 2, -0.42), at = (x) => B.clone().multiply(new T.Matrix4().makeTranslation(x, 0, 0)); add('R', [new T.BoxGeometry(D, H, W), B]); add('R', [new T.BoxGeometry(0.03, H + 0.004, W + 0.004), at(D / 2 - 0.012)])");
rep('LBF.push(BOXG(cu1, cu1 + 0.003, v0 + fr, v1 - fr, c0 + fr, c1 - fr))', 'LBF.push([new T.BoxGeometry(0.006, H - 2 * fr, W - 2 * fr), at(D / 2 + 0.004)])');
rep('LBS.push(BOXG(cu0 + fr, cu1 - fr, v0 - 0.003, v0, c0 + fr, c1 - fr), BOXG(cu0 + fr, cu1 - fr, v1, v1 + 0.003, c0 + fr, c1 - fr))', 'if (!i) LBS.push(BOXG(23.8, 23.801, v0, v0 + 0.001, c0, c0 + 0.001))');
rep('of [[2.3, 15.3, 14.14, 17.48], [10.43, 21.73, 29.93, 33.28]]) { const e = 0.024', 'of [[10.43, 21.73, 29.93, 33.28]]) { const e = 0.024');
fs.writeFileSync(f, s);
let h = fs.readFileSync(__dirname + '/site/index.html', 'utf8');
h = h.replace('window.PL_INT_CFG={};', 'window.PL_INT_CFG={redGain:1.1};');
if (!h.includes('/* 바닥색 */')) h = h.replace('window.__shot=', "/* 바닥색 */ scene.traverse((o)=>{if(o.isMesh&&/카펫/.test(o.name)){o.material=std('#c9c4ba',.45);}});\nwindow.__shot=");
fs.writeFileSync(__dirname + '/site/index.html', h); console.log('수정 완료');
