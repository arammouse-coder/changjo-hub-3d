// Generates storybook/storybook.html from cut data (storybook/cuts.json)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sbDir = path.join(root, 'storybook');
const cuts = JSON.parse(fs.readFileSync(path.join(sbDir, 'cuts.json'), 'utf8'));
const DOC = '콘텐츠라이브러리&숍 스토리북';
const DATE = '2026.12.04';
const img = (c) => pathToFileURL(path.join(sbDir, 'img', `render_${c.id}.jpg`)).href;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const levelTag = (l) => ({ '1F': '1F', 'B1': 'B1F', '계단': 'STAIR', '1F→B1': '1F → B1F', 'B1→1F': 'B1F → 1F' }[l] || l);
const levelName = (l) => ({ '1F': '1F / 콘텐츠라이브러리 & 숍', 'B1': 'B1F / 콘텐츠라이브러리 & 숍', '계단': '1F–B1F 계단 / 콘텐츠라이브러리 & 숍' }[l] || `${levelTag(l)} / 콘텐츠라이브러리 & 숍`);
const zone = (l) => (l === '1F' ? '컬쳐고멧' : l === 'B1' ? '상상케이브' : '놀이가 되는 계단');

const fontFaces = [['Thin',100],['ExtraLight',200],['Light',300],['Regular',400],['Medium',500],['SemiBold',600],['Bold',700],['ExtraBold',800],['Heavy',900]]
  .map(([n, w]) => `@font-face{font-family:'SUITX';font-weight:${w};src:local('SUIT ${n}'),local('SUIT-${n}'),url('file:///C:/Windows/Fonts/SUIT-${n}.ttf') format('truetype');}`).join('\n');

const pages = [];
const header = (right) => `<div class="hd"><span class="hl">03 / INTERIOR DESIGN PLAN</span><span class="hr">${esc(right)}</span></div><div class="hline"></div>`;

// 1 cover
pages.push({ cls: 'cover', html: `
<div class="cv">
  <div class="cv-k">서울창조산업허브 · 콘텐츠라이브러리&amp;숍</div>
  <div class="cv-t">콘텐츠라이브러리&amp;숍<br><b>공간 스토리북</b></div>
  <div class="cv-s">지하1층 상상케이브 · 1층 컬쳐고멧 · 계단 — 한눈에 보기</div>
  <div class="cv-m">${DATE}<br>서울창조산업허브 건립공사 인테리어 기획</div>
</div>
<div class="cv-r"><img src="${img(cuts[2])}"><img src="${img(cuts[8])}"></div>`, noFooter: true });

