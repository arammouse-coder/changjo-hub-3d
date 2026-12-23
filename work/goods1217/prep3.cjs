// 벽 그림 12장 자르기 + 티셔츠 · 키링 사진의 라임색을 벽돌색 · 겨자색으로. node prep3.cjs
const sharp = require('sharp'), path = require('path'), W = __dirname, O = path.join(W, 'site/tex');
const hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, d = M - m; if (!d) return [0, 0, l]; const s = d / (1 - Math.abs(2 * l - 1)), h = M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, s, l]; };
const rgb = (h, s, l) => { const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2, [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]; return [r, g, b].map((v) => Math.round((v + m) * 255)); };
(async () => {
  const src = path.join(W, 'tex/prints.png'), m = await sharp(src).metadata(), f = m.width / 1200, X0 = 35 * f, Y0 = 35 * f, cw = 282 * f, ch = 276 * f, z = Math.floor(262 * f); // 종이 바깥 여백 35px(1200 폭 기준)
  for (let i = 0; i < 12; i++) await sharp(src).removeAlpha().extract({ left: Math.round(X0 + (i % 4) * cw + (cw - z) / 2), top: Math.round(Y0 + Math.floor(i / 4) * ch + (ch - z) / 2), width: z, height: z }).resize(512, 512).jpeg({ quality: 90 }).toFile(path.join(O, `p${i}.jpg`));
  for (const [n, H] of [['s1', 14], ['s6', 40]]) { const f = path.join(O, n + '.jpg'), keep = path.join(W, 'tex', n + '-lime.jpg'), fs = require('fs'); if (!fs.existsSync(keep)) fs.copyFileSync(f, keep);
    const { data, info } = await sharp(keep).removeAlpha().raw().toBuffer({ resolveWithObject: true }); let c = 0; for (let i = 0; i < data.length; i += 3) { const [h, s, l] = hsl(data[i], data[i + 1], data[i + 2]); if (h > 52 && h < 100 && s > .22) { const k = Math.min(1, (s - .22) / .12), q = rgb(H, Math.min(.62, s), l * (n === 's1' ? .82 : .95)); for (let j = 0; j < 3; j++) data[i + j] = Math.round(data[i + j] * (1 - k) + q[j] * k); c++; } }
    await sharp(data, { raw: info }).jpeg({ quality: 90 }).toFile(f); console.log(n, '바꾼 픽셀', (c / data.length * 300).toFixed(1) + '%'); }
  const t = await Promise.all(['s1', 's6', 'p0', 'p11'].map((n) => sharp(path.join(O, n + '.jpg')).resize(280, 280).toBuffer())); await sharp({ create: { width: 1120, height: 280, channels: 3, background: '#fff' } }).composite(t.map((input, i) => ({ input, left: i * 280, top: 0 }))).jpeg().toFile(process.argv[2]);
})();

