// 11차 「비운 1층」 — 10차 콘텐츠바만 남쪽 우물천장 밑으로 옮기고 나머지는 비운다 (?bare=1 또는 window.__BARE)
export const BARE = typeof window !== 'undefined' && (new URLSearchParams(location.search).has('bare') || window.__BARE === true);
export const BAR_MOVE = [-1.08, -7.4];   // v2: 바 x 3.63 ~ 13.84 · y 15.05 ~ 17.50 (우물 중심 x 8.735), 책 백바가 기둥(7.9, 15.8)을 삼킨다
export const WELLS = [[2.3, 14.1, 15.3, 17.5], [2.3, 22.1, 15.3, 25.4], [10.4, 30.0, 21.8, 33.3]];   // 천장도 A-705 (± 0.5 m)
export const BARE_CUTS = [
  { id: 'm24_barset', title: '12-15 콘텐츠바 한 벌 — 북동 모서리에서', pos: [16.4, 1.15, -17.9], target: [10.5, 1.9, -15.5], fov: 58, mood: 'day' },   // 세로 1200 × 1500
  { id: 'm30_platewall', title: '12-16 접시 벽 — 홀 동쪽에서 북쪽 벽을 따라', pos: [18.9, 1.35, -33.7], target: [11.0, 1.3, -35.25], fov: 58, mood: 'day' },   // 1500 × 1000
  // 12-16 한눈에 보기 (1500 × 1000)
  { id: 'm34_shelves', title: '12-16 카테고리 서가 — 남동에서', pos: [12.9, 1.45, -20.6], target: [6.0, 1.3, -23.6], fov: 62, mood: 'day' },
  { id: 'm35_window', title: '12-16 창가 카운터석 — 남쪽 창을 따라 서쪽으로', pos: [15.0, 1.25, -13.25], target: [5.0, 1.0, -12.0], fov: 60, mood: 'day' },
  { id: 'm36_booth', title: '12-16 다이너 부스 — 서쪽 창을 따라 북쪽으로', pos: [3.4, 1.25, -20.4], target: [0.2, 0.95, -24.6], fov: 60, mood: 'day' },
  { id: 'm37_showcase', title: '12-16 쇼케이스 — 입구에서', pos: [22.6, 1.5, -29.9], target: [14.0, 1.2, -31.7], fov: 62, mood: 'day' },
  { id: 'm47_bar_full', title: '12-16 콘텐츠바 전체 — 서쪽 끝에서 바 길이 방향', pos: [1.4, 1.55, -12.95], target: [10.0, 1.2, -16.2], fov: 62, mood: 'day' },
  { id: 'm48_bar_close', title: '12-16 콘텐츠바 근접 — 남쪽 통로에서 타일 · 상판 · 스툴', pos: [8.0, 1.3, -12.95], target: [7.0, 0.95, -14.6], fov: 55, mood: 'day' },
  { id: 'm38_exterior', title: '12-16 외관 — 남쪽 창 밖에서', pos: [4.5, 1.6, -4.5], target: [10.0, 1.9, -15.8], fov: 58, mood: 'day' },
  // 12-15 대표컷 밑그림 (?nobar — 도면 골조만): 1 남쪽 창 밖 · 2 바 서쪽 끝에서 동쪽 · 3 입구에서 서쪽
  { id: 'm20_base1', title: '밑그림 1 — 남쪽 창 밖', pos: [8.7, 1.6, -5.0], target: [8.7, 2.0, -16.0], fov: 60, mood: 'day' },
  { id: 'm22_bar', title: '12-15 콘텐츠바 — 북동에서 남서로', pos: [14.6, 1.6, -21.2], target: [6.0, 1.35, -14.2], fov: 66, mood: 'day' },
  { id: 'm20_base2', title: '밑그림 2 — 바 서쪽 끝', pos: [0.6, 1.5, -15.9], target: [14.0, 1.55, -15.6], fov: 70, mood: 'day' },
  { id: 'm20_base3', title: '밑그림 3 — 입구에서 서쪽', pos: [23.0, 1.5, -29.6], target: [8.0, 1.45, -31.8], fov: 70, mood: 'day' },
  { id: 'f1_bar2_a', title: '콘텐츠바 v2 — 남서 창가 안', pos: [2.4, 1.6, -12.9], target: [9.2, 2.15, -16.3], fov: 68, mood: 'day' },
  { id: 'f1_bar2_c', title: '콘텐츠바 v2 — 남동 대각 (라이팅 줄 전체)', pos: [16.6, 1.5, -12.4], target: [8.4, 2.45, -16.3], fov: 62, mood: 'day' },
  { id: 'f1_bar2_b', title: '콘텐츠바 v2 — 동쪽 로비 쪽', pos: [17.0, 1.6, -18.6], target: [8.7, 2.0, -16.3], fov: 62, mood: 'day' },
  { id: 'f1_bare_top', title: '1F 비운 평면 — 위에서', pos: [8.8, 23.5, -14.2], target: [8.8, 0, -22.6], fov: 60, mood: 'day' },
  { id: 'f1_bare_south', title: '1F 창밖에서 본 콘텐츠바', pos: [13.6, 1.6, -6.6], target: [9.0, 1.55, -15.6], fov: 68, mood: 'day' },
  { id: 'f1_bare_lobby', title: '1F 로비 유리 너머 콘텐츠바', pos: [22.4, 1.6, -13.4], target: [11.8, 1.5, -16.4], fov: 60, mood: 'day' },
  { id: 'f1_bare_in', title: '1F 안쪽에서 본 콘텐츠바', pos: [14.6, 1.6, -22.4], target: [8.6, 1.4, -16.0], fov: 68, mood: 'day' },
  { id: 'f1_bare_window', title: '1F 남쪽 창가에서 본 콘텐츠바', pos: [2.2, 1.6, -12.1], target: [9.4, 1.35, -16.2], fov: 68, mood: 'day' },
];