// 2 overview
const seqNodes = [
  { tag: '1F', name: '컬쳐고멧', cuts: '01–05', sub: '스토리 다이너' },
  { tag: 'STAIR', name: '놀이가 되는 계단', cuts: '06–08', sub: '보이드 · 레인보우 포털' },
  { tag: 'B1F', name: '상상케이브', cuts: '09–14', sub: '비밀 아지트 · BF' },
  { tag: 'B1F → 1F', name: '다시 올라가기', cuts: '15–16', sub: '해 질 녘' },
];
const flowSvg = (() => {
  const W = 576, y = 60; let s = `<svg viewBox="0 0 ${W} 150" width="${W}pt" height="150pt" xmlns="http://www.w3.org/2000/svg" font-family="SUITX">`;
  const xs = [0, 150, 300, 450];
  seqNodes.forEach((n, i) => {
    const x = xs[i], fill = n.tag === 'B1F' ? '#2ECDD0' : (n.tag === 'STAIR' ? '#E9F7FF' : '#F2F2F2');
    s += `<rect x="${x}" y="${y}" width="126" height="64" fill="${fill}"/>`;
    s += `<rect x="${x + 8}" y="${y - 7}" width="${n.tag.length * 6 + 14}" height="14" rx="7" fill="#1CA9FC"/><text x="${x + 15}" y="${y + 3.2}" font-size="7" font-weight="700" fill="#fff">${n.tag}</text>`;
    s += `<text x="${x + 10}" y="${y + 26}" font-size="10.5" font-weight="700" fill="#111">${n.name}</text>`;
    s += `<text x="${x + 10}" y="${y + 40}" font-size="7.5" font-weight="300" fill="#555">${n.sub}</text>`;
    s += `<text x="${x + 10}" y="${y + 55}" font-size="7" font-weight="500" fill="#222">CUT ${n.cuts}</text>`;
    if (i < 3) s += `<line x1="${x + 130}" y1="${y + 32}" x2="${x + 144}" y2="${y + 32}" stroke="#222" stroke-width="0.7"/><path d="M${x + 141} ${y + 29} L${x + 146} ${y + 32} L${x + 141} ${y + 35}Z" fill="#222"/>`;
  });
  s += `<text x="0" y="20" font-size="7.5" fill="#222" letter-spacing="0.3">VISITOR FLOW</text>`;
  s += `<text x="0" y="36" font-size="8" font-weight="300" fill="#555">거리(01) → 1층 다이닝(02–05) → 보이드·계단(06–08) → 지하 상상케이브(09–14) → 올려다보기·저녁 외관(15–16)</text>`;
  s += `<line x1="0" y1="${y + 82}" x2="${W}" y2="${y + 82}" stroke="#BDBDBD" stroke-width="0.5"/>`;
  return s + '</svg>';
})();
pages.push({ right: '1F + B1F / 콘텐츠라이브러리 & 숍', html: `
<div class="lc">
  <div class="lab">SPACE OVERVIEW</div>
  <div class="ttl">층을 잇는 하나의 이야기,<br><b>콘텐츠라이브러리&amp;숍</b></div>
  <div class="lead">책을 ‘마음의 양식’으로 차려 내는 1층 컬쳐고멧과<br>탐색 자체가 놀이가 되는 지하1층 상상케이브를<br>놀이가 되는 계단으로 잇는다.</div>
  <div class="body">레스토랑의 공간 문법(메뉴판·셰프 추천·코스·테이블 세팅)으로 콘텐츠를 고르고 맛보는 1층, 맨케이브를 모티브로 하되 배리어프리를 고려해 둥근 선과 밝고 부드러운 색으로 다시 그린 어린이·가족 지향의 지하층, 그리고 컬러라인과 하이드아웃으로 두 층을 잇는 계단실을 16개의 장면으로 정리했습니다.</div>
  <div class="meta"><div><div class="ml">TARGET</div><div class="mv">콘텐츠 팬덤 · MZ세대<br>트렌드세터 · 외국인 관광객<br>가족 동반(B1F)</div></div><div><div class="ml">SCOPE</div><div class="mv">B1F + 1F<br>내부 연결 계단실</div></div></div>
</div>
<div class="vr"></div>
<div class="rc ov">
  <div class="cards">
    <div class="card"><span class="pill">1F</span><div class="ct">책과 콘텐츠를 즐기는 스토리 다이너, <b>컬쳐고멧</b></div><div class="cb">MOTIF 마음의 양식 · EXPERIENCE 반전적 경험이 주는 즐거움. 오늘의 메뉴, 콘텐츠 바, 다이닝 테이블, 디저트 쇼케이스로 콘텐츠를 ‘주문’하고 ‘맛보는’ 큐레이션 서점.</div></div>
    <div class="card"><span class="pill">STAIR</span><div class="ct">층을 잇는 길이 놀이가 되는 <b>계단</b></div><div class="cb">더블하이트 보이드의 북 월과 책 모빌, 레인보우 포털과 컬러라인, 계단 하부 하이드아웃으로 상상케이브의 비밀 아지트 컨셉을 1층까지 확장.</div></div>
    <div class="card"><span class="pill">B1F</span><div class="ct">취향을 발견하는 비밀 아지트, <b>상상케이브</b></div><div class="cb">MOTIF 비밀 아지트 · EXPERIENCE 공간탐색 놀이. 라운드 서가와 아치 터널, 슈즈오프 라운지, 무단차 BF 동선과 색·촉각 유도선.</div></div>
  </div>
  ${flowSvg}
</div>` });

