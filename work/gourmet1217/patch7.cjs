// 12-18 7차(사용자): 콘텐츠바 캐노피 검은 띠 → 하얀 라이팅 박스(오팔 아크릴), 글자는 짙은 먹갈색. 위아래 스틸 테 · 아래 주황 줄은 유지.  node patch7.cjs
require('./patch6.cjs');
const fs = require('fs'), f = __dirname + '/site/src/deco_1F_v3.js', h = __dirname + '/site/index.html';
const one = (s, a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error(n + '곳: ' + a.slice(0, 80)); return s.replace(a, () => b); };
let s = fs.readFileSync(f, 'utf8');
s = one(s, "add('K', plan(st(CR + 0.02), [st(CR - 0.02).reverse()], H0, H1))", "lit(merge([plan(st(CR + 0.02), [st(CR - 0.02).reverse()], H0 + 0.014, H1)]), glow('#FFF3E4', 0.97), '3안 캐노피 하얀 라이팅 박스')");
fs.writeFileSync(f, s);
let x = fs.readFileSync(h, 'utf8');
x = one(x, "x.fillStyle='#ff8a4a';x.fillText(\"ART BOOKS", "x.fillStyle='#2a1712';x.fillText(\"ART BOOKS");
fs.writeFileSync(h, x); console.log('7차 수정 완료');
