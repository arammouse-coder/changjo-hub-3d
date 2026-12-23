// 1F 11차 컬쳐고멧 인테리어 설정(A1) — 엔진(src/interior.js)이 window.PL_INT(1F_11차/export/interior_1F.js)와 함께 쓴다
// 좌표 변환: 10차 모델 (x 동, y 북, h 위) → 우리 (u 남+, v 동+, h) 는 그대로 u = x, v = y, h = h (1F F0 = 0, three = (x, h, -y))
//   근거: SKP 1F 기둥 중심 10개(예: (7.9, 15.8) · (15.8, 27.65) · (0, 11.85))가 10차 모델 기둥 좌표와 0 cm 차이. edit_1F 우물 라이브러리 1 = 모델 K1 과 같은 값
// PL_INT 가 없으면 우물(속 색 · LED 선 · 메쉬 천장)만 아래 값으로 그린다
window.PL_INT_CFG = (() => {
  const P = '#C2331E', COL_K1 = [7.73, 8.07, 15.58, 16.02] // 기둥 (7.9, 15.8)
  const WOOL = [[2.3, 15.3, 14.14, 17.48], [2.3, 15.3, 22.03, 25.38], [10.43, 21.73, 29.93, 33.28]] // K1 · K2 · K3 = edit_1F CEIL_ROOMS 우물 라이브러리 1 · 2 · 동쪽
  const coffers = WOOL.map(([x0, x1, y0, y1]) => ({ x0, x1, y0, y1, bottom: 3.5, top: 3.8, topColor: '#4A1D16' }))
  const meshCeil = WOOL.map(([x0, x1, y0, y1], i) => ({ x0, x1, y0, y1, h: 3.48, color: P, emissive: P, ei: 0.55, rough: 0.55, metal: 0.2, pitch: 0.05, wire: 0.004, wireMaxOblique: 0.1, frame: { w: 0.012, h0: 3.43, h1: 3.5, color: P, rough: 0.4, metal: 0.5 }, holes: i === 0 ? [[COL_K1[0] - 0.05, COL_K1[1] + 0.05, COL_K1[2] - 0.05, COL_K1[3] + 0.05]] : [] }))
  // 검수 13차 의자(K2 16 · Q1 4, 자리 · 방향은 10차 의자 그대로): S 각관 20mm 다리 4 — 뒷기둥은 0.84 까지 올라 등판을 받친다
  //   좌판 테(S 16mm, 0.385~0.415, 바깥 면 2mm 들임) · 옆 가로대(0.15) 끝은 다리 속 2mm. B 좌판 0.413~0.46 은 테 위에 2mm 묻혀 앉고 뒷기둥 앞 3mm 에서 시작
  //   B 등판 0.58~0.82 는 뒷기둥 앞면에 2mm 묻혀 붙는다(기둥 윗끝 0.84 > 등판 0.82, 같은 높이 면 없음). 의자 틀 0.40 x 0.40, 가운데 = 10차 좌판 가운데 - 앞쪽 1.5cm
  //   [cx, cy, rot] rot = 앉은 사람이 보는 방향(0 = 북 +y, 180 = 남, 위에서 보아 반시계 +)
  const CH = [...[6.1, 7.1, 8.1, 9.1, 10.1, 11.1].flatMap((x) => [[x, 22.735, 0], [x, 24.665, 180]]), // K2 긴 셰어 테이블 남 · 북
    [14.433, 24.333, 135], [13.167, 24.333, -135], [13.167, 23.067, -45], [14.433, 23.067, 45],     // K2 원탁(13.8, 23.7) 둘레 45°
    ...[1.48, 2.18].flatMap((x) => [[x, 14.585, 0], [x, 16.315, 180]])]                              // Q1 4인 상
  const CHAIRS = CH.flatMap(([cx, cy, rot]) => {
    const W = 0.2, t = 0.02, S = { color: '#B4B8BA', rough: 0.35, metal: 0.6 }, Bc = { color: '#6E2219', rough: 0.85 }
    const L = [ // 의자 틀 좌표(가운데 0, 앞 = +y): [x0, x1, y0, y1, h0, h1, 재질]
      [-W, -W + t, -W, -W + t, -0.005, 0.84, S], [W - t, W, -W, -W + t, -0.005, 0.84, S],                 // 뒷기둥
      [-W, -W + t, W - t, W, -0.005, 0.415, S], [W - t, W, W - t, W, -0.005, 0.415, S],                   // 앞다리
      [-W + 0.002, -W + 0.018, -W + t - 0.002, W - t + 0.002, 0.385, 0.415, S], [W - 0.018, W - 0.002, -W + t - 0.002, W - t + 0.002, 0.385, 0.415, S], // 옆 테
      [-W + t - 0.002, W - t + 0.002, W - 0.018, W - 0.002, 0.385, 0.415, S], [-W + t - 0.002, W - t + 0.002, -W + 0.002, -W + 0.018, 0.385, 0.415, S], // 앞 · 뒤 테
      [-W + 0.004, -W + 0.016, -W + t - 0.002, W - t + 0.002, 0.15, 0.165, S], [W - 0.016, W - 0.004, -W + t - 0.002, W - t + 0.002, 0.15, 0.165, S], // 옆 가로대
      [-W - 0.012, W + 0.012, -W + t + 0.003, W + 0.012, 0.413, 0.46, Bc],                                // 좌판
      [-W + 0.003, W - 0.003, -W + t - 0.002, -W + t + 0.028, 0.58, 0.82, Bc],                             // 등판
    ]
    return L.map(([x0, x1, y0, y1, h0, h1, m]) => ({ name: '의자', box: [cx + x0, cx + x1, cy + y0, cy + y1, h0, h1], ...m, rot, pivot: [cx, cy] }))
  })
  return {
    coffers, meshCeil,
    // 바깥 비움(1F_11차/exterior_clear.md, D): 외벽 유리 · 로비 유리벽 옆 시야를 막는 가구 — { id | re | bbox, op: 'remove' | 'lower' (top) | 'move' (d:[dx,dy]) }
    // 보류(클라이언트: 가운데 기둥 미디어 링 · 큐레이션 벽 가구는 X 가 다시 디자인 중): 지금 내보내기(meshes 2074)일 때만 뺀다 → 새 내보내기가 오면 저절로 풀린다
    // (보류 목록은 X 새 내보내기(36 아이템)로 풀었다)
    clear: [
      { op: 'remove', id: 'WINDOW_ROW' },          // 1 창가석 전체 → 아래 add 의 낮은 창가 벤치
      { op: 'remove', id: 'G3_DISPLAY' },          // 10 홀 쪽 유리 앞 모퉁이 진열대(받침 몸통 S_GLASS_SHELVES 0.42 는 남김)
      { op: 'remove', id: 'ENTRY_DOOR_INNER' },
      // 출입 양개문 자리(x 23.5~24.3, y 28.62~30.62): 우리 모델은 문을 열어 둔 개구부(edit_1F K19) → 문 개구부 안에 통째로 드는 문짝 · 손잡이 조각(문틀 · 루버는 남김)을 뺀다
      { op: 'remove', id: 'ENTRY_DOOR_FRAME', bbox: [23.45, 24.35, 28.62, 30.62], z: [0, 2.6] },
      { op: 'remove', id: 'RED_PORTAL', bbox: [23.45, 24.35, 28.55, 30.7], z: [0, 2.6] },    // D 확인 요청: 출입 양개문(x 23.84) 크림 불투명 문짝 → 우리 모델은 문짝을 뺀 열린 문(edit_1F)이라 뺀다
      { op: 'remove', id: 'E_GLASS_BOOTHS', bbox: [17.44, 17.53, 16.58, 23.62], z: [0, 2.21], collider: false }, // 6 액자 문틀 2벌
      { op: 'remove', id: 'E_GLASS_BOOTHS', bbox: [17.45, 17.97, 17.45, 18.05], z: [0, 0.8], collider: false },  // 7 원탁 + 탁상등 북
      { op: 'remove', id: 'E_GLASS_BOOTHS', bbox: [17.45, 17.97, 22.15, 22.75], z: [0, 0.8], collider: false },  // 7 원탁 + 탁상등 남
      { op: 'remove', bbox: [17.63, 17.66, 13.0, 26.2], z: [0.44, 0.54] },  // 9 G1 턱 위 책 받침 레일
      { op: 'remove', bbox: [17.62, 17.92, 13.0, 26.2], z: [0.45, 0.7] },   // 9 G1 턱 위 세운 책
      // QA 11차: Sides 남쪽 판(v 35.55~35.56, h ~0.84, 북쪽 유리에서 0.55 m)이 아래 lower 상자(35.62~) 밖이라 높이 그대로 남았다 → 뺀다(누르면 같은 평면 겹침이 생겨 빼는 쪽으로)
      { op: 'remove', id: 'SIDES_SHELF', bbox: [8.6, 15.3, 35.5, 35.62], z: [0, 1.3] },
      { op: 'lower', id: 'SIDES_SHELF', bbox: [8.7, 15.2, 35.62, 35.95], top: 0.42 },    // 5 Sides(북쪽 유리 앞) → 낮은 책 턱
      { op: 'lower', id: 'E_GLASS_BOOTHS', bbox: [17.46, 17.96, 16.6, 23.6], top: 0.45 }, // 8 G2 벤치
      { op: 'move', id: 'RESERVED_SEATS', d: [0.55, 0] },   // 2
      { op: 'move', id: 'RESERVED_SCREENS', d: [0.55, 0] }, // 3
      { op: 'move', id: 'STARTERS_SHELF', d: [0.2, 0] },    // 4
      // QA 11차: 10차 보이드 통째 충돌 상자(-0.2~7.9, 27.5~35.7, 중심 3.85, 31.6)가 우리 B1 계단 입구(u 8.2, v 34.5)를 막는다 → 충돌 상자만 뺀다(z 9 에 드는 조각은 없어 메시는 그대로). 보이드 난간 충돌은 엔진(edit_1F)이 따로 가진다
      { op: 'remove', bbox: [3.8, 3.9, 31.55, 31.65], z: [9, 9] },
      { op: 'move', id: 'SIDES_SHELF', d: [0, -0.06] },     // 5 덧붙임: 북쪽 커튼월 하부 턱(v 35.9~, h 0.03)과 밑판이 한 평면으로 겹쳐 6cm 안으로
      // 검수 13차(의자): 10차 의자(K2 16 · Q1 4)는 뒷기둥이 등판 앞을 지나고(등판을 꿰뚫음) 좌판이 테 위 4mm 떠 있으며 앞다리 · 뒷기둥이 좌판 속을 지난다 → 통째로 빼고 아래 CHAIRS 로 다시 짠다(충돌 상자 없음은 예전과 같음, 탁자 충돌 상자는 남김)
      { op: 'remove', id: 'K2_TABLES_CHAIRS', bbox: [5.7, 14.9, 22.3, 25.1], z: [-1, 2], collider: false },
      { op: 'remove', id: 'Q1_TABLE_CHAIRS', bbox: [1.1, 2.6, 14.2, 16.7], z: [-1, 2], collider: false },
      // 검수 13차(우물): 메쉬(3.48)를 꿰뚫던 것 → 메쉬 밑에서 끝낸다. 기둥(7.9, 15.8) P 관 다발 윗끝 3.50 → 바닥에서 고르게 줄여 3.47 · 라이트박스 매다는 줄 윗끝 3.48 → 3.47
      { op: 'scaleH', id: 'BAR_PIPES', bbox: [7.1, 8.7, 14.9, 16.7], k: 3.47 / 3.5 },
      ...[6.4, 8.8, 11.2].map((x) => ({ op: 'lower', id: 'BAR_CANOPY', bbox: [x - 0.03, x + 0.03, 17.13, 17.17], top: 3.47 })),
    ],
    // 창가 낮은 벤치(exterior_clear add): 4토막, W 몸통 0~0.36 + B 쿠션 ~0.42, 토막 가운데 W 곁탁자 0.5. 쿠션 · 곁탁자 판은 몸통 속 5mm 에서 시작하고 가장자리를 5mm 들인다(같은 평면 방지)
    add: [[0.35, 3.85], [4.25, 7.55], [8.25, 11.55], [11.95, 15.45]].flatMap(([a, b]) => { const m = (a + b) / 2, y0 = 11.45, y1 = 11.95, e = 0.005
      return [
        { name: '창가 낮은 벤치', box: [a, b, y0, y1, -0.01, 0.36], color: '#4B3122', rough: 0.6, collide: true },
        { name: '창가 낮은 벤치 쿠션', box: [a + e, m - 0.25 - 0.003, y0 + e, y1 - e, 0.355, 0.42], color: '#6E2219', rough: 0.85 },
        { name: '창가 낮은 벤치 곁탁자', box: [m - 0.25, m + 0.25, y0 + e, y1 - e, 0.355, 0.42], color: '#4B3122', rough: 0.6 },
        { name: '창가 낮은 벤치 쿠션', box: [m + 0.25 + 0.003, b - e, y0 + e, y1 - e, 0.355, 0.42], color: '#6E2219', rough: 0.85 },
      ] }).concat(CHAIRS),
    // 우리 벽 면에 1~2mm 로 붙은 뒷면(벽 속이라 보이지 않음)을 뺀다: 큐레이션 벽 북(벽 y 35.25) · 동(벽 x 23.76) · 월넛 선반(벽 y 27.33)
    cull: [{ id: 'N_WALL_FINISH', axis: 'v', sign: 1, from: 35.24 }, { id: 'E_WALL_FINISH', axis: 'u', sign: 1, from: 23.755 }, { id: 'WALNUT_SHELF', axis: 'v', sign: 1, from: 27.32 },
      ...['N_WALL_FINISH', 'E_WALL_FINISH', 'DELI_WALL_N', 'DELI_WALL_E', 'ENTRY_DOOR_FRAME'].flatMap((id) => [{ id, axis: 'u', sign: 1, from: 23.755 }, { id, axis: 'h', sign: 1, from: 3.475 }]), // 동쪽 벽(x 23.76) · 천장(3.48~3.5)에 닿은 끝면 · 윗면
      { id: 'SPECIALS_COLUMN', box: [15.585, 16.015, 27.435, 27.865, -0.1, 3.6] }],  // 기둥 (15.8, 27.65) 속(기둥 면에 붙은 안쪽 면)
    lightBudget: 12,
  }
})()
// 11차 주요 컷(10차 모델 컷 좌표를 그대로 옮김: eye = [x, y, h], look = [x, y, h])
;(() => {
  const E = window.EDIT; if (!E || !E.views) return
  const V = [
    { id: 'c_bar', name: '콘텐츠바', eye: [15.2, 18.6, 1.6], look: [8.8, 16.2, 1.3], fov: 68 },
    { id: 'c_barfront', name: '콘텐츠바 정면', eye: [9.6, 20.3, 1.55], look: [9.1, 16.0, 1.3], fov: 60 },
    { id: 'c_window', name: '창가', eye: [13.6, 13.2, 1.55], look: [9.75, 14.28, 1.3], fov: 66 },
    { id: 'c_entry', name: '들어서는 홀', eye: [18.6, 28.9, 1.55], look: [22.4, 30.16, 1.35], fov: 66 },
    { id: 'c_tables', name: '셰어 테이블', eye: [4.6, 26.5, 1.6], look: [9.6, 23.6, 0.8], fov: 66 },
    { id: 'c_curation', name: '큐레이션', eye: [22.6, 30.4, 1.55], look: [19.94, 33.39, 1.28], fov: 62 },
    { id: 'c_ext', name: '로비에서', eye: [24.56, 20.18, 1.55], look: [21.34, 22.54, 1.49], fov: 64 },
  ]
  const at = E.views.findIndex((v) => v.rcp || v.plan || v.bird)
  E.views.splice(at < 0 ? E.views.length : at, 0, ...V.filter((v) => !E.views.some((w) => w.id === v.id)))
})()

