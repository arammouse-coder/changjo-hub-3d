// 카툰라이브러리 계단(B1 ↔ 1F) — 두 층이 같이 쓰는 파일. f1.html · fb1.html 이 edit 앞에서 싣는다.
// 좌표 u = 남쪽+, v = 동쪽+ (m). 높이는 모두 절대 높이 H(1F 바닥 = 0, B1 바닥 = -5.40).
// 근거: 도면 A-445 평면도-1 · 2, A-446 단면도 ① ②, SKP 64_계단·승강기(= 1F 82_층별연결계단) 디딤판 높이 — 서로 맞음(±3cm).
//   줄기1 9R  B1 바닥 → +1.53  u 6.31 → 4.07 (-u 로 오름)  v 33.88~35.13
//   참1  +1.53  u -0.10~4.07  v 31.04~35.64 (ㄱ자, 줄기2 아래는 막힘)
//   줄기2 8R  +1.53 → +2.88  v 33.25 → 31.29 (-v)        u 2.29~3.54
//   참2  +2.88  u -0.10~4.07  v 27.54~31.29
//   줄기3 8R  +2.88 → +4.23  u 1.89 → 3.85 (+u)          v 28.05~29.30
//   참3  +4.23  u 3.85~7.90   v 27.54~35.64 (1F 보다 1.17 낮은 넓은 참)
//   줄기4 7R  +4.23 → +5.40 = 1F  u 5.77 → 7.60 (+u)     v 33.89~35.14
// 걷기: 엔진 step 훅(window.PL_WALK.move / frame)으로 계단 위에서는 발 높이를 따라가고, 셋째 줄기 가운데를 넘으면
//       껍데기(index_B1_1F.html)에 알려 같은 자리 · 방향으로 다른 층 iframe 을 띄운다(postMessage, pose 전달).
;(() => {
  const B = -5.4, EYE = 1.55, cl = (x) => Math.max(0, Math.min(1, x))
  // 걷는 면: r = [u0,u1,v0,v1], H(u,v) = 발 높이(절대). flight 는 참보다 먼저 고른다(겹치는 자리)
  const S = [
    { id: 'f1', flight: true, r: [4.07, 6.75, 33.88, 35.13], H: (u) => B + 1.53 * cl((6.31 - u) / 2.24) }, // 바닥 쪽 0.44 는 B1 바닥 높이(첫 챌판 앞에서 계단이 걷기를 넘겨받음)
    { id: 'f2', flight: true, r: [2.29, 3.54, 31.29, 33.25], H: (u, v) => B + 1.53 + (1.35 * (33.25 - v)) / 1.96 },
    { id: 'f3', flight: true, r: [1.89, 3.85, 28.05, 29.3], H: (u) => B + 2.88 + (1.35 * (u - 1.89)) / 1.96 },
    { id: 'f4', flight: true, r: [5.77, 7.95, 33.89, 35.14], H: (u) => B + 4.23 + 1.17 * cl((u - 5.77) / 1.83) }, // u 7.60~7.95 는 1F 바닥 높이
    { id: 'L1', r: [-0.1, 4.07, 31.04, 35.64], H: () => B + 1.53 },
    { id: 'L2', r: [-0.1, 4.07, 27.54, 31.29], H: () => B + 2.88 },
    { id: 'L3', r: [3.85, 7.9, 27.54, 35.64], H: () => B + 4.23 },
  ]
  const ZONE = [-0.6, 8.4, 27.2, 36.0] // 계단실(이 밖은 엔진이 그대로 걷는다)
  // 1F 바닥이 없는 보이드(줄기4 위 도착 띠 u 7.6~8.1 은 1F 바닥)
  const VOID = [-0.35, 7.6, 27.55, 35.42], ARRIVE = [7.6, 7.9, 33.79, 35.19] // 1F 슬래브 구멍(B: A-201 p5 슬래브 끝선 · SKP 난간선)
  const inR = (r, u, v, e = 0) => u >= r[0] - e && u <= r[1] + e && v >= r[2] - e && v <= r[3] + e
  // 층 바꾸기 문턱(셋째 줄기 위 발 높이, 되돌아 튀지 않게 0.2 차이): 1F → B1 은 H < -1.95, B1 → 1F 는 H > -1.75
  const DOWN = -1.95, UP = -1.75

  // 두 층에 똑같이 보이는 계단실 덧댐(절대 높이 → 그 층 h). edit 의 add 에 펼쳐 넣는다
  // ① 1F 높이 커튼월(보이드 쪽 동 · 북, SKP 실내 데이터에 없음) [A-201 p5 A-WIN, A-446 단면: 비전 0.03~3.02 · 트랜섬 3.02~3.22 · 스팬드럴 3.22~, 천장 3.5]
  // ② 1F 보이드 둘레 난간 HE-5 (H 1.30, 메탈메쉬 + SST 평철 윗대 + Ø38 손잡이 h0.85) [A-557 ③, A-541] — 줄기4 도착(u 7.60~7.90, v 33.89~35.14)은 연다
  // ③ 줄기4 양옆 1F 쪽 끝 HE-6 (H 0.85) v 33.79 · v 35.19 — 1F 바닥 위 부분만(경사 부분은 SKP 난간)
  const MESH = 'mesh'
  // 커튼월 한 면: 유리(얇은 판, 중심선) + 하부 · 트랜섬 · 스팬드럴(짙은 금속, 두께 그대로) + 멀리언(폭 0.065). top = 비전 유리 위 끝, tr = 트랜섬 높이, sp = 스팬드럴 위 끝
  const glassWall = (u0, u1, v0, v1, mull, alongU, { top = 3.02, tr = 0.2, sp = 5.4 } = {}) => {
    // 유리 끝: 그 끝에 멀리언이 있으면 멀리언 중심에서 1cm 앞에서 끊고(이웃 면 유리와 2cm 띄움, 멀리언이 가림), 없으면 옆 틀 · 이웃 멀리언 속으로 5mm 넣는다 [감리 K39]
    const ea = mull.some((m) => Math.abs(m - (alongU ? u0 : v0)) < 0.04) ? 0.01 : -0.005, eb = mull.some((m) => Math.abs(m - (alongU ? u1 : v1)) < 0.04) ? -0.01 : 0.005
    const o = [], g = (a, b) => (alongU ? [u0 + ea, u1 + eb, (v0 + v1) / 2 - 0.01, (v0 + v1) / 2 + 0.01, a, b] : [(u0 + u1) / 2 - 0.01, (u0 + u1) / 2 + 0.01, v0 + ea, v1 + eb, a, b])
    const n = Math.ceil((top - 0.03) / 0.9) // 1m 넘는 유리 상자는 빛 가림에 들어가므로 나눈다
    // 유리 끝은 하부 · 위 틀 속으로 1cm 넣는다(틀 면과 같은 평면에 두 장이 생기지 않게 [감리 K39]). 위에 틀이 없으면 그대로
    const gb = 0.025, gt = top + (tr > 0 || sp > top ? 0.01 : 0)
    for (let i = 0; i < n; i++) o.push({ type: 'box', id: '커튼월 유리', box: g(i ? 0.03 + ((top - 0.03) * i) / n : gb, i + 1 < n ? 0.03 + ((top - 0.03) * (i + 1)) / n : gt), mat: 'glass' })
    o.push({ type: 'box', id: '커튼월 하부', box: [u0, u1, v0, v1, 0, 0.03], mat: 'dark' })
    if (tr > 0) o.push({ type: 'box', id: '커튼월 트랜섬', box: [u0, u1, v0, v1, top, top + tr], mat: 'dark' })
    if (sp > top + tr) o.push({ type: 'box', id: '커튼월 스팬드럴', box: [u0, u1, v0, v1, top + tr, sp], mat: 'dark' })
    for (const m of mull) o.push({ type: 'box', id: '커튼월 멀리언', box: alongU ? [m - 0.033, m + 0.033, v0, v1, 0.03, top] : [u0, u1, m - 0.033, m + 0.033, 0.03, top], mat: 'dark' })
    return o
  }
  // 난간 한 변: 메쉬 판 + 윗대(평철) + 기둥(약 1m 간격) + 아래 철판, H>1 이면 걷는 쪽(side ±1, 0=없음)에 Ø38 손잡이 h 0.85
  // alongU: u 방향으로 뻗음(선 v = c), 아니면 v 방향(선 u = c). [a,b] = 뻗는 범위
  const rail = (a, b, c, H, alongU, side = 0) => {
    const o = [], n = Math.max(1, Math.round((b - a) / 1.0))
    // v 방향 난간은 윗대 · 철판 · 기둥을 3mm 올린다: 모서리에서 엇갈리는 u 방향 난간과 같은 높이 면이 겹치지 않게 [감리 K39]
    const dz = alongU ? 0 : 0.003, bx = (p, q, t, h0, h1, off = 0) => (alongU ? [p, q, c + off - t / 2, c + off + t / 2, h0 + dz, h1 + dz] : [c + off - t / 2, c + off + t / 2, p, q, h0 + dz, h1 + dz])
    o.push({ type: 'box', id: '난간 메쉬', box: bx(a + 0.002, b - 0.002, 0.008, 0.05, H - 0.04), mat: MESH }) // 메쉬 위아래 끝은 윗대 · 아래 철판 속으로 1cm. Q12: 양 끝 2mm 안쪽(끝면이 윗대 끝면과 한 평면이던 것, B1 (4.0, 35.14) 실측)
    o.push({ type: 'box', id: '난간 윗대', box: bx(a, b, 0.024, H - 0.05, H), mat: 'steel' })
    if (H > 1 && side) o.push({ type: 'box', id: '난간 손잡이', box: bx(a, b, 0.038, 0.831, 0.869, side * 0.07), mat: 'steel' })
    for (let i = 0; i <= n; i++) { const q = a + 0.045 + ((b - a - 0.09) * i) / n; o.push({ type: 'box', id: '난간 기둥', box: bx(q - 0.025, q + 0.025, 0.032, 0.003, H - 0.05), mat: 'steel' }) } // 끝 기둥은 4.5cm 안쪽(모서리 엇갈림 피함) // 기둥은 메쉬보다 양쪽 1.2cm 두껍게(면 겹침 없게)
    o.push({ type: 'box', id: '난간 하부 철판', box: bx(a, b, 0.024, -0.06, 0.06), mat: 'dark' }) // HE-5 상세(A-557 ③): 슬래브 위 PL-100×60 앵커 고정, 슬래브 옆으로 내려오지 않는다 [3차 4번]
    return o
  }
  // 계단 안 난간 HE-6(H 0.85, 메탈메쉬) [A-445 · A-446, A-557]: SKP 64 의 0.8m 유리 난간(glass 하부 · b_난간)을 지우고 같은 선에 넣는다
  // 선과 밑선 높이(절대)는 SKP 유리 면에서 잰 값. 경사 난간은 box 의 rise(긴 쪽 축 따라 높이가 바뀜, 엔진 A1)를 쓴다
  const shift = (o, d) => o.map((a) => ({ ...a, box: [a.box[0], a.box[1], a.box[2], a.box[3], a.box[4] + d, a.box[5] + d] }))
  const srail = (alongU, c, a, b, ha, hb, H = 0.85) => { // a < b, ha · hb = 그 끝의 밑선 높이
    const d = hb - ha, bx = (p, q, t, h0, h1) => (alongU ? [p, q, c - t / 2, c + t / 2, h0, h1] : [c - t / 2, c + t / 2, p, q, h0, h1]), o = []
    o.push({ type: 'box', id: '계단 난간 메쉬', box: bx(a, b, 0.008, ha + 0.02, ha + H - 0.04), mat: MESH, rise: d })
    o.push({ type: 'box', id: '계단 난간 윗대', box: bx(a, b, 0.05, ha + H - 0.05, ha + H), mat: 'steel', rise: d })
    o.push({ type: 'box', id: '계단 난간 아래대', box: bx(a, b, 0.03, ha, ha + 0.03), mat: 'steel', rise: d })
    const n = Math.max(1, Math.round((b - a) / 1.0))
    for (let i = 0; i <= n; i++) { const q = a + ((b - a) * i) / n, h = ha + (d * (q - a)) / (b - a); o.push({ type: 'box', id: '계단 난간 기둥', box: bx(q - 0.02, q + 0.02, 0.032, h - 0.05, h + H - 0.05), mat: 'steel' }) }
    return o
  }
  const STAIR_RAILS = () => [
    // 경사(줄기): 양옆
    ...srail(true, 33.88, 4.02, 6.34, -3.87, -5.26), ...srail(true, 35.14, 4.02, 6.34, -3.87, -5.26), // 줄기1
    ...srail(false, 2.3, 31.24, 33.29, -2.52, -3.72), ...srail(false, 3.53, 31.24, 33.29, -2.52, -3.72), // 줄기2 (SKP 옆판 면 u 2.289 · 3.55 에서 떼어 안쪽으로)
    ...srail(true, 28.06, 1.86, 3.9, -2.39, -1.17), ...srail(true, 29.31, 1.86, 3.9, -2.39, -1.17), // 줄기3
    ...srail(true, 33.885, 5.74, 7.6, -1.0, -1.0 + (1.17 / 1.83) * 1.86), ...srail(true, 35.13, 5.74, 7.6, -1.0, -1.0 + (1.17 / 1.83) * 1.86), // 줄기4 (북쪽 선은 SKP 줄눈 v 35.15 에서 떼어 35.13)
    // 수평(참 가장자리)
    // 참 가장자리 선은 SKP 줄눈(meji) · 벽 · 기둥 면과 같은 평면이 되지 않게 참 안쪽으로 2cm 들인다 [감리 K39]
    ...shift(rail(27.61, 31.22, -0.055, 0.85, false), -2.52), ...shift(rail(31.11, 35.57, -0.055, 0.85, false), -3.87), // 북 u -0.05
    ...shift(rail(-0.05, 4.0, 35.57, 0.85, true), -3.87), ...shift(rail(-0.05, 4.0, 31.105, 0.85, true), -3.87), // 참1 동 · 남(남쪽 선은 원본 벽 면 v31.127 에서 6mm 떼어 31.105)
    ...shift(rail(-0.05, 2.29, 31.22, 0.85, true), -2.52), ...shift(rail(3.54, 4.0, 31.22, 0.85, true), -2.52), // 참2 동(줄기2 자리 열림)
    ...shift(rail(-0.05, 4.0, 27.61, 0.85, true), -2.52), // 참2 서
    ...shift(rail(27.61, 31.22, 4.0, 0.85, false), -2.52), ...shift(rail(31.11, 33.88, 4.0, 0.85, false), -3.87), ...shift(rail(35.14, 35.57, 4.0, 0.85, false), -3.87),
    ...shift(rail(27.54, 28.05, 3.9, 0.865, false), -1.17), ...shift(rail(29.31, 35.4, 3.9, 0.865, false), -1.17), // 윗대가 SKP 면(-0.32)과 겹치지 않게 1.5cm 높임 // 참3 북(줄기3 자리 열림)
  ]
  // 지울 SKP 계단 유리 난간(그 층 h 로 바꿔 edit 의 remove 에 넣는다)
  const COL4 = [[29.478, 29.724], [31.077, 31.324], [33.028, 33.274]] // u 3.828~4.074 기둥 마감 v 범위
  const REMOVE = (F0) => [{ id: '계단 SKP 유리 난간 → HE-6', box: [-0.3, 7.7, 27.3, 35.8, -5.6 - F0, 0.2 - F0], mat: /glass 하부|원본_b_난간/ },
    // u 4.0 선 B1 기둥(□150 · 마감 □240)이 참3(-1.17) 위로 -0.32 까지 솟은 토막: 옆면 삼각형이 B1 바닥~-0.32 로 길어 통째로 지우고, 참3 바닥 밑(-1.175)까지만 COL4 상자로 다시 세운다 [r10, 총괄]
    ...COL4.map(([v0, v1]) => ({ id: '참3 위 B1 기둥 토막', box: [3.8, 4.1, v0 - 0.03, v1 + 0.03, -5.5 - F0, -0.3 - F0], mat: /벽체_(통합|윗면)/ })),
    { id: '참3 위 SKP 줄눈 막대(기둥 토막 옆)', box: [3.85, 3.95, 29.3, 33.5, -1.1 - F0, -0.3 - F0], mat: /meji/ }]
  const parts = () => [
    ...STAIR_RAILS(),
    // ① 동쪽(보이드 쪽) v 35.90~36.10, u -0.65~7.85 / 북쪽 u -0.65~-0.45, v 27.10~36.10 (멀리언 B 측정 A-201 p5)
    // 12-17 1F 3안 핀 3번: 트랜섬 3.02~3.22 + 스팬드럴로 머리 띠가 두껍게 보임 → 원래 공간(SKP 외벽: 유리가 천장 3.5 까지)처럼 유리를 천장까지 올리고 트랜섬 띠는 없앤다(스팬드럴은 천장 위에만)
    ...glassWall(-0.65, 7.85, 35.9, 36.1, [-0.55, 1.68, 3.9, 5.88, 7.85], true, { top: 3.5, tr: 0 }),
    ...glassWall(-0.65, -0.45, 27.1, 35.9, [27.1, 29.07, 31.05, 33.57], false, { top: 3.5, tr: 0 }),
    // ② HE-5: 남 u 7.66 (v 27.55~33.79) · 서 v 27.60 (u -0.35~7.66) · 동 v 35.42 (u -0.22~3.90)
    ...rail(27.6, 33.79, 7.66, 1.3, false, 1),
    ...rail(-0.22, 7.69, 27.6, 1.3, true, -1),
    // (지움) 북 u -0.22 HE-5: 도면(A-201 p5 · A-446 ①)에 없다. 그쪽은 거더와 커튼월이 막는다 [3차 6번, B]
    ...rail(-0.19, 3.9, 35.42, 1.3, true, 1),
    // ④ 보이드 둘레 철골보(SKP 51_구조보 숨김 대신, 도장 백색) [3차 4·5번, B: A-201 p4·p5 S-STL-GIR]. 테두리 보는 윗면을 1F 받침 판(-0.03~0) 속 -0.02 까지 올려 틈 없이 잇는다
    // B1 기둥 · 벽 윗면(-0.32, 검정 윗면 판)은 보 속에 묻힌다
    { type: 'box', id: '보이드 보(북 거더)', box: [-0.34, 0.3, 27.3, 35.7, -0.42, -0.02], mat: 'wall', nosep: true },
    { type: 'box', id: '보이드 보(남)', box: [0.3, 7.45, 27.3, 27.8, -0.42, -0.02], mat: 'wall', nosep: true },
    { type: 'box', id: '보이드 보(동)', box: [7.45, 8.02, 27.3, 33.75, -0.42, -0.02], mat: 'wall', nosep: true },
    { type: 'box', id: '보이드 보(서 거더)', box: [0.3, 7.595, 35.4, 35.7, -0.42, -0.02], mat: 'wall', nosep: true }, // 끝은 바닥 띠 끝면(u 7.60)에서 5mm 뗌 [r11]
    { type: 'box', id: '보이드 보(기둥 위)', box: [0.3, 2.0, 31.1, 31.3, -0.42, -0.12], mat: 'wall', nosep: true },
    ...COL4.map(([v0, v1]) => ({ type: 'box', id: '참3 밑 B1 기둥', box: [3.828, 4.074, v0, v1, -5.45, -1.175], mat: 'wall', nosep: true })),
    // ③ 줄기4 양옆이 1F 바닥에 닿는 끝(u 7.60~7.85 · 8.12)
    ...rail(7.61, 7.85, 33.79, 0.85, true),
    ...rail(7.6, 8.12, 35.19, 0.85, true),
  ]
  // 1F 걷기 막는 선(난간, 줄기4 도착 u 7.60~7.90 · v 33.79~35.19 만 열림)
  // 1F 걷기 막는 선(난간, 줄기4 도착 u 7.60~7.90 · v 33.79~35.19 만 열림). 줄기4 북쪽 v 35.19~35.42 의 좁은 틈도 막는다
  const BLOCK = [[[7.85, 33.79], [7.66, 33.79], [7.66, 27.6], [-0.22, 27.6], [-0.22, 35.42], [7.6, 35.42], [7.6, 35.19], [8.12, 35.19]]]
  window.PL_STAIR = { surfaces: S, block: BLOCK, cw: glassWall, rail, remove: REMOVE, add:(F0) => parts().map((a) => ({ ...a, box: [a.box[0], a.box[1], a.box[2], a.box[3], a.box[4] - F0, a.box[5] - F0] })) }

  const me = (document.querySelector('script[data-floor]') || {}).dataset?.floor || ''
  let P = null, F0 = 0, foot = null, cur = null, grids = null, sent = 0, near = false, handed = false
  const pageFloor = (u, v) => (F0 > -1 ? !inR(VOID, u, v) || inR(ARRIVE, u, v) : true) // 1F: 보이드 밖, B1: 어디나(벽은 엔진 격자)
  // 면마다 장애물 격자: 그 면 발 높이 +0.25 ~ +1.75 사이를 지나는 삼각형(난간 · 벽 · 위층 계단 밑면)을 0.05 칸에 찍는다
  const CS = 0.05
  const build = () => {
    const T = P.THREE, ms = []
    P.scene.updateMatrixWorld(true)
    P.scene.traverse((o) => { if (!o.isMesh || o.isInstancedMesh) return; for (let q = o; q; q = q.parent) if (!q.visible) return; ms.push(o) })
    grids = new Map()
    for (const s of S) {
      const [u0, u1, v0, v1] = s.r, x0 = u0 - 0.3, z0 = -(v1 + 0.3), nx = Math.ceil((u1 - u0 + 0.6) / CS), nz = Math.ceil((v1 - v0 + 0.6) / CS)
      grids.set(s, { x0, z0, nx, nz, g: new Uint8Array(nx * nz) })
    }
    const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3()
    for (const m of ms) {
      const pos = m.geometry.attributes.position, idx = m.geometry.index, n = idx ? idx.count : pos.count, W = m.matrixWorld
      if (!pos) continue
      for (let t = 0; t < n; t += 3) {
        const ia = idx ? idx.getX(t) : t, ib = idx ? idx.getX(t + 1) : t + 1, ic = idx ? idx.getX(t + 2) : t + 2
        a.fromBufferAttribute(pos, ia).applyMatrix4(W); b.fromBufferAttribute(pos, ib).applyMatrix4(W); c.fromBufferAttribute(pos, ic).applyMatrix4(W)
        const xmin = Math.min(a.x, b.x, c.x), xmax = Math.max(a.x, b.x, c.x), vmin = -Math.max(a.z, b.z, c.z), vmax = -Math.min(a.z, b.z, c.z), ymin = Math.min(a.y, b.y, c.y), ymax = Math.max(a.y, b.y, c.y)
        if (xmax < ZONE[0] - 0.5 || xmin > ZONE[1] + 0.5 || vmax < ZONE[2] - 0.5 || vmin > ZONE[3] + 0.5 || ymax < B + 0.2 || ymin > 1.8) continue
        const e = Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)), k = Math.min(400, Math.max(1, Math.ceil(e / 0.03)))
        for (const s of S) {
          const G = grids.get(s), [u0, u1, v0, v1] = s.r
          if (xmax < u0 - 0.3 || xmin > u1 + 0.3 || vmax < v0 - 0.3 || vmin > v1 + 0.3) continue
          const hlo = Math.min(s.H(u0, v0), s.H(u1, v1), s.H(u0, v1), s.H(u1, v0)), hhi = Math.max(s.H(u0, v0), s.H(u1, v1), s.H(u0, v1), s.H(u1, v0))
          if (ymax < hlo + 0.25 || ymin > hhi + 1.75) continue
          for (let i = 0; i <= k; i++) for (let j = 0; j <= k - i; j++) {
            const r = i / k, q = j / k, x = a.x + (b.x - a.x) * r + (c.x - a.x) * q, y = a.y + (b.y - a.y) * r + (c.y - a.y) * q, z = a.z + (b.z - a.z) * r + (c.z - a.z) * q
            const u = Math.min(u1, Math.max(u0, x)), v = Math.min(v1, Math.max(v0, -z)), h = s.H(u, v)
            if (y < h + 0.25 || y > h + 1.75) continue
            const gx = Math.floor((x - G.x0) / CS), gz = Math.floor((z - G.z0) / CS)
            if (gx >= 0 && gz >= 0 && gx < G.nx && gz < G.nz) G.g[gz * G.nx + gx] = 1
          }
        }
      }
    }
  }
  const blocked = (s, x, z) => { const G = grids.get(s); for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { if (i * i + j * j > 5) continue; const gx = Math.floor((x + i * 0.1 - G.x0) / CS), gz = Math.floor((z + j * 0.1 - G.z0) / CS); if (gx >= 0 && gz >= 0 && gx < G.nx && gz < G.nz && G.g[gz * G.nx + gx]) return true } return false }
  // (u,v) 로 갈 때 디딜 면: 계단 줄기 → 참 → 층 바닥 순, 지금 발 높이와 0.3 안
  const pick = (u, v, f) => {
    for (const pass of [true, false]) for (const s of S) if (!!s.flight === pass && inR(s.r, u, v)) { const h = s.H(u, v); if (Math.abs(h - f) <= 0.3) return { s, h } }
    if (pageFloor(u, v) && Math.abs(F0 - f) <= 0.3) return { s: null, h: F0 }
    return null
  }
  const sync = (p) => { const u = p.x, v = -p.z, f = p.y - EYE; if (foot !== null && Math.abs(f - foot) < 0.005) return; foot = f; const k = pick(u, v, f); cur = k ? k.s : null; if (k) foot = k.h }
  window.PL_WALK = {
    move(p, dx, dz, hit) {
      if (!P) return false
      sync(p)
      const u = p.x, v = -p.z
      if (!cur && !inR(ZONE, u + dx, -(p.z + dz)) && !inR(ZONE, u, v)) return false // 계단실 밖: 엔진 그대로
      if (!grids) build()
      const step1 = (x, z) => {
        const k = pick(x, -z, foot)
        if (!k) return false
        if (!k.s) { if (!cur) return 'engine'; if (hit(x, z)) return false } // 계단에서 층 바닥으로 나갈 때는 엔진 격자로 본다
        else if (blocked(k.s, x, z)) return false
        p.x = x; p.z = z; cur = k.s; foot = k.h; return true
      }
      if (!cur) { const k = pick(p.x + dx, -(p.z + dz), foot); if (!k) return !pageFloor(p.x + dx, -(p.z + dz)); if (!k.s) return false } // 층 바닥에서 층 바닥으로: 엔진 그대로 / 1F 보이드 쪽으로는 막는다
      step1(p.x + dx, p.z); step1(p.x, p.z + dz)
      p.y = foot + EYE
      return true
    },
    frame(p) {
      if (!P || handed) return
      sync(p)
      const pr = parent !== window, u = p.x, v = -p.z
      if (!pr || !me) return
      if (!near && cur) { near = true; parent.postMessage({ pl: 'near', floor: me === '1f' ? 'b1' : '1f' }, '*') } // 계단에 들어서면 다른 층을 미리 싣는다
      const to = me === '1f' && cur && foot < DOWN ? 'b1' : me === 'b1' && cur && foot > UP ? '1f' : null
      const now = performance.now()
      if (to && now - sent > 120) { sent = now; const [yaw, pitch] = P.look(); parent.postMessage({ pl: 'stair', floor: to, u, v, yaw, pitch, H: p.y, keys: [...(P.keys || [])] }, '*') }
    },
  }
  addEventListener('pl-ready', () => {
    P = window.__pl; F0 = P.F0; if (parent !== window) parent.postMessage({ pl: 'ready', floor: me }, '*')
    setTimeout(() => { if (!grids) build() }, 800) // 계단 장애물 격자를 미리 만든다(계단에 처음 들어설 때 끊기지 않게)
  })
  // 껍데기가 넘겨준 자리 · 방향으로 선다
  addEventListener('message', (e) => {
    const d = e.data; if (e.source !== parent || !d) return
    if (d.pl === 'show') { handed = !d.on; if (!d.on) near = false }
    if (d.pl !== 'pose' || !P) return
    P.setPose(d.u, d.v, d.yaw, d.pitch, d.H); P.cam.position.y = d.H; foot = null; handed = false; sync(P.cam.position)
    if (P.keys && Array.isArray(d.keys)) for (const k of d.keys) P.keys.add(k) // 누르고 있던 걷기 키를 이어받는다(뗄 때 keyup 은 이 층이 받는다)
    try { P.draw && P.draw() } catch (er) {} // 숨긴 채로 새 자리를 먼저 한 번 그린 뒤 껍데기가 보이게 한다(빈 화면 · 옛 자리 번쩍임 없음)
    parent.postMessage({ pl: 'posed', floor: me }, '*')
  })
})()
