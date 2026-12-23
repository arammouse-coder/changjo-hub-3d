// 7차 「한눈에 보기」 문서를 데이터로 굽는다. 사용: node tools/book1212.mjs
// 읽는 것: work/rev1212/scenes-r12.json · src/rev1212/cuts.js(구울 때마다 새로) · plan/plan-*.png · 3d/overview.png
// 장면 그림: doc/img/<id>_img.jpg → 없으면 3d/<id>.png(3D 캡처, img/<id>_cap.png 로 복사) → 없으면 회색 자리
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const R = (...p) => path.join(ROOT, ...p);
const DOC = R('generated', 'rev1212', 'doc');
const IMG = path.join(DOC, 'img');
const D3 = R('generated', 'rev1212', '3d');
const PLAN = R('generated', 'rev1212', 'plan');
const data = JSON.parse(fs.readFileSync(R('work', 'rev1212', 'scenes-r12.json'), 'utf8'));

// ---------- 컷 카메라 (정규식, 아직 없는 id 는 건너뜀)
const cutSrc = fs.readFileSync(R('src', 'rev1212', 'cuts.js'), 'utf8');
const CAM = {};
for (const m of cutSrc.matchAll(/\{\s*id:\s*'([^']+)'([^{}]*)\}/g)) {
  const b = m[2];
  const arr = k => { const a = b.match(new RegExp(`${k}:\\s*\\[([^\\]]+)\\]`)); return a ? a[1].split(',').map(Number) : null; };
  const pos = arr('pos'), target = arr('target');
  const fov = Number((b.match(/fov:\s*([\d.]+)/) || [])[1] || 60);
  if (pos && target) CAM[m[1]] = { pos, target, fov };
}

// ---------- 그림 파일 준비 (review 페이지도 img/ 에서 읽게 복사)
const copyIfNewer = (src, dst) => {
  if (!fs.existsSync(src)) return false;
  const s = fs.statSync(src);
  if (!fs.existsSync(dst) || fs.statSync(dst).mtimeMs < s.mtimeMs || fs.statSync(dst).size !== s.size) fs.copyFileSync(src, dst);
  return true;
};
const pngSize = f => { const b = fs.readFileSync(f); return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) }; };
copyIfNewer(path.join(PLAN, 'plan-B1.png'), path.join(IMG, 'plan-B1.png'));
copyIfNewer(path.join(PLAN, 'plan-F1.png'), path.join(IMG, 'plan-F1.png'));
const hasIso = copyIfNewer(path.join(D3, 'overview.png'), path.join(IMG, 'iso.png'));

const PL = {
  // 평면 PNG 는 1.5 배 해상도로 구워진다 (72 → 108 px/m, 50 → 75 px/m)
  B1: { src: 'img/plan-B1.png', x0: -1.4, y1: 37.0, s: 108, ...pngSize(path.join(IMG, 'plan-B1.png')) },
  '1F': { src: 'img/plan-F1.png', x0: -1.4, y1: 36.9, s: 75, ...pngSize(path.join(IMG, 'plan-F1.png')) },
};

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const G = Object.fromEntries(data.groups.map(g => [g.key, g]));
const COL = { ext: '#1a3fa8', f1: '#1d1d1b', b1: '#e4462c' };
const MODEL = 'nano-banana-3 · 3D 캡처 위에 생성';

const S = data.scenes.map((s, i) => {
  const no = String(i + 1).padStart(2, '0');
  let img = null, src = 'gen';
  if (fs.existsSync(path.join(IMG, `${s.id}_img.jpg`))) img = `img/${s.id}_img.jpg`;
  else if (copyIfNewer(path.join(D3, `${s.id}.png`), path.join(IMG, `${s.id}_cap.png`))) { img = `img/${s.id}_cap.png`; src = 'cap'; }
  else src = 'none';
  return { ...s, no, img, src, cam: CAM[s.id] || null, col: COL[s.group] };
});

// ---------- 평면 위 보는 자리
const toPx = (P, X, Z) => [(X - P.x0) * P.s, (P.y1 - -Z) * P.s];
function camGeo(P, s) {
  const c = s.cam; if (!c) return null;
  const [px, py] = toPx(P, c.pos[0], c.pos[2]);
  const [tx, ty] = toPx(P, c.target[0], c.target[2]);
  const a = Math.atan2(ty - py, tx - px);
  const h = 2 * Math.atan(Math.tan((c.fov * Math.PI) / 360) * 16 / 9);
  const out = px < 0 || py < 0 || px > P.w || py > P.h;
  return { px, py, a, h, out };
}
const fan = (x, y, a, h, r, col, op) => {
  const p1 = [x + r * Math.cos(a - h / 2), y + r * Math.sin(a - h / 2)], p2 = [x + r * Math.cos(a + h / 2), y + r * Math.sin(a + h / 2)];
  return `<path d="M${x.toFixed(1)} ${y.toFixed(1)}L${p1.map(v => v.toFixed(1)).join(' ')}A${r} ${r} 0 0 1 ${p2.map(v => v.toFixed(1)).join(' ')}Z" fill="${col}" fill-opacity="${op}" stroke="${col}" stroke-opacity=".7" stroke-width="${r / 60}"/>`;
};
const arrow = (x, y, a, len, col, w) => {
  const ex = x + len * Math.cos(a), ey = y + len * Math.sin(a), hl = len * 0.38;
  const l = [ex - hl * Math.cos(a - 0.45), ey - hl * Math.sin(a - 0.45)], r = [ex - hl * Math.cos(a + 0.45), ey - hl * Math.sin(a + 0.45)];
  return `<line x1="${x}" y1="${y}" x2="${ex}" y2="${ey}" stroke="${col}" stroke-width="${w}"/><path d="M${ex} ${ey}L${l.join(' ')}L${r.join(' ')}Z" fill="${col}"/>`;
};
// dispScale = 화면 px / 그림 px
function planSvg(fl, list, dispScale, mini = false) {
  const P = PL[fl];
  const r = (mini ? 7 : 14) / dispScale, fanR = (mini ? 2.2 : 1.7) * P.s, m = r * 1.4;
  const items = list.map(s => ({ s, g: camGeo(P, s) })).filter(o => o.g);
  for (const o of items) { // 그림 밖 자리는 가장자리로
    o.x = Math.min(P.w - m, Math.max(m, o.g.px)); o.y = Math.min(P.h - m, Math.max(m, o.g.py));
    o.ax = o.x; o.ay = o.y; o.lx = o.x; o.ly = o.y;
  }
  if (!mini) for (let it = 0; it < 80; it++) { // 번호 겹침 밀기
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
      const A = items[i], B = items[j]; let dx = B.lx - A.lx, dy = B.ly - A.ly, d = Math.hypot(dx, dy);
      if (d < 2.25 * r) { if (d < 1e-3) { dx = 1; dy = 0.3; d = 1.04; } const p = (2.25 * r - d) / 2 / d; A.lx -= dx * p; A.ly -= dy * p; B.lx += dx * p; B.ly += dy * p; }
    }
    for (const o of items) { o.lx = Math.min(P.w - m, Math.max(m, o.lx)); o.ly = Math.min(P.h - m, Math.max(m, o.ly)); }
  }
  let fans = '', marks = '';
  for (const o of items) {
    const { s, g } = o;
    if (g.out) fans += arrow(o.ax, o.ay, g.a, fanR * 1.1, s.col, r / 4);
    else fans += fan(o.ax, o.ay, g.a, g.h, fanR, s.col, mini ? 0.35 : 0.18);
    if (mini) { marks += `<circle cx="${o.ax}" cy="${o.ay}" r="${r}" fill="${s.col}" stroke="#fff" stroke-width="${r / 3}"/>`; continue; }
    const moved = Math.hypot(o.lx - o.ax, o.ly - o.ay) > r * 0.4;
    if (moved) marks += `<line x1="${o.ax}" y1="${o.ay}" x2="${o.lx}" y2="${o.ly}" stroke="${s.col}" stroke-width="${r / 9}"/><circle cx="${o.ax}" cy="${o.ay}" r="${r / 4}" fill="${s.col}"/>`;
    marks += `<circle cx="${o.lx}" cy="${o.ly}" r="${r}" fill="${s.col}" stroke="#fff" stroke-width="${r / 7}"/><text x="${o.lx}" y="${o.ly}" dy=".36em" text-anchor="middle" font-size="${r * 1.05}" font-weight="800" fill="#fff">${s.no}</text>`;
  }
  return `<svg viewBox="0 0 ${P.w} ${P.h}" preserveAspectRatio="xMidYMid meet">${fans}${marks}</svg>`;
}
const planBox = (fl, list, left, top, maxW, maxH, mini) => {
  const P = PL[fl]; const k = Math.min(maxW / P.w, maxH / P.h); const w = P.w * k, h = P.h * k;
  return `<div class="pbox" style="left:${left}px;top:${top}px;width:${w.toFixed(0)}px;height:${h.toFixed(0)}px"><img src="${P.src}">${planSvg(fl, list, k, mini)}</div>`;
};

