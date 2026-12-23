// 작은 글자 바로잡기(fixtext.cjs 와 같은 방법, 컷 하나씩): 3D 밑그림의 같은 자리 글자를 컷의 간판 바탕색 위에 얹는다
// node fixtext2.cjs <컷 이름> <밑그림 폴더/이름> <결과 이름>   예: node fixtext2.cjs c1lnw base18/c1 c1-line
// 영역(q)은 c1 앵글 기준. 다른 앵글은 JOBS 에 넣는다. blank = 글자 지우기
const sharp = require('G:/창조산업허브/3d-space/work/report1216/node_modules/sharp'), G = 'G:/창조산업허브/3d-space/generated/gourmet1217/', W = 'G:/창조산업허브/3d-space/work/gourmet1217/';
const JOBS = {
  c1: [{ q: [[1510, 669], [1590, 673.5], [1590, 775], [1509, 776]], g: 1.5 }, // 왼쪽 메뉴판
    { q: [[1786, 691], [1835, 693], [1835, 771], [1785, 772.5]], g: 1.7 }, // 오른쪽 메뉴판
    { q: [[1690, 692], [1723, 693.5], [1723, 707], [1690, 706]], g: 1.5 }, // Order Here
    { q: [[1096, 695], [1126, 694], [1126, 705], [1096, 706]], blank: 1 }, // Novel 간판 접힌 옆면
    { q: [[1133, 690], [1171, 689], [1171, 702.5], [1133, 703.5]], g: 1.5 }] // Novel 간판 앞면(아래 간판 밑선은 빼고)
};
const [g, b, o, kind = 'c1'] = process.argv.slice(2), R = JOBS[kind];
(async () => {
  const { data: D, info } = await sharp(G + g + '.png').removeAlpha().raw().toBuffer({ resolveWithObject: true }), w = info.width, hh = info.height;
  const B = await sharp(W + b + '.png').removeAlpha().resize(w, hh).raw().toBuffer(), O = Buffer.from(D), lum = (A, i) => A[i] * .3 + A[i + 1] * .59 + A[i + 2] * .11;
  const bgOf = (A, x, y, n, r) => { const a = [0, 0, 0], L = []; let k = 0; for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const X = x + dx, Y = y + dy; if (!n(X, Y)) continue; const i = (Y * w + X) * 3; L.push([lum(A, i), i]); } L.sort((p, q) => q[0] - p[0]); for (const [, i] of L.slice(0, Math.max(1, L.length * .35 | 0))) { a[0] += A[i]; a[1] += A[i + 1]; a[2] += A[i + 2]; k++; } return a.map((v) => v / k); };
  for (const j of R) {
    const q = j.q, n = (x, y) => { let s = 0; for (let i = 0; i < 4; i++) { const [ax, ay] = q[i], [bx, by] = q[(i + 1) % 4], c = (bx - ax) * (y + .5 - ay) - (by - ay) * (x + .5 - ax); if (c < 0) s++; } return s === 0; };
    const x0 = Math.floor(Math.min(...q.map((p) => p[0]))), x1 = Math.ceil(Math.max(...q.map((p) => p[0]))), y0 = Math.floor(Math.min(...q.map((p) => p[1]))), y1 = Math.ceil(Math.max(...q.map((p) => p[1])));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { if (!n(x, y)) continue; const i = (y * w + x) * 3, a = bgOf(D, x, y, n, 9); let r = 1; if (!j.blank) { const c = bgOf(B, x, y, n, 9); r = Math.pow(Math.min(1, lum(B, i) / lum([...c], 0) + .02), j.g); } for (let k = 0; k < 3; k++) O[i + k] = Math.max(18, Math.min(255, a[k] * r)); }
  }
  await sharp(O, { raw: { width: w, height: hh, channels: 3 } }).png().toFile(G + o + '.png'); console.log(G + o + '.png');
})();
