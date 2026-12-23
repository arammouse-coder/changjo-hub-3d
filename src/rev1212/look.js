// rev1212 — 룩 값은 이 파일 한 곳에만 둔다 (컷마다 따로 만지지 않는다)
export const LOOK = {
  exposure: 1.0,
  bloom: { strength: 0.2, radius: 0.5, threshold: 1.0, cut: 0.03 },
  // 무드(기본): 천장 판 조명을 낮추고 가구 조명이 분위기를 잡는다 / day: 천장 판을 켠 낮
  // fill = 채움 광원 배율 · glow / felt = 발광 재질 배율 · bg = 배경
  mood: { env: 0.2, hemi: 0.13, down: 0.24, panel: 0.06, lamp: 1.0, fill: 1, glow: 1, felt: 1, bg: 0x0d0e12 },
  day: { env: 0.5, hemi: 0.7, ground: 0xd8d2c8, down: 1.0, panel: 1.5, lamp: 0.5, fill: 2.0, glow: 0.65, felt: 0.5, bg: 0xdfe2e3 },
  // 전체 한눈 보기: 낮 기본 + 실내 발광은 켜 둠. B1 은 1F 동쪽 옆(틈 gap)에, 벽은 바닥 위 cut 에서 자른다
  overview: {
    env: 0.32, hemi: 0.3, down: 1.15, panel: 0.6, lamp: 0.4, fill: 0.8, glow: 0.7, felt: 0.5,
    bg: 0xe6e5e1, plate: 0xbfbeb9, plateTop: -0.34, margin: 1.6, gap: 3.0, cut: 2.6, sun: [150, 52],
  },
  eye: 1.5,
};