// ---------- 쪽
const d = new Date(); const DATE = `${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()}`;
const FOOT = `서울창조산업허브 콘텐츠라이브러리 · B1 상상케이브 · 1F 컬쳐고멧 · ${data.round || '검토 9차 반영안'} · ${DATE}`;
let n = 1;
const ft = () => `<div class="ft"><span>${FOOT}</span><span>${String(n++).padStart(2, '0')}</span></div>`;
const pic = (s, cls = '') => s.img ? `<img class="${cls}" src="${s.img}">` : `<div class="ph ${cls}">그림 준비 중</div>`;
const pages = [];

// 1 표지
pages.push(`<section class="pg cover">${hasIso ? '<img class="iso" src="img/iso.png">' : '<div class="ph iso">ISO 준비 중</div>'}<div class="box"><span class="tagc">${esc(data.round || '검토 9차 반영안')}</span><h1>콘텐츠라이브러리<br>한눈에 보기</h1><p>B1 상상케이브 · 1F 컬쳐고멧 — 걷는 순서로 보는 ${S.length} 장면</p>${data.intro ? `<p class="intro">${esc(data.intro)}</p>` : ''}</div>${ft()}</section>`);

// 2 장면 모음
{
  let g = '';
  for (const grp of data.groups) {
    const list = S.filter(s => s.group === grp.key);
    g += `<div class="band" style="--c:${COL[grp.key]}"><b>${esc(grp.title)}</b><span>${esc(grp.sub)}</span><em>${list[0].no} – ${list[list.length - 1].no}</em></div><div class="grid">`;
    g += list.map(s => `<div class="c">${pic(s)}<i style="background:${s.col}">${s.no}</i><div>${esc(s.title.split(' — ')[0])}</div></div>`).join('');
    g += '</div>';
  }
  pages.push(`<section class="pg board"><div class="hd"><b>걷는 순서로 보는 ${S.length} 장면</b><span>밖에서 → 1F 컬쳐고멧 → 계단 → B1 상상케이브</span></div><div class="bwrap">${g}</div>${ft()}</section>`);
}

// 3 ISO
pages.push(`<section class="pg"><div class="hd"><b>두 층 한눈에</b><span>두 층은 가운데 계단으로 이어진다 — 위 1F 컬쳐고멧, 아래 B1 상상케이브</span></div>${hasIso ? '<img class="isobig" src="img/iso.png">' : '<div class="ph isobig">ISO 준비 중</div>'}<div class="isocap">3D 캡처 그대로 · 생성 그림 아님<br><b>꽂힌 책 (3D 집계)</b><br>1F 약 4,150권 · B1 약 620권<br>표지 뒤까지 채우면 (추정)<br>1F 약 6,400권 · B1 약 1,700권</div>${ft()}</section>`);

