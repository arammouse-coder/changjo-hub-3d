// 12-18 6차(사용자): 앰버와 빨강이 부딪힘 → 색상각 14~25도 한 주황 계열로 모음. 아크릴 = 노란 기 뺀 탠저린, 도장 · 러그 · 상판 = 주홍.  node patch6.cjs
require('./patch5.cjs');
const fs = require('fs'), f = __dirname + '/site/src/deco_1F_v3.js';
let s = fs.readFileSync(f, 'utf8');
const all = (a, b, min = 1) => { const n = s.split(a).length - 1; if (n < min) throw new Error('없음: ' + a); s = s.split(a).join(b); console.log(a, '→', b, n + '곳'); };
all("OR = '#E2401C'", "OR = '#DA4A1C'"); all("RUG = '#B8321A'", "RUG = '#A53C1A'");
all("A: acr('#F0A030', 0.6), Q: acr('#E8741C', 0.6), Z: acr('#C64A16', 0.62)", "A: acr('#F58A3E', 0.6), Q: acr('#EA6820', 0.6), Z: acr('#CC4A18', 0.62)");
all("P: mkMat('#F0700F', 0.45)", "P: mkMat('#F0661A', 0.45)"); all("G: mkMat('#A82318', 0.4)", "G: mkMat('#C6421A', 0.4)");
all("mkMat('#F0A030', 0.25, 0)", "mkMat('#F58A3E', 0.25, 0)"); all("glow('#FFC47A', 0.95)", "glow('#FFB27C', 0.95)");
all("GV = '#8E2714'", "GV = '#8F3214'");
for (const [a, b] of [['#C8432A', '#CB4C20'], ['#A8381F', '#A63E1C'], ['#B23A24', '#BC4620'], ['#C4472C', '#CE5426'], ['#9E3220', '#9C3A1B'], ['#BE4128', '#C44C22']]) all(`'${a}'`, `'${b}'`);
fs.writeFileSync(f, s); console.log('6차 수정 완료');
