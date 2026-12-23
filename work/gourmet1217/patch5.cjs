// 12-18 5차(사용자): 천장 우물 빨간 사각(가장자리 띠 · K3 안쪽 빨강) 삭제, 우물 단은 흰 천장 그대로 · 바 스툴 좌판 = 팝 오렌지.  node patch5.cjs
require('./patch4.cjs');
const fs = require('fs'), f = __dirname + '/site/src/deco_1F_v3.js';
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error(n + '곳: ' + a.slice(0, 80)); s = s.replace(a, () => b); };
rep("for (const [u0, u1, v0, v1] of [[10.43, 21.73, 29.93, 33.28]]) {", "for (const [u0, u1, v0, v1] of []) {");
rep("for (const [x0, x1, y0, y1, gN] of [[10.43, 21.73, 29.93, 33.28, -0.025], [2.30, 15.30, 14.14, 17.48, -0.025]]) {", "for (const [x0, x1, y0, y1, gN] of []) {");
rep("A: [], Q: [], Z: [] }", "A: [], Q: [], Z: [], P: [] }"); rep("Z: acr('#C64A16', 0.62) }", "Z: acr('#C64A16', 0.62), P: mkMat('#F0700F', 0.45) }"); rep("Z: '3안 짙은 오렌지 아크릴' }", "Z: '3안 짙은 오렌지 아크릴', P: '3안 팝 오렌지 가죽' }");
rep("const k = cream ? 'C' : 'R'; add(k, CYL(u, v, 0.198", "const k = cream ? 'C' : 'P'; add(k, CYL(u, v, 0.198"); rep("add(cream ? 'C' : 'R', [new T.CylinderGeometry(0.19, 0.185", "add(cream ? 'C' : 'P', [new T.CylinderGeometry(0.19, 0.185");
fs.writeFileSync(f, s); console.log('5차 수정 완료');