// 4~5 보는 자리 평면
const legend = list => `<ol class="lst">${list.map(s => `<li><i style="background:${s.col}">${s.no}</i>${esc(s.title)}${s.cam ? '' : ' <small>(자리 준비 중)</small>'}</li>`).join('')}</ol>`;
{
  const l1 = S.filter(s => s.floor === '1F');
  const story = k => { const g = G[k]; return g && g.story ? `<div class="story" style="--c:${COL[k]}"><b>${esc(g.sub || g.title)}</b><p>${esc(g.story)}</p></div>` : ''; };
  pages.push(`<section class="pg"><div class="hd"><b>보는 자리 · 1F 컬쳐고멧</b><span>번호 = 장면 · 부채꼴 = 보는 방향 · 화살표 = 평면 밖에서 보는 자리</span></div>${planBox('1F', l1, 40, 92, 900, 776)}<div class="side1">${story('f1')}${legend(l1)}</div>${ft()}</section>`);
  const lb = S.filter(s => s.floor === 'B1');
  pages.push(`<section class="pg"><div class="hd"><b>보는 자리 · B1 상상케이브</b><span>번호 = 장면 · 부채꼴 = 보는 방향 · 화살표 = 평면 밖에서 보는 자리</span></div>${planBox('B1', lb, 40, 92, 1110, 470)}<div class="sideB">${story('b1')}</div><div class="sideb">${legend(lb)}</div>${ft()}</section>`);
}

// 6~ 장면 한 쪽씩
for (const s of S) {
  const grp = G[s.group];
  const credit = s.src === 'gen' ? MODEL : s.src === 'cap' ? '3D 캡처 (생성 그림 준비 중)' : '준비 중';
  pages.push(`<section class="pg sc"><div class="left"><div class="no" style="color:${s.col}">${s.no}</div><div class="gname" style="color:${s.col}">${esc(grp.title)}</div><h2>${esc(s.title)}</h2>${s.kind === 'new' ? '<span class="newt">새 앵글</span>' : ''}<div class="meta">${s.floor} 평면 ${s.plan.join(' · ')}<br>그림 · ${credit}</div>${s.cam ? planBox(s.floor, [s], 0, 0, 320, 300, true).replace('class="pbox"', 'class="pbox mini"') : ''}</div>${pic(s, 'main')}<div class="txt"><p class="why"><b>의도</b>${esc(s.why)}</p><p class="see"><b>보이는 것</b>${esc(s.see)}</p></div>${ft()}</section>`);
  if (s.id === 'b1_door_open') { // 책장 문 — 열리는 세 단계 (3D 캡처 + 위에서 본 그림)
    const st = [['b1_door_s1', 0, '빛으로 그려진 문', '책 칸 여덟 둘레로 호박색 빛이 샌다. 빨간 고리가 달린 칸을 찾는다.'], ['b1_door_s2', 38, '고리 칸을 민다', '책이 꽂힌 채로 책장 한 쪽이 방 안으로 돈다. 빨간 옆면이 드러난다.'], ['b1_door_s3', 90, '문짝은 옆으로 비켜 선다', '90° 에서 멈춰 길이 트이고, 해치가 기다린다.']];
    const top = (a) => { // 위에서 본 그림: 벽은 가로, 방은 위쪽. 벽 두께 350 · 문 1,100 · 경첩은 오른쪽(북)
      
      return `<svg viewBox="0 0 420 220"><text x="14" y="22" font-size="14" fill="#6b665d">히든 아지트</text><text x="14" y="206" font-size="14" fill="#6b665d">라운지</text><rect x="0" y="112" width="155" height="35" fill="#e9d6b2" stroke="#8a6f3d"/><rect x="265" y="112" width="155" height="35" fill="#e9d6b2" stroke="#8a6f3d"/>${a ? `<path d="M155 135A110 110 0 0 1 ${(265 - 110 * Math.cos(a * Math.PI / 180)).toFixed(1)} ${(135 - 110 * Math.sin(a * Math.PI / 180)).toFixed(1)}" fill="none" stroke="#e4462c" stroke-width="2" stroke-dasharray="5 5"/>` : '<path d="M154 110V149M266 110V149" stroke="#ffab3d" stroke-width="5"/>'}<g transform="rotate(${a} 265 135)"><rect x="156" y="135" width="109" height="12" fill="#cda677" stroke="#6b4f25"/><rect x="156" y="135" width="5" height="12" fill="#e4462c"/><circle cx="176" cy="151" r="5" fill="none" stroke="#e4462c" stroke-width="3"/></g><circle cx="265" cy="135" r="5" fill="#b08a3c"/>${a === 0 ? '<path d="M176 200V160M170 169L176 158L182 169" fill="none" stroke="#1a3fa8" stroke-width="3"/><text x="190" y="192" font-size="14" fill="#1a3fa8">미는 방향</text>' : ''}${a === 90 ? '<path d="M205 200V60M198 71L205 58L212 71" fill="none" stroke="#1a3fa8" stroke-width="3"/><text x="128" y="190" font-size="14" fill="#1a3fa8">유효 970</text>' : ''}<text x="276" y="104" font-size="13" fill="#6b4f25">경첩</text></svg>`;
    };
    for (const [id] of st) copyIfNewer(path.join(D3, id + '.png'), path.join(IMG, id + '_cap.png'));
    pages.push(`<section class="pg dr"><div class="hd"><b>책장 문은 이렇게 열린다</b><span>문 폭 1,100 · 높이 2,250 · 두께 120 — 나머지 책 칸 벽은 움직이지 않는다</span></div><div class="steps">${st.map(([id, a, t, x], i) => `<div><img src="img/${id}_cap.png"><h3><i>${i + 1}</i>${t}</h3><p>${x}</p>${top(a)}</div>`).join('')}</div><p class="dn">위 · 3D 캡처, 아래 · 위에서 내려다본 그림. 고리 손잡이 높이 1,020 — 아이와 휠체어 손이 닿는다. 저절로 천천히 닫히고, 안쪽에서는 당겨 나온다. 문 앞은 2.85 m 를 비워 굴과 떨어뜨렸다.</p>${ft()}</section>`);
  }
}

