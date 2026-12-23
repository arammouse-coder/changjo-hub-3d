// 1층 마감 · 창밖 풍경 값. 여기만 고치고 f1.html 을 새로고침한다. 좌표 box = [u0,u1,v0,v1](m)
// 근거: A-183 실내재료마감표-3 지상1층(REV-5), 실 경계는 A-705 천장평면도 · docs/근거_1F.md 6장 벽 목록. 벽 · 기둥 · 걸레받이 백색(사용자 지시)
// 색: 도면에 색 지정이 없어 SKP 재질 색을 쓴다(실내_바닥 · 원본_b_바닥1 · 천장_백색). 타일 크기 중 도면에 없는 것은 "가정"
const CARPET = '#cecbc2', MORTAR = '#cfcfc9', GRANITE = '#a9a8a2', VINYL = '#d3cdbf', PORC = '#cac8c1'
window.FINISH = {
  floor: {
    // 기본: 홀 및 복도#1 · #2 · #3 · 오픈스튜디오 = THK3 폴리머수지몰탈(논슬립) FL-27a, 줄눈 없음
    size: 0.6, joint: 0, origin: [0, 0], color: MORTAR, plain: true,
    zones: [
      // 101 카툰라이브러리: THK7.5 카펫타일 FL-27 — 500각(가정), 줄눈은 아주 가늘게. 동쪽 끝 u 23.84 건식벽 · 양개문까지
      { box: [-0.7, 23.84, 11.2, 36.2], size: 0.5, joint: 0.0015, origin: [-0.65, 11.3], color: CARPET },
      // 독립기둥 주변 이색 카펫: 도면 A-184 p4 · A-141 07은 이색을 요구하나, 사용자 지시(3차 피드백 2번)로 주변 카펫과 같은 색으로 통일했다(도면과 다름)
      // 103 경비실: THK3 무석면비닐타일 FL-27 — 300각(가정)
      { box: [39.4, 43.3, 23.5, 27.4], size: 0.3, joint: 0.0015, origin: [39.4, 23.5], color: VINYL },
      // 107 · 108 방풍실#1 · #2: THK30 화강석 잔다듬 FL-29 — 600각(가정)
      { box: [35.6, 39.15, 27.1, 30.1], size: 0.6, joint: 0.004, origin: [35.6, 27.1], color: GRANITE },
      { box: [51.48, 55.1, 5.92, 8.5], size: 0.6, joint: 0.004, origin: [51.48, 5.92], color: GRANITE },
      // 114 창고: THK3 무석면비닐타일 — 300각(가정)
      { box: [55.1, 58.15, 5.92, 8.5], size: 0.3, joint: 0.0015, origin: [55.1, 5.92], color: VINYL },
      // T101~T107 화장실 · 장애인화장실 · 청소도구실: THK10 논슬립자기질타일 300×300 FL-28
      { box: [39.75, 43.3, 27.4, 31.5], size: 0.3, joint: 0.003, origin: [39.75, 27.4], color: PORC },
      { box: [43.3, 47.3, 23.7, 31.1], size: 0.3, joint: 0.003, origin: [43.3, 23.7], color: PORC },
      { box: [42.5, 47.3, 33.6, 35.7], size: 0.3, joint: 0.003, origin: [42.5, 33.6], color: PORC },
      { box: [58.15, 63.6, 5.92, 8.5], size: 0.3, joint: 0.003, origin: [58.15, 5.92], color: PORC },
    ],
  },
  // 천장: 기본 CL-07 석고보드 2PLY + 친환경수성페인트(줄눈 없음). h0~h1 = 마감을 그릴 천장 높이 범위(1층 2.4~3.8)
  ceiling: {
    joint: 0.004, color: '#eceae5', h0: 2.3, h1: 4.0,
    zones: [
      // 101 카툰라이브러리: M-BAR + THK15 ACOUSTIC PANEL CL-09(우물 라인타공, 그 외 단타공) — 600각 모듈(가정)
      { box: [-0.7, 23.84, 11.2, 36.2], tile: [0.6, 0.6], origin: [-0.65, 11.3], color: '#ebe9e3' },
      // 114 창고: M-BAR + THK9 석고텍스 CL-10 — 300×600(가정)
      { box: [55.1, 58.15, 5.92, 8.5], tile: [0.6, 0.3], origin: [55.1, 5.92], color: '#e9e7e1' },
      // 화장실류: CLIP-BAR + THK1.2 열경화성수지천장판 CL-11 — 600각(A-705 격자)
      { box: [39.75, 43.3, 27.4, 31.5], tile: [0.6, 0.6], origin: [39.75, 27.4], color: '#efeee9' },
      { box: [43.3, 47.3, 23.7, 31.1], tile: [0.6, 0.6], origin: [43.3, 23.7], color: '#efeee9' },
      { box: [42.5, 47.3, 33.6, 35.7], tile: [0.6, 0.6], origin: [42.5, 33.6], color: '#efeee9' },
      { box: [58.15, 63.6, 5.92, 8.5], tile: [0.6, 0.6], origin: [58.15, 5.92], color: '#efeee9' },
    ],
  },
  // 벽: 친환경수성페인트 WL-02 + 걸레받이 세라민페인트 H100 WS-01·02. 벽 · 기둥 · 걸레받이 백색(사용자 지시)
  wall: { base: 0.1, baseColor: '#ecebe6' },   // 지하1층 걸레받이와 같은 값
  // 창밖: 모델 톤, 위치에 따라 바뀌지 않게(2층과 같은 방식)
  outside: { gain: 0.3, saturation: 1.35, tint: [1.2, 1.0, 0.7] },
}

// 색 통일(사용자 3차 피드백 8~11번): 같은 재료는 어디서나 같은 색. data/1F.js 는 그대로 두고 여기서 재질만 바꾼다(edit_1F.js 보다 먼저 실행됨)
// ① 기둥(SKP 회색_콘크리트, 흰색 1.0 · 백색 정리 밖)과 원본 회색 구조면 → 벽과 같은 도장 재질(paintMatte@f2x 색). 이름 앞 paintMatte@f2x# 이라 edit 의 white(세로면 밝기 한 값)에도 들어간다
// ② SKP 창틀 · 멀리언(회색 3가지) → edit_1F 의 커튼월 멀리언과 같은 진회색 #2a2b2e 하나로
;(() => {
  const D = window.PL; if (!D || !D.mats) return
  // 벽 백색을 지하1층(finish_B1 WHITE)과 같은 값으로: 계단에서 층이 바뀔 때 흰색이 튀지 않게. edit_1F 의 백색 정리도 이 재질 색을 읽는다
  const WHITE = [0.86, 0.855, 0.83], base = D.mats.find((m) => m && m.name === 'paintMatte@f2x'); if (base) base.color = WHITE.slice()
  const W = WHITE
  const DARK = [0.0232, 0.0242, 0.0273] // sRGB #2a2b2e 의 선형값
  for (const m of D.mats) {
    if (!m) continue
    const n = m.skp || ''
    if (/^(회색_콘크리트|원본_b_frame02)$/.test(n)) { m.name = 'paintMatte@f2x#' + n; m.color = W.slice(); m.map = null; m.vc = false }
    else if (/^(원본_b_frame01|원본_b_frame|창호_알루미늄|알루미늄_멀리언)$/.test(n)) { m.color = DARK.slice(); m.map = null }
  }
})()