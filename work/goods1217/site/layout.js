// 2F 굿즈 추가 안 — 집기 자리(m). u 남쪽+, v 동쪽+. 3D · 평면 · 견적 수량이 모두 이 파일을 본다 (배치 5: 나무 겹침 + 주황 포인트, 벤치 추가)
(typeof window === 'undefined' ? globalThis : window).GL = {
  peg: { u0: 16.12, u1: 16.145, v0: 0.6, bay: 1.3, n: 6, h0: 0.28, h1: 2.46 },                // 북쪽 벽 타공 전시벽
  back: { u0: 16.15, u1: 16.52, v0: 4.9, v1: 7.5, h: 0.72 },                                   // 데스크 뒤 하부 수납
  desk: { u0: 17.4, u1: 18.1, v0: 4.9, v1: 7.7, split: 6.3, lo: 0.78, hi: 1.1 },              // 인포데스크(낮은 쪽이 창가)
  kiosk: { u: 17.75, v: 8.55 },
  show: { v0: -0.36, v1: 0.2, u0: 17.6, w: 1.28, n: 4, h: 0.9 },                               // 창가 유리 쇼케이스 = 주문 · 편집
  tablets: [18.24, 20.8, 22.08],
  rack: { u0: 19.85, u1: 23.15, n: 3, v0: 3.72, v1: 4.48, h: 2.05 },                           // 중앙 양면 진열대
  island: [[25.7, 29.3, 3.5, 4.7], [34.95, 38.55, 3.5, 4.7]],
  islandH: 0.75,                                                                               // 벤치에 앉아 쓰는 높이
  seats: [[27.35, 4.95, 1.6], [27.35, 3.25, 1.6], [36.6, 4.95, 1.6], [36.6, 3.25, 1.6], [44.0, 4.15, 1.4], [45.7, 4.15, 1.4], [44.0, 5.15, 1.4], [45.7, 5.15, 1.4]], // 벤치 [u, v, 길이]
  bench: { u0: 32.55, w: 1.5, n: 4, v0: -0.37, v1: 0.43, h: 0.85 },                            // 창가 기둥 사이
  photo: { u: 46.9, v0: 0.45, v1: 3.15, h: 2.45, front: 45.1 },
  booth: { u: 43.6, v: 1.8 },
  pole: [[23.14, 24.24, 0.5, 0.86], [38.98, 40.08, 0.5, 0.86]],                                // 창가 기둥 앞 파이프 진열대
  guide: { u: 46.94, v0: 4.45, v1: 6.25, h0: 0.8, h1: 2.0 },
  racks: [[49.12, 49.57, 4.45, 5.65], [49.12, 49.57, 5.75, 6.95], [49.12, 49.57, 7.05, 8.25]],
  rails: [], duct: null,                                                                       // 천장 · 조명 · 공조는 원래대로 둔다
};
// 옮길 수 있는 집기: id, 이름, 처음 자리(u0,u1,v0,v1), 앞쪽. 옮긴 자리 · 각도는 place.json
{ const g = (typeof window === 'undefined' ? globalThis : window).GL, D = g.desk, K = g.kiosk, S = g.show, R = g.rack, B = g.bench, P = g.photo, O = g.booth;
  g.items = [
    { id: 'desk', name: '인포데스크', box: [D.u0 - 0.02, D.u1 + 0.06, D.v0 - 0.04, D.v1 + 0.04], front: '+u' },
    { id: 'kiosk', name: '키오스크', box: [K.u - 0.24, K.u + 0.16, K.v - 0.2, K.v + 0.2], front: '+u' },
    ...Array.from({ length: S.n }, (_, i) => ({ id: 'show' + i, name: '쇼케이스', box: [S.u0 + i * S.w, S.u0 + (i + 1) * S.w, S.v0, S.v1], front: '+v' })),
    { id: 'rack', name: '양면 진열대', box: [R.u0, R.u1, R.v0, R.v1] },
    ...g.island.map((b, i) => ({ id: 'table' + i, name: '작업대', box: b })),
    ...g.island.map((b, i) => ({ id: 'cart' + i, name: '수납장', box: [b[1] - 1.02, b[1] - 0.1, b[3] - 0.28, b[3] + 0.32], front: '+v' })),
    ...g.seats.map(([u, v, l], i) => ({ id: 'seat' + i, name: '벤치', box: [u - l / 2, u + l / 2, v - 0.17, v + 0.17] })),
    { id: 'bench', name: '장비대', box: [B.u0, B.u0 + B.w * B.n, B.v0, B.v1], front: '+v' },
    { id: 'photo', name: '포토존', box: [P.front, P.u, P.v0, P.v1], front: '-u' },
    { id: 'booth', name: '촬영대', box: [O.u - 0.26, O.u + 0.16, O.v - 0.24, O.v + 0.24], front: '+u' },
    ...g.pole.map((b, i) => ({ id: 'pole' + i, name: '기둥 앞 진열대', box: b, front: '+v' })),
    ...g.racks.map((b, i) => ({ id: 'store' + i, name: '창고 선반', box: b, front: '-u' })),
  ]; }