// 사람 치수 · 베리어프리 점검
{
  const R = [
    ['통로', '유효 폭 1,200 이상', '1F 메인 1,270 ~ 1,580 · 바 뒤 1,560 · B1 주 통로 3,680', '남쪽 책나무 벤치를 남서쪽으로 돌려 1,020 → 1,270. 앉은 다리도 통로로 나오지 않는다'],
    ['문 · 입구', '유효 폭 900 이상 · 턱 20 이하', '출입문 2,050 · 책장 문 1,100 (열면 유효 970) · 나무 굴 1,000 · 카펫 마당 1,370 · 카펫 턱 8', '나무 굴 — 기어드는 통로를 없애고 턱 없는 출입구로. 책장 문 앞 2,850 을 비움'],
    ['안내 카운터', '윗면 700 ~ 900 · 무릎 공간 650 × 450', '윗면 900 + 750 두 높이 · 무릎 공간 680 × 450', '한 높이 900 → 두 높이'],
    ['열람 상', '윗면 700 ~ 900 · 무릎 공간 650', '윗면 760 · 무릎 공간 715 · 다리 사이 960', '다리를 양 끝으로 벌림. 세로 서가와 의자 사이 760 → 1,110'],
    ['콘텐츠바', '서서 1,050 · 휠체어 700 ~ 900', '상판 1,050 · 스툴 750 · 받는 곳 760', '—'],
    ['책 닿는 높이', '휠체어 400 ~ 1,200 · 아이 1,200 안쪽', '고르는 책은 이 높이에 둔다', '그 위 칸은 전시용 · 직원이 꺼내 준다'],
    ['나무 굴', '유효 폭 1,200 · 머리 위 2,100', '안폭 1,200 · 옆벽 2,440 · 천장 꼭대기 2,860 · 구멍 중심 1,050', '어른도 서서, 휠체어도 바로 걷는 폭과 높이. 둥근 구멍은 아이와 휠체어 눈높이'],
    ['초크 낙서벽', '손 닿는 높이 400 ~ 1,200', '칠판 100 ~ 1,900 · 분필 턱 550', '민벽 4.6 m 를 낙서 공간으로 (새로)'],
    ['독서 단', '한 걸음 200 안팎', '400 · 800 단 사이 200 디딤', '윗단 옆 난간판 350 추가'],
    ['숍 원탁', '둘레 900 이상', '둘레 1,000 이상', '창 선반 쪽 630 → 1,350'],
  ];
  pages.push(`<section class="pg hs"><div class="hd"><b>사람 치수 · 베리어프리 점검</b><span>단위 mm · 3D 와 평면에서 잰 값</span></div><table><tr><th>자리</th><th>기준</th><th>지금 설계</th><th>고친 것</th></tr>${R.map(r => `<tr>${r.map((c, i) => `<td${i ? '' : ' class="k"'}>${esc(c)}</td>`).join('')}</tr>`).join('')}</table><p class="hn">나무 굴과 히든 아지트는 휠체어로 그대로 들어간다. 계단 밑 이야기 굴(머리 위 1,340)만은 낮아서 안까지 들어가지 못하고, 대신 높이 700 · 950 · 1,150 의 엿보기 구멍에서 같은 이야기를 만난다. 층 사이 휠체어 이동(승강기 동선)과 법정 적합 여부는 실시설계 때 확인이 필요하다.</p>${ft()}</section>`);
}

