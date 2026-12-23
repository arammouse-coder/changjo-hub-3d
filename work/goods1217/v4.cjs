// 배치 4(나무 겹침 + 주황 포인트 + 프로파일)로 바꾸기. node v4.cjs
const fs = require('fs'), path = require('path'), sharp = require('sharp'), W = __dirname, S = path.join(W, 'site');
const B = path.join(W, 'bak-배치3'); fs.mkdirSync(B, { recursive: true });
for (const f of ['site/layout.js', 'site/goods.js', 'angle-goods.mjs']) { const t = path.join(B, path.basename(f)); if (!fs.existsSync(t)) fs.copyFileSync(path.join(W, f), t); }
const rd = (f) => fs.readFileSync(path.join(B, f), 'utf8').replace(/\r\n/g, '\n'); let s;
const rep = (a, b) => { if (s.split(a).length !== 2) throw Error('자리(' + (s.split(a).length - 1) + '): ' + a.slice(0, 70)); s = s.replace(a, () => b); };
(async () => {
  // 나무: 레퍼런스 3번의 밝은 오크 톤
  const src = path.join(W, 'tex/birch.png'), st = await sharp(src).removeAlpha().stats(), T = [220, 184, 136], k = 1.15;
  await sharp(src).removeAlpha().linear([k, k, k], T.map((t, i) => t - st.channels[i].mean * k)).resize(1024, 1024, { fit: 'fill' }).jpeg({ quality: 92 }).toFile(path.join(S, 'tex/oak.jpg'));
  // goods.js
  s = rd('goods.js');
  rep('// 2F 굿즈 추가 안(배치 3) — 미색 도장 + 스테인리스 파이프.', '// 2F 굿즈 추가 안(배치 4) — 겹친 합판 + 알루미늄 프로파일 + 주황 포인트.');
  rep('Promise.all(PICS.map(', "Promise.all([...PICS, 'oak'].map(");
  rep("M.pipe = mk('#c6c9cb', .2, .86);", "M.oak = mapped(tex(img.oak, true), .55); M.endg = mk('#b98a56', .7); M.slot = mk('#3a2a1c', .9); M.orange = mk('#e35f1b', .5); M.groove = mk('#74797c', .5, .4); M.ply = mapped(tex(cv(8, 72, (g, w, h) => { for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#b88c5a' : '#e0c193'; g.fillRect(0, i * 8, w, 8) } })), .7);");
  const a0 = s.indexOf('      // 타공: 구멍'), a1 = s.indexOf("      for (const n of PICS) M[n]"); if (a0 < 0 || a1 < a0) throw Error('타공 자리');
  s = s.slice(0, a0) + `      // 타공: 구멍 지름 20, 간격 98mm
      M.peg = mapped(tex(cv(1536, 1536, (g, w) => { g.drawImage(img.oak, 0, 0, w, w); const n = 12, d = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = (i + .5) * d, y = (j + .5) * d; g.fillStyle = '#a97c49'; g.beginPath(); g.arc(x, y, 14.5, 0, 7); g.fill(); g.fillStyle = '#4a3521'; g.beginPath(); g.arc(x, y - 1.5, 12.5, 0, 7); g.fill() } }), true), .55)\n` + s.slice(a1);
  const b0 = s.indexOf('      const box = (m, u0'), b1 = s.indexOf('      // 원통: p→q'); if (b0 < 0 || b1 < b0) throw Error('box 자리');
  s = s.slice(0, b0) + `      const box = (m, u0, u1, v0, v1, h0, h1, edge) => {
        const U = u1 - u0, V = v1 - v0, H = h1 - h0, e = edge || m
        const F = (o, a, b, n) => { const la = Math.hypot(...a), lb = Math.hypot(...b), thin = Math.min(la, lb) < .045; if (thin && e === 'ply') la < lb ? quad('ply', o, b, a, n, true) : quad('ply', o, a, b, n, true); else quad(thin ? e : m, o, a, b, n) }
        F([u1, h0, v0], [0, 0, V], [0, H, 0], [1, 0, 0]); F([u0, h0, v0], [0, 0, V], [0, H, 0], [-1, 0, 0]); F([u0, h0, v1], [U, 0, 0], [0, H, 0], [0, 0, 1]); F([u0, h0, v0], [U, 0, 0], [0, H, 0], [0, 0, -1])
        const [a, b] = U > V ? [[0, 0, V], [U, 0, 0]] : [[U, 0, 0], [0, 0, V]]
        F([u0, h1, v0], a, b, [0, 1, 0]); if (h0 > .02) F([u0, h0, v0], a, b, [0, -1, 0])
      }\n` + s.slice(b1);
  const c0 = s.indexOf('      // ── 공통 부품'), c1 = s.indexOf('      // ── 9. 이용 안내판'); if (c0 < 0 || c1 < c0) throw Error('부품 자리');
  s = s.slice(0, c0) + fs.readFileSync(path.join(W, 'v4-parts.txt'), 'utf8').replace(/\r\n/g, '\n') + s.slice(c1);
  rep("box('cream', g.u - .025, g.u, g.v0 - .02, g.v1 + .02, g.h0 - .02, g.h1 + .02)", "wood(g.u - .025, g.u, g.v0 - .04, g.v1 + .04, g.h0 - .04, g.h1 + .04)");
  fs.writeFileSync(path.join(S, 'goods.js'), s);
  // layout.js
  s = rd('layout.js');
  rep('(배치 3: 전시벽 + 인포데스크, 양면 진열대)', '(배치 4: 나무 겹침 + 주황 포인트, 벤치 추가)');
  rep('  bench: { u0: 32.55', "  islandH: 0.75,                                                                               // 벤치에 앉아 쓰는 높이\n  seats: [[27.35, 4.95, 1.6], [27.35, 3.25, 1.6], [36.6, 4.95, 1.6], [36.6, 3.25, 1.6], [44.0, 4.15, 1.4], [45.7, 4.15, 1.4], [44.0, 5.15, 1.4], [45.7, 5.15, 1.4]], // 벤치 [u, v, 길이]\n  bench: { u0: 32.55");
  rep("{ name: '창고', box", "{ name: '벤치', box: [43.1, 46.6, 3.75, 5.55] }, { name: '창고', box");
  fs.writeFileSync(path.join(S, 'layout.js'), s);
  // 앵글 페이지 평면
  s = rd('angle-goods.mjs');
  rep('  R([L.back.u0', "  for (const [u, v, l] of L.seats) R([u - l / 2, u + l / 2, v - .17, v + .17], 'fill=\"#f0b48c\" stroke=\"#6f6b62\" stroke-width=\"1.2\"');\n  R([L.back.u0");
  rep("t(45.2, 3.45, '포토존');", "t(44.3, 2.75, '포토존'); t(44.85, 5.7, '벤치');"); rep("t(27.5, 5.3, '작업대'); t(36.75, 5.3, '작업대');", "t(27.5, 5.35, '작업대'); t(36.75, 5.35, '작업대');");
  fs.writeFileSync(path.join(W, 'angle-goods.mjs'), s); console.log('배치 4 준비 끝');
})();