// 3 thumbnails overview
pages.push({ right: '1F + B1F / 콘텐츠라이브러리 & 숍', html: `
<div class="thead"><div class="lab">STORYBOARD</div><div class="tt">콘텐츠라이브러리&amp;숍 <b>— 한눈에 보기</b></div><div class="ts">컷 16장 · 1층 컬쳐고멧 → 계단 → 지하1층 상상케이브 → 저녁 · 낮 13컷 / 해 질 녘 3컷</div></div>
<div class="grid">${cuts.map((c) => `<div class="th"><img src="${img(c)}"><div class="tc"><span class="tn">${c.no.padStart(2, '0')}</span> ${esc(c.title)}</div><div class="tm">${levelTag(c.level)} · ${esc(c.time)}</div></div>`).join('')}</div>` });

// 4 cut pages
cuts.forEach((c) => {
  const no = c.no.padStart(2, '0');
  pages.push({ right: levelName(c.level), html: `
<div class="lc">
  <div class="lab">SCENE ${no}</div>
  <div class="cutno">${no}</div>
  <div class="ttl s"><b>${esc(c.title)}</b><span class="time"> · ${esc(c.time)}</span></div>
  <div class="pillrow"><span class="pill">${levelTag(c.level)}</span><span class="zn">${zone(c.level)}</span></div>
  <div class="sec"><div class="sl">보이는 것</div><div class="sv">${esc(c.seen)}</div></div>
  <div class="sec"><div class="sl">의도</div><div class="sv">${esc(c.intent)}</div></div>
  <div class="meta"><div><div class="ml">LEVEL</div><div class="mv">${levelTag(c.level)} · ${zone(c.level)}</div></div><div><div class="ml">TIME</div><div class="mv">${esc(c.time)}</div></div></div>
</div>
<div class="vr"></div>
<div class="rc"><div class="fmeta">${levelTag(c.level)} · render_${c.id}.png · 1920×1080</div><img class="hero" src="${img(c)}"><div class="cap">Ref. 이해를 돕기 위한 생성형 이미지</div></div>` });
});

// 5 BF summary
const bf = [
  ['01', 'STEP-FREE', '단차 없는 바닥', '전 구역 무단차 마감. 슈즈오프 라운지도 매립형 러그로 단차 없이 연결합니다.'],
  ['02', 'WIDE PATH', '1.5m 이상 통로', '주 동선 폭 1.8m, 휠체어 회전반경 Ø1.5m와 유아차 교행을 확보합니다.'],
  ['03', 'REACHABLE', '낮은 서가', 'H0.9m 곡선 서가로 어린이·휠체어 이용자 모두 손이 닿는 높이를 기준으로 합니다.'],
  ['04', 'ROUNDED', '둥근 선과 부드러운 색', '라운드 모서리·아치·곡면 천장 코브, 크림·피치·민트·버터·스카이 팔레트.'],
  ['05', 'GUIDE LINE', '색·촉각 유도선', '출입문 촉지 패드에서 시작한 컬러 유도선이 각 존과 계단·엘리베이터를 잇습니다.'],
  ['06', 'HANDRAIL', '이중 손잡이', '벽면 이중 높이 우드 핸드레일, 계단 유리 난간과 연속 손잡이.'],
];
pages.push({ right: 'B1F / 콘텐츠라이브러리 & 숍', html: `
<div class="lc">
  <div class="lab">CX POINT</div>
  <div class="ttl">누구나 편하게 머무는<br><b>배리어프리 상상케이브</b></div>
  <div class="lead">맨케이브의 어둡고 각진 인상 대신<br>둥근 선과 밝은 색, 넓고 평탄한 길로<br>어린이와 가족이 안심하고 탐색하는 공간.</div>
  <div class="link"><div class="ml">3D WALKTHROUGH</div><div class="url">http://localhost:5173/library.html</div><div class="mv">3d-space 폴더에서 <b>npm run dev</b> 실행 후 브라우저에서 열면 three.js 공간 모형을 직접 걸어 볼 수 있습니다.</div></div>
</div>
<div class="vr"></div>
<div class="rc cx">${bf.map(([n, en, ko, d]) => `<div class="cxi"><div class="cxn">${n}</div><div class="cxe">${en}</div><div class="cxk">${ko}</div><div class="cxd">${d}</div></div>`).join('')}
  <div class="cximgs"><img src="${img(cuts[12])}"><img src="${img(cuts[9])}"><img src="${img(cuts[11])}"></div>
  <div class="cap">Ref. 이해를 돕기 위한 생성형 이미지</div>
</div>` });