// 마지막 · 9차에 바뀐 것
pages.push(`<section class="pg chg"><div class="hd"><b>9차에 바뀐 것</b><span>${esc(data.round || '검토 9차 반영안')}</span></div><div class="cols">
<div><h3 style="--c:#1a3fa8">건물과 맞춤</h3><ul><li>3D 를 SKP 의 두 층 전체로 넓혔다. 유리 너머가 실제 로비 · 복도로 보인다</li><li>1F 서쪽 · 북쪽 창밖은 한 층 아래 광장의 나무</li><li>계단실 유리는 B1 바닥에서 1F 천장까지 하나로. 중간 흰 띠는 없앴다</li><li>계단은 철망 난간과 회색 민자 바닥, 북쪽 창 아래에는 작은 환기창</li></ul></div>
<div><h3 style="--c:#e4462c">B1 상상케이브</h3><ul><li>구멍 창굴 — 신발장과 기어가는 통로를 없애고, 걸어 들어가는 긴 나무 굴 하나로 정돈</li><li>굴과 책장 문을 2.85 m 떼어 문 앞을 비웠다</li><li>책장 문 — 빛 테두리 · 빨간 고리 · 빨간 옆면으로 여는 구조가 보인다</li><li>라운지 — 물결 서가 셋과 둥근 카펫, 큰 방석만 남겼다</li><li>창 속 캐릭터 포토 프레임은 그대로</li><li>아지트 남쪽 민벽은 초크 낙서벽으로</li></ul></div>
<div><h3 style="--c:#1d1d1b">1F 컬쳐고멧</h3><ul><li>계단 앞 — 흰 서가를 빼고, 난간보다 낮은 오크 책장(800)과 가죽 벤치로</li><li>입장 · 쇼윈도 장면 — 유리 너머를 실내 로비로 바로잡음</li><li>콘텐츠바 · 예약석 · 책나무 길의 자리와 색은 그대로</li></ul><h3 style="--c:#8a857b;margin-top:26px">뺀 것</h3><ul><li>신발 구멍 벽 · 연결 상자 · 흔들의자 · 버섯 스탠드 · 코발트 낮은 원탁</li></ul></div>
</div><div class="strip">${[["b1_hall","나무 굴과 물결 마당"],["b1_door","굴과 떨어진 책장 문"],["b1_hidden_books","초크 낙서벽"],["f1_stair","계단 앞 오크 책장과 벤치"]].map(([i, t]) => `<div><img src="img/${i}_img.jpg"><span>${t}</span></div>`).join("")}</div><p class="lic">해치와 소울프렌즈 © 서울특별시 · 공공누리 제4유형(출처표시 · 상업적 이용금지 · 변경금지). 실제 제작 · 설치 전에 서울시 캐릭터 사용 신청이 필요합니다.</p>${ft()}</section>`);

// review1212 파서용 목록 (형식: {id,c,fl,no,t} — 바꾸지 말 것)
const SDATA = `const S=[\n${S.map(s => `{id:'${s.id}',c:'${s.group}',fl:'${s.floor}',no:'${s.no}',t:'${s.title.replace(/'/g, '’')}'}`).join(',\n')}];`;