// 검수 12차: 우물 가운데 LED 선이 도면 300각 등(v 15.807 · 23.711 · 31.61)을 꿰뚫음 → 등 자리 끊기
// 검수 13차(사용자): 기구(300각 등 · 디퓨저 · 스프링클러)는 우물 윗판(3.80)에 붙고 메쉬(3.48)는 그 아래 바깥 면. 선 조명만 메쉬에 매단다
//   → LED 선을 우물 속(3.76~3.81)에서 메쉬 밑 3.45~3.472(메쉬와 8mm 띄움)로 내린다. 선이 등보다 33cm 아래라 비스듬히 보면 등을 가리므로 끊는 폭을 ±0.20 → ±0.30 으로 넓힌다
;(() => { const C = window.PL_INT && window.PL_INT.coffers; if (!C) return
  const SQ = [3.603, 6.203, 8.802, 11.405, 14.005, 12.18, 14.779, 17.379, 19.978], V = [15.807, 23.711, 31.61], G = 0.3
  for (const q of C) { if (!q.ledLines) continue; const out = []
    for (const s0 of q.ledLines) { const s = { ...s0, h0: 3.45, h1: 3.472 }; if (!V.some((v) => Math.abs(v - s.y) < 0.2)) { out.push(s); continue }
      let a = s.x0; for (const u of SQ.filter((u) => u > s.x0 && u < s.x1).sort((p, r) => p - r)) { if (u - G > a) out.push({ ...s, x0: a, x1: u - G }); a = u + G } if (a < s.x1) out.push({ ...s, x0: a }) }
    // 메쉬 밑으로 내린 선이 기둥(7.9, 15.8) P 관 다발 윗끝(x 7.28~8.52, y 15.14~16.46, h 3.41~3.47)을 지나므로 그 자리를 끊는다
    const BLK = [[7.2, 8.6, 15.0, 16.6]]
    q.ledLines = out.flatMap((s) => { const b = BLK.find((b) => s.y > b[2] && s.y < b[3] && s.x0 < b[1] && s.x1 > b[0]); if (!b) return [s]
      return [s.x0 < b[0] - 0.05 ? { ...s, x1: Math.min(s.x1, b[0]) } : null, s.x1 > b[1] + 0.05 ? { ...s, x0: Math.max(s.x0, b[1]) } : null].filter(Boolean) }) } })()