const N = pages.length;
const html = `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>${DOC}</title>
<style>
${fontFaces}
@page{size:338.67mm 190.5mm;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:#fff}
body{font-family:'SUITX','SUIT',sans-serif;color:#222;-webkit-print-color-adjust:exact;print-color-adjust:exact;word-break:keep-all}
.pg{position:relative;width:960pt;height:540pt;overflow:hidden;page-break-after:always;break-after:page;background:#fff}
.pg:last-child{page-break-after:auto;break-after:auto}
.hd{position:absolute;left:48pt;right:48pt;top:9pt;display:flex;justify-content:space-between;align-items:baseline}
.hl{font-size:7.5pt;font-weight:500;color:#222;letter-spacing:.2pt}
.hr{font-size:6.5pt;color:#666;margin-right:48pt}
.hline{position:absolute;left:48pt;right:48pt;top:29pt;border-top:.5pt solid #BDBDBD}
.ft{position:absolute;right:48pt;top:516pt;font-size:6.5pt;color:#999}
.vr{position:absolute;left:302pt;top:29pt;height:486pt;border-left:.5pt solid #BDBDBD}
.lc{position:absolute;left:48pt;top:0;width:240pt;height:540pt}
.lab{position:absolute;top:74pt;font-size:7.5pt;color:#222;letter-spacing:.3pt;text-transform:uppercase}
.ttl{position:absolute;top:140pt;font-size:19pt;line-height:1.35;color:#222;font-weight:400}
.ttl b{font-weight:800;color:#111}
.lead{position:absolute;top:232pt;font-size:9.5pt;font-weight:700;color:#111;line-height:1.45}
.body{position:absolute;top:292pt;font-size:9pt;font-weight:300;color:#555;line-height:1.55}
.meta{position:absolute;top:440pt;left:0;width:254pt;border-top:.5pt solid #BDBDBD;padding-top:16pt;display:flex}
.meta>div{flex:1}
.ml{font-size:7pt;font-weight:500;color:#222;letter-spacing:.3pt;margin-bottom:7pt}
.mv{font-size:8pt;font-weight:300;color:#555;line-height:1.5}
.pill{display:inline-block;background:#1CA9FC;color:#fff;font-size:7pt;font-weight:700;padding:2pt 7pt;border-radius:999px;line-height:1.3}
/* cut page */
.cutno{position:absolute;top:96pt;font-size:34pt;font-weight:200;color:#BDBDBD;line-height:1}
.ttl.s{top:146pt;font-size:18pt}
.ttl.s .time{font-size:10pt;font-weight:400;color:#777}
.pillrow{position:absolute;top:212pt;display:flex;align-items:center;gap:8pt}
.zn{font-size:8pt;color:#555;font-weight:500}
.sec{position:relative}
.lc .sec:nth-of-type(1){}
.secs{}
.lc>.sec{position:absolute;left:0;width:236pt}
.lc>.sec:nth-of-type(5){}
.sl{font-size:7pt;font-weight:600;color:#222;letter-spacing:.3pt;margin-bottom:5pt}
.sv{font-size:9.3pt;font-weight:300;color:#555;line-height:1.6}
.rc{position:absolute;left:336pt;top:0;width:576pt;height:540pt}
.fmeta{position:absolute;top:74pt;right:0;font-size:6.5pt;color:#999}
.hero{position:absolute;top:100pt;left:0;width:576pt;height:324pt;object-fit:cover;display:block}
.rc .cap{position:absolute;top:428pt;left:0;font-size:6.5pt;color:#777}
/* cover */
.cv{position:absolute;left:96pt;top:150pt;width:360pt}
.cv-k{font-size:7.5pt;font-weight:500;color:#222;letter-spacing:.2pt;margin-bottom:22pt}
.cv-t{font-size:26pt;line-height:1.3;font-weight:400;color:#222}
.cv-t b{font-weight:800;color:#111}
.cv-s{margin-top:18pt;font-size:9.5pt;font-weight:600;color:#111}
.cv-m{margin-top:70pt;font-size:6.5pt;color:#666;line-height:1.7}
.cv-r{position:absolute;left:500pt;top:0;width:460pt;height:540pt;display:flex;flex-direction:column;gap:3pt}
.cv-r img{flex:1;width:100%;min-height:0;object-fit:cover;display:block}
/* overview */
.ov .cards{position:absolute;top:74pt;left:0;width:576pt;display:flex;gap:16pt}
.card{flex:1;border-top:.5pt solid #BDBDBD;padding-top:12pt}
.ct{margin-top:10pt;font-size:11pt;line-height:1.4;color:#222}
.ct b{font-weight:800;color:#111}
.cb{margin-top:8pt;font-size:8pt;font-weight:300;color:#555;line-height:1.6}
.ov svg{position:absolute;top:300pt;left:0}
/* thumbs */
.thead{position:absolute;left:48pt;top:0;width:864pt}
.thead .lab{top:46pt}
.tt{position:absolute;top:60pt;font-size:16pt;color:#222;white-space:nowrap}
.tt b{font-weight:800;color:#111}
.ts{position:absolute;top:86pt;font-size:8pt;font-weight:300;color:#555;white-space:nowrap}
.grid{position:absolute;left:48pt;top:110pt;width:864pt;display:grid;grid-template-columns:repeat(6,1fr);gap:9pt 6pt}
.th img{width:100%;aspect-ratio:16/9;object-fit:cover;display:block}
.tc{margin-top:3pt;font-size:7pt;font-weight:600;color:#111;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tn{color:#1CA9FC;font-weight:800}
.tm{font-size:6pt;color:#999;margin-top:1pt}
/* cx */
.cx{display:block}
.cxi{position:absolute;width:176pt}
.cxn{font-size:6pt;color:#999}
.cxe{font-size:6pt;color:#999;letter-spacing:.3pt;margin-top:3pt}
.cxk{font-size:9pt;font-weight:600;color:#111;margin-top:4pt}
.cxd{font-size:7.5pt;font-weight:300;color:#555;line-height:1.5;margin-top:4pt}
.cximgs{position:absolute;top:262pt;left:0;width:576pt;height:162pt;display:flex;gap:3pt}
.cximgs img{flex:1;min-width:0;object-fit:cover;display:block}
.link{position:absolute;top:350pt;width:240pt}
.url{font-size:10pt;font-weight:700;color:#1CA9FC;margin-bottom:6pt}
</style></head><body>
${pages.map((p, i) => `<section class="pg ${p.cls || ''}">${p.cls === 'cover' ? '' : header(p.right)}${p.html}${p.noFooter ? '' : `<div class="ft">${esc(DOC)} · ${DATE} &nbsp;|&nbsp; ${i + 1} / ${N}</div>`}</section>`).join('\n')}
</body></html>`;

// position sections & cx items via inline post-processing
let out = html
  .replace(/<div class="sec"><div class="sl">보이는 것<\/div>/g, '<div class="sec" style="top:250pt"><div class="sl">보이는 것</div>')
  .replace(/<div class="sec"><div class="sl">의도<\/div>/g, '<div class="sec" style="top:338pt"><div class="sl">의도</div>');
let k = 0;
out = out.replace(/<div class="cxi">/g, () => { const i = k++; const col = i % 3, row = Math.floor(i / 3); return `<div class="cxi" style="left:${col * 200}pt;top:${74 + row * 92}pt">`; });
fs.writeFileSync(path.join(sbDir, 'storybook.html'), out, 'utf8');
console.log('pages', N);