const CSS = `.hs table{position:absolute;left:40px;top:100px;width:1520px;border-collapse:collapse;font-size:17px}.hs th{text-align:left;padding:10px 12px;font-size:14px;color:#6b665d;border-bottom:1px solid #1d1d1b}.hs td{padding:11px 12px;border-bottom:1px solid #d8d2c5;line-height:1.4;vertical-align:top}.hs .k{font-weight:700;width:150px}.hs td:nth-child(2){width:330px;color:#6b665d}.hs td:nth-child(3){width:470px}.hs .hn{position:absolute;left:40px;right:40px;bottom:52px;margin:0;font-size:15.5px;line-height:1.6;color:#3a372f}
@page{size:1600px 900px;margin:0}
*{box-sizing:border-box}

.lic{position:absolute;left:40px;right:40px;bottom:44px;margin:0;font-size:13.5px;color:#6b665d}
body{margin:0;word-break:keep-all;background:#888;font-family:'Pretendard','Malgun Gothic',sans-serif;color:#1d1d1b}
.pg{position:relative;width:1600px;height:900px;margin:0 auto 20px;background:#f4f1ea;overflow:hidden;page-break-after:always;break-after:page}
@media print{body{background:none}.pg{margin:0}}
.ft{position:absolute;left:40px;right:40px;bottom:16px;display:flex;justify-content:space-between;font-size:12px;color:#8a857b;letter-spacing:.02em}
.hd{position:absolute;left:40px;top:30px;right:40px;display:flex;align-items:baseline;gap:18px;border-bottom:2px solid #1d1d1b;padding-bottom:10px}
.hd b{font-size:28px;letter-spacing:-.01em}.hd span{font-size:15px;color:#6b665d}
.tagc{display:inline-block;font-size:13px;font-weight:700;color:#fff;background:#e4462c;padding:3px 9px;border-radius:3px}
.ph{display:flex;align-items:center;justify-content:center;background:#cfcac0;color:#8a857b;font-size:14px;font-weight:700}
/* 표지 */
.cover .iso{position:absolute;left:560px;top:40px;width:1000px;height:790px;object-fit:contain}
.cover .box{position:absolute;left:60px;top:180px;width:520px}
.cover h1{margin:18px 0 18px;font-size:58px;letter-spacing:-.03em;line-height:1.1}
.cover p{margin:0;font-size:19px;color:#4b473f;line-height:1.55}
.cover .intro{margin-top:26px;padding-top:18px;border-top:2px solid #1d1d1b;font-size:17px;line-height:1.75;color:#3a372f}
/* 모음 */
.bwrap{position:absolute;left:40px;right:40px;top:88px}
.band{display:flex;align-items:baseline;gap:12px;border-top:3px solid var(--c);padding:5px 0 7px;margin-top:6px}
.band b{font-size:16px;color:var(--c)}.band span{font-size:12.5px;color:#6b665d}.band em{margin-left:auto;font-style:normal;font-size:12.5px;font-weight:700;color:var(--c)}
.grid{display:grid;grid-template-columns:repeat(8,1fr);gap:8px 10px}
.grid .c{position:relative;min-width:0}
.grid .c img,.grid .c .ph{display:block;width:100%;aspect-ratio:16/9;object-fit:cover}.grid .c .ph{display:flex;font-size:11px}
.grid .c i{position:absolute;left:0;top:0;font-style:normal;font-size:22px;font-weight:800;color:#fff;padding:1px 7px 2px;line-height:1.15}
.grid .c div:not(.ph){font-size:11.5px;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* ISO */
.isobig{position:absolute;left:40px;top:92px;width:1520px;height:760px;object-fit:contain}
.isocap{position:absolute;left:150px;bottom:62px;font-size:15px;line-height:1.6;color:#3a372f;text-align:left}
/* 평면 */
.pbox{position:absolute}.pbox img,.pbox svg{position:absolute;inset:0;width:100%;height:100%}
.pbox svg text{font-family:'Pretendard','Malgun Gothic',sans-serif}
.lst{list-style:none;margin:0;padding:0;font-size:15px;line-height:1.3}
.lst li{display:flex;align-items:center;gap:10px;margin:0 0 9px}
.lst i{font-style:normal;font-weight:800;font-size:14px;color:#fff;min-width:32px;text-align:center;padding:3px 0;border-radius:14px}
.lst small{color:#8a857b}
.side1{position:absolute;left:970px;top:100px;width:590px}.side1 .lst{font-size:14px}.side1 .lst li{margin-bottom:7px}
.story{margin:0 0 22px;border-left:4px solid var(--c);padding-left:16px}.story b{display:block;font-size:15px;color:var(--c);margin-bottom:6px}.story p{margin:0;font-size:19px;line-height:1.62;color:#1d1d1b;letter-spacing:-.01em}
.sideB{position:absolute;left:1180px;top:100px;width:380px}
.sideb{position:absolute;left:40px;top:572px;right:40px}.sideb .lst{columns:3;column-gap:24px;font-size:14px}.sideb .lst li{break-inside:avoid;margin-bottom:7px}
/* 장면 */
.sc .left{position:absolute;left:40px;top:40px;width:350px;height:820px}
.sc .no{font-size:120px;font-weight:800;line-height:.9;letter-spacing:-.04em}
.sc .gname{font-size:15px;font-weight:700;margin-top:10px}
.sc h2{margin:8px 0 12px;font-size:28px;line-height:1.22;letter-spacing:-.02em}
.newt{display:inline-block;font-size:12.5px;font-weight:700;color:#e4462c;border:1.5px solid #e4462c;padding:2px 8px;border-radius:12px}
.sc .meta{margin-top:14px;font-size:12px;line-height:1.6;color:#6b665d}
.sc .mini{left:0!important;top:auto!important;bottom:20px;opacity:.95}
.sc .main{position:absolute;left:420px;top:40px;width:1140px;height:641px;object-fit:cover}
.sc .txt{position:absolute;left:420px;top:700px;width:1140px;display:grid;grid-template-columns:1.7fr 1fr;gap:36px}
.sc .txt p{margin:0}.sc .why{font-size:20px;line-height:1.55;color:#1d1d1b;font-weight:500;letter-spacing:-.01em}.sc .see{font-size:14px;line-height:1.6;color:#6b665d}.sc .see b{color:#8a857b!important}
.sc .txt b{display:block;font-size:13px;color:#1a3fa8;margin-bottom:4px;letter-spacing:.04em}
.dr .steps{position:absolute;left:40px;right:40px;top:100px;display:grid;grid-template-columns:repeat(3,1fr);gap:26px}.dr img{width:100%;display:block}.dr h3{margin:14px 0 4px;font-size:22px;display:flex;align-items:center;gap:10px}.dr h3 i{font-style:normal;background:#e4462c;color:#fff;border-radius:50%;width:32px;height:32px;display:flex;align-items:center;justify-content:center;font-size:18px}.dr p{margin:0 0 8px;font-size:16px;line-height:1.5;color:#3a372f;min-height:48px}.dr svg{width:100%;height:240px;background:#fff}.dr .dn{position:absolute;left:40px;right:40px;bottom:44px;margin:0;font-size:15px}
.strip{position:absolute;left:40px;right:40px;bottom:84px;display:grid;grid-template-columns:repeat(4,1fr);gap:20px}.strip img{width:100%;display:block}.strip span{display:block;margin-top:6px;font-size:14px;color:#3a372f}
/* 변경 */
.chg .cols{position:absolute;left:40px;right:40px;top:110px;display:grid;grid-template-columns:1fr 1.25fr 1.25fr;gap:40px}
.chg h3{margin:0 0 14px;font-size:20px;color:var(--c);border-top:4px solid var(--c);padding-top:10px}
.chg ul{margin:0;padding-left:18px;font-size:15.5px;line-height:1.6;color:#3a372f}.chg li{margin-bottom:10px}`;

const html = `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><title>콘텐츠라이브러리 한눈에 보기 · ${esc(data.round || '검토 9차 반영안')}</title>
<style>${CSS}</style></head><body>
${pages.join('\n')}
<script>
// review1212 가 읽는 장면 목록 (book1212.mjs 가 생성)
${SDATA}
</script></body></html>`;
fs.writeFileSync(path.join(DOC, 'book.html'), html);
const miss = S.filter(s => !s.cam).map(s => s.no);
const st = { gen: 0, cap: 0, none: 0 }; S.forEach(s => st[s.src]++);
console.log(`book.html ${pages.length}쪽 · 장면 ${S.length} (생성 ${st.gen} · 3D 캡처 ${st.cap} · 빈 칸 ${st.none}) · 카메라 없는 장면: ${miss.join(', ') || '없음'}`);
