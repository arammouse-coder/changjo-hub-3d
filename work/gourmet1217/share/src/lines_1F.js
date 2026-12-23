// 12-18 사용자 천장 스케치(A-705 위 빨간 선): 라이브러리 600각 사각등(TYPE B) 빼고 흡음 천장 사이 매입 마그네틱 라인조명으로
// 선 위치 = 스케치 픽셀 실측(37.8 px/m). 위쪽 우물 바깥 테의 아래 · 오른쪽 줄만 스프링클러를 비켜 0.22 · 0.25 m 옮김
// 다운라이트 · 300각(우물 속) · 디퓨저 · 스프링클러 · 비상등은 도면 그대로 두고, 선이 닿는 곳은 선을 끊는다(gap)
(() => {
  const L = window.LIGHTS, inLib = (i) => i.u > 0 && i.u < 23.6 && i.v > 11.4 && i.v < 36
  const n0 = L.items.length
  const inLobby = (i) => i.u > 23.9 && i.u < 33.7 && i.v > 27.1 && i.v < 35.4 // 12-18 2차: 라이브러리 입구 로비(c5) 사각등도 삭제 → 플루트 라인조명(deco_1F_v3 ②)
  L.items = L.items.filter((i) => !((i.k === 'panel' && inLib(i)) || ((i.k === 'panel' || i.k === 'square') && inLobby(i))))
  const removed = n0 - L.items.length

  const seg = [] // [u0, u1, v0, v1, 이름]
  // 아래쪽 두 우물 양옆 긴 줄(스케치 A–D)
  for (const [v, nm] of [[26.82, 'A'], [20.68, 'B'], [18.18, 'C'], [12.31, 'D']]) seg.push([1.3, 15.3, v, v, '긴 줄 ' + nm])
  // 우물 테: 개구 바깥 0.1 m
  const ring = (u0, u1, v0, v1, nm, e = 0) => {
    seg.push([u0 - e, u1 + e, v0 - e, v0 - e, nm + ' 서'], [u0 - e, u1 + e, v1 + e, v1 + e, nm + ' 동'],
      [u0 - e, u0 - e, v0 - e, v1 + e, nm + ' 북'], [u1 + e, u1 + e, v0 - e, v1 + e, nm + ' 남'])
  }
  ring(2.3, 15.3, 14.14, 17.48, '우물1 테', 0.1)
  ring(2.3, 15.3, 22.03, 25.38, '우물2 테', 0.1)
  ring(10.43, 21.73, 29.93, 33.28, '우물3 테', 0.1)
  ring(9.56, 22.6, 28.45, 34.81, '우물3 바깥 테')

  // 기구와 닿는 곳은 끊기: 기구 반지름 + 선 반폭(0.025) + 여유 0.06 안이면 그 구간을 뺀다
  const R = { down: 0.075, sprinkler: 0.05, emergency: 0.05, diffuser: 0.24, square: 0.15, highbay: 0.15, panel: 0.3 }
  const fx = L.items.filter((i) => inLib(i) && R[i.k])
  const out = [], gaps = []
  for (const [u0, u1, v0, v1, nm] of seg) {
    const alongU = u1 - u0 >= v1 - v0, a0 = alongU ? u0 : v0, a1 = alongU ? u1 : v1, c = alongU ? v0 : u0
    const cut = []
    for (const f of fx) {
      const p = alongU ? f.u : f.v, q = alongU ? f.v : f.u, r = R[f.k] + 0.025 + 0.06
      if (p < a0 - r || p > a1 + r || Math.abs(q - c) >= r) continue
      const h = Math.sqrt(r * r - (q - c) * (q - c)); cut.push([p - h, p + h]); gaps.push(nm + ' ← ' + f.k + ' (' + f.u + ', ' + f.v + ')')
    }
    cut.sort((x, y) => x[0] - y[0])
    let s = a0
    for (const [g0, g1] of cut) { if (g0 - s > 0.1) out.push(alongU ? [s, g0, c, c, nm] : [c, c, s, g0, nm]); s = Math.max(s, g1) }
    if (a1 - s > 0.1) out.push(alongU ? [s, a1, c, c, nm] : [c, c, s, a1, nm])
  }
  L.lines = out
  window.__lines1218 = { removedPanels: removed, segments: out.length, gaps, metres: +out.reduce((t, [a, b, c, d]) => t + (b - a) + (d - c), 0).toFixed(1) }
})()
