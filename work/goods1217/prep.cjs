// 텍스처 자르기 + 목재 톤 맞추기 + 엔진에 집기 자리 끼우기. node prep.cjs
const fs = require('fs'), path = require('path'), sharp = require('sharp'), W = __dirname, S = path.join(W, 'site'), O = path.join(S, 'tex');
(async () => {
  fs.mkdirSync(O, { recursive: true });
  // 오픈스튜디오 쿠션 스툴(아이보리 쿠션 · 백색 몸체) 톤: 노란 기를 빼고 밝게. 결은 남긴다
  const T = [229, 216, 194], st = await sharp(path.join(W, 'tex/birch.png')).removeAlpha().stats(), k = .85;
  await sharp(path.join(W, 'tex/birch.png')).removeAlpha().linear([k, k, k], T.map((t, i) => t - st.channels[i].mean * k)).jpeg({ quality: 90 }).toFile(path.join(O, 'birch2.jpg'));
  const m = await sharp(path.join(W, 'tex/samples.png')).metadata(), f = m.width / 2337; // 눈으로 읽은 칸 좌표(2337 폭) → 원본
  for (const [n, x, y, w, h] of [['s1', 40, 60, 690, 660], ['s2', 820, 20, 700, 730], ['s3', 1600, 20, 710, 730], ['s5', 800, 830, 730, 700], ['s6', 1600, 830, 710, 700]])
    await sharp(path.join(W, 'tex/samples.png')).removeAlpha().extract({ left: Math.round(x * f), top: Math.round(y * f), width: Math.round(w * f), height: Math.round(h * f) }).resize(768, 768, { fit: 'fill' }).jpeg({ quality: 88 }).toFile(path.join(O, n + '.jpg'));
  let s = fs.readFileSync(path.join(S, 'engine.min.js'), 'utf8');
  const rep = (a, b) => { if (s.split(a).length !== 2) throw Error('자리 못 찾음(' + (s.split(a).length - 1) + '): ' + a); s = s.replace(a, () => b); };
  rep('};function ie(y)', '};window.GOODS&&(window.GOODS.init(Tt,$,Af,m,_),Tt.alu2=$("#b4b8bb",.34,.78));function ie(y)');
  rep('ge={tv(y,I)', 'ge={goods(y,I){window.GOODS.build(y,I)},tv(y,I)');
  const i = s.indexOf('folding(y,I)'), j = s.indexOf('glassfront(y,I)', i); s = s.slice(0, i) + s.slice(i, j).replaceAll('"dark"', '(I.mat||"dark")') + s.slice(j);
  fs.writeFileSync(path.join(S, 'engine.goods.js'), s); console.log('준비 끝');
})();
