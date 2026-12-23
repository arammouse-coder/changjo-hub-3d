// 1F 컬처고멧 3안 「오렌지레드 + 헤어라인 스틸」 — f1_v3.html 이 int_1F.js 다음에 싣는다. 공용 파일(int_1F · interior_1F · edit_1F · lights_1F · 엔진)은 고치지 않는다.
// 기준: docs/1F_3안_가이드요약.md(261216 디자인 가이드) + docs/1F_3안_레퍼런스.md(B) + docs/1F_3안_검수.md(C 필수 1~7)
// 좌표(m): 모델 x = u, y = v, h = 바닥에서 높이. three = (u, F0 + h, -v)
// 1안 가구(PL_INT 아이템 전부 + int_1F CFG.add 창가 벤치 · 의자)는 뺀다. 우물(속 · 메쉬 · LED 선) · 천장 설비 · 벽 · 기둥 · 유리(도면 REV-5)는 그대로
// 새 물건은 모두 엔진 준비 뒤(POST) 메시로 짓는다: 곡면 · 관 · 책이 많아 상자(E.add)보다 이쪽이 맞다. 빛은 이웃 면(바닥 · 벽)의 irr 를 가져다 쓴다(2안과 같은 식)
// 같은 평면 겹침 방지 규칙: 서로 겹치는 부품은 보이는 면을 2~5mm 어긋나게 둔다(들임 · 내밂 · 묻힘). 바닥에 닿는 밑면은 -0.005 아래(바닥 속)
;(() => {
  const E = window.EDIT, CFG = window.PL_INT_CFG, PI = window.PL_INT
  if (!E || !CFG) return
  // ── 1안 가구 전부 빼기(바닥 · 천장 평판은 엔진이 원래 버림). 우물 · 메쉬 · LED 선은 PI.coffers / meshCeil 이라 그대로 남는다
  const KEEP = ['FLOOR', 'CEIL_PANELS']
  CFG.clear = [...(CFG.clear || []), ...((PI && PI.items) || []).map((it) => it.id).filter((id) => !KEEP.includes(id)).map((id) => ({ op: 'remove', id }))]
  CFG.add = [] // 1안 창가 낮은 벤치 · 13차 의자

  const RG = CFG.redGain ?? 0.45
  const s2l = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)), l2s = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055)
  const dim = (hex, k) => '#' + [1, 3, 5].map((i) => Math.round(255 * Math.min(1, l2s(s2l(parseInt(hex.substr(i, 2), 16) / 255) * k))).toString(16).padStart(2, '0')).join('')
  // 팔레트(docs/1F_3안.md)
  const OR = '#DA4A1C', STS = '#B9BDC1', MIR = '#DCDFE2', INK = '#24262A', CRM = '#F4EAD5', BIR = '#D9C4A0', RUG = '#A53C1A', CCRM = '#EDE3D0', SPN = '#3A3C40'
  const ORr = dim(OR, RG * 0.8), RUGr = dim(RUG, RG * 0.4) // 러그는 그림자톤(메인 레드보다 실제로 어둡게)
  // ── 우물 메쉬 · 메쉬 테 → 헤어라인 스틸(세 곳 모두, 3안에서만 덮어씀. int_1F.js 는 그대로). 층위 · 구멍 · 피치 · LED 선은 그대로
  // 사용자 핀 4–6(3차): 세 우물 모두 메쉬 · 라인 조명을 빼고 일반 우물천장(흰 천장 마감)으로. 띠는 영역 1 · 3 만. 우물 속 설비는 도면대로 그대로
  if (PI) PI.meshCeil = []; CFG.meshCeil = []
  // 5차(핀 u9.67 v23.79): 우물 속 재질이 주변 천장과 달랐다(엔진이 coffers 목록의 우물 속 면에 별도 재질을 입힘). coffers 목록을 비워 엔진이 우물 속을 건드리지 않게 → 우물 단(3.8)은 edit_1F 천장 형상 그대로, 재질은 주변 천장과 같음. LED 선도 이때 안 생긴다
  if (PI) PI.coffers = []; CFG.coffers = []

  // ── 구역 · 시점
  window.PL_ZONES = window.PL_ZONES || {}
  window.PL_ZONES['1F'] = [...(window.PL_ZONES['1F'] || []),
    ['3안 ① 파사드 벽', [15.6, 23.76, 34.9, 35.25]], ['3안 ② 스틸 벽 · 보울 진열단', [23.2, 23.76, 27.85, 35.23]], ['3안 ③ 매거진 월', [9.15, 15.15, 34.08, 35.95]],
    ['3안 ④ 디지털 열람', [11.3, 20.9, 30.3, 32.95]], ['3안 ⑤ 양방향 다이너 바', [3.4, 12.4, 14.3, 17.3]], ['3안 ⑥ 창가 벤치', [0.25, 15.55, 11.48, 11.93]],
    ['3안 ⑦ 낮은 서가', [3.15, 13.15, 19.39, 20.11]], ['3안 ⑧ 보관 서가 5열', [4.3, 13.8, 21.3, 25.95]], ['3안 ⑨ 창가 라운지 칸 서', [-0.45, 1.9, 13.2, 26.77]], ['3안 ⑨ 창가 라운지 칸 동', [15.4, 17.9, 13.2, 26.77]]]
  if (E.views) {
    const keep = E.views.filter((v) => v.rcp || v.plan || v.bird || v.id === 'entry')
    E.views.length = 0
    E.views.push(
      { id: 'v3_all', name: '3안 전체', eye: [17.2, 12.4, 2.2], look: [6.0, 22.0, 0.9], fov: 74 },
      { id: 'v3_bar', name: '⑤ 다이너 바', eye: [9.6, 12.6, 0.95], look: [7.4, 16.6, 1.85], fov: 84 },
      { id: 'v3_stack', name: '⑧ 서가 5열', eye: [15.0, 20.6, 1.5], look: [5.0, 23.5, 0.9], fov: 70 },
      { id: 'v3_digital', name: '④ 디지털 열람', eye: [23.3, 30.0, 1.7], look: [13.0, 32.0, 0.8], fov: 66 },
      { id: 'v3_facade', name: '① 파사드 · ② 스틸 벽', eye: [17.0, 29.6, 1.6], look: [21.5, 35.0, 1.6], fov: 74 },
      { id: 'v3_show', name: '쇼케이스 월', eye: [20.5, 33.0, 1.55], look: [11.5, 35.2, 1.35], fov: 72 },
      { id: 'v3_entry', name: '입구', eye: [28.0, 30.4, 1.6], look: [24.0, 30.5, 1.45], fov: 74 },
      { id: 'v3_mag', name: '③ 매거진 월', eye: [12.0, 30.2, 1.6], look: [12.2, 34.6, 1.3], fov: 70 },
      { id: 'v3_window', name: '⑥ 창가', eye: [15.2, 13.2, 1.6], look: [4.0, 12.3, 1.0], fov: 68 },
      { id: 'v3_lounge', name: '⑨ 라운지 칸', eye: [15.4, 27.3, 1.45], look: [17.8, 21.5, 0.65], fov: 72 },
      ...keep)
    E.views.push({ id: 'iso3', name: '3안 조감', bird: true, center: [12, 23], eye: [-12, 46, 30], fit: [[-0.7, 11], [24, 11], [24, 35.5], [-0.7, 35.5]], fill: 0.95 })
  }

  // ═════════ 후처리(엔진 준비 뒤) ═════════
  const POST = (P) => {
    const T = P.THREE, F0 = P.F0, root = new T.Group(); root.name = '3안 오렌지레드 + 스틸'
    { const rm = []; P.G.ceiling.traverse((o) => { if (o.name === '우물 LED 선') rm.push(o) }); for (const o of rm) o.removeFromParent() } // 우물 라인 조명 빼기(3차)
    { let top = P.G.add; while (top.parent) top = top.parent; const rm = [], bb = new T.Box3() // 22차 핀 8: 북측 유리 앞 서쪽 난간(필요 없음) 삭제
      top.traverse((o) => { const nm = (o.parent && o.parent.name) || ''; if (!o.isMesh || !/^난간/.test(nm + (o.name || ''))) return; bb.setFromObject(o); const v0 = -bb.max.z, v1 = -bb.min.z; if (bb.max.x < 4.0 && bb.min.x > -0.4 && v0 > 35.3 && v1 < 35.55) rm.push(o) })
      for (const o of rm) o.removeFromParent() }
    const glow = (hex, k = 1.3) => new T.MeshBasicMaterial({ color: new T.Color(hex).multiplyScalar(k) })
    const mkMat = (hex, rough = 0.8, metal = 0, vc = false) => { const m = new T.MeshStandardMaterial({ color: new T.Color(vc ? '#ffffff' : hex), roughness: rough, metalness: metal * 0.4, vertexColors: vc })
      m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 irr;varying vec3 vIrr;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvIrr=irr;')
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vIrr;').replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\niblIrradiance = vIrr; { float k=min(1.,dot(vIrr,vec3(.2126,.7152,.0722))); radiance *= max(k,.5*metalnessFactor); }') }
      m.customProgramCacheKey = () => 'v3-irr' + (vc ? 'vc' : ''); return m }
    // 빛 풀: 엔진이 계산한 바닥 · 벽 · 천장 면의 irr
    const pool = new Map(), PC = 0.5, pk = (x, z) => Math.floor(x / PC) * 100003 + Math.floor(z / PC)
    const IN = (x, z) => x >= -1.5 && x <= 25 && -z >= 10.5 && -z <= 36.6
    { const v = new T.Vector3(), nv = new T.Vector3(), nm = new T.Matrix3(), bb = new T.Box3()
      for (const G of [P.G.add, P.G.ceiling]) G.traverse((m) => { if (!m.isMesh || m.userData.post) return; const ir = m.geometry.attributes.irr, ps = m.geometry.attributes.position, ns = m.geometry.attributes.normal; if (!ir || !ps || !ns) return
        if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); bb.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld); if (bb.max.x < -1.5 || bb.min.x > 25 || -bb.min.z < 10.5 || -bb.max.z > 36.6 || bb.min.y > F0 + 3.9) return
        nm.getNormalMatrix(m.matrixWorld)
        for (let i = 0; i < ps.count; i++) { v.fromBufferAttribute(ps, i).applyMatrix4(m.matrixWorld); if (!IN(v.x, v.z)) continue; nv.fromBufferAttribute(ns, i).applyMatrix3(nm).normalize(); const k = pk(v.x, v.z); let L = pool.get(k); if (!L) pool.set(k, (L = [])); L.push(v.x, v.y, v.z, nv.x, nv.y, nv.z, ir.getX(i), ir.getY(i), ir.getZ(i)) } }) }
    const setIrr = (m) => { const geo = m.geometry, ps = geo.attributes.position, ns = geo.attributes.normal, I = new Float32Array(ps.count * 3), v = new T.Vector3(), nv = new T.Vector3(), nm = new T.Matrix3().getNormalMatrix(m.matrixWorld)
      for (let i = 0; i < ps.count; i++) { v.fromBufferAttribute(ps, i).applyMatrix4(m.matrixWorld); nv.fromBufferAttribute(ns, i).applyMatrix3(nm).normalize(); let best = 1e9, r = 0.8, gg = 0.8, bl = 0.8, sw = 0, sr = 0, sg2 = 0, sb = 0
        const cx = Math.floor(v.x / PC), cz = Math.floor(v.z / PC)
        for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) { const L = pool.get((cx + di) * 100003 + cz + dj); if (!L) continue
          for (let q = 0; q < L.length; q += 9) { const dx = L[q] - v.x, dy = L[q + 1] - v.y, dz = L[q + 2] - v.z, dt = L[q + 3] * nv.x + L[q + 4] * nv.y + L[q + 5] * nv.z, d2 = dx * dx + dy * dy + dz * dz, sc = d2 + 0.35 * (1 - dt); if (sc < best) { best = sc; r = L[q + 6]; gg = L[q + 7]; bl = L[q + 8] }
            if (dt > 0.6) { const w = Math.exp(-d2 / 0.12) * dt * dt; sw += w; sr += w * L[q + 6]; sg2 += w * L[q + 7]; sb += w * L[q + 8] } } }
        if (sw > 0.05) { r = sr / sw; gg = sg2 / sw; bl = sb / sw }
        I[i * 3] = r; I[i * 3 + 1] = gg; I[i * 3 + 2] = bl }
      geo.setAttribute('irr', new T.BufferAttribute(I, 3)) }
    const sol = new T.Group(), lt = new T.Group(); root.add(sol, lt)
    const put = (geo, mat, name) => { const m = new T.Mesh(geo, mat); m.name = name; m.userData.post = 1; m.position.y = F0; sol.add(m); m.updateMatrixWorld(true); setIrr(m); return m }
    const lit = (geo, mat, name) => { const m = new T.Mesh(geo, mat); m.name = name; m.position.y = F0; lt.add(m); return m }
    const M4 = (u, h, v, ry = 0, rx = 0, rz = 0) => new T.Matrix4().compose(new T.Vector3(u, h, -v), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), new T.Vector3(1, 1, 1))
    const merge = (parts) => { let n = 0; const gs = parts.map(([g, M, c]) => { const q = (g.index ? g.toNonIndexed() : g.clone()).applyMatrix4(M); n += q.attributes.position.count; return [q, c] })
      const P3 = new Float32Array(n * 3), N3 = new Float32Array(n * 3), C3 = new Float32Array(n * 3), cc = new T.Color(); let o = 0
      for (const [q, c] of gs) { const p = q.attributes.position.array, nn = q.attributes.normal.array; cc.set(c || '#ffffff'); P3.set(p, o * 3); N3.set(nn, o * 3); const cnt = p.length / 3; for (let i = 0; i < cnt; i++) { C3[(o + i) * 3] = cc.r; C3[(o + i) * 3 + 1] = cc.g; C3[(o + i) * 3 + 2] = cc.b } o += cnt }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P3, 3)); g.setAttribute('normal', new T.BufferAttribute(N3, 3)); if (parts.some((p) => p[2])) g.setAttribute('color', new T.BufferAttribute(C3, 3)); return g }
    const BOXG = (u0, u1, v0, v1, h0, h1) => [new T.BoxGeometry(u1 - u0, h1 - h0, v1 - v0), M4((u0 + u1) / 2, (h0 + h1) / 2, (v0 + v1) / 2)]
    const CYL = (u, v, r, h0, h1, n = 14, open = false) => [new T.CylinderGeometry(r, r, h1 - h0, n, 1, open), M4(u, (h0 + h1) / 2, v)]
    const CYLU = (u0, u1, v, h, r, n = 12) => [new T.CylinderGeometry(r, r, u1 - u0, n).rotateZ(Math.PI / 2), M4((u0 + u1) / 2, h, v)] // u 축 관
    const CYLV = (v0, v1, u, h, r, n = 12) => [new T.CylinderGeometry(r, r, v1 - v0, n).rotateX(Math.PI / 2), M4(u, h, (v0 + v1) / 2)] // v 축 관
    const ARC = (cu, cv, h, R, r, a0, a1, n = 24) => [new T.TorusGeometry(R, r, 8, n, a1 - a0).rotateX(-Math.PI / 2).rotateY(a0), M4(cu, h, cv)] // 바닥 평면 호 관
    const plan = (outer, holes, h0, h1) => { const s = new T.Shape(outer.map(([u, v]) => new T.Vector2(u, v))); for (const H of holes) s.holes.push(new T.Path(H.map(([u, v]) => new T.Vector2(u, v))))
      const g = new T.ExtrudeGeometry(s, { depth: h1 - h0, bevelEnabled: false, curveSegments: 1 }); g.rotateX(-Math.PI / 2); g.translate(0, h0, 0); return [g, new T.Matrix4()] }
    const elev = (outer, holes, v0, v1) => { const s = new T.Shape(outer.map(([u, h]) => new T.Vector2(u, h))); for (const H of holes) s.holes.push(new T.Path(H.map(([u, h]) => new T.Vector2(u, h))))
      const g = new T.ExtrudeGeometry(s, { depth: v1 - v0, bevelEnabled: false, curveSegments: 1 }); g.translate(0, 0, -v1); return [g, new T.Matrix4()] }
    const side = (outer, u0, u1) => { const s = new T.Shape(outer.map(([v, h]) => new T.Vector2(v, h))); const g = new T.ExtrudeGeometry(s, { depth: u1 - u0, bevelEnabled: false, curveSegments: 1 }); g.rotateY(Math.PI / 2); g.translate(u0, 0, 0)
      // rotateY(+90°): 모양 x → three z = -v 가 되도록 모양 좌표를 v 그대로 넣으면 three z = -x … 확인: (x,y,z)→(z,y,-x) 이므로 three z = -모양x = -v ✓
      return [g, new T.Matrix4()] }
    const sideH = (outer, holes, u0, u1) => { const s = new T.Shape(outer.map(([v, h]) => new T.Vector2(v, h))); for (const H of holes) s.holes.push(new T.Path(H.map(([v, h]) => new T.Vector2(v, h)))); const g = new T.ExtrudeGeometry(s, { depth: u1 - u0, bevelEnabled: false, curveSegments: 1 }); g.rotateY(Math.PI / 2); g.translate(u0, 0, 0); return [g, new T.Matrix4()] }
    const arc = (cx, cy, r, a0, a1, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const t = a0 + ((a1 - a0) * i) / n; return [cx + r * Math.cos(t), cy + r * Math.sin(t)] })
    const dedup = (L) => L.filter((p, i) => { const q = L[(i + L.length - 1) % L.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-5 })
    // 스타디움(u 방향): xa~xb 곧은 구간, 반지름 R, 양 끝 반원 여부
    const stad = (xa, xb, cy, R, rl = true, rr = true, n = 18) => dedup([...(rr ? arc(xb, cy, R, -Math.PI / 2, Math.PI / 2, n) : [[xb, cy - R], [xb, cy + R]]), ...(rl ? arc(xa, cy, R, Math.PI / 2, 1.5 * Math.PI, n) : [[xa, cy + R], [xa, cy - R]])])
    const stadV = (ya, yb, cx, R, rl = true, rr = true, n = 18) => stad(ya, yb, cx, R, rl, rr, n).map(([a, b]) => [b, a]).reverse() // v 방향(u↔v 바꾸고 감는 방향 유지)
    const rrect = (x0, x1, y0, y1, r, n = 8) => dedup([...arc(x1 - r, y0 + r, r, -Math.PI / 2, 0, n), ...arc(x1 - r, y1 - r, r, 0, Math.PI / 2, n), ...arc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI, n), ...arc(x0 + r, y0 + r, r, Math.PI, 1.5 * Math.PI, n)])
    // 걷기 격자 막기
    const GD = P.grid, cellOn = (u, v) => { if (!GD) return; const i = Math.floor((u - GD.x0) / GD.cell), j = Math.floor((-v - GD.z0) / GD.cell); if (i >= 0 && j >= 0 && i < GD.nx && j < GD.nz) GD.data[j * GD.nx + i] = 1 }
    const blk = (u0, u1, v0, v1) => { for (let u = u0; u <= u1 + 1e-6; u += 0.05) for (let v = v0; v <= v1 + 1e-6; v += 0.05) cellOn(u, v) }
    const blkC = (u, v, r) => { for (let a = -r; a <= r + 1e-6; a += 0.05) for (let b = -r; b <= r + 1e-6; b += 0.05) if (a * a + b * b <= r * r) cellOn(u + a, v + b) }

    // 부품 통(재질별) → 끝에 합쳐서 하나씩
    const PB = { S: [], M: [], R: [], U: [], K: [], B: [], C: [], D: [], V: [], X: [], W: [], O: [], G: [], L: [], A: [], Q: [], Z: [], P: [] }
    const bx = (k, u0, u1, v0, v1, h0, h1, c) => PB[k].push(c ? [...BOXG(u0, u1, v0, v1, h0, h1), c] : BOXG(u0, u1, v0, v1, h0, h1))
    const add = (k, gm, c) => PB[k].push(c ? [...gm, c] : gm)
    const GL = { cream: [], screen: [], band: [] } // 빛 나는 면
    const glowBox = (k, u0, u1, v0, v1, h0, h1) => GL[k].push(BOXG(u0, u1, v0, v1, h0, h1))
    const domes = [] // [u, v, h, r]
    const GLASS = [] // 문 유리
    const ST = { books: 0, stools: 0, chairs: 0, loungers: 0, benchSeats: 0 }

    // 책: [ax, a0, a1, h, f, dir, dp, hmax] — ax 'u' 면 u 로 늘어서고 앞면 v = f(dir +1 이면 +v 쪽을 봄)
    // 책등: 크림 · 회색 · 먹색 · 레드 4계열만, 레드 2/10(≤ 1/4)
    const BC = ['#E9DFC9', '#F2EEE6', '#D9CFBA', '#BDB8AE', '#8C8A86', '#6E6E6C', '#2B2C30', '#3E4048', '#CB4C20', '#A63E1C']
    const BK = ['#F2EEE6', '#E9DFC9', '#2B2C30', '#8C8A86', '#CB4C20'] // 표지(눕힌 책)
    let seed = 1216; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    const books = (ax, a0, a1, h, f, dir, dp, hmax, gap = 0.05) => { let a = a0 + 0.008
      while (a < a1 - 0.03) { const w = 0.02 + rnd() * 0.028, bh = Math.min(hmax, Math.max(0.15, hmax - 0.13 + rnd() * 0.13)), c = BC[Math.floor(rnd() * BC.length)], d = dp * (0.78 + rnd() * 0.2), f0 = f - dir * 0.012
        if (rnd() < gap) { a += 0.05 + rnd() * 0.05; continue }
        if (a + w > a1 - 0.008) break
        const t0 = Math.min(f0, f0 - dir * d), t1 = Math.max(f0, f0 - dir * d)
        PB.V.push(ax === 'u' ? [...BOXG(a, a + w - 0.003, t0, t1, h + 0.003, h + bh), c] : [...BOXG(t0, t1, a, a + w - 0.003, h + 0.003, h + bh), c]); a += w; ST.books++ } }
    // 눕힌 책 더미: (u, v) 가운데, 밑 h, 권수
    const pile = (u, v, h, n, rot = 0, sc = 1) => { let z = h + 0.002; for (let i = 0; i < n; i++) { const w = (0.15 + rnd() * 0.08) * sc, d = (0.2 + rnd() * 0.08) * sc, t = (0.018 + rnd() * 0.02) * Math.max(0.7, sc), c = BC[Math.floor(rnd() * BC.length)]
      PB.V.push([new T.BoxGeometry(w, t, d), M4(u + (rnd() - 0.5) * 0.02, z + t / 2, v + (rnd() - 0.5) * 0.02, rot + (rnd() - 0.5) * 0.15), c]); z += t + 0.001; ST.books++ } return z }
    // 표지가 보이게 기댄 책(앞을 보는 방향 face: 'u+','u-','v+','v-'), 기울기 tilt
    const faceOut = (u, v, h, w, ht, face, tilt = 0.26, c) => { const col = c || BC[Math.floor(rnd() * BC.length)], ry = { 'v-': 0, 'v+': Math.PI, 'u+': Math.PI / 2, 'u-': -Math.PI / 2 }[face]
      const g = new T.BoxGeometry(w, ht, 0.012); g.translate(0, ht / 2, 0); g.rotateX(-tilt); PB.V.push([g, M4(u, h + 0.003, v, ry), col]); ST.books++ }

    // 의자(스틸 각관 틀 + 레드 좌판 · 등판): (u, v) 가운데, 보는 방향 (du, dv)
    const chairs = []
    const chair = (u, v, du, dv, k = 'R') => { chairs.push([u, v, Math.atan2(du, -dv), k]); blkC(u, v, 0.25) }
    // 스툴: 스틸 받침 · 기둥 · 발 고리 + 좌판(레드 / 크림)
    const stool = (u, v, cream) => { add('S', [new T.CylinderGeometry(0.19, 0.2, 0.025, 28), M4(u, 0.0075, v)]); add('S', CYL(u, v, 0.026, 0.015, 0.725)); add('M', [new T.TorusGeometry(0.17, 0.011, 8, 30).rotateX(Math.PI / 2), M4(u, 0.30, v)])
      for (let k = 0; k < 3; k++) { const a = (k * 2 * Math.PI) / 3; add('M', [new T.BoxGeometry(0.15, 0.012, 0.012), M4(u + 0.09 * Math.cos(a), 0.30, v + 0.09 * Math.sin(a), a)]) }
      add('S', [new T.CylinderGeometry(0.11, 0.11, 0.02, 24), M4(u, 0.715, v)]); add(cream ? 'C' : 'P', [new T.CylinderGeometry(0.19, 0.185, 0.06, 30), M4(u, 0.752, v)]); ST.stools++; blkC(u, v, 0.21) }
    const dome = (u, v, h, r = 0.18) => { add('M', [new T.CylinderGeometry(r + 0.012, r + 0.015, 0.02, 32), M4(u, h + 0.01, v)]); domes.push([u, v, h + 0.02, r]) }

    // ═════════ ① 북측 파사드 벽 — 사용자 스케치(4차): 기단 위 벽 전체 헤어라인 스틸(천장까지) + 크기가 다른 세로 알약 니치 줄 + 레드 플루트 돌출 기단(스틸 선반 · 표지 책) ═════════
    // 벽 면 v 35.249. 스틸 판 앞면 v 34.95(두께 0.29 — 니치 깊이). 문 2곳(개구 u 18.25–18.95 · 22.55–23.25, 위 2.05)은 비우고 스틸 케이싱. 글자 없음
    { const WB = 35.236, FV = 34.95, LH = 0.51, CT = 3.497, DH = 2.10, EU = 23.712
      const DO = [[18.06, 18.24, 18.96, 19.38], [22.36, 22.54, 23.26, 23.46]] // 케이싱 바깥 · 개구 안 · 개구 안 · 케이싱 바깥
      const pill = (cx, w, a, b, e = 0) => { const r = w / 2 + e; return dedup([...arc(cx, b - w / 2, r, 0, Math.PI, 16), ...arc(cx, a + w / 2, r, Math.PI, 2 * Math.PI, 16)]) }
      const NW = 0.52, NA = 0.85, NB = 2.25, NI = [16.09, 16.93, 17.77, 20.03, 20.87, 21.71].map((c) => [c, NW, NA, NB]) // 21차 핀 9 · 10: 크기 통일(0.52 × 1.40) · 간격 0.32
      // 스틸 벽판(기단 위 → 천장, 문 자리는 따냄, 동쪽 끝 좁은 조각은 ② 진열단 위 0.95 부터)
      // 12차 핀 1·2: 문 2곳을 히든 도어로 — 벽판 · 기단을 문 앞까지 그대로 잇고, 문짝 테두리만 줄눈(라인)으로 표시
      const outer = [[15.62, LH], [23.464, LH], [23.464, CT], [15.62, CT]] // 22차: ② 벽이 같은 두께로 ㄱ자로 이어짐(모서리 u 23.464)
      add('S', elev(outer, NI.map((n) => pill(...n).reverse()), FV, WB))
      // 판 줄눈(세로, 니치 · 문 피해서) — 앞면에서 1mm 나온 먹색 실선
      for (const x of [16.51, 17.35, 19.50, 20.45, 21.29]) bx('K', x - 0.002, x + 0.002, FV - 0.001, FV + 0.002, LH, CT)
      // 히든 도어 라인: 문 개구(i0 · i1) 선에 세로 줄눈(조금 넓게 6mm, 바닥 → 천장, 기단도 관통) — 문짝 머리는 가로 줄눈 2.8 과 같은 선
      for (const [, i0, i1] of DO) for (const x of [i0, i1]) { bx('K', x - 0.003, x + 0.003, FV - 0.0015, FV + 0.002, LH, CT); bx('K', x - 0.003, x + 0.003, 34.734, 34.95, -0.004, LH + 0.001) }
      bx('K', 15.62, 23.464, FV - 0.001, FV + 0.002, 2.796, 2.8) // 가로 줄눈
      // 13차 핀 4 → 14차 핀 7: 손잡이는 기능만 — 문짝 오른쪽 끝 안쪽 손가락 홈(먹색 1.2cm × 0.18) 하나, 문짝 머리 줄눈 조금 넓게
      for (const [, i0, i1] of DO) { const x = i1 - 0.06
        bx('K', x - 0.006, x + 0.006, FV - 0.002, FV + 0.003, 1.02, 1.20)
        bx('K', i0, i1, FV - 0.0015, FV + 0.002, 2.793, 2.803) }
      for (const [cx, w, a, b] of NI) {
        // 10차(사용자): 니치 테에 양개문 알약 창과 같은 레드 테(폭 0.045, 판에서 2.6cm 나옴) + 바깥 미러 실선(0.015)
        add('R', elev(pill(cx, w, a, b, 0.045), [pill(cx, w, a, b).reverse()], FV - 0.026, FV - 0.002)); add('M', elev(pill(cx, w, a, b, 0.06), [pill(cx, w, a, b, 0.045).reverse()], FV - 0.018, FV - 0.002))
        GL.cream.push(elev(pill(cx, w, a, b, -0.002), [pill(cx, w, a, b, -0.014).reverse()], FV + 0.004, 35.222)) // 23차 핀 14: 안쪽 벽면 라이팅 박스
        GL.cream.push(elev(pill(cx, w, a, b, -0.004), [], 35.222, 35.228))
        const s1 = a + w / 2; bx('S', cx - w / 2 + 0.004, cx + w / 2 - 0.004, FV + 0.02, 35.22, s1, s1 + 0.018)
        faceOut(cx, 35.13, s1 + 0.018, Math.min(0.24, w * 0.46), Math.min(0.32, w * 0.62), 'v-', 0.2)
        if (w >= 0.6) pile(cx + w * 0.24, 35.10, s1 + 0.018, 2, rnd(), 0.65)
        if (b - a > 1.35) { const s2 = (s1 + b - w / 2) / 2 + 0.05; bx('S', cx - w / 2 + 0.004, cx + w / 2 - 0.004, FV + 0.02, 35.22, s2, s2 + 0.018)
          faceOut(cx, 35.13, s2 + 0.018, 0.19, 0.25, 'v-', 0.2) } }
      // (12차) 문 케이싱 · 개구 라이닝 · 노출 문짝 · 레드 손잡이는 뺌 — 히든 도어(위 줄눈)
      // 레드 플루트 돌출 기단(0.51, 앞 v 34.74): 미러 걸레받이 + 반원 플루트(지름 0.06, 붙여서) + 스틸 선반 윗판 + 기댄 표지 책
      for (const [a, b] of [[15.47, 23.254]]) { // 23차: 기둥 측면까지 // 12차: 문 앞까지 한 줄로 이어짐 → 22차: ② 기단 앞(23.254)까지
        bx('M', a + 0.06, 23.314, 34.80, WB, -0.005, 0.06); bx('K', a + 0.06, 23.314, 34.80, WB, 0.06, 0.48) // 23차: 양끝 먹색이 플루트 앞으로 안 나오게
        for (let x = a + 0.09; x < b - 0.025; x += 0.06) add('R', CYL(x, 34.80, 0.03, 0.06, 0.48, 12))
        bx('S', a, b, 34.74, FV, 0.48, LH)
        for (let x = a + 0.32; x < b - 0.2; x += 0.62 + rnd() * 0.25) faceOut(x, 34.87, LH, 0.2 + rnd() * 0.06, 0.27 + rnd() * 0.06, 'v-', 0.2)
        blk(a, b, 34.72, 35.25) }
      // 23차 핀 16 · 17: 서쪽 끝 기둥(u 15.47–15.62, 유리까지) 측면을 같은 헤어라인 스틸로 — 쇼케이스 벽과 한 벽처럼, 기단은 끝면도 레드 플루트(먹색 끝 없앰)
      bx('S', 15.47, 15.62, 34.95, 35.90, LH, CT)
      bx('M', 15.53, 15.62, 34.80, 35.90, -0.005, 0.06); bx('K', 15.53, 15.62, 34.80, 35.90, 0.06, 0.48); bx('S', 15.47, 15.62, 34.74, 35.90, 0.48, LH) // 24차 핀 2: 유리까지
      for (let v = 34.86; v < 35.88; v += 0.06) add('R', CYL(15.53, v, 0.03, 0.06, 0.48, 12)) }

    // >>>SEC C (16차 분업 구역 — 이 표시 사이만 고친다)
    // ═════════ ② 동측 스틸 벽(벽 면 u 23.764) — 양개문 v 28.6–30.65 은 비우고 스틸 포털, 천장까지 패널 + 상부 점검구 ═════════
    { const WX = 23.764, FX = 23.715
      const ROWS = [[0.10, 1.296], [1.304, 2.496], [2.504, 2.84]]
      const pieces = [[27.87, 28.42, -0.005, ROWS], [30.83, 35.22, -0.005, ROWS], [28.42, 30.83, 2.62, [[2.625, 2.84]]]] // 셋째 = 양개문 위 머리벽(포털 머리 위 → 천장)
      // 쇼케이스 창(6차 · 8차): 가로로 넓은 둥근 사각(2.50 × 1.56, R 0.42) — 8차에 벽을 관통하는 양면 유리 창으로(밑턱 0.82 → 라이브러리 쪽 진열단 0.75 위)
      const SA = 31.70, SB = 34.20, SH0 = 0.82, SH1 = 2.38, SR = 0.42, rr = (e) => rrect(SA - e, SB + e, SH0 - e, SH1 + e, SR + e), WIN = (v) => v > SA - 0.06 && v < SB + 0.06
      const rc = (e) => rrect(SA - e, SB + e, SH0 - e, SH1 + e, 0.002) // 15차: 쇼케이스 개구는 레퍼런스처럼 각진 사각(양쪽)
      for (const [a, b, kb, rows] of pieces) {
        const win = false // 17차 핀 14: 쇼케이스가 닫힌 상자가 되어 라이브러리 쪽은 따내지 않고 다른 벽과 같은 패널로
        if (win) { add('K', sideH(rrect(a, b, kb, 3.497, 0.001), [rr(0.05).reverse()], 23.742, 23.762)); add('S', sideH(rrect(a, b, 0.10, 2.84, 0.001), [rr(0.05).reverse()], FX, 23.75)) } // 창 자리만 따낸 한 장
        else bx('K', 23.742, 23.762, a, b, kb, 3.497) // 먹색 뒷판(줄눈 · 걸레받이 그림자)
        const n = Math.max(1, Math.round((b - a) / 0.6)), w = (b - a) / n
        if (win) for (const hj of [1.30, 2.50]) for (const [v0, v1] of hj > SH0 - 0.05 && hj < SH1 + 0.05 ? [[a, SA - 0.05], [SB + 0.05, b]] : [[a, b]]) bx('K', FX - 0.0015, FX, v0, v1, hj - 0.004, hj + 0.004)
        for (let i = 0; i < n; i++) { const p = a + i * w + (i ? 0.004 : 0), q = a + (i + 1) * w - (i + 1 < n ? 0.004 : 0)
          if (!win) for (const [h0, h1] of rows) bx('S', FX, 23.75, p, q, h0, h1)
          else if (i) { const vj = a + i * w; for (const [h0, h1] of WIN(vj) ? [[0.10, SH0 - 0.05], [SH1 + 0.05, 2.84]] : [[0.10, 2.84]]) bx('K', FX - 0.0015, FX, vj - 0.004, vj + 0.004, h0, h1) }
          // 점검구(천장 밑 0.6): 한 단 앞으로 나온 패널 + 모서리 미러 버튼 4
          bx('S', FX - 0.004, 23.75, p, q, 2.892, 3.494) // 17차 핀 15: 미러 → 헤어라인(아래 패널과 같은 재질)
          for (const hh of [2.95, 3.43]) for (const vv of [p + 0.06, q - 0.06]) add('M', [new T.CylinderGeometry(0.0125, 0.0125, 0.012, 14).rotateZ(Math.PI / 2), M4(FX - 0.008, hh, vv)]) }
        bx('S', FX - 0.007, 23.75, a, b, 2.848, 2.878) // 분리선 밑 스틸 띠(그 위 2.878–2.892 은 먹색 뒷판이 보이는 줄)
      }
      // 스틸 포털(문 자리): 문설주 2 + 머리 + 안쪽 레드 선
      // 사용자 핀 1(3차): 포털을 벽 두께를 관통해 로비 쪽(u 24.10)까지 내밀고, 로비 쪽 벽 면(u 23.917)도 같은 스틸 패널 · 점검구 줄 + 레드 선으로 마감 → 로비에서 오면 설계된 입구로 읽힌다
      const LX = 24.10
      bx('S', 23.62, LX, 28.42, 28.64, -0.005, 2.615); bx('S', 23.62, LX, 30.62, 30.83, -0.005, 2.615); bx('S', 23.625, LX - 0.005, 28.425, 30.825, 2.42, 2.62)
      // 16차: 로비 쪽 포털 앞면 레드 선은 뺌(렌더처럼 민 스틸)
      bx('M', 23.62, LX - 0.006, 28.636, 28.644, 0.30, 2.40); bx('M', 23.62, LX - 0.006, 30.616, 30.624, 0.30, 2.40) // 문설주 안쪽 면 미러 줄
      // 6차 핀(u24.29 v31.58): 로비 쪽 쇼케이스를 s01_9 · s02_3 · 가이드 2장("우측 쇼케이스 프레임도 동일하게 메인 컬러로 적용하게 좀 더 얇게") 대로 — 가로로 넓은 둥근 사각 창(2.50 × 1.60, R 0.42)
      // 16차(가이드 5장 "외피는 원래 모습으로 유지 · 빨간색"): 로비 쪽 스틸 패널 · 점검구 · 레드 선을 빼고 렌더(03_입구_쇼케이스) 외피로 — 레드 세로 플루트 벽(위에서 바깥으로 휘어 코니스) + 레드 선반 + 큐브 라이트 박스 줄 + 문 양옆 구 벽등
      // 12-18 사용자(c5 「1번 선」): 큐브 라이트 박스 빼고 레드 플루트를 천장까지 — 휘는 자리를 0.49 올려(HS 2.62 → 3.11) 플루트 끝이 천장(3.5)에 붙은 레드 띠로 들어감. 천장 기구는 그대로(띠 끝 u 24.33, 가장 가까운 기구 0.35 m 밖)
      { const BW = 23.917, FA = 27.30, FB = 35.07, FP = 0.15, FR = 0.066, FU = BW + 0.012, HS = 3.11, HT = 3.44, FD = 0.34, DA = 28.42, DB = 30.83
        bx('K', BW + 0.001, BW + 0.005, FA, DA, 0.10, HS); bx('K', BW + 0.001, BW + 0.005, DA, DB, 2.62, HS) /* 12-18: 문 포털 머리(2.62) 위도 플루트 뒷판 */; bx('R', BW + 0.001, BW + 0.005, FA, FB, HS, HT); add('K', sideH(rrect(DB, FB, 0.10, HS, 0.001), [rr(0.04).reverse()], BW + 0.001, BW + 0.005)) // 플루트 사이 먹색 뒷판(골 그림자 · 문 · 쇼케이스 자리는 비움)
        const WARM = []
        bx('S', BW, BW + 0.075, FA, DA, -0.005, 0.10); bx('S', BW, BW + 0.075, DB, FB, -0.005, 0.10) // 스틸 걸레받이
        // 쇼케이스 둥근 사각(rr(e)) 에서 v 의 위 · 아래 높이
        const rrH = (v, e) => { const Rr = SR + e, a = SA - e, b = SB + e; if (v <= a || v >= b) return null; const dv = Math.max(0, a + Rr - v, v - (b - Rr)); const dh = dv > 0 ? Rr - Math.sqrt(Math.max(0, Rr * Rr - dv * dv)) : 0; return [SH0 - e + dh, SH1 + e - dh] }
        const flare = new T.CurvePath(); flare.add(new T.CubicBezierCurve3(new T.Vector3(FU, HS, 0), new T.Vector3(FU, HS + 0.16, 0), new T.Vector3(FU + FD * 0.35, HT - 0.06, 0), new T.Vector3(FU + FD, HT, 0)))
        const flareG = new T.TubeGeometry(flare, 16, FR, 16, false)
        // 19차: 플루트 16각(또렷한 골) + 걸레받이 위 1.8cm 그림자 줄(플루트가 스틸 킥 위에 떠 있는 듯)
        for (let v = FA + FR; v < FB - FR + 1e-6; v += FP) {
          const door = v > DA - 0.005 && v < DB + 0.005, cut = rrH(v, 0.035)
          const segs = door ? [[2.625, HS]] : cut ? [[0.118, cut[0]], [cut[1], HS]] : [[0.118, HS]] // 12-18: 문 자리는 포털 머리 위부터
          for (const [h0, h1] of segs) if (h1 - h0 > 0.01) add('R', CYL(FU, v, FR, h0, h1, 16, true))
          add('R', [flareG, M4(0, 0, v)]) }
        bx('M', BW + 0.075, BW + 0.078, FA, DA, 0.004, 0.096); bx('M', BW + 0.075, BW + 0.078, DB, FB, 0.004, 0.096) // 킥 앞면 미러 띠(가는 빛 반사 선)
        bx('R', BW, FU + FD + 0.06, FA - 0.03, FB + 0.03, HT, 3.499) // 12-18: 코니스 선반 → 천장에 붙은 레드 띠(플루트 끝이 밑에서 물결) · 큐브 라이트 박스 12 삭제
        // 12-18 사용자 스케치(빨간 선): 플루트 골(4칸마다 0.6 m)을 타고 오르는 라인조명 → 휜 끝 → 레드 띠 밑 · 앞 → 로비 천장(벽에 수직, 원근으로 부채꼴로 보임)
        // 문 · 쇼케이스 자리는 그 위부터. 천장 기구는 그대로: 사각등 앞에서 멈추고 스프링클러 · 다운라이트는 끊어 비켜 감. 홀#1 우물(u 25.72) 앞에서 멈춤
        // 12-18 2차(「기존 사각등은 삭제」「의도 생각해서 이쁘게」): 로비 사각등 12(600각 9 · 우물 속 3)는 src/lines_1F.js 에서 뺌 → 라인 12줄(4골마다 0.6 m)이 모두 같은 끝선(u 33.0)까지 곧게.
        // 문 왼쪽 첫 골(v 27.44)은 유리 옆 스프링클러 열(v 27.47)과 겹쳐 뺌. 홀#1 우물 칸 5줄은 우물 옆면(u 25.72)을 타고 올라 우물 천장(3.8)으로 이어짐. 스프링클러 · 디퓨저 · 다운라이트는 그대로, 겹치는 데만 짧게 끊음
        { const LN = [], gr = 0.005, flareL = new T.TubeGeometry(flare, 24, gr, 8, false), UE = FU + FD + 0.06, UEND = 33.0, W0 = 25.72, WV0 = 29.93, WV1 = 33.28, WH = 3.8
          const fx = (window.LIGHTS ? window.LIGHTS.items : []).filter((i) => i.u > 24 && i.u < 33.7 && i.v > 27 && i.v < 35.4), RR = { panel: 0.3, down: 0.075, sprinkler: 0.05, emergency: 0.05, diffuser: 0.24, square: 0.15 }
          let nL = 0, nC = 0, nG = 0
          const run = (v, s0, e0, H) => { const gaps = []
            for (const f of fx) { const r = (RR[f.k] || 0.1) + 0.018 + 0.04; if (Math.abs(f.v - v) >= r || f.u < s0 - r || f.u > e0 + r) continue
              const d = Math.sqrt(r * r - (f.v - v) ** 2); gaps.push([f.u - d, f.u + d]) }
            gaps.sort((p, q) => p[0] - q[0]); nG += gaps.length; let s = s0
            for (const [g0, g1] of [...gaps, [e0, e0]]) { const e = Math.min(g0, e0); if (e - s > 0.12) { bx('K', s, e, v - 0.015, v + 0.015, H - 0.007, H - 0.0005); LN.push(BOXG(s + 0.006, e - 0.006, v - 0.006, v + 0.006, H - 0.010, H - 0.007)); nC++ } s = Math.max(s, g1); if (s >= e0) break } }
          // 12-18 4차(사용자 초록 표시 「이런 식으로 · 빨간 판에서는 삭제」): 플루트 벽 · 휜 끝 · 레드 띠의 라인은 모두 뺌. 천장만 — 12줄 자리(4골마다 0.6 m)에 0.9 m 짧은 라인을 벽돌 쌓기처럼 엇갈려 놓음
          // 짝 줄 u 24.5 · 26.9 · 29.3 · 31.7 / 홀 줄 25.9 · 28.3 · 30.7 (주기 2.4 m). 우물 옆면(u 25.72)을 넘는 토막 없음 — 우물 칸 안 토막은 우물 천장(3.8)에. 설비와 겹치면 그 자리만 비움
          for (let k = 4; k < 50; k += 4) { const v = FA + FR + (k + 0.5) * FP, odd = (k / 4) % 2 === 0
            for (const d0 of odd ? [25.9, 28.3, 30.7] : [24.5, 26.9, 29.3, 31.7]) run(v, d0, Math.min(d0 + 0.9, UEND), v > WV0 && v < WV1 && d0 > W0 ? WH : 3.5)
            nL++ }
          lit(merge(LN), glow('#FFE7C4', 0.85), '② 로비 플루트 라인조명'); window.__fluteLines = { lines: nL, ceilSegs: nC, gaps: nG } }
        // 12-18 사용자(레퍼런스 PICK-UP 사인): 문 앞 로비 천장에 영문 행잉 사인 — 주황 박스(P) + 흰 발광 글씨 + 스틸 봉 2(라인조명 사이 v 29.03 · 30.23) + 밑 스틸 U 고리
        { const SU = 24.75, SV = (DA + DB) / 2, SW = 2.2, SHt = 0.3, SDp = 0.14, S0 = 2.8, S1 = S0 + SHt
          bx('P', SU - SDp / 2, SU + SDp / 2, SV - SW / 2, SV + SW / 2, S0, S1)
          for (const dv of [-0.6, 0.6]) { add('S', CYL(SU, SV + dv, 0.008, S1, 3.5, 10)); add('S', CYL(SU + 0.02, SV + dv, 0.007, S0 - 0.09, S0, 10)) } // 천장 봉 · 밑 고리 다리
          bx('S', SU + 0.013, SU + 0.027, SV - 0.607, SV + 0.607, S0 - 0.097, S0 - 0.083) // 밑 고리 가로대
          const cv = document.createElement('canvas'); cv.width = 2600; cv.height = 300; const x = cv.getContext('2d')
          x.fillStyle = '#FFF8EC'; x.font = '900 168px "Arial Rounded MT Bold", "Arial Black", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('CONTENT LIBRARY & SHOP', 1300, 158, 2440)
          const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8
          const pg = new T.PlaneGeometry(SW - 0.12, (SW - 0.12) * 300 / 2600); pg.rotateY(Math.PI / 2); pg.translate(SU + SDp / 2 + 0.002, (S0 + S1) / 2, -SV)
          lit(pg, new T.MeshBasicMaterial({ map: tx, transparent: true, color: new T.Color('#ffffff').multiplyScalar(1.15) }), '② 문 위 행잉 사인 CONTENT LIBRARY & SHOP'); window.__sign1218 = { u: SU, v: +SV.toFixed(3), w: SW } }
        // 구 벽등 2(문 왼쪽 플루트 가운데 · 문과 쇼케이스 사이) — 19차: 작은 구(Ø0.15) + 짧은 스틸 팔 + 구를 잡는 스틸 컵
        for (const v of [27.86, 31.22]) { const gu = FU + FR + 0.135
          add('S', [new T.CylinderGeometry(0.042, 0.042, 0.016, 24).rotateZ(Math.PI / 2), M4(FU + FR + 0.008, 1.95, v)]); add('S', CYLU(FU + FR + 0.01, gu - 0.06, v, 1.95, 0.009))
          add('S', [new T.CylinderGeometry(0.032, 0.02, 0.03, 20).rotateZ(Math.PI / 2), M4(gu - 0.062, 1.95, v)])
          WARM.push([new T.SphereGeometry(0.075, 28, 18), M4(gu, 1.95, v)]) }
        // 포털 머리 밑 따뜻한 LED 줄(문 위에서 내려오는 빛)
        WARM.push(BOXG(23.96, 24.06, 28.70, 30.56, 2.416, 2.419))
        lit(merge(WARM), glow('#FFC27A', 1.0), '② 로비 구 벽등 · 포털 LED') }
      // 8차 핀(u24.10 v32.86, "배면이 투명해서 안이 보이는 구조"): 벽을 관통하는 양면 유리 진열창 — 엔진 벽 면은 아래 후처리에서 같은 둥근 사각으로 따낸다
      // 라이브러리 쪽 레드 테(판에서 1.2cm) → 벽 두께 스틸 리빌 → 로비 쪽 레드 테(판에서 0.15) · 양면 투명 유리 · 떠 있는 가는 레드 선반 1 + 표지 책 몇 권(시야는 열어 둠)
      { const UL = FX - 0.012, UM0 = 23.75, UM1 = 23.937, UF = 24.12
        // 16차(가이드 5장 "쇼케이스 아웃라인에도 출입문처럼 포인트컬러 엣지"): 로비 쪽은 플루트 벽에 박힌 두꺼운 레드 테(렌더의 나무 테 자리) — 바깥 단 + 안쪽 한 단 더 나온 테 + 사이 먹색 줄
        // 19차 핀 1 · 2: 파사드 니치(①)와 같은 테 — 측면(내민 슬리브 바깥 · 안쪽 면)은 헤어라인 스틸, 앞면만 레드 테(0.045) + 바깥 미러 실선(0.015)
        add('S', sideH(rr(0.06), [rr(0).reverse()], UM1 - 0.02, 24.12))
        add('R', sideH(rr(0.045), [rr(0).reverse()], 24.12, 24.144)); add('M', sideH(rr(0.06), [rr(0.045).reverse()], 24.12, 24.136))
        add('S', sideH(rr(0.012), [rr(0).reverse()], UM0, UM1)) // 벽 두께 스틸 리빌
        GLASS.push(sideH(rr(0.004), [], UF - 0.03, UF - 0.024))
        // 16차 클라이언트 정정: 뒤가 비치지 않는 닫힌 진열 상자(실내 큐레이션 진열대처럼) — 앞 유리 · 레드 테는 그대로, 뒤는 막은 판(라이브러리 쪽 면 스틸 · 로비 쪽 면 크림 발광) + 2단(크림 바닥판 · 레드 선반 밑 발광 띠) + 두 단 모두 책 · 오브제
        const UB = 23.785 // 뒤판 위치(유리 UF-0.03 에서 깊이 약 0.30)
        add('S', sideH(rr(0.012), [], UB - 0.012, UB)) // 뒤판(벽 두께 리빌에 묻힘, 라이브러리 쪽에서는 스틸 면)
        // 19차: 따뜻하게 불 켜진 나무 니치 — 안쪽 둘레 전체를 따뜻한 자작 톤 라이닝(은은한 발광)으로 감싸고, 뒤판은 밝은 크림 발광, 선반 밑 · 천장에 웜화이트 LED 줄
        const NB = [], NL = [], NE = []
        NL.push(sideH(rr(0.003), [rr(-0.012).reverse()], UB, UF - 0.031)) // 라이닝(레드 테 · 스틸 리빌 안쪽 면을 덮음 → 앞에서는 레드 엣지 한 줄만)
        NB.push(sideH(rr(-0.011), [], UB, UB + 0.004)) // 뒤판 발광 면
        bx('R', UB, UF - 0.034, SA + 0.004, SB - 0.004, 1.56, 1.572) // 윗단 레드 선반(양끝이 라이닝에 묻힘)
        NE.push(BOXG(UB + 0.03, UF - 0.07, SA + 0.10, SB - 0.10, 1.553, 1.557), BOXG(UB + 0.03, UF - 0.07, SA + SR, SB - SR, SH1 - 0.019, SH1 - 0.015)) // 선반 밑 · 천장 LED
        lit(merge(NL), glow('#D99550', 0.92), '② 쇼케이스 라이닝(웜 자작)'); lit(merge(NB), glow('#FFC983', 1.0), '② 쇼케이스 뒤판 발광'); lit(merge(NE), glow('#FFD597', 1.3), '② 쇼케이스 LED 줄')
        const b0 = SH0 + 0.012, b1 = 1.572, fu = UB + 0.06, um = 23.945
        const RED = '#CB4C20', INKc = '#2B2C30', CRMc = '#F1E8D4', WHT = '#F6F3EC', MUS = '#D9A43A', NAV = '#2E4A78'
        const VP = (g, u, h, v, c, ry = 0) => PB.V.push([g, M4(u, h, v, ry), c])
        // 표지가 보이는 그래픽 책: gfx = [종류, …] — dot(cx,cy,r) · half(cx,cy,r) · rect(cx,cy,w,h,rot) · teeth(n,cy,s) (cx · cy 는 표지 폭 · 높이 비율)
        const cover = (v, h, w, ht, base, gfx, tilt = 0.16) => { const L = []; const g0 = new T.BoxGeometry(w, ht, 0.014); g0.translate(0, ht / 2, 0); L.push([g0, base])
          for (const [k, a, b, c, d, e, rot] of gfx) { let g
            if (k === 'dot') g = new T.CylinderGeometry(c, c, 0.003, 28).rotateX(Math.PI / 2).translate(a * w, b * ht, 0.0085)
            else if (k === 'half') g = new T.CylinderGeometry(c, c, 0.003, 28, 1, false, Math.PI / 2, Math.PI).rotateX(Math.PI / 2).translate(a * w, b * ht, 0.0085)
            else if (k === 'rect') g = new T.BoxGeometry(c * w, d * ht, 0.003).rotateZ(rot || 0).translate(a * w, b * ht, 0.0085)
            else if (k === 'teeth') { const s = c, n = a; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * s, sh = new T.Shape([new T.Vector2(-s / 2, 0), new T.Vector2(s / 2, 0), new T.Vector2(0, s * 0.9)]); const tg = new T.ExtrudeGeometry(sh, { depth: 0.003, bevelEnabled: false }); tg.translate(x, b * ht, 0.007); L.push([tg, e]) } continue }
            L.push([g, e]) }
          for (const [g, c] of L) { g.rotateX(-tilt); VP(g, fu, h + 0.003, v, c, Math.PI / 2) } ST.books++ }
        // 흰 받침(케이크 스탠드): 발 · 기둥 · 접시 → 접시 윗면 높이 돌려줌
        const stand = (u, v, h, r = 0.075, sh = 0.06) => { VP(new T.CylinderGeometry(r * 0.6, r * 0.7, 0.01, 28), u, h + 0.005, v, WHT); VP(new T.CylinderGeometry(0.011, 0.011, sh, 12), u, h + 0.01 + sh / 2, v, WHT); VP(new T.CylinderGeometry(r, r * 0.92, 0.008, 32), u, h + 0.014 + sh, v, WHT); return h + 0.018 + sh }
        // 색 블록 탑(작은 받침 위 계단식 판 4장)
        const tower = (u, v, h, cs = [RED, INKc, MUS, RED], s = 1) => { let z = stand(u, v, h, 0.07 * s, 0.035); [0.12, 0.095, 0.07, 0.045].forEach((d, i) => { const t = 0.024 * s; VP(new T.BoxGeometry(d * s, t, d * s), u, z + t / 2, v, cs[i], 0.12 * i); z += t }) }
        // 유리 돔(케이크 스탠드 위 오브제 + 레드 꼭지)
        const cake = (u, v, h, c1, c2, r = 0.11) => { const z = stand(u, v, h, r + 0.012, 0.07); VP(new T.CylinderGeometry(r * 0.6, r * 0.6, 0.04, 28), u, z + 0.02, v, c1); VP(new T.CylinderGeometry(r * 0.6, r * 0.6, 0.012, 28), u, z + 0.046, v, c2)
          domes.push([u, v, z, r]); add('M', [new T.TorusGeometry(r, 0.003, 6, 40).rotateX(Math.PI / 2), M4(u, z + 0.002, v)]); VP(new T.SphereGeometry(0.013, 14, 10), u, z + r + 0.01, v, RED) }
        // 윗단(1.572): 먹색 책 + 머스터드 원 · 색 블록 탑 · 머스터드 책 + 네이비 사각 · 유리 돔 · 레드 책 + 크림 톱니
        cover(SA + 0.40, b1, 0.22, 0.30, INKc, [['dot', 0, 0.5, 0.05, 0, MUS]])
        tower(um, SA + 0.83, b1, undefined, 1.45)
        cover(SA + 1.25, b1, 0.22, 0.32, MUS, [['rect', 0.08, 0.38, 0.45, 0.32, NAV], ['dot', 0.18, 0.74, 0.03, 0, RED]])
        cake(um, SA + 1.68, b1, RED, CRMc)
        cover(SA + 2.08, b1, 0.22, 0.29, RED, [['teeth', 4, 0.2, 0.035, 0, CRMc]])
        // 아랫단(0.832): 유리 돔 · 레드 책 + 먹색 사선 · 색 블록 탑 · 네이비 책 + 크림 반원 · 유리 돔
        cake(um, SA + 0.38, b0, INKc, MUS)
        cover(SA + 0.82, b0, 0.22, 0.31, RED, [['rect', 0, 0.5, 0.95, 0.11, INKc, 0.55]])
        tower(um, SA + 1.25, b0, [INKc, RED, CRMc, MUS], 1.45)
        cover(SA + 1.68, b0, 0.22, 0.31, NAV, [['half', 0, 0.12, 0.065, 0, CRMc]])
        cake(um, SA + 2.12, b0, RED, CRMc) }
      bx('R', 23.614, 23.63, 28.60, 28.625, -0.005, 2.43); bx('R', 23.614, 23.63, 30.635, 30.66, -0.005, 2.43); bx('R', 23.614, 23.63, 28.60, 30.66, 2.43, 2.455)
      // 사용자 핀 5(4차): 양개문을 s01_9 · s02_3 그대로 — 스테인리스 문짝 2 + 세로 알약 유리창(레드 테) + 세로 레드 손잡이(양면) + 경첩판. 테두리는 위 스틸 포털(로비 쪽 u 24.10 까지)
      { const DU0 = 23.815, DU1 = 23.865, V0 = 28.645, V1 = 30.615, VM = (V0 + V1) / 2, TH = 2.415
        const pillV = (cv, w, a, b, e = 0) => { const r = w / 2 + e; return dedup([...arc(cv, b - w / 2, r, 0, Math.PI, 16), ...arc(cv, a + w / 2, r, Math.PI, 2 * Math.PI, 16)]) }
        for (const [l0, l1] of [[V0, VM - 0.004], [VM + 0.004, V1]]) { const c = (l0 + l1) / 2, w = 0.50, a = 0.55, b = 2.12
          add('M', sideH([[l0, 0.012], [l1, 0.012], [l1, TH], [l0, TH]], [pillV(c, w, a, b, 0.012).reverse()], DU0, DU1))
          add('R', sideH(pillV(c, w, a, b, 0.045), [pillV(c, w, a, b).reverse()], DU0 - 0.006, DU1 + 0.006))
          GLASS.push(sideH(pillV(c, w, a, b, 0.006), [], (DU0 + DU1) / 2 - 0.004, (DU0 + DU1) / 2 + 0.004))
          const hv = l0 < VM ? l1 - 0.09 : l0 + 0.09
          for (const s of [-1, 1]) { const f = s < 0 ? DU0 : DU1, hu = f + s * 0.055; add('R', CYL(hu, hv, 0.016, 0.78, 1.38, 14)); for (const hh of [0.84, 1.32]) bx('R', Math.min(hu, f), Math.max(hu, f), hv - 0.008, hv + 0.008, hh - 0.008, hh + 0.008) }
          for (const hh of [0.25, 1.2, 2.12]) bx('S', DU0 - 0.004, DU1 + 0.004, l0 < VM ? l0 + 0.005 : l1 - 0.085, l0 < VM ? l0 + 0.085 : l1 - 0.005, hh, hh + 0.12) } } // 경첩판
      // 22차 핀 3–6: ② 벽을 ① 파사드와 같은 구조로 — 벽을 0.286 꺼내(면 u 23.464) 알약 니치를 벽 속으로, 레드 플루트 기단(0.51, 앞 u 23.254) — ① 과 ㄱ자로 이어짐(보울 진열단 · 내민 쇼케이스 삭제)
      { const B0 = 30.83, B1 = 35.236, FU2 = 23.464, BU = 23.715, LH = 0.51, CT = 3.497, NW = 0.52, NA = 0.85, NB = 2.25, NC = [32.05, 32.89, 33.73]
        const pillV = (cv, w, a, b, e = 0) => { const r = w / 2 + e; return dedup([...arc(cv, b - w / 2, r, 0, Math.PI, 16), ...arc(cv, a + w / 2, r, Math.PI, 2 * Math.PI, 16)]) }
        add('S', sideH([[B0, LH], [B1, LH], [B1, CT], [B0, CT]], NC.map((c) => pillV(c, NW, NA, NB).reverse()), FU2, BU)) // 스틸 벽(두께)
        for (const v of [32.47, 33.31]) bx('K', FU2 - 0.002, FU2 + 0.001, v - 0.002, v + 0.002, LH, CT) // 판 줄눈(니치 사이)
        for (const v of [B0 + 0.002]) bx('K', FU2 - 0.002, FU2 + 0.001, v, v + 0.004, LH, CT)
        bx('K', FU2 - 0.002, FU2 + 0.001, B0, 34.95, 2.796, 2.8) // 가로 줄눈(① 과 같은 선)
        for (const cv of NC) { const a = NA, b = NB, w = NW
          add('R', sideH(pillV(cv, w, a, b, 0.045), [pillV(cv, w, a, b).reverse()], FU2 - 0.026, FU2 - 0.002)); add('M', sideH(pillV(cv, w, a, b, 0.06), [pillV(cv, w, a, b, 0.045).reverse()], FU2 - 0.018, FU2 - 0.002))
          GL.cream.push(sideH(pillV(cv, w, a, b, -0.002), [pillV(cv, w, a, b, -0.014).reverse()], FU2 + 0.004, BU - 0.002)) // 24차 핀 3: 라이팅 박스(구멍 면 안쪽 · 패널 앞)
          GL.cream.push(sideH(pillV(cv, w, a, b, -0.004), [], BU - 0.006, BU - 0.002))
          const s1 = a + w / 2; bx('S', FU2 + 0.02, BU - 0.006, cv - w / 2 + 0.004, cv + w / 2 - 0.004, s1, s1 + 0.018)
          faceOut(BU - 0.09, cv, s1 + 0.018, Math.min(0.24, w * 0.46), Math.min(0.32, w * 0.62), 'u-', 0.2)
          const s2 = (s1 + b - w / 2) / 2 + 0.05; bx('S', FU2 + 0.02, BU - 0.006, cv - w / 2 + 0.004, cv + w / 2 - 0.004, s2, s2 + 0.018)
          faceOut(BU - 0.09, cv, s2 + 0.018, 0.19, 0.25, 'u-', 0.2) }
        // 레드 플루트 기단(① 과 같은 단면): 미러 걸레받이 · 먹색 뒤 · 반원 플루트 · 스틸 윗판 · 기댄 표지 책
        bx('M', 23.314, 23.75, B0 + 0.06, B1, -0.005, 0.06); bx('K', 23.314, 23.75, B0 + 0.06, B1, 0.06, 0.48) // 25차: 끝면도 정면처럼 들임
        for (let v = B0 + 0.09; v < 34.77; v += 0.06) add('R', CYL(23.314, v, 0.03, 0.06, 0.48, 12))
        bx('S', 23.254, FU2, B0, B1, 0.48, LH); for (let u = 23.344; u < 23.74; u += 0.06) add('R', CYL(u, B0 + 0.06, 0.03, 0.06, 0.48, 12)) // 23차: 문 쪽 끝면도 레드 플루트
        for (let v = B0 + 0.32; v < 34.6; v += 0.62 + rnd() * 0.25) faceOut(23.384, v, LH, 0.2 + rnd() * 0.06, 0.27 + rnd() * 0.06, 'u-', 0.2)
        blk(23.23, 23.76, B0 - 0.02, 35.25) } }

    // <<<SEC C
    // ═════════ ③ 북측 매거진 월 — 유리(v 36.1)에서 1.5 m 밖(뒷면 v 34.568)에 두 무리로 세우고, 유리 앞은 0.38 낮은 책 턱 ═════════
    { const GRP = [[8.42, [1.40, 1.40, 1.40, 1.40, 1.40]]], FV = 35.45, BV = 35.88 // 22차 핀 1 · 2: 유리에 붙여 계단 진입 기둥(u 8.40) → 파사드 벽 끝(15.42) 한 줄 책장월
      for (const [gx0, ws] of GRP) { const gx1 = gx0 + ws.reduce((s, w) => s + w, 0)
        bx('K', gx0 + 0.03, gx1 - 0.03, FV + 0.03, BV - 0.01, -0.005, 0.06)
        bx('S', gx0, gx1, FV, BV, 0.06, 0.85) // 하부 몸통
        bx('S', gx0 - 0.01, gx1 + 0.01, FV - 0.04, BV + 0.018, 0.85, 0.88) // 스틸 상판(0.02 내밂)
        bx('S', gx0, gx1, BV, BV + 0.018, -0.005, 0.85); bx('S', gx0, gx1, BV, BV + 0.018, 0.88, 3.47) // 뒷면(유리 쪽, 밖에서 보임)
        bx('S', gx0 - 0.012, gx1 + 0.012, 35.565, BV + 0.03, 3.47, 3.497) // 머리 캡(23차 핀 13: 천장까지)
        bx('M', gx0 - 0.012, gx1 + 0.012, 35.561, 35.566, 3.475, 3.485) // 캡 앞 미러 줄(레드는 하부 플루트만)
        let x = gx0
        for (const w of ws) { const a = x, b = x + w
          for (let f = a + 0.045; f < b - 0.03; f += 0.055) add('R', CYL(f, FV, 0.025, 0.07, 0.84, 10)) // 하부 플루트(반원 관)
          bx('S', a + 0.015, b - 0.015, 35.830, 35.865, 0.88, 3.07) // 상부 후면판(스틸)
          bx('S', a + 0.015, b - 0.015, 35.585, BV, 3.07, 3.47); glowBox('cream', a + 0.04, b - 0.04, 35.570, 35.576, 3.09, 3.45) // 크림 발광 띠(무지)
          for (const h of [1.05, 1.45, 1.85, 2.25, 2.65]) { bx('S', a + 0.015, b - 0.015, 35.600, 35.830, h, h + 0.02); bx('S', a + 0.015, b - 0.015, 35.600, 35.620, h + 0.02, h + 0.06); add('M', CYLU(a + 0.025, b - 0.025, 35.592, h + 0.10, 0.006))
            const n = Math.max(2, Math.round((w - 0.1) / 0.3)); for (let i = 0; i < n; i++) faceOut(a + 0.03 + ((b - a - 0.06) * (i + 0.5)) / n, 35.690, h + 0.02, 0.21 + rnd() * 0.04, 0.27 + rnd() * 0.04, 'v-', 0.26) }
          x = b }
        x = gx0; for (const w of [0, ...ws]) { x += w; bx('S', x - 0.02, x + 0.02, 35.580, BV, 0.88, 3.47) } // 세로 프레임 0.04
        blk(gx0, gx1, FV - 0.05, BV + 0.03) }
    }

    // >>>SEC B (16차 분업 구역 — 이 표시 사이만 고친다)
    // ═════════ ④ 우물 영역 1 — 디지털 열람 아일랜드(6차, 구조 · 룩 = s05_4, 쓰임 = s05_9) ═════════
    // 헤어라인 스틸 몸통 · 양끝 반원 · 살짝 내민 레드 상판(미러 엣지) · 가운데 척추 진열단(크림 트레이 + 양면 표지 책 · 잡지) · 들인 걸레받이 + 빛 줄 · 스틸 바 스툴(레드 좌판) · 짙은 레드 러그
    // 디지털: 자리마다 상판 매입 태블릿 + 양끝 반원 위 세운 키오스크 화면 2. 위 띠 없음(우물 띠가 감쌈) — ⑤ 스타디움 바와 구별
    { const yc = 31.6, XA = 12.15, XB = 19.85, RE = 0.55, TOP = 0.99
      add('U', plan(stad(XA + 0.3, XB - 0.3, yc, 1.25, true, true, 48), [], -0.003, 0.008)) // 러그(직사각, s05_4)
      const ST2 = (r) => stad(XA, XB, yc, r, true, true, 40)
      add('K', plan(ST2(RE - 0.09), [], -0.005, 0.2)); GL.band.push(plan(ST2(RE - 0.05), [ST2(RE - 0.08).reverse()], 0.009, 0.036)) // 속 · 굽 아래 빛 줄
      add('S', plan(ST2(RE - 0.005), [], 0.036, 0.138)); GL.band.push(plan(ST2(RE - 0.045), [ST2(RE - 0.07).reverse()], 0.138, 0.156)) // 스틸 굽 · 빛 줄
      add('S', plan(ST2(RE - 0.03), [], 0.156, TOP - 0.06)) // 헤어라인 스틸 몸통
      add('S', plan(ST2(RE + 0.085), [], TOP - 0.062, TOP - 0.02)); add('R', plan(ST2(RE + 0.078), [], TOP - 0.02, TOP)); add('S', plan(ST2(RE + 0.095), [ST2(RE + 0.078).reverse()], TOP - 0.064, TOP + 0.003)) // 내민 상판 · 두꺼운 스틸 테
      for (const s of [-1, 1]) { const g = new T.BoxGeometry(0.19, 0.012, 0.26); g.translate(s * 0.097, 0.008, 0); g.rotateZ(s * 0.05); PB.V.push([g, M4(11.78, TOP, 31.72, -1.25), '#F2EEE6']) } ST.books++ // 펼쳐 둔 책
      // 발 레일(긴 두 변)
      for (const s of [-1, 1]) { add('M', CYLU(XA, XB, yc + s * 0.64, 0.24, 0.018)); for (let x = XA + 0.4; x < XB; x += 1.5) add('S', [new T.BoxGeometry(0.025, 0.025, 0.09), M4(x, 0.24, yc + s * 0.595)]) }
      // 스틸 바 스툴(s05_4): 각관 다리 4 · 발 테 · 밝은 좌판(11차: 레드 → 크림) · 낮은 등판
      const bstool = (u, v, s) => { for (const du of [-0.17, 0.17]) for (const dv of [-0.17, 0.17]) add('S', CYL(u + du, v + dv, 0.012, -0.005, 0.745, 8))
        for (const [a0, a1, b0, b1] of [[-0.17, 0.17, -0.18, -0.16], [-0.17, 0.17, 0.16, 0.18], [-0.18, -0.16, -0.17, 0.17], [0.16, 0.18, -0.17, 0.17]]) bx('M', u + a0, u + a1, v + b0, v + b1, 0.27, 0.285)
        bx('S', u - 0.19, u + 0.19, v - 0.19, v + 0.19, 0.735, 0.75); bx('C', u - 0.2, u + 0.2, v - 0.2, v + 0.2, 0.75, 0.80)
        const vb = v - s * 0.18; for (const du of [-0.17, 0.17]) add('S', CYL(u + du, vb, 0.011, 0.80, 1.06, 8)); bx('S', u - 0.19, u + 0.19, vb - 0.008, vb + 0.008, 0.93, 1.06)
        ST.stools++; blkC(u, v, 0.22) }
      // ── 11차 핀(u17.69 v31.00): 구조 · 룩 = s05_4 그대로, 태블릿 = s05_9 그대로. 큰 화면 3 · 끝 키오스크 2 · 기둥 받침 태블릿은 뺀다
      // 가운데 진열단(s05_4): 낮은 스틸 받침 + 양면으로 비스듬히 누운 흰 트레이(책 · 잡지를 눕혀 표지가 보이게) + 앞 턱
      { const L0 = XA + 0.12, L1 = XB - 0.12, keep = seed
        add('S', plan(stad(L0, L1, yc, 0.302), [], TOP, TOP + 0.085)); add('M', plan(stad(L0, L1, yc, 0.308), [stad(L0, L1, yc, 0.295).reverse()], TOP + 0.085, TOP + 0.095)) // 둥근 받침
        const TA = 0.66, TL = 0.33, N = 13, PT = (L1 - L0) / N, TWD = PT - 0.035, TH0 = TOP + 0.105, WT = []
        const tb = (w, t, l, x, y, z, u, s) => { const g = new T.BoxGeometry(w, t, l); g.translate(x, y, z); g.rotateX(TA); g.translate(0, TH0, 0.285); return [g, M4(u, 0, yc, s < 0 ? 0 : Math.PI)] } // 트레이 좌표: z- = 위쪽
        for (const s of [-1, 1]) for (let i = 0; i < N; i++) { const u = L0 + (i + 0.5) * PT
          WT.push(tb(TWD, 0.010, TL, 0, 0.005, -TL / 2, u, s), tb(TWD, 0.034, 0.010, 0, 0.017, 0.005, u, s)) // 판 · 앞 턱
          for (const e of [-1, 1]) WT.push(tb(0.008, 0.026, TL, e * (TWD / 2 - 0.004), 0.013, -TL / 2, u, s)) // 옆 턱
          add('S', BOXG(u - TWD * 0.32, u + TWD * 0.32, Math.min(yc + s * 0.05, yc + s * 0.24), Math.max(yc + s * 0.05, yc + s * 0.24), TOP + 0.09, TOP + 0.125)) // 밑받침
          if ([1, 4, 8, 11].includes(i)) { add('K', tb(0.262, 0.012, 0.184, 0, 0.017, -TL / 2 - 0.004, u, s)); GL.screen.push(tb(0.238, 0.002, 0.16, 0, 0.0245, -TL / 2 - 0.004, u, s)); ST.tablets = (ST.tablets || 0) + 1 } // 태블릿: 책 트레이 사이사이
          else for (const e of [-1, 1]) { const w = 0.185 + rnd() * 0.04, d = 0.215 + rnd() * 0.035; PB.V.push([...tb(w, 0.02, d, e * TWD * 0.235, 0.021, -d / 2 - 0.006, u, s), BK[Math.floor(rnd() * BK.length)]]); ST.books++ } }
        put(merge(WT), mkMat('#F3F0EA', 0.55, 0), '3안 미니바 흰 트레이')
        const GH = TOP + 0.90, GR = 0.017, RB = 0.11, FIN = [], half = (L1 - L0) / 2 - 0.2
        for (const x0 of [L0 + 0.05, L1 - 0.05 - half]) { const x1 = x0 + half, xm = (x0 + x1) / 2
          for (const x of [x0, x1]) add('S', CYL(x, yc, GR, TOP + 0.08, GH - RB, 16)); add('S', CYL(xm, yc, GR * 0.85, TOP + 0.08, GH, 16)); add('S', CYLU(x0 + RB, x1 - RB, yc, GH, GR, 16))
          add('S', [new T.TorusGeometry(RB, GR, 12, 16, Math.PI / 2), M4(x1 - RB, GH - RB, yc)]); add('S', [new T.TorusGeometry(RB, GR, 12, 16, Math.PI / 2).rotateZ(Math.PI / 2), M4(x0 + RB, GH - RB, yc)]) // 둥근 모서리
          for (const c of [(x0 + xm) / 2 + 0.02, (xm + x1) / 2 - 0.02]) { const w = half / 2 - 0.2, h0 = GH - 0.27
            glowBox('cream', c - w / 2, c + w / 2, yc - 0.05, yc + 0.05, h0, h0 + 0.135) // 빛 나는 속
            for (let k = 0; k < 5; k++) { const e = k === 2 ? 0.045 : 0.03; FIN.push(BOXG(c - w / 2 - e, c + w / 2 + e, yc - 0.115, yc + 0.115, h0 + 0.006 + k * 0.029, h0 + 0.011 + k * 0.029)) } // 날개 5겹
            bx('S', c - w * 0.42, c + w * 0.42, yc - 0.04, yc + 0.04, h0 + 0.138, h0 + 0.178) // 윗 몸체
            for (const d of [-w * 0.3, w * 0.3]) add('S', CYL(c + d, yc, 0.006, h0 + 0.178, GH, 8)) } }
        { const fm = new T.MeshBasicMaterial({ color: new T.Color('#FFF4E2').multiplyScalar(0.98), transparent: true, opacity: 0.72, depthWrite: false }); lit(merge(FIN), fm, '3안 미니바 조명 날개') }
        seed = keep; for (let i = 0; i < 60; i++) rnd() }
      for (let i = 0; i < 11; i++) for (const s of [-1, 1]) bstool(XA + 0.35 + 0.70 * i, yc + s * 0.86, -s)
      // (13차 핀 5) 상판 위 눕힌 책 줄 모두 뺌 — 태블릿 줄만 깔끔하게
      blk(XA - RE, XB + RE, yc - RE, yc + RE) }

    { const CU = 11.1, CV = 32.8, RY = -0.85, A = 0.60, FI = 0.27, Y0 = 0.84, Z0 = 0.27, PW = 0.50, PL = 0.70, Y = new T.Vector3(0, 1, 0)
      const bar = (k, a, b, t = 0.02) => { const p = new T.Vector3(...a), q = new T.Vector3(...b), d = q.clone().sub(p), g = new T.BoxGeometry(t, d.length(), t); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(Y, d.normalize())); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); add(k, [g, M4(CU, 0, CV, RY)]) }
      const sl = (x, l, up = 0) => [x, Y0 + l * Math.sin(A) + up, Z0 - l * Math.cos(A)] // 경사면 위 점(앞턱에서 l)
      for (const s of [-1, 1]) { const ft = sl(s * 0.25, 0.06, -0.03), rt = sl(s * 0.25, 0.58, -0.03), fb = [s * 0.36, 0, 0.33], rb = [s * 0.36, 0, -0.36], at = (p, q, k) => p.map((v, i) => v + (q[i] - v) * k)
        bar('S', ft, fb, 0.022); bar('S', rt, rb, 0.022); bar('S', ft, rt) // 앞다리 · 뒷다리 · 옆 윗대
        const f1 = at(fb, ft, 0.3), r1 = at(rb, rt, 0.21); bar('P', f1, r1, 0.02); bar('P', rt, at(f1, r1, 0.12), 0.02) } // 주황: 옆 아래 가로대 · 사선
      for (const l of [0.06, 0.58]) bar('S', sl(-0.25, l, -0.03), sl(0.25, l, -0.03)); bar('P', [-0.33, 0.25, -0.005], [0.33, 0.25, -0.005])
      const half = (s, w, t, l, lift, inset = 0) => { const g = new T.BoxGeometry(w, t, l); g.translate(s * (w / 2 + 0.004), lift + t / 2, -l / 2 - inset); g.rotateZ(s * FI); g.rotateX(A); g.translate(0, Y0, Z0); return g }
      const at2 = (g) => [g, M4(CU, 0, CV, RY)]
      for (const s of [-1, 1]) { add('S', at2(half(s, PW + 0.02, 0.006, PL + 0.02, 0))); add('S', at2(half(s, PW * 0.92, 0.05, 0.005, 0, -0.008))) // 받침 판 · 앞 턱
        const C = s < 0 ? ['#7A2A10', '#A63E1C', '#D9772E', '#E8B65A', '#8C3313', '#C4551F', '#6A2410'] : ['#0F5F5C', '#1E8C80', '#7DBE8C', '#D8DFA0', '#2A9C92', '#14706C', '#48B0A0']
        for (let i = 0; i < 7; i++) PB.V.push([half(s, PW - i * 0.006, 0.004, PL - 0.004 * i, 0.008 + i * 0.0085), M4(CU, 0, CV, RY), C[i]])
        const cv = document.createElement('canvas'); cv.width = 500; cv.height = 700; const x = cv.getContext('2d'), G = x.createLinearGradient(0, 0, 500, 700), el = (cx, cy, a, b, r, c) => { x.beginPath(); x.ellipse(cx, cy, a, b, r, 0, 7); x.fillStyle = c; x.fill() }
        if (s < 0) { G.addColorStop(0, '#5A1D0C'); G.addColorStop(1, '#A03A16'); x.fillStyle = G; x.fillRect(0, 0, 500, 700); el(270, 350, 185, 130, 0.5, 'rgba(214,92,36,.55)'); el(310, 370, 120, 85, 0.5, 'rgba(228,110,48,.6)'); el(340, 385, 70, 48, 0.5, 'rgba(240,150,90,.75)') }
        else { G.addColorStop(0, '#0E6E72'); G.addColorStop(1, '#35A48E'); x.fillStyle = G; x.fillRect(0, 0, 500, 700); el(255, 330, 190, 135, 0.35, 'rgba(160,205,130,.85)'); el(235, 290, 120, 85, 0.35, 'rgba(206,226,150,.9)'); el(235, 280, 78, 56, 0.35, 'rgba(250,226,170,1)') }
        const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; const pm = mkMat('#ffffff', 0.18, 0); pm.map = tx
        const pg = new T.PlaneGeometry(PW - 0.045, PL - 0.03); pg.rotateX(-Math.PI / 2); pg.translate(s * ((PW - 0.045) / 2 + 0.006), 0.0705, -(PL - 0.03) / 2 - 0.004); pg.rotateZ(s * FI); pg.rotateX(A); pg.translate(0, Y0, Z0); put(pg.applyMatrix4(M4(CU, 0, CV, RY)), pm, '3안 대형 아트북 펼친 면') }
      { const g = new T.CylinderGeometry(0.1, 0.1, 0.006, 40); g.rotateX(Math.PI / 2); g.translate(0, 0.005, 0.012); g.rotateX(A); g.translate(0, Y0, Z0); add('S', at2(g)) } // 앞 가운데 둥근 받침
      { const g = new T.BoxGeometry(0.03, 0.012, PL - 0.01); g.translate(0, 0.066, -PL / 2); g.rotateX(A); g.translate(0, Y0, Z0); PB.V.push([g, M4(CU, 0, CV, RY), '#E9D9A8']) } // 책등 속
      ST.books++; blk(CU - 0.42, CU + 0.42, CV - 0.45, CV + 0.45) }
    // <<<SEC B
    // >>>SEC A (16차 분업 구역 — 이 표시 사이만 고친다)
    // ═════════ ⑤ 우물 영역 3 — 양방향 다이너 바(메인). 17차(가이드 1장 · 레퍼런스 그림23): 구조를 레퍼런스대로 — 우리 공간(기둥 (7.9, 15.8) · 양면 사용) · 팔레트로 ═════════
    // 바: 헤어라인 스틸 몸통(아래) + 레드 띠(위) + 넓은 스틸 상판 + 굵은 둥근 미러 앞 테 · 밑 빛 줄 · 발 레일
    // 안쪽: 키 큰 양면 책장(먹색 뒷판 · 스틸 칸 6단 · 칸 밑 크림 빛) — 맨 아랫단까지 책을 채우고 전면 · 측면 섞음, 오렌지 메뉴 판 · 알약 명판 · 걸린 주문표(모두 글자 없음)
    // 위: 올린 먹색 헤더(판 나눔 미러 줄 · 위아래 오렌지 발광선 · 레드 밑판 · 천장 레드 봉) + 양끝 레드 관 기둥과 글로브 등 고리
    const WARM = [] // 19차: 따뜻한 호박빛 발광면(밑 빛 · 레일 · 칸 밑) — SEC A 끝에서 한 번에
    // 19차 바 스툴(레퍼런스 그림23): 넓은 원판 + 나팔 받침 · 굵은 기둥 · 미러 발 고리 · 미러 좌판 링 + 두툼한 둥근 레드 쿠션
    const barStool = (u, v, cream) => { add('S', [new T.CylinderGeometry(0.2, 0.21, 0.022, 32), M4(u, 0.011, v)]); add('M', [new T.CylinderGeometry(0.04, 0.12, 0.075, 28), M4(u, 0.0595, v)])
      add('S', CYL(u, v, 0.03, 0.09, 0.70, 16)); add('M', CYL(u, v, 0.042, 0.28, 0.32, 16)); add('M', [new T.TorusGeometry(0.19, 0.012, 8, 36).rotateX(Math.PI / 2), M4(u, 0.30, v)])
      for (let k = 0; k < 3; k++) { const a = (k * 2 * Math.PI) / 3 + 0.5; add('M', [new T.BoxGeometry(0.15, 0.012, 0.012), M4(u + 0.115 * Math.cos(a), 0.30, v + 0.115 * Math.sin(a), a)]) }
      add('S', [new T.CylinderGeometry(0.08, 0.12, 0.025, 24), M4(u, 0.7125, v)]); add('M', CYL(u, v, 0.2, 0.722, 0.745, 36))
      const k = cream ? 'C' : 'P'; add(k, CYL(u, v, 0.198, 0.745, 0.785, 36)); add(k, [new T.TorusGeometry(0.176, 0.024, 10, 36).rotateX(Math.PI / 2), M4(u, 0.785, v)]); add(k, CYL(u, v, 0.178, 0.785, 0.809, 36))
      ST.stools++; blkC(u, v, 0.22) }
    { const cy = 15.8, XA = 5.0, XB = 10.8, RT = 1.05, RI = 0.58, RB = 0.97, TOP = 1.05, st = (r, n = 24) => stad(XA, XB, cy, r, true, true, n)
      add('K', plan(st(RB - 0.06), [], -0.005, 0.10)) // 들인 걸레받이
      // 19차(감도): 따뜻한 밑 빛 — 들인 걸레받이 면 전체가 호박빛으로 + 바닥에 번진 빛 띠
      WARM.push(plan(st(RB - 0.054), [st(RB - 0.06).reverse()], 0.012, 0.094))
      WARM.push(plan(st(RB + 0.012), [st(RB - 0.054).reverse()], 0.001, 0.0025))
      add('S', plan(st(RB), [st(RB - 0.03).reverse()], 0.10, 0.80)) // 몸통 스틸(아래)
      add('M', plan(st(RB + 0.006), [st(RB - 0.01).reverse()], 0.10, 0.165)) // 미러 킥 판(살짝 나옴)
      add('K', plan(st(RB + 0.0065), [st(RB + 0.001).reverse()], 0.164, 0.168)) // 킥 위 그림자 줄눈
      const OL = []; for (const h of [0.26, 0.42, 0.58, 0.74, 0.90]) OL.push(plan(st(RB + 0.012), [st(RB + 0.001).reverse()], h, h + 0.014)); add('S', plan(st(RB + 0.001), [st(RB - 0.03).reverse()], 0.80, TOP - 0.045)) // 레드 띠(위)
      
      add('M', plan(st(RB + 0.009), [st(RB - 0.01).reverse()], TOP - 0.058, TOP - 0.045)) // 띠 위 미러 줄
      { const GV = '#8F3214', rr = RB + 0.0045, g0 = 0.812, g1 = TOP - 0.062, gp = 0.075 // 레드 띠 세로 홈(그림15 타일 리듬)
        if (0) for (let x = XA + 0.02; x <= XB - 0.02; x += gp) for (const s of [-1, 1]) bx('V', x - 0.003, x + 0.003, cy + s * rr - 0.002, cy + s * rr + 0.002, g0, g1, GV)
        const na = 0
        for (const [ux, a0] of [[XB, -Math.PI / 2], [XA, Math.PI / 2]]) for (let i = 1; i < na; i++) { const a = a0 + (Math.PI * i) / na
          PB.V.push([new T.BoxGeometry(0.004, g1 - g0, 0.006), M4(ux + rr * Math.cos(a), (g0 + g1) / 2, cy + rr * Math.sin(a), a), GV]) } }
      for (let x = XA + 0.95; x < XB - 0.3; x += 0.95) for (const s of [-1, 1]) bx('K', x - 0.002, x + 0.002, cy + s * RB - 0.002, cy + s * RB + 0.002, 0.10, 0.99) // 판 줄눈
      add('S', plan(st(RT), [], TOP - 0.045, TOP)) // 상판 — 21차 핀 4: 안쪽 낮은 작업면 단차 없앰(한 판으로)
      { const ER = 0.04, EH = TOP - 0.028 // 19차: 더 굵고 둥근 미러 앞 테 + 밑 그림자 줄 + 상판 위 얇은 스틸 띠
        add('M', CYLU(XA, XB, cy - RT, EH, ER, 20)); add('M', CYLU(XA, XB, cy + RT, EH, ER, 20)) // 굵은 둥근 앞 테
        add('M', ARC(XB, cy, EH, RT, ER, -Math.PI / 2, Math.PI / 2, 48)); add('M', ARC(XA, cy, EH, RT, ER, Math.PI / 2, 1.5 * Math.PI, 48))
        add('K', plan(st(RT - 0.03), [st(RT - 0.07).reverse()], EH - ER - 0.004, EH - ER + 0.002)) // 테 밑 그림자 줄
        add('M', plan(st(RT - 0.05), [st(RT - 0.062).reverse()], TOP, TOP + 0.003)) } // 상판 이음 미러 실선
      for (const s of [-1, 1]) add('M', CYLU(XA, XB, cy + s * (RB + 0.16), 0.20, 0.02)); add('M', ARC(XB, cy, 0.20, RB + 0.16, 0.02, -Math.PI / 2, Math.PI / 2, 36)); add('M', ARC(XA, cy, 0.20, RB + 0.16, 0.02, Math.PI / 2, 1.5 * Math.PI, 36))
      for (let x = XA + 0.5; x < XB; x += 1.2) for (const s of [-1, 1]) add('S', [new T.BoxGeometry(0.03, 0.03, 0.17), M4(x, 0.20, cy + s * (RB + 0.08))])
      for (const [ux, a0] of [[XB, 0], [XA, Math.PI]]) for (const a of [-0.9, 0, 0.9]) add('S', [new T.BoxGeometry(0.17, 0.03, 0.03), M4(ux + (RB + 0.08) * Math.cos(a0 + a), 0.20, cy + (RB + 0.08) * Math.sin(a0 + a), -(a0 + a))])
      // ── 가운데 키 큰 양면 책장(레퍼런스 뒤 책장 벽): 기둥 양쪽 3칸씩, 선반 0.90(작업면) · 1.20 · 1.50 · 1.80 · 2.10 · 2.40, 머리 캡 2.60
      const SX0 = 5.45, SX1 = 10.35, SY0 = 15.52, SY1 = 16.08, TW = [7.70, 8.10], HS = [1.20, 1.54, 1.88, 2.22, 2.56], HT = 2.90, MENU = [1, 4] // 21차 핀 5 · 6: 첫 줄(0.90–1.20)은 막고 위로 한 줄(캡 2.924 < 헤더 밑판 3.145)
      const BAYS = []; for (const [a, b] of [[SX0, TW[0] - 0.015], [TW[1] + 0.015, SX1]]) for (let i = 0; i < 3; i++) BAYS.push([a + ((b - a) * i) / 3, a + ((b - a) * (i + 1)) / 3])
      bx('S', SX0, SX1, 15.79, 15.81, 0.90, HT) // 먹색 뒷판(양면)
      for (const f of [SY0, SY1]) bx('S', SX0, SX1, f - 0.006, f + 0.006, TOP - 0.01, HS[0]) // 21차 핀 5: 상판 위 첫 칸을 막은 스틸 판
      bx('B', SX0 - 0.012, SX1 + 0.012, SY0 - 0.012, SY1 + 0.012, HT, HT + 0.03) // 머리 캡
      for (const x of [...new Set(BAYS.flat().map((x) => x.toFixed(3)))].map(Number)) bx('S', x - 0.008, x + 0.008, SY0, SY1, 0.90, HT) // 칸막이
      bx('W', TW[0] - 0.015, TW[1] + 0.015, SY0 - 0.015, SY1 + 0.015, 0.90, 3.795) // 기둥 감싸기(스틸, 우물 속까지)
      const MP = [] // 오렌지 메뉴 판(발광, 무지)
      BAYS.forEach(([a, b], bi) => { const menu = MENU.includes(bi), w = b - a
        for (let r = 0; r < HS.length; r++) { if (menu && r === 2) continue
          bx('B', a + 0.008, b - 0.008, SY0 - 0.004, SY1 + 0.004, HS[r] - 0.006, HS[r] + 0.018) }
        for (const s of [-1, 1]) { const f = s < 0 ? SY0 : SY1, face = s < 0 ? 'v-' : 'v+', fz = (d0, d1) => [Math.min(f - s * d0, f - s * d1), Math.max(f - s * d0, f - s * d1)]
          for (let r = 0; r < HS.length; r++) { const h = HS[r] + 0.018, top = r + 1 < HS.length ? HS[r + 1] : HT, hm = Math.min(0.28, top - h - 0.03)
            if (r) { const [p, q] = fz(0.012, 0.04); WARM.push(BOXG(a + 0.02, b - 0.02, p, q, HS[r] - 0.011, HS[r] - 0.006)) }
            if (menu && (r === 1 || r === 2)) continue
            const q = 0.1; if (r === 2 || r === 3) { for (let i = 0; i < 3; i++) faceOut(a + w * (i + 0.5) / 3, f - s * 0.1, h, 0.185, 0.26, face, 0.16); continue }
            if (r === 0) { books('u', a + 0.016, b - 0.016, h, f, s, 0.22, hm, 0.03); continue } // 맨 아랫단: 빽빽하게
            if (q < 0.5) books('u', a + 0.016, b - 0.016, h, f, s, 0.22, hm, 0.1)
            else if (q < 0.82) { faceOut(a + w * 0.24, f - s * 0.11, h, Math.min(0.2, w * 0.36), hm * 0.95, face, 0.16); if (rnd() < 0.5) faceOut(a + w * 0.24 + 0.012, f - s * 0.07, h, Math.min(0.19, w * 0.34), hm * 0.85, face, 0.12); books('u', a + w * 0.48, b - 0.016, h, f, s, 0.22, hm, 0.06) }
            else { pile(a + w * 0.26, f - s * 0.13, h, 3 + Math.floor(rnd() * 3), (rnd() - 0.5) * 0.2, 0.9); books('u', a + w * 0.52, b - 0.016, h, f, s, 0.22, hm, 0.06) } }
          if (menu) { // 메뉴 판(1.53–2.07): 먹색 테 + 오렌지 발광 판 + 밑 스틸 턱
            { const [p, q] = fz(0.008, 0.03); bx('K', a + 0.05, b - 0.05, p, q, 1.57, 2.17) }
            { const [p, q] = fz(0.004, 0.008); MP.push(BOXG(a + 0.065, b - 0.065, p, q, 1.585, 2.155)) }
            { const [p, q] = fz(-0.03, 0.03); bx('S', a + 0.05, b - 0.05, p, q, 1.552, 1.57) }
            // 걸린 주문표: 21차에 첫 줄을 막아 뺌
            if (false) { const rv = f - s * -0.02; add('M', CYLU(a + 0.04, b - 0.04, rv, 1.165, 0.005, 8)); for (const x of [a + 0.04, b - 0.04]) { const [p, q] = fz(-0.025, 0); bx('S', x - 0.006, x + 0.006, p, q, 1.158, 1.172) }
            for (let x = a + 0.08; x < b - 0.08; x += 0.075) { const [p, q] = fz(-0.0225, -0.0205); bx('C', x - 0.024, x + 0.024, p, q, 1.07 + rnd() * 0.02, 1.16) } } } } })
      for (const s of [-1, 1]) { const rv = (s < 0 ? SY0 : SY1) + s * 0.05, tv = rv + s * 0.008
        add('M', CYLU(6.72, 9.08, rv, 1.182, 0.008, 12)); for (const x of [6.76, 7.45, 8.35, 9.04]) bx('S', x - 0.006, x + 0.006, Math.min(rv, rv - s * 0.05), Math.max(rv, rv - s * 0.05), 1.176, 1.188)
        for (let x = 6.82, i = 0; x < 9.0; x += 0.135, i++) { const l = 0.092 + (i * 7 % 3) * 0.008; PB.V.push([...BOXG(x - 0.032, x + 0.032, Math.min(tv, tv + s * 0.002), Math.max(tv, tv + s * 0.002), 1.178 - l, 1.180), '#FBF9F4']) } }
      lit(merge(MP), glow('#F2763A', 0.95), '3안 메뉴 판(무지)')
      // 알약 명판(레퍼런스 'Order Here' 자리, 글자 없음): 기둥 감싸기 양면, 미러 테 + 크림 면, 짧은 받침 2
      for (const s of [-1, 1]) { const wf = s < 0 ? SY0 - 0.015 : SY1 + 0.015, V = (d) => wf - s * -d, vv = (d0, d1) => [Math.min(V(d0), V(d1)), Math.max(V(d0), V(d1))]
        add('M', elev(rrect(7.70, 8.10, 1.98, 2.12, 0.07), [], ...vv(0.02, 0.04))); add('C', elev(rrect(7.712, 8.088, 1.992, 2.108, 0.058), [], ...vv(0.038, 0.046)))
        for (const x of [7.80, 8.00]) add('S', CYLV(...vv(0, 0.02), x, 2.05, 0.006, 8)) }
      // 상판 위(레퍼런스): 유리 돔(안에 책) 4 · 글로브 스탠드 2 · 벨 · 펼친 책
      for (const [u, s] of [[6.7, -1], [10.1, -1], [6.9, 1], [10.0, 1]]) { pile(u, cy + s * 0.82, TOP + 0.02, 2, rnd(), 0.55); dome(u, cy + s * 0.82, TOP, 0.14) }
      for (const [u, s] of [[8.9, -1], [5.9, 1]]) { const v = cy + s * 0.80
        add('M', CYL(u, v, 0.05, TOP, TOP + 0.012, 16)); add('M', CYL(u, v, 0.006, TOP + 0.012, TOP + 0.27, 8)); add('M', CYL(u, v, 0.022, TOP + 0.26, TOP + 0.28, 12)); GL.cream.push([new T.SphereGeometry(0.065, 20, 14), M4(u, TOP + 0.335, v)]) }
      { const u = 7.35, v = cy - 0.86; add('M', [new T.SphereGeometry(0.04, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M4(u, TOP, v)]); add('M', CYL(u, v, 0.006, TOP + 0.038, TOP + 0.05, 8)) } // 벨
      for (const [u, s] of [[8.25, -1], [8.9, 1]]) { const v = cy + s * 0.80; for (const d of [-1, 1]) add('C', [new T.BoxGeometry(0.15, 0.006, 0.21), M4(u + d * 0.074, TOP + 0.008, v, 0, 0, d * 0.07)]); pile(u + 0.3, v, TOP, 1, 0.3, 0.8) } // 펼친 책 + 덮은 책
      // ── 헤더(올림): 먹색 띠 2.80–3.24 + 판 나눔 미러 줄(2단 × 6칸, 글자 없음) + 위아래 오렌지 발광선 + 레드 밑판(다운라이트) + 스틸 윗캡 + 천장 레드 봉
      { const CR = 1.10, H0 = 3.18, H1 = 3.40 // 18차 핀 1: 더 높이 · 두께 절반(0.44 → 0.22)
        lit(merge([plan(st(CR + 0.02), [st(CR - 0.02).reverse()], H0 + 0.014, H1)]), glow('#FFF3E4', 0.97), '3안 캐노피 하얀 라이팅 박스')
        OL.push(plan(st(CR + 0.03), [st(CR + 0.012).reverse()], H0 - 0.024, H0 - 0.004)); add('S', plan(st(CR + 0.028), [st(CR - 0.02).reverse()], H0 - 0.004, H0 + 0.014)); lit(merge(OL), glow('#FF8A4A', 1.0), '3안 주황 빛 줄')
        
        for (let i = 0; i < 0; i++) { const x = XA + ((XB - XA) * i) / 6; for (const s of [-1, 1]) { const o = cy + s * (CR + 0.019), p = cy + s * (CR + 0.024); bx('M', x - 0.005, x + 0.005, Math.min(o, p), Math.max(o, p), H0, H1) } }
        for (const [ux, a0] of [[XB, 0], [XA, Math.PI]]) for (const a of []) add('M', CYL(ux + (CR + 0.021) * Math.cos(a0 + a), cy + (CR + 0.021) * Math.sin(a0 + a), 0.006, H0, H1, 6))
        add('S', plan(st(CR + 0.01), [st(CR - 0.45).reverse()], H0 - 0.035, H0)) // 레드 밑판
        add('S', plan(st(CR + 0.024), [st(CR - 0.024).reverse()], H1, H1 + 0.02)) // 윗캡
        for (let x = XA + 0.5; x < XB - 0.2; x += 0.9) for (const s of [-1, 1]) GL.cream.push([new T.CylinderGeometry(0.035, 0.035, 0.004, 16), M4(x, H0 - 0.037, cy + s * (CR - 0.22))]) // 다운라이트
        for (const u of [5.4, 7.9, 10.4]) for (const s of [-1, 1]) add('S', CYL(u, cy + s * CR, 0.016, H1 + 0.02, 3.80, 10)) // 천장 매단 레드 봉
        // 양끝 레드 관 기둥 + 글로브 등 고리(레퍼런스): 상판에서 밑판까지, 고리 h 2.50 위 글로브 5
        const RG = 0.80, HG = 2.47
        for (const [ux, a0] of [[XB, -Math.PI / 2], [XA, Math.PI / 2]]) {
          for (const s of [-1, 1]) { add('S', CYL(ux, cy + s * RG, 0.034, TOP - 0.005, H0 - 0.035, 16)); add('M', CYL(ux, cy + s * RG, 0.05, TOP - 0.005, TOP + 0.02, 16)) }
          } } // 18차 핀 2: 반원 고리 · 글로브 등 삭제(관 기둥만)
      // 스툴(바 둘레 전체, 0.62 간격, 오렌지 2 : 크림 1)
      { const R = RT + 0.42, S = XB - XA, Ac = Math.PI * R, L = 2 * S + 2 * Ac, n = Math.round(L / 0.82) // 21차 핀 3: 수량 줄이고 간격 넓힘
        for (let i = 0; i < n; i++) { let s = (i + 0.5) * L / n, u, v
          if (s < S) { u = XA + s; v = cy - R } else if ((s -= S) < Ac) { const a = -Math.PI / 2 + s / R; u = XB + R * Math.cos(a); v = cy + R * Math.sin(a) } else if ((s -= Ac) < S) { u = XB - s; v = cy + R } else { s -= S; const a = Math.PI / 2 + s / R; u = XA + R * Math.cos(a); v = cy + R * Math.sin(a) }
          barStool(u, v, i % 3 === 2) } }
      for (let u = XA - RT - 0.05; u <= XB + RT + 0.05; u += 0.05) for (let v = cy - RT - 0.05; v <= cy + RT + 0.05; v += 0.05) { const du = u < XA ? u - XA : u > XB ? u - XB : 0; if (du * du + (v - cy) * (v - cy) <= (RT + 0.05) ** 2) cellOn(u, v) } }
    // 13차 핀 3: 보이드 옆 기둥(7.9, 27.65) — 원본 면이 두 겹(겹친 면 · 2.4cm 턱)이라 면 색이 갈려 보임 → 벽색 한 겹으로 감쌈(바닥 → 천장)
    bx('W', 7.722, 8.412, 27.322, 27.876, -0.005, 3.497)
    const W9 = {} // ⑥ 창 카운터를 ⑨ 에서도 씀
    // ═════════ ⑥ 남측 창가 벤치(≤0.45, 하부 책칸) — A 벤치 · B 낮은 탁자 · C 팔걸이 벤치를 다른 길이로 섞어 반복을 깬다 ═════════
    { const Y0 = 11.48, Y1 = 11.93
      // 17차 핀 9: 창 카운터가 이 창 벽면을 따라 쭉 이어짐(기둥 7.9 · 15.8 만 비움) — 벤치 모듈(A · B · C)은 이 줄에서 뺌(아래 코드는 남겨 둠)
      const MODS = [[0.25, 7.55, 'W'], [8.25, 15.48, 'W']]
      // 창 카운터(17차, 가이드 2장 · 레퍼런스 그림15 그대로): 옅은 돌 상판 + 둥근 미러 앞 엣지 · 유리에 수직인 스틸 판 다리 · 상판 위 발광 관 레일(스틸 기둥 · 미러 고리) · 크림 스툴(외다리 · 원판 받침)
      // 끝에 바닥 → 천장 먹색 봉 + 알약 명판(그림26, 크림 면 · 글자 없음). G = 유리 면, dir = 실내 쪽(+1/-1), ax = 'u'(유리가 v = G) 또는 'v'(유리가 u = G)
      const winBar = (x0, x1, G = 11.30, dir = 1, ax = 'u') => {
        const D = (d) => G + dir * d, AL = ax === 'u'
        const B = (k, a0, a1, d0, d1, h0, h1) => { const p = Math.min(D(d0), D(d1)), q = Math.max(D(d0), D(d1)); AL ? bx(k, a0, a1, p, q, h0, h1) : bx(k, p, q, a0, a1, h0, h1) }
        const PT = (a, d) => (AL ? [a, D(d)] : [D(d), a]), RODA = (a0, a1, d, h, r, n = 12) => (AL ? CYLU(a0, a1, D(d), h, r, n) : CYLV(a0, a1, D(d), h, r, n))
        const T0 = 0.06, T1 = 0.56, TH = 1.06, faceIn = AL ? (dir > 0 ? 'v+' : 'v-') : (dir > 0 ? 'u+' : 'u-'), ryIn = { 'v-': 0, 'v+': Math.PI, 'u+': Math.PI / 2, 'u-': -Math.PI / 2 }[faceIn]
        B('O', x0, x1, T0, T1, TH - 0.04, TH) // 오크 상판(4cm)
        B('P', x0, x1, T1, T1 + 0.006, TH - 0.042, TH - 0.001); B('P', x0, x1, T0 - 0.006, T0, TH - 0.042, TH - 0.001)
        // 19차: 앞 엣지 밑 스틸 계단 턱(그림15 몰딩) · 상판 위 얇은 미러 인레이 · 양 끝 스틸 마구리
        B('S', x0, x1, T1 - 0.03, T1 - 0.006, TH - 0.07, TH - 0.04); B('K', x0, x1, T1 - 0.028, T1 - 0.008, TH - 0.074, TH - 0.07)
        B('M', x0, x1, T1 - 0.06, T1 - 0.052, TH, TH + 0.0015)
        for (const [p, q] of [[x0 - 0.006, x0], [x1, x1 + 0.006]]) B('P', p, q, T0 - 0.006, T1 + 0.006, TH - 0.042, TH - 0.001)
        const nf = Math.max(2, Math.ceil((x1 - x0 - 0.3) / 1.4)), fins = Array.from({ length: nf + 1 }, (_, i) => x0 + 0.15 + ((x1 - x0 - 0.3) * i) / nf)
        for (const x of fins) B('S', x - 0.03, x + 0.03, T0 + 0.06, T0 + 0.36, -0.005, TH - 0.04) // 스틸 판 다리(넓적한 접은 판)
        // 발광 관 레일(상판 위 0.42)
        const RH = TH + 0.42, rd = T0 + 0.07
        for (let k = 0, m = Math.max(2, Math.round((x1 - x0) / 1.8)); k < m; k++) { const [u, v] = PT(x0 + (x1 - x0) * (k + 0.5) / m, T0 + 0.16); add('K', CYL(u, v, 0.045, TH, TH + 0.012, 24)); add('K', CYL(u, v, 0.006, TH + 0.01, TH + 0.40, 10)); add('K', CYL(u, v, 0.13, TH + 0.40, TH + 0.418, 36)); GL.cream.push(CYL(u, v, 0.115, TH + 0.396, TH + 0.40, 36)) }
        
        // 소품(레퍼런스): 스틸 받침에 세운 표지 책 2권씩 · 눕힌 책
        const L = x1 - x0, tt = TH
        for (const k of [0.2, 0.52, 0.82]) { const [u, v] = PT(x0 + L * k, T0 + 0.11); add('S', [new T.BoxGeometry(0.30, 0.012, 0.07), M4(u, tt + 0.006, v, ryIn)])
          faceOut(u - (AL ? 0.07 : 0), v - (AL ? 0 : 0.07), tt + 0.012, 0.16, 0.22, faceIn, 0.3); faceOut(u + (AL ? 0.08 : 0), v + (AL ? 0 : 0.08), tt + 0.012, 0.15, 0.21, faceIn, 0.34) }
        { const [u, v] = PT(x0 + L * 0.37, T0 + 0.22); pile(u, v, tt, 2, 0.2, 0.8) }
        // 알약 명판: 끝(x1 쪽) 바닥 → 천장 먹색 봉 + 실내 쪽으로 내민 명판(먹색 테 · 크림 면, 글자 없음)
        if (false) { const xc = x1 - 0.04, hc = 2.02, [pu, pv] = PT(xc, rd) // 18차 핀 3: 봉 명판은 빼고 기둥 상부 명판으로(아래 colDisp 뒤)
          add('K', CYL(pu, pv, 0.018, -0.005, 3.497, 12))
          B('K', xc - 0.008, xc + 0.008, rd, 0.12, hc - 0.012, hc + 0.012) // 팔
          B('K', xc - 0.012, xc + 0.012, 0.19, 0.41, hc - 0.07, hc + 0.07); B('C', xc - 0.016, xc + 0.016, 0.19, 0.41, hc - 0.058, hc + 0.058)
          for (const d of [0.19, 0.41]) { add('K', AL ? CYLU(xc - 0.012, xc + 0.012, D(d), hc, 0.07, 24) : CYLV(xc - 0.012, xc + 0.012, D(d), hc, 0.07, 24)); add('C', AL ? CYLU(xc - 0.016, xc + 0.016, D(d), hc, 0.058, 24) : CYLV(xc - 0.016, xc + 0.016, D(d), hc, 0.058, 24)) } }
        // 크림 스툴(외다리 · 원판 받침, 0.6 간격) — 창을 보고 앉음
        const ns = Math.max(2, Math.floor((L - 0.2) / 0.6)); for (let i = 0; i < ns; i++) { const [u, v] = PT(x0 + 0.1 + (L - 0.2) * (i + 0.5) / ns, 0.95)
          const [u2, v2] = PT(x0 + 0.1 + (L - 0.2) * (i + 0.5) / ns, 1.01), [u3, v3] = PT(x0 + 0.1 + (L - 0.2) * (i + 0.5) / ns, 0.90), [u4, v4] = PT(x0 + 0.1 + (L - 0.2) * (i + 0.5) / ns, 0.80)
          add('S', [new T.CylinderGeometry(0.19, 0.2, 0.016, 32), M4(u, 0.008, v)]); add('S', CYL(u3, v3, 0.02, 0.015, 0.70, 14)); add('L', CYL(u2, v2, 0.036, 0.09, 0.64, 18)); add('S', CYL(u2, v2, 0.012, 0.015, 0.70, 10)); add('S', CYL(u, v, 0.175, 0.695, 0.715, 28)); add('S', [new T.TorusGeometry(0.09, 0.008, 8, 24).rotateX(Math.PI / 2), M4(u4, 0.28, v4)])
          add('C', [new T.CylinderGeometry(0.19, 0.19, 0.075, 30), M4(u, 0.7525, v)]); ST.stools++; blkC(u, v, 0.21) }
        { const p = Math.min(D(0), D(T1 + 0.02)), q = Math.max(D(0), D(T1 + 0.02)); AL ? blk(x0, x1, p, q) : blk(p, q, x0, x1) } }
      W9.bar = winBar
      for (const [x0, x1, t] of MODS) {
        if (t === 'W') { winBar(x0, x1); continue }
        bx('K', x0 + 0.02, x1 - 0.02, Y0 + 0.02, Y1 - 0.02, -0.005, 0.06); bx('S', x0, x1, Y0, Y1, 0.06, 0.08)
        bx(t === 'B' ? 'R' : 'S', x0, x1, Y0, Y1, 0.33, 0.36)
        bx('S', x0, x0 + 0.012, Y0, Y1, 0.08, 0.33); bx('S', x1 - 0.012, x1, Y0, Y1, 0.08, 0.33); bx('S', x0 + 0.012, x1 - 0.012, 11.58, 11.592, 0.08, 0.33)
        if (t === 'B') { // 눕힌 책 2단: 가운데 칸막이 하나 + 중간 판
          const m = (x0 + x1) / 2; bx('S', m - 0.006, m + 0.006, 11.592, Y1, 0.08, 0.33); bx('S', x0 + 0.012, x1 - 0.012, 11.592, Y1 - 0.01, 0.20, 0.212)
          for (const [a, b] of [[x0 + 0.012, m - 0.006], [m + 0.006, x1 - 0.012]]) for (const h of [0.08, 0.212]) { let u = a + 0.12; while (u < b - 0.12) { pile(u, 11.78, h, 2 + Math.floor(rnd() * 3), (rnd() - 0.5) * 0.2); u += 0.26 } }
        } else {
          const n = Math.max(2, Math.round((x1 - x0) / 0.30)), w = (x1 - x0 - 0.024) / n
          for (let i = 1; i < n; i++) { const x = x0 + 0.012 + i * w; bx('S', x - 0.006, x + 0.006, 11.592, Y1, 0.08, 0.33) }
          for (let i = 0; i < n; i++) books('u', x0 + 0.012 + i * w + (i ? 0.006 : 0), x0 + 0.012 + (i + 1) * w - (i < n - 1 ? 0.006 : 0), 0.08, Y1, 1, 0.26, 0.235, 0.06)
          if (t === 'A') { add('C', [new T.BoxGeometry(x1 - x0 - 0.02, 0.075, Y1 - Y0 - 0.02), M4((x0 + x1) / 2, 0.355 + 0.0375, (Y0 + Y1) / 2)]); ST.benchSeats += Math.floor((x1 - x0) / 0.6) }
          else { add('R', [new T.BoxGeometry(x1 - x0 - 0.12, 0.065, Y1 - Y0 - 0.02), M4((x0 + x1) / 2 - 0.05, 0.355 + 0.0325, (Y0 + Y1) / 2)]); ST.benchSeats += Math.floor((x1 - x0 - 0.1) / 0.6)
            for (const v of [11.56, 11.85]) add('S', CYL(x1 - 0.05, v, 0.014, 0.355, 0.43, 10)); add('S', CYLV(11.56, 11.85, x1 - 0.05, 0.43, 0.014)) } // 스틸 U 팔걸이(0.444)
        }
        blk(x0, x1, Y0, Y1) } }

    // ═════════ 기둥 책장 전시(17차, 가이드 2장 · 레퍼런스 그림28 그대로): 기둥은 헤어라인 스틸 감싸기(레드 걸레받이 선) + 면마다 바닥 → 천장 미러 스틸 봉 2 ═════════
    // 봉 사이: 얇은 스틸 턱 선반 2(표지 책 · 흰 액자) 또는 미러 테 크림 판(액자 판, 무지) · 위 날개 등(스틸 판 + 밑 크림 빛)
    { const CL = 0.015
      // 19차: 기댄 표지 책 앞면에 사진 면(무지 · 두 톤) — faceOut 과 같은 기울기로 앞면에 얹음
      const PIC = [['#9AA58C', '#E9DFC9'], ['#C98A62', '#F2EEE6'], ['#7E8891', '#D9CFBA'], ['#B9A27E', '#2B2C30']]
      const picIn = (u, v, h, w, ht, ry, tilt) => { const [c1, c2] = PIC[Math.floor(rnd() * PIC.length)]
        for (const [pw, ph, py, pz, c] of [[w * 0.72, ht * 0.46, ht * 0.6, 0.0075, c1], [w * 0.5, ht * 0.08, ht * 0.16, 0.0075, c2]]) {
          const g = new T.BoxGeometry(pw, ph, 0.003); g.translate(0, py, pz); g.rotateX(-tilt); PB.V.push([g, M4(u, h + 0.003, v, ry), c]) } }
      const colDisp = (u0, u1, v0, v1, faces, panels = []) => {
        bx('W', u0 - CL, u1 + CL, v0 - CL, v1 + CL, -0.005, 3.497) // 20차: 공간 내 모든 기둥 같은 색(벽색 도장) — 스틸 감싸기 · 레드 걸레받이 선 대신
        for (const f of faces) { const alongV = f[0] === 'u', s = f[1] === '+' ? 1 : -1, base = alongV ? (s > 0 ? u1 : u0) + s * CL : (s > 0 ? v1 : v0) + s * CL
          const a0 = (alongV ? v0 : u0) - CL, a1 = (alongV ? v1 : u1) + CL, W = a1 - a0, N = (d) => base + s * d, at = (a, d) => (alongV ? [N(d), a] : [a, N(d)])
          const B = (p, q, d0, d1, h0, h1, k = 'S') => { const n0 = N(d0), n1 = N(d1); alongV ? bx(k, Math.min(n0, n1), Math.max(n0, n1), p, q, h0, h1) : bx(k, p, q, Math.min(n0, n1), Math.max(n0, n1), h0, h1) }
          const GW = (p, q, d0, d1, h0, h1) => { const n0 = N(d0), n1 = N(d1); WARM.push(alongV ? BOXG(Math.min(n0, n1), Math.max(n0, n1), p, q, h0, h1) : BOXG(p, q, Math.min(n0, n1), Math.max(n0, n1), h0, h1)) }
          const face = alongV ? (s > 0 ? 'u+' : 'u-') : (s > 0 ? 'v+' : 'v-'), ry = { 'v-': 0, 'v+': Math.PI, 'u+': Math.PI / 2, 'u-': -Math.PI / 2 }[face], P0 = a0 + 0.04, P1 = a1 - 0.04
          for (const a of [P0, P1]) { add('M', CYL(...at(a, 0.045), 0.016, -0.005, 3.497, 12)); for (const h of [0.45, 2.55]) B(a - 0.006, a + 0.006, 0, 0.045, h, h + 0.03) } // 미러 봉 + 벽 물림
          if (panels.includes(f)) { // 액자 판: 미러 테 + 크림 판 + 작은 사진 2(무지)
            B(P0 + 0.03, P1 - 0.03, 0.05, 0.068, 0.82, 1.94, 'M'); B(P0 + 0.045, P1 - 0.045, 0.066, 0.072, 0.835, 1.925, 'C')
            for (const [c, h, col] of [[0.35, 1.55, '#8C8A86'], [0.62, 1.32, '#CB4C20']]) { const m = a0 + W * c, n0 = N(0.071), n1 = N(0.075); PB.V.push(alongV ? [...BOXG(Math.min(n0, n1), Math.max(n0, n1), m - 0.05, m + 0.05, h, h + 0.12), col] : [...BOXG(m - 0.05, m + 0.05, Math.min(n0, n1), Math.max(n0, n1), h, h + 0.12), col]) }
            B(P0, P1, 0.035, 0.05, 1.94, 1.955) } // 거는 가로대
          else for (const h of [1.10, 1.52]) { B(P0 - 0.02, P1 + 0.02, 0.02, 0.15, h, h + 0.012); B(P0 - 0.02, P1 + 0.02, 0.138, 0.15, h + 0.012, h + 0.042, 'M') // 턱 선반
            const n = W > 0.45 ? 2 : 1; for (let i = 0; i < n; i++) { const c = a0 + (W * (i + 0.5)) / n, ww = Math.min(0.2, W / n - 0.05), [fu, fv] = at(c, 0.085)
              if (rnd() < 0.7) { faceOut(fu, fv, h + 0.012, ww, ww * 1.3, face, 0.2); picIn(fu, fv, h + 0.012, ww, ww * 1.3, ry, 0.2) } // 19차: 표지에 사진 면(그림28)
              else { const g = new T.BoxGeometry(ww, ww * 0.8, 0.012); g.translate(0, ww * 0.4, 0); g.rotateX(-0.2); PB.C.push([g, M4(fu, h + 0.015, fv, ry)]) } } } // 표지 책 · 흰 액자
          B(P0 - 0.05, P1 + 0.05, 0.03, 0.26, 2.12, 2.132); B(P0 - 0.05, P1 + 0.05, 0.245, 0.26, 2.10, 2.132); GW(P0 - 0.02, P1 + 0.02, 0.06, 0.23, 2.114, 2.12) // 날개 등(19차: 호박빛)
          if (!panels.includes(f)) for (const h of [1.10, 1.52]) GW(P0, P1, 0.03, 0.13, h - 0.004, h) } // 19차: 턱 선반 밑 빛 줄
        blk(u0 - 0.2, u1 + 0.2, v0 - 0.2, v1 + 0.2) }
      colDisp(7.73, 8.07, 19.53, 19.97, ['u-', 'u+', 'v-', 'v+'], ['u+', 'v-']) // ⑦ 두 낮은 서가 사이
      colDisp(15.58, 16.02, 27.48, 27.82, ['u-', 'u+', 'v-', 'v+'], ['u-', 'v+']) // ④ 서쪽
      colDisp(15.53, 16.07, 15.58, 16.02, ['u-', 'v-'], ['v-']) // ⑨ 라운지 칸 — 통로 쪽 면만
      colDisp(15.52, 16.08, 19.53, 19.97, ['u-'], ['u-']); colDisp(-0.3, 0.3, 27.3, 27.9, ['u+', 'v-'], ['v-'])
      colDisp(7.734, 8.065, 11.32, 12.065, ['u-', 'u+', 'v+'], []) // 18차 핀 5: 실내 면도 좌우와 같은 턱 선반 // ⑥ 창가 기둥(u 7.9) — 가이드 2장 앵글 앞
      colDisp(15.635, 15.967, 11.32, 12.065, ['u-', 'v+'], ['u-']) // ⑥ 창가 기둥(u 15.8)
      // 18차 핀 3 · 4: 알약 명판(그림26, 글자 없음)을 창가 기둥 실내 면 상부(h 2.71)에 붙여 실내 쪽으로 내밂 — 먹색 테 · 크림 면, 짧은 팔
      for (const xc of [7.78, 15.68]) { const v0 = 12.08, hc = 2.71
        bx('K', xc - 0.008, xc + 0.008, v0, v0 + 0.12, hc - 0.012, hc + 0.012); bx('K', xc - 0.02, xc + 0.02, v0 - 0.002, v0 + 0.01, hc - 0.05, hc + 0.05) // 팔 · 벽 물림
        bx('K', xc - 0.012, xc + 0.012, v0 + 0.19, v0 + 0.41, hc - 0.07, hc + 0.07); bx('C', xc - 0.016, xc + 0.016, v0 + 0.19, v0 + 0.41, hc - 0.058, hc + 0.058)
        for (const d of [0.19, 0.41]) { add('K', CYLU(xc - 0.012, xc + 0.012, v0 + d, hc, 0.07, 24)); add('C', CYLU(xc - 0.016, xc + 0.016, v0 + d, hc, 0.058, 24)) } } }
    // ═════════ 21차 핀 8: 남쪽 유리(v 27.10, u 18.06–23.7) 앞에도 ⑥ 창 카운터 같은 디자인 한 줄(창밖을 보는 스툴) ═════════
    W9.bar(18.30, 23.45, 27.10, 1, 'u')
    // ═════════ 21차 핀 1 · 2: 책 트레이 카트(레퍼런스 톤) — 스테인리스 각관 틀 · 자작 선반 3 · 반투명 스리 아크릴 옆판 · 바퀴 4 · 위 스틸 트레이에 세운 책 ═════════
    { const FROST = []
      const cart = (cu, cv, alongU) => { const L = 0.92, D = 0.52, H = 0.80, TB = 0.022, ry = alongU ? 0 : Math.PI / 2
        const P2 = (a, b) => (alongU ? [cu + a, cv + b] : [cu + b, cv + a])
        const R = (k, a0, a1, b0, b1, h0, h1) => (alongU ? bx(k, cu + a0, cu + a1, cv + b0, cv + b1, h0, h1) : bx(k, cu + b0, cu + b1, cv + a0, cv + a1, h0, h1))
        const FR = (a0, a1, b0, b1, h0, h1) => FROST.push(alongU ? BOXG(cu + a0, cu + a1, cv + b0, cv + b1, h0, h1) : BOXG(cu + b0, cu + b1, cv + a0, cv + a1, h0, h1))
        const ea = L / 2 - TB / 2, eb = D / 2 - TB / 2
        for (const a of [-ea, ea]) for (const b of [-eb, eb]) { R('S', a - TB / 2, a + TB / 2, b - TB / 2, b + TB / 2, 0.105, H + 0.03) // 기둥
          const [u, v] = P2(a, b); add('S', [new T.BoxGeometry(0.05, 0.012, 0.05), M4(u, 0.103, v)]); add('S', [new T.BoxGeometry(0.012, 0.05, 0.04), M4(u, 0.075, v, ry)]) // 바퀴 판 · 포크
          add('K', [new T.CylinderGeometry(0.042, 0.042, 0.026, 20).rotateX(Math.PI / 2), M4(u + (alongU ? 0.012 : 0), 0.042, v + (alongU ? 0 : 0.012), ry)]); add('M', [new T.CylinderGeometry(0.016, 0.016, 0.03, 12).rotateX(Math.PI / 2), M4(u + (alongU ? 0.012 : 0), 0.042, v + (alongU ? 0 : 0.012), ry)]) }
        for (const h of [0.15, 0.48, H]) { for (const b of [-eb, eb]) R('S', -L / 2, L / 2, b - TB / 2, b + TB / 2, h - 0.022, h); for (const a of [-ea, ea]) R('S', a - TB / 2, a + TB / 2, -D / 2, D / 2, h - 0.022, h) // 가로대
          R('Q', -L / 2 + TB, L / 2 - TB, -D / 2 + TB, D / 2 - TB, h - 0.012, h) } // 오렌지 아크릴 선반
        for (const b of [-D / 2 + 0.006, D / 2 - 0.006]) FR(-ea + TB / 2, ea - TB / 2, b - 0.003, b + 0.003, 0.15, H - 0.022) // 긴 옆 스리 아크릴
        for (const a of [-L / 2 + 0.006, L / 2 - 0.006]) FR(a - 0.003, a + 0.003, -eb + TB / 2, eb - TB / 2, 0.15, H - 0.022) // 짧은 옆
        // 위 스틸 트레이(0.80 × 0.42, 높이 0.12) — 바닥판 · 네 벽(두께 6mm, 위 테 1cm)
        const la = 0.40, lb = 0.21, th = 0.006, TH2 = 0.12, h0 = H + 0.004
        R('S', -la, la, -lb, lb, h0, h0 + th)
        for (const b of [-lb, lb]) R('S', -la, la, b - th / 2, b + th / 2, h0, h0 + TH2); for (const a of [-la, la]) R('S', a - th / 2, a + th / 2, -lb, lb, h0, h0 + TH2)
        for (const b of [-lb, lb]) R('S', -la - 0.004, la + 0.004, b - 0.006, b + 0.006, h0 + TH2 - 0.008, h0 + TH2)
        // 세운 책(레퍼런스: 트레이에 표지를 짧은 끝으로 향해 꽂음, 살짝 기울어짐)
        let a = -la + 0.02; while (a < la - 0.03) { const t = 0.012 + rnd() * 0.02, bw = 0.30 + rnd() * 0.08, bh = 0.22 + rnd() * 0.08, c = BC[Math.floor(rnd() * BC.length)]
          if (rnd() < 0.08) { a += 0.03; continue } if (a + t > la - 0.02) break
          const [u, v] = P2(a + t / 2, (rnd() - 0.5) * 0.02); PB.V.push([new T.BoxGeometry(t, bh, Math.min(bw, 2 * lb - 0.02)), M4(u, h0 + th + bh / 2, v, ry, 0, (alongU ? 1 : -1) * (rnd() - 0.3) * 0.12), c]); ST.books++; a += t + 0.002 }
        // 아래 두 선반: 눕힌 책 더미 · 세운 책 몇 권
        { const [u, v] = P2(-0.2, 0); pile(u, v, 0.48, 3, ry + 0.1, 0.9) } { const [u, v] = P2(0.22, 0); pile(u, v, 0.48, 2, ry - 0.1, 0.9) }
        { const [u, v] = P2(-0.18, 0); pile(u, v, 0.15, 4, ry, 1.0) } { const [u, v] = P2(0.2, 0); pile(u, v, 0.15, 3, ry + 0.2, 0.95) }
        { const [u0, v0] = P2(-L / 2 - 0.03, -D / 2 - 0.03), [u1, v1] = P2(L / 2 + 0.03, D / 2 + 0.03); blk(Math.min(u0, u1), Math.max(u0, u1), Math.min(v0, v1), Math.max(v0, v1)) } }
      cart(16.85, 12.12, true) // 핀 1: 창 카운터 끝 기둥(15.8) 옆
      cart(1.95, 16.45, false); cart(1.95, 17.52, false); cart(0.47, 16.62, true) // 핀 2: 서쪽 창가 부스와 기둥(0, 15.8) 사이 — 유리에 수직
      const fm = mkMat('#F58A3E', 0.25, 0); fm.transparent = true; fm.opacity = 0.6; fm.depthWrite = false; put(merge(FROST), fm, '3안 트레이 카트 스리 아크릴') }
    // ═════════ 21차 핀 12–14: 우물 천장(K1 다이너 바 · K3 디지털 열람) 안쪽 전체 포인트 컬러 도장(목공 + 도장) — 우물 속 단 · 윗면 ═════════
    for (const [u0, u1, v0, v1] of []) { const e = 0.024, c0 = 3.5, c1 = 3.8 // 22차 핀 9 · 10: 엔진 천장 단 판(가장자리 0.02 안) 안쪽으로 → 옆면도 레드
      bx('R', u0 + e, u1 - e, v0 + e, v1 - e, c1 - 0.0045, c1 - 0.0025) // 우물 윗면
      bx('R', u0 + e, u0 + e + 0.002, v0 + e, v1 - e, c0, c1 - 0.0025); bx('R', u1 - e - 0.002, u1 - e, v0 + e, v1 - e, c0, c1 - 0.0025)
      bx('R', u0 + e, u1 - e, v0 + e, v0 + e + 0.002, c0, c1 - 0.0025); bx('R', u0 + e, u1 - e, v1 - e - 0.002, v1 - e, c0, c1 - 0.0025) } // 우물 단(옆면)
    if (WARM.length) lit(merge(WARM), glow('#FFA552', 1.0), '3안 호박빛 발광면(무지)'); WARM.done = 1

    // <<<SEC A
    // >>>SEC D (16차 분업 구역 — 이 표시 사이만 고친다)
    // ═════════ ⑦ 낮은 서가 2 · ⑧ 보관 서가 5열 — 17차(가이드 6장): 한 디자인으로 통일 ═════════
    // 칸막이 · 끝판 = 미색(위) → 오렌지레드(아래) 그라데이션 스리(반투명) 아크릴, 선반 = 헤어라인 스틸 판(앞 턱). 가운데 등판도 같은 아크릴
    // 아래 단 세운 책 → 가운데 단 기울인 투명 아크릴 앞막이 + 표지 책 → 위 단 표지 진열 → 맨 위 스틸 판. 끝판 위 미색 머리판
    // 보관 서가 5열 모두 1.80 같은 꼴(높낮이 없음), 낮은 서가 2 는 같은 부품으로 0.92
    { const ACR = [], CLR = [], EDG = [] // 아크릴: [변환된 geo, 그라데이션 기준 높이] / 투명 앞막이 / 아크릴 빛 받는 모서리
      const TH = 0.35 // 앞막이 기울기(rad)
      // 19차 감도: 책등 큐레이션 — 크림 · 회색 블록 위주, 먹색 가끔, 레드 아주 조금. 블록 사이 틈 · 눕힌 작은 더미
      // 19차-2: 조명에 하얗게 바래지 않게 깊이 있는 블록 색(순백 없음, 가장 밝은 것 크림 #E8DCC4)
      const CRM = ['#E8DCC4', '#DFD1B5', '#E3D6BC', '#D8C8AA'], SND = ['#C9B08A', '#BDA27A', '#D1BA96', '#B39670'], GRY = ['#8E9096', '#7E8087', '#9A9BA0', '#85878D'], INK = ['#2E3034', '#3A3C42', '#26282C', '#33363C'], RDF = ['#BC4620', '#CE5426', '#9C3A1B', '#C44C22']
      const famPick = () => { const r = rnd(); return r < 0.09 ? RDF : r < 0.29 ? INK : r < 0.5 ? GRY : r < 0.75 ? SND : CRM } // 레드 블록 약 9%
      const FO = ['#E8DCC4', '#C9B08A', '#2E3034', '#8E9096', '#BC4620', '#D1BA96', '#2E3034', '#DFD1B5', '#CE5426', '#7E8087', '#BDA27A', '#26282C'] // 표지: 같은 팔레트, 먹 · 레드로 점 찍기
      const shelfBooks = (ax, a0, a1, h, f, dir, dp, hmax) => { let a = a0 + 0.012; const f0 = f - dir * 0.012
        const P = (p0, p1, d, h0, h1, c) => { const t0 = Math.min(f0, f0 - dir * d), t1 = Math.max(f0, f0 - dir * d); PB.V.push(ax === 'u' ? [...BOXG(p0, p1, t0, t1, h0, h1), c] : [...BOXG(t0, t1, p0, p1, h0, h1), c]); ST.books++ }
        while (a < a1 - 0.06) {
          if (rnd() < 0.14 && a1 - a > 0.3) { const w = 0.17 + rnd() * 0.04, n = 2 + Math.floor(rnd() * 3); let z = h + 0.002 // 눕힌 작은 더미
            for (let j = 0; j < n; j++) { const t = 0.02 + rnd() * 0.016, ww = w - j * 0.008 * rnd(); P(a, a + ww, dp * (0.72 + rnd() * 0.1), z, z + t, famPick()[Math.floor(rnd() * 4)]); z += t + 0.001 }
            a += w + 0.05 + rnd() * 0.04; continue }
          const fam = famPick(), n = 4 + Math.floor(rnd() * 8), bh0 = Math.max(0.16, hmax - rnd() * 0.07), d0 = dp * (0.84 + rnd() * 0.12)
          for (let j = 0; j < n; j++) { const w = 0.019 + rnd() * 0.022; if (a + w > a1 - 0.012) break
            const r = rnd(), c = fam !== INK && r < 0.06 ? INK[Math.floor(rnd() * 4)] : fam !== SND && r < 0.11 ? SND[Math.floor(rnd() * 4)] : fam[Math.floor(rnd() * fam.length)]
            P(a, a + w - 0.003, d0 - rnd() * 0.015, h + 0.003, h + Math.min(hmax, bh0 - rnd() * 0.025), c); a += w }
          a += 0.05 + rnd() * 0.09 } }
      const AE = [] // 아크릴 빛 받는 모서리
      const unit = (ax, a0, a1, c, Dh, H, nb, low) => {
        const B = (k, p0, p1, q0, q1, h0, h1) => (ax === 'v' ? bx(k, q0, q1, p0, p1, h0, h1) : bx(k, p0, p1, q0, q1, h0, h1)), UV = (p, q) => (ax === 'v' ? [q, p] : [p, q]), face = (s) => (ax === 'v' ? (s > 0 ? 'u+' : 'u-') : (s > 0 ? 'v+' : 'v-'))
        const E = (p0, p1, q0, q1, h0, h1) => AE.push(ax === 'v' ? BOXG(q0, q1, p0, p1, h0, h1) : BOXG(p0, p1, q0, q1, h0, h1)), RYF = { 'v-': 0, 'v+': Math.PI, 'u+': Math.PI / 2, 'u-': -Math.PI / 2 }
        const bw = (a1 - a0) / nb, TT = 0.012, n = low ? 2 : 5, y0 = 0.12, st = (H - y0) / n, HT = H + (low ? 0.16 : 0.28), KEY = ['A', 'Q', 'A', 'Z', 'Q', 'A']
        for (let i = 0; i <= nb; i++) { const p = a0 + i * bw; B(KEY[i % 6], p - TT / 2, p + TT / 2, c - Dh, c + Dh, 0.012, HT) // 세로 판: 위 선반보다 솟음
          for (const q of [c - Dh, c + Dh]) E(p - TT / 2 - 0.001, p + TT / 2 + 0.001, q - 0.0015, q + 0.0015, 0.012, HT); E(p - TT / 2 - 0.001, p + TT / 2 + 0.001, c - Dh, c + Dh, HT, HT + 0.002)
          for (const q of [c - Dh + 0.1, c + Dh - 0.1]) B('S', p - 0.016, p + 0.016, q - 0.05, q + 0.05, -0.004, 0.034) } // 스틸 발
        B('A', a0, a1, c - 0.004, c + 0.004, y0, H) // 가운데 등판
        for (let r = 0; r <= n; r++) { const h = y0 + r * st; B(r % 2 ? 'Q' : 'A', a0, a1, c - Dh + 0.002, c + Dh - 0.002, h - 0.01, h); for (const s of [-1, 1]) { const q = c + s * Dh; B('M', a0, a1, Math.min(q, q - s * 0.004), Math.max(q, q - s * 0.004), h - 0.012, h + 0.002) } } // 얇은 선반 + 스틸 앞 테
        const tilt = low ? 0.52 : 0.6
        for (let i = 0; i < nb; i++) { const pa = a0 + i * bw + TT / 2, pb = a0 + (i + 1) * bw - TT / 2, L = pb - pa
          for (let r = 0; r < n; r++) { const h = y0 + r * st, t = n - r
            for (const s of [-1, 1]) { const f = c + s * Dh
              if (low ? t === 1 : (t === 2 || t === 3)) { const bl = Math.min((st - 0.03) / Math.cos(tilt), (Dh - 0.035) / Math.sin(tilt)), g = new T.BoxGeometry(L - 0.006, bl, 0.006); g.translate(0, bl / 2, 0); g.rotateX(-tilt); const [bu, bv] = UV((pa + pb) / 2, c + s * (Dh - 0.03)); add(t === 2 ? 'Q' : 'A', [g, M4(bu, h + 0.002, bv, RYF[face(s)])]) // A 자로 기운 전시 판
                for (let j = 0; j < 3; j++) { const [u, v] = UV(pa + (L * (j + 0.5)) / 3, c + s * (Dh - 0.016)); faceOut(u, v, h, 0.2, 0.27, face(s), tilt, FO[Math.floor(rnd() * FO.length)]) } }
              else if (!low && t === 4 && i % 3 === 1) { const [u, v] = UV(pa + L * 0.36, c + s * 0.16); const z = pile(u, v, h, 2, 0, 1); GL.cream.push([new T.SphereGeometry(0.095, 28, 18), M4(u, z + 0.09, v)]); const p2 = pa + L * 0.62; shelfBooks(ax, p2, pb, h, f - s * 0.01, s, 0.24, Math.min(0.29, st - 0.07)) } // 눕힌 책 위 원형 램프
              else shelfBooks(ax, pa, pb, h, f - s * 0.01, s, 0.24, Math.min(0.3, st - 0.06)) } } }
        // 분류 간판: 솟은 끝판 모서리를 감싸고 옆 칸막이까지 꺾이는 빛 상자
        const BH = low ? 0.09 : 0.135, BT = 0.06, hm = (H + HT) / 2 + 0.01, LE = low ? 0.40 : 0.46, LS = bw
        for (const [p, sd, t] of [[a0, -1, -1], [a1, 1, 1]]) { const o = p + sd * TT / 2, f = c + t * Dh, mm = (a, b) => [Math.min(a, b), Math.max(a, b)]
          const [e0, e1] = mm(o, o + sd * BT), [q0, q1] = mm(f + t * BT, f - t * LE), [s0, s1] = mm(o, o - sd * LS), [r0, r1] = mm(f + t * 0.002, f + t * BT), g = (P0, P1, Q0, Q1) => GL.cream.push(ax === 'v' ? BOXG(Q0, Q1, P0, P1, hm - BH / 2, hm + BH / 2) : BOXG(P0, P1, Q0, Q1, hm - BH / 2, hm + BH / 2))
          g(e0, e1, q0, q1); g(s0, s1, r0, r1)
          const dirP = ax === 'v' ? (sd > 0 ? 'v+' : 'v-') : (sd > 0 ? 'u+' : 'u-')
          ;(window.__cat = window.__cat || []).push({ low, c, a0, end: [...UV(o + sd * (BT + 0.002), (q0 + q1) / 2), hm, q1 - q0, BH, dirP], side: [...UV((o + sd * BT + o - sd * LS) / 2, f + t * (BT + 0.002)), hm, LS + BT, BH, face(t)] }) }
        ax === 'v' ? blk(c - Dh, c + Dh, a0 - 0.04, a1 + 0.04) : blk(a0 - 0.04, a1 + 0.04, c - Dh, c + Dh) }
      const unitAcr = (ax, a0, a1, c, Dh, H, nb, low) => {
        const B = (k, p0, p1, q0, q1, h0, h1) => (ax === 'v' ? bx(k, q0, q1, p0, p1, h0, h1) : bx(k, p0, p1, q0, q1, h0, h1))
        const G = (p0, p1, q0, q1, h0, h1) => { const [g, M] = ax === 'v' ? BOXG(q0, q1, p0, p1, h0, h1) : BOXG(p0, p1, q0, q1, h0, h1); ACR.push([g.applyMatrix4(M), H + 0.02]) }
        const E = (p0, p1, q0, q1, h0, h1) => { const [g, M] = ax === 'v' ? BOXG(q0, q1, p0, p1, h0, h1) : BOXG(p0, p1, q0, q1, h0, h1); EDG.push([g.applyMatrix4(M), H + 0.02]) }
        const UV = (p, q) => (ax === 'v' ? [q, p] : [p, q])
        const face = (s) => (ax === 'v' ? (s > 0 ? 'u+' : 'u-') : (s > 0 ? 'v+' : 'v-'))
        const bw = (a1 - a0) / nb, T2 = 0.02, P0 = c - Dh - 0.03, P1 = c + Dh + 0.03
        const TL = low ? [0.10, 0.40] : [0.10, 0.42, 0.74], HD = low ? 0.68 : 1.06, HU = low ? null : 1.42, HU2 = low ? null : 1.78, HT = low ? null : H - 0.04 // 21차 핀 7: 위로 한 줄(HU2)
        for (let i = 0; i <= nb; i++) { const p = a0 + i * bw; G(p - T2 / 2, p + T2 / 2, P0, P1, -0.005, H + 0.02) // 칸막이 · 끝판
          for (const q of [P0, P1]) E(p - T2 / 2 - 0.0015, p + T2 / 2 + 0.0015, q - 0.002, q + 0.002, 0.0, H + 0.02) // 19차: 빛 받는 아크릴 옆 모서리
          for (const t of [-1, 1]) B('S', p - 0.004, p + 0.004, c + t * (Dh - 0.05) - 0.008, c + t * (Dh - 0.05) + 0.008, 0.0, low ? HD + 0.012 : HT + 0.012) } // 아크릴 속 비치는 가는 스틸 기둥
        for (const s of [-1, 1]) B('S', a0 + T2 / 2, a1 - T2 / 2, s > 0 ? c + Dh - 0.05 : c - Dh + 0.045, s > 0 ? c + Dh - 0.045 : c - Dh + 0.05, 0.0, 0.075) // 들여 놓은 스틸 걸레받이
        for (let i = 0; i < nb; i++) { const pa = a0 + i * bw + T2 / 2 + 0.002, pb = a0 + (i + 1) * bw - T2 / 2 - 0.002, pm = (pa + pb) / 2, L = pb - pa
          G(pa, pb, c - 0.006, c + 0.006, 0.10, low ? HD + 0.20 : HU2) // 가운데 등판
          for (const h of [...TL, HD, ...(low ? [] : [HU, HU2, HT])]) { B('S', pa, pb, c - Dh, c + Dh, h + 0.004, h + 0.012) // 얇은 스틸 판
            for (const s of [-1, 1]) B('M', pa, pb, s > 0 ? c + Dh - 0.003 : c - Dh, s > 0 ? c + Dh : c - Dh + 0.003, h - 0.008, h + 0.012) } // 가는 빛 받는 앞 턱
          for (const s of [-1, 1]) { const f = c + s * (Dh - 0.008)
            TL.forEach((h, r) => { const top = r + 1 < TL.length ? TL[r + 1] : HD, hm = Math.min(0.29, top - 0.022 - h - 0.03)
              if (r === TL.length - 1 && rnd() < 0.3) { const k = 2; for (let j = 0; j < k; j++) { const [u, v] = UV(pa + (L * (j + 0.5)) / k, c + s * 0.17); faceOut(u, v, h + 0.012, 0.2, Math.min(0.26, hm), face(s), 0.22, FO[Math.floor(rnd() * FO.length)]) } }
              else shelfBooks(ax, pa, pb, h + 0.012, f, s, 0.26, hm) })
            if (!low) shelfBooks(ax, pa, pb, HU2 + 0.012, f, s, 0.26, Math.min(0.29, HT - 0.022 - HU2 - 0.03)) // 21차: 새 맨 윗줄 책
            if (!low) { const [ru, rv] = UV(pm, c + s * 0.2); add('M', ax === 'v' ? CYLV(pa, pb, ru, HU + 0.05, 0.004, 8) : CYLU(pa, pb, rv, HU + 0.05, 0.004, 8)) } // 위 단 표지 받침 가는 봉
            // 가운데 단: 기울인 투명 아크릴 앞막이 + 표지 책
            const Lg = low ? 0.18 : 0.24, gq = c + s * (Dh - 0.01) - s * Math.sin(TH) * Lg / 2, gh = HD + 0.012 + Math.cos(TH) * Lg / 2
            const gg = ax === 'v' ? new T.BoxGeometry(0.006, Lg, L - 0.01) : new T.BoxGeometry(L - 0.01, Lg, 0.006)
            const [gu, gv] = UV(pm, gq); CLR.push([gg, ax === 'v' ? M4(gu, gh, gv, 0, 0, s * TH) : M4(gu, gh, gv, 0, s * TH, 0)])
            const n1 = L > 0.8 ? 3 : 2; for (let j = 0; j < n1; j++) { const [u, v] = UV(pa + (L * (j + 0.5)) / n1, c + s * 0.15); faceOut(u, v, HD + 0.012, 0.17 + rnd() * 0.03, low ? 0.2 : 0.24, face(s), 0.24, FO[Math.floor(rnd() * FO.length)]) }
            // 위 단: 표지 진열(가운데 스틸 받침 판에 기댐)
            if (!low) { const n2 = rnd() < 0.5 ? 2 : 1; for (let j = 0; j < n2; j++) { const [u, v] = UV(pa + (L * (j + 0.5 + (n2 === 1 ? (rnd() - 0.5) * 0.5 : 0))) / n2, c + s * 0.11); faceOut(u, v, HU + 0.012, 0.18 + rnd() * 0.04, 0.24 + rnd() * 0.04, face(s), 0.2, FO[Math.floor(rnd() * FO.length)]) } } }
          if (!low) B('S', pa, pb, c - 0.004, c + 0.004, HU + 0.012, HU + 0.16) } // 위 단 받침 판
        for (const [p, s] of [[a0, -1], [a1, 1]]) for (const h of [...TL, HD, ...(low ? [] : [HU, HU2, HT])]) for (const t of [-1, 1]) { const q = c + t * (Dh - 0.04), pp = p + s * (T2 / 2), pq = pp + s * 0.006 // 끝판 고정 핀(미러)
          add('M', ax === 'v' ? CYLV(Math.min(pp, pq), Math.max(pp, pq), q, h + 0.006, 0.008, 10) : CYLU(Math.min(pp, pq), Math.max(pp, pq), q, h + 0.006, 0.008, 10)) }
        // 17차 핀 11: 끝판 위 미색 머리판 삭제(위로 갈수록 투명해야 하는데 색이 꽉 차 보임)
        for (const [p, sd] of [[a0, -1], [a1, 1]]) { const h0 = low ? H - 0.28 : H - 0.50, h1 = H - 0.02, o = p + sd * (T2 / 2) // 25차 핀 1: 끝판에서 4cm 띄운 흰 카테고리 판(스틸 받침 4, 글자 없음)
          B('W', Math.min(o + sd * 0.04, o + sd * 0.058), Math.max(o + sd * 0.04, o + sd * 0.058), P0 + 0.03, P1 - 0.03, h0, h1)
          for (const q of [P0 + 0.08, P1 - 0.08]) for (const hh of [h0 + 0.06, h1 - 0.06]) B('S', Math.min(o, o + sd * 0.04), Math.max(o, o + sd * 0.04), q - 0.008, q + 0.008, hh - 0.008, hh + 0.008) }
        ax === 'v' ? blk(P0, P1, a0 - 0.04, a1 + 0.04) : blk(a0 - 0.04, a1 + 0.04, P0, P1) }
      // ⑧ 보관 서가 5열(줄 위치 · 길이 그대로, 깊이 0.62 + 아크릴 판 0.68, 통로 1.51)
      for (const xc of [4.655, 6.845, 9.035, 11.225, 13.415]) unit('v', 21.35, 25.55, xc, 0.31, 2.16, 5, false)
      // ⑦ 낮은 서가 2(같은 디자인, 0.92)
      unit('u', 3.15, 6.70, 19.75, 0.33, 0.92, 4, true); unit('u', 9.10, 12.62, 19.75, 0.33, 0.92, 4, true)
      { const keep = seed, b0 = ST.books; unit('u', 10.08, 12.48, 27.55, 0.33, 0.92, 3, true); console.log('낮은 서가 추가분 책', ST.books - b0); seed = keep }
      lit(merge(AE), glow('#FFB27C', 0.95), '3안 아크릴 모서리 빛')
      // 그라데이션 아크릴: 높이 비율로 uv
      const gradGeo = (L) => { let n = 0; const gs = L.map(([g, Ht]) => { const q = g.index ? g.toNonIndexed() : g; n += q.attributes.position.count; return [q, Ht] })
        const P3 = new Float32Array(n * 3), N3 = new Float32Array(n * 3), U2 = new Float32Array(n * 2); let o = 0
        for (const [q, Ht] of gs) { const p = q.attributes.position.array, cnt = p.length / 3; P3.set(p, o * 3); N3.set(q.attributes.normal.array, o * 3)
          for (let i = 0; i < cnt; i++) { U2[(o + i) * 2] = 0.5; U2[(o + i) * 2 + 1] = Math.min(0.995, Math.max(0.005, p[i * 3 + 1] / Ht)) } o += cnt }
        const ag = new T.BufferGeometry(); ag.setAttribute('position', new T.BufferAttribute(P3, 3)); ag.setAttribute('normal', new T.BufferAttribute(N3, 3)); ag.setAttribute('uv', new T.BufferAttribute(U2, 2)); return ag }
      const gradTex = (stops) => { const cv = document.createElement('canvas'); cv.width = 4; cv.height = 256; const cx2 = cv.getContext('2d'), gr = cx2.createLinearGradient(0, 0, 0, 256)
        for (const [t, s] of stops) gr.addColorStop(t, s); cx2.fillStyle = gr; cx2.fillRect(0, 0, 4, 256); const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; return tex }
      // 19차: 아래 미색이 조금 더 부드럽게 위로 사라지게(스리 두께감은 거칠기로)
      const am = mkMat('#ffffff', 0.62, 0); am.map = gradTex([[0, 'rgba(246,241,231,0.03)'], [0.3, 'rgba(244,238,227,0.16)'], [0.6, 'rgba(241,234,220,0.5)'], [0.85, 'rgba(239,231,216,0.8)'], [1, 'rgba(238,229,212,0.9)']]); am.transparent = true; am.depthWrite = false
      if (ACR.length) put(gradGeo(ACR), am, '서가 그라데이션 스리 아크릴')
      // 빛 받는 아크릴 모서리: 밝은 가는 선, 위로 갈수록 옅지만 끝까지 남음
      const em = new T.MeshBasicMaterial({ color: new T.Color('#FFF4E4'), map: gradTex([[0, 'rgba(255,255,255,0.14)'], [0.5, 'rgba(255,252,246,0.38)'], [1, 'rgba(250,246,238,0.75)']]), transparent: true, depthWrite: false })
      if (EDG.length) lit(gradGeo(EDG), em, '서가 아크릴 모서리 빛')
      const cm = mkMat('#C9D3D8', 0.12, 0); cm.transparent = true; cm.opacity = 0.2; cm.depthWrite = false
      if (CLR.length) put(merge(CLR), cm, '서가 투명 아크릴 앞막이') }

    // <<<SEC D
    // >>>SEC E (16차 분업 구역 — 이 표시 사이만 고친다)
    // ═════════ ⑨ 서 · 동 창가 라운지 — 창가 부스 ═════════
    // 17차(가이드 7장 · 레퍼런스 그림26): 서 · 동 모두 루버 칸막이 + 라운지체어를 걷고, 유리에 수직인 크림 가죽 부스(가로 채널 롤 등받이 · 스틸 걸레받이)를
    // 등을 맞대어 줄지어 둔다. 마주 보는 두 벤치가 외다리 탁자(스틸 상판 · 레드 테) + 버섯 램프를 함께 쓴다
    { const BAYS = [[23.85, 26.77], [20.16, 23.03], [16.68, 19.55], [13.20, 16.07]]
      const BD = 0.62, BG = 0.66, BP = 2 * BD + BG, BA = 0.08, BB = 1.40 // 벤치 깊이 · 좌석 앞 사이 · 한 벌 간격 · 유리에서 벤치 시작/끝
      const SH = 0.45, KH = 0.11, SP = 0.05, TOP = 1.10 // 좌석 높이 · 걸레받이 높이 · 옆판 두께 · 등 높이
      // 18차(감도): 따로 노는 롤 대신 이어진 채널 한 장(부드러운 법선) + 둥근 윗 롤, 옆판(둥근 윗모서리)에 채널 끝을 묻고, 스틸 킥은 안으로 물림, 좌석 쿠션 앞 둥글게
      const LTH = '#E4D6BC' // 크림 가죽(부스 전용 정점색 → PB.V)
      const XV = 0.105, DC = 0.07, NCH = 3, CR = (XV + DC) / 2, CC = TOP - CR, A0 = -1.15 // 채널 골 · 볼록 깊이 · 채널 수 · 윗 롤 반지름 · 중심 높이 · 윗 롤 시작각
      const HC = CC + CR * Math.sin(A0), CH = (HC - SH) / NCH // 채널 구간 끝 · 채널 높이
      const bump = (t) => Math.pow(Math.max(0, 1 - (2 * t - 1) * (2 * t - 1)), 0.6) // 거의 둥근 롤 단면(골은 좁게)
      // 매끈한 띠: (v,h) 선을 u0~u1 로 쓸어 만든 면. 법선은 선의 접선에서(이음 없는 부드러운 음영)
      const sweepU = (pts, u0, u1, closed = false) => { const n = pts.length; let ar = 0; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; ar += a[0] * b[1] - b[0] * a[1] }
        const sg = ar > 0 ? 1 : -1, N2 = pts.map((p, i) => { const a = pts[closed ? (i - 1 + n) % n : Math.max(i - 1, 0)], b = pts[closed ? (i + 1) % n : Math.min(i + 1, n - 1)]; const dv = b[0] - a[0], dh = b[1] - a[1], L = Math.hypot(dv, dh) || 1; return [(sg * dh) / L, (-sg * dv) / L] })
        const P = [], NN = [], seg = closed ? n : n - 1
        for (let i = 0; i < seg; i++) { const j = (i + 1) % n, A = pts[i], B = pts[j], na = N2[i], nb = N2[j]
          const q = [[u0, A, na], [u1, A, na], [u1, B, nb], [u0, A, na], [u1, B, nb], [u0, B, nb]]
          const e1 = [u1 - u0, 0, 0], e2 = [u1 - u0, B[1] - A[1], -(B[0] - A[0])], fn = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]
          if (fn[1] * (na[1] + nb[1]) - fn[2] * (na[0] + nb[0]) < 0) { [q[1], q[2]] = [q[2], q[1]]; [q[4], q[5]] = [q[5], q[4]] }
          for (const [u, p, nm] of q) { P.push(u, p[1], -p[0]); NN.push(0, nm[1], -nm[0]) } }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(NN, 3)); return [g, new T.Matrix4()] }
      // 벤치: 등 뒷면 v = vb, 좌석이 s(+1/-1) 쪽을 봄. 유리 G 에서 dir 쪽으로 BA~BB. end = 줄 끝(등 뒤가 통로로 보임 → 뒤에도 채널)
      const bench0 = (G, dir, vb, s, end) => { const ua = Math.min(G + dir * BA, G + dir * BB), ub = Math.max(G + dir * BA, G + dir * BB), V = (x) => vb + s * x
        const sv = (pts) => pts.map(([x, h]) => [V(x), h]), vlo = (a, b) => Math.min(V(a), V(b)), vhi = (a, b) => Math.max(V(a), V(b))
        bx('S', ua + 0.03, ub - 0.03, vlo(end ? 0.03 : 0, BD - 0.035), vhi(end ? 0.03 : 0, BD - 0.035), -0.004, KH + 0.004) // 헤어라인 스틸 킥(안으로 물림)
        // 등: 앞 채널 → 둥근 윗 롤 → 뒷면(끝 벤치는 뒤에도 채널)
        const F = [[XV, KH], [XV, SH]]
        for (let c = 0; c < NCH; c++) for (let i = 1; i <= 12; i++) { const t = i / 12; F.push([XV + DC * bump(t), SH + (c + t) * CH]) }
        const A1 = end ? Math.PI - A0 : Math.PI, NA = end ? 24 : 18
        for (let i = 0; i <= NA; i++) { const a = A0 + (A1 - A0) * (i / NA); F.push([CR + CR * Math.cos(a), CC + CR * Math.sin(a)]) }
        if (end) { for (let c = NCH - 1; c >= 0; c--) for (let i = 11; i >= 0; i--) { const t = i / 12; F.push([0.012 + (DC - 0.012) * (1 - bump(t)), SH + (c + t) * CH]) } F.push([DC, KH]) } // 뒤 채널(앞과 거울)
        else F.push([0, KH])
        add('V', sweepU(sv(F), ua + SP - 0.004, ub - SP + 0.004), LTH)
        // 좌석: 바탕 덩어리 + 앞 둥근 쿠션(사이 그림자 줄)
        bx('V', ua + SP, ub - SP, vlo(XV - 0.01, BD - 0.02), vhi(XV - 0.01, BD - 0.02), KH, SH - 0.095, LTH)
        const Q = [[XV - 0.02, SH - 0.088], ...arc(BD - 0.012 - 0.03, SH - 0.088 + 0.03, 0.03, -Math.PI / 2, 0, 5), ...arc(BD - 0.012 - 0.05, SH - 0.05, 0.05, 0, Math.PI / 2, 8), [XV - 0.02, SH]]
        add('V', sweepU(sv(Q), ua + SP - 0.003, ub - SP + 0.003, true), LTH)
        // 옆판: 좌석 앞까지 덮고, 등 쪽은 채널 끝을 묻는 두께 + 둥근 윗모서리
        const W = 2 * CR + 0.012, rf = 0.09, rb = end ? 0.09 : 0.025, HT = TOP + 0.012
        const SPf = dedup([[0, KH], [BD, KH], ...arc(BD - 0.045, SH + 0.025 - 0.045, 0.045, 0, Math.PI / 2, 6), [W, SH + 0.025], ...arc(W - rf, HT - rf, rf, 0, Math.PI / 2, 10), ...arc(rb, HT - rb, rb, Math.PI / 2, Math.PI, 8)])
        for (const [p0, p1] of [[ua, ua + SP], [ub - SP, ub]]) { const sh = new T.Shape(sv(SPf).map(([a, b]) => new T.Vector2(a, b)))
          const g = new T.ExtrudeGeometry(sh, { depth: p1 - p0 - 0.016, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2, curveSegments: 1 }); g.rotateY(Math.PI / 2); g.translate(p0 + 0.008, 0, 0); add('V', [g, new T.Matrix4()], LTH) }
        ST.benchSeats += 2; blk(ua, ub, vlo(0, BD), vhi(0, BD)) }
      // 외다리 탁자(밝은 돌 상판 · 스틸 테 · 가는 스틸 기둥 · 둥근 받침) + 크림 버섯 램프 + 펼친 책
      const table0 = (G, dir, vc) => { const uc = G + dir * 0.46, TU = 0.33, TV = 0.29, TH9 = 0.72
        add('V', plan(rrect(uc - TU, uc + TU, vc - TV, vc + TV, 0.10, 6), [], TH9 - 0.024, TH9 + 0.006), '#E7E2D8') // 밝은 돌 상판
        add('S', plan(rrect(uc - TU - 0.004, uc + TU + 0.004, vc - TV - 0.004, vc + TV + 0.004, 0.104, 6), [rrect(uc - TU + 0.002, uc + TU - 0.002, vc - TV + 0.002, vc + TV - 0.002, 0.098, 6)], TH9 - 0.022, TH9 - 0.002)) // 스틸 테
        add('S', CYL(uc, vc, 0.028, 0.02, TH9 - 0.024, 16)); add('S', [new T.CylinderGeometry(0.09, 0.09, 0.012, 24), M4(uc, TH9 - 0.03, vc)])
        add('S', [new T.CylinderGeometry(0.17, 0.20, 0.016, 32), M4(uc, 0.008, vc)]); add('S', [new T.CylinderGeometry(0.05, 0.17, 0.012, 24), M4(uc, 0.022, vc)]) // 둥근 받침
        const lu = G + dir * 0.24, lv = vc + 0.14, t = TH9 + 0.006
        add('V', [new T.SphereGeometry(0.05, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.45, 1), M4(lu, t, lv)], '#EFE6D3'); add('V', CYL(lu, lv, 0.011, t + 0.02, t + 0.15, 12), '#EFE6D3')
        GL.cream.push([new T.SphereGeometry(0.085, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.78, 1), M4(lu, t + 0.145, lv)]) // 버섯 갓
        add('V', [new T.CircleGeometry(0.084, 24).rotateX(Math.PI / 2), M4(lu, t + 0.1445, lv)], '#F3EBDA') // 갓 밑면
        for (const sg of [-1, 1]) PB.V.push([new T.BoxGeometry(0.16, 0.012, 0.22), M4(uc + dir * 0.10 + sg * 0.078, t + 0.008, vc - 0.04, rnd() * 0.1, 0, sg * dir * 0.06), BK[Math.floor(rnd() * 2)]]) // 펼친 책
        blkC(uc, vc, 0.3) }
      const bench = (G, dir, vb, s) => { const ua = Math.min(G + dir * 0.12, G + dir * 1.34), ub = Math.max(G + dir * 0.12, G + dir * 1.34), R2 = (x0, x1, h0, h1, r) => rrect(Math.min(vb + s * x0, vb + s * x1), Math.max(vb + s * x0, vb + s * x1), h0, h1, r, 6)
        add('V', side(R2(0.06, 0.58, 0.365, 0.465, 0.042), ua, ub), LTH) // 좌판 10cm
        add('V', side(R2(0.02, 0.105, 0.43, 0.88, 0.04), ua, ub), LTH) // 등판 8.5cm
        add('V', side(R2(0.565, 0.588, 0.40, 0.412, 0.005), ua + 0.004, ub - 0.004), '#CDBD9F') // 좌판 앞 파이핑
        bx('S', ua + 0.03, ub - 0.03, Math.min(vb + s * 0.09, vb + s * 0.55), Math.max(vb + s * 0.09, vb + s * 0.55), 0.340, 0.366)
        for (const u of [ua + 0.05, ub - 0.05]) for (const x of [0.11, 0.53]) add('S', CYL(u, vb + s * x, 0.014, -0.004, 0.345, 12))
        ST.benchSeats += 2; blk(ua, ub, Math.min(vb, vb + s * BD), Math.max(vb, vb + s * BD)) }
      const table = (G, dir, vc) => { const uc = G + dir * 0.66, TU = 0.48, TV = 0.30, H9 = 0.74
        add('G', plan(rrect(uc - TU, uc + TU, vc - TV, vc + TV, 0.045, 6), [], H9 - 0.03, H9))
        add('M', plan(rrect(uc - TU - 0.007, uc + TU + 0.007, vc - TV - 0.007, vc + TV + 0.007, 0.052, 6), [rrect(uc - TU, uc + TU, vc - TV, vc + TV, 0.045, 6).reverse()], H9 - 0.034, H9 + 0.001))
        add('S', CYL(uc, vc, 0.036, 0.02, H9 - 0.03, 20)); add('S', CYL(uc, vc, 0.25, -0.004, 0.012, 40)); add('S', [new T.CylinderGeometry(0.05, 0.24, 0.022, 40), M4(uc, 0.023, vc)])
        const lu = G + dir * 0.32, lv = vc + 0.12, t = H9
        add('V', CYL(lu, lv, 0.05, t, t + 0.014, 24), '#EFE6D3'); add('V', CYL(lu, lv, 0.010, t + 0.012, t + 0.15, 12), '#EFE6D3')
        GL.cream.push([new T.SphereGeometry(0.085, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.78, 1), M4(lu, t + 0.145, lv)]); add('V', [new T.CircleGeometry(0.084, 24).rotateX(Math.PI / 2), M4(lu, t + 0.1445, lv)], '#F3EBDA')
        blkC(uc, vc, 0.3) }
      const row = (west, n, v0) => { const G = west ? -0.62 : 18.02, dir = west ? 1 : -1
        for (let k = 0; k < n; k++) { const vs = v0 + k * BP; bench(G, dir, vs, 1, k === 0); bench(G, dir, vs + BP, -1, k === n - 1); table(G, dir, vs + BP / 2) } }
      // 서쪽: 유리 쪽 기둥이 칸 사이(BAYS 틈)에 있어 칸마다 1벌씩 가운데 둠(벤치 8)
      // 동쪽: 17차 의뢰로 양 끝 창 카운터도 걷음(카운터는 2장 자리로) — 유리 쪽 기둥이 없어 13.20–26.77 에 이어서 7벌(벤치 14). 기둥 (15.8,15.8)·(15.8,19.75) 는 벤치 끝(u 16.62)보다 실내 쪽
      for (const [y0, y1] of BAYS) row(true, 1, (y0 + y1) / 2 - BP / 2)
      row(false, 7, (13.20 + 26.77) / 2 - 3.5 * BP) }

    // <<<SEC E
    // ═════════ 우물 띠(영역 1 = K3, 영역 3 = K1 만): 우물 개구 바깥 천장 밑면에 폭 0.05 오렌지레드 띠(3.486–3.497, 천장면 3.5 와 3mm 띄움, 메쉬 테(개구 안쪽 0.003~)와 겹치지 않음) ═════════
    // 2차: 띠 밑을 메쉬 테 밑(3.43)과 같은 깊이 근처(3.432)까지 내려, 비스듬히 올려볼 때 테 뒤로 숨지 않게 한다(폭 0.05 · 깊이 0.065)
    // 3차: 메쉬가 빠져 띠를 개구 가장자리 천장면(3.486–3.497)으로 되돌림
    { const W = 0.05, h0 = 3.486, h1 = 3.497
      for (const [x0, x1, y0, y1, gN] of []) { const g = -0.025 // 23차 핀 11 · 12: 띠가 우물 레드 면에 바로 붙게
        GL.band.push(BOXG(x0 - W, x1 + W, y0 - W, y0 - g, h0, h1), BOXG(x0 - W, x1 + W, y1 + gN, y1 + gN + W - 0.004, h0, h1), BOXG(x0 - W, x0 - g, y0 - g, y1 + gN, h0, h1), BOXG(x1 + g, x1 + W, y0 - g, y1 + gN, h0, h1)) } }

    // ── 의자 짓기(스틸 각관 20 · 앞다리 0.42 · 뒷다리가 그대로 0.84 까지 올라 등판을 받친다 · 좌판은 테 위 · 등판은 두 기둥 사이에 끼움)
    { const L = (x0, x1, y0, y1, z0, z1) => [new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), new T.Vector3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)]
      const W = 0.21, t = 0.02 // 로컬: 앞 = +z(three), 위 = y
      const PW = [L(-W, -W + t, -0.005, 0.425, W - t, W), L(W - t, W, -0.005, 0.425, W - t, W), // 앞다리
        L(-W, -W + t, -0.005, 0.84, -W, -W + t), L(W - t, W, -0.005, 0.84, -W, -W + t), // 뒷다리 = 등 기둥
        L(-W + t - 0.002, W - t + 0.002, 0.39, 0.42, W - 0.018, W - 0.002), L(-W + t - 0.002, W - t + 0.002, 0.39, 0.42, -W + 0.002, -W + 0.018), // 앞 · 뒤 테
        L(-W + 0.002, -W + 0.018, 0.39, 0.42, -W + t - 0.002, W - t + 0.002), L(W - 0.018, W - 0.002, 0.39, 0.42, -W + t - 0.002, W - t + 0.002), // 옆 테
        L(-W + 0.004, -W + 0.016, 0.15, 0.165, -W + t - 0.002, W - t + 0.002), L(W - 0.016, W - 0.004, 0.15, 0.165, -W + t - 0.002, W - t + 0.002)] // 옆 가로대
      const PR = [L(-W - 0.01, W + 0.01, 0.418, 0.465, -W + t + 0.003, W + 0.012), L(-W + t - 0.002, W - t + 0.002, 0.56, 0.80, -W + 0.004, -W + t + 0.012)] // 좌판(테 위 2mm 묻힘) · 등판(두 기둥 사이, 기둥 앞에서 묻힘)
      const q = new T.Quaternion(), e = new T.Euler(), one = new T.Vector3(1, 1, 1)
      for (const [u, v, ry, ck] of chairs) { q.setFromEuler(e.set(0, ry, 0)); const base = new T.Matrix4().compose(new T.Vector3(u, 0, -v), q, one)
        for (const [j, [g, p]] of PW.entries()) PB[ck === 'B' && j >= 4 && j <= 7 ? 'R' : 'S'].push([g, base.clone().multiply(new T.Matrix4().makeTranslation(p.x, p.y, p.z))]) // ④ 의자(s05_9): 좌판 밑 테만 레드
        for (const [g, p] of PR) PB[ck].push([g, base.clone().multiply(new T.Matrix4().makeTranslation(p.x, p.y, p.z))]) }
      ST.chairs = chairs.length }

    // ── 5차 핀(u11.11 v17.95) + 6차 핀(u14.50 v19.03, 일렁임): 우리 공간 바닥만 살짝 어두운 카펫 타일(500각, 쿼터턴 결, 무광). 문 밖(로비 · 북쪽 복도 · 문턱) · 계단 도착 · 보이드 옆 띠는 뺀다
    // 겹쳐 깔지 않는다: 엔진 바닥(라이브러리 · 라이브러리 남쪽 · 홀#1)의 윗면 삼각형을 카펫 구역 경계로 잘라, 구역 안 조각은 원래 바닥에서 지우고 같은 높이(F0)의 카펫 한 장으로만 다시 만든다(빛 irr 은 그대로 옮김)
    { const keep = []; let top = P.G.add; while (top.parent) top = top.parent; top.traverse((o) => { const nm = o.name || (o.parent && o.parent.name) || ''; if (o.isMesh && !o.userData.post && /^바닥 (라이브러리|라이브러리 남쪽\(계단 도착\)|라이브러리 동쪽 띠\(보이드 옆\)|홀 및 복도#1)$/.test(nm)) { o.userData.fl = nm; keep.push(o) } }) // 보이드 옆 띠는 뺀다
      const clip = (poly, f) => { const out = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], fa = f(a.p), fb = f(b.p)
          if (fa >= 0) out.push(a); if ((fa >= 0) !== (fb >= 0)) { const t = fa / (fa - fb); out.push({ p: a.p.map((x, k) => x + (b.p[k] - x) * t), a: a.a.map((x, k) => x + (b.a[k] - x) * t) }) } } return out }
      const P3 = [], I3 = []; let cut = 0
      for (const m of keep) { m.updateMatrixWorld(true); const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(), ps = g.attributes.position, v = new T.Vector3()
        const names = Object.keys(g.attributes), sz = names.map((n) => g.attributes[n].itemSize), off = []; let ns = 0; for (const s of sz) { off.push(ns); ns += s }
        const iOff = names.indexOf('irr') >= 0 ? off[names.indexOf('irr')] : -1
        const hall = /홀 및 복도#1/.test(m.userData.fl), stair = /계단 도착|보이드 옆/.test(m.userData.fl)
        const hp = [(p) => 23.762 - p[0], stair ? (p) => 35.88 + p[2] : (p) => 35.247 + p[2], (p) => -p[2] - 11.3] // 계단 도착 · 보이드 옆 띠는 커튼월(v 35.9) 앞까지 // u ≤ 23.762(동쪽 벽 안), v ≤ 35.247(북쪽 벽 안), v ≥ 11.3
        if (hall) hp.push((p) => -p[2] - 27.12, (p) => p[0] - 15.5) // 홀#1 은 유리선(v 27.1) 북쪽 · 우리 벽 안쪽만
        // (12-17 핀 4번 "바닥마감 여기만 다르다") 계단 도착 자리도 카펫으로 덮는다 — 예전 u ≥ 8.75 제한을 없앰
        void stair
        const grs = g.groups.length ? g.groups : [{ start: 0, count: ps.count, materialIndex: 0 }], OUT = grs.map(() => [])
        const vert = (i) => { v.fromBufferAttribute(ps, i).applyMatrix4(m.matrixWorld); const a = []; names.forEach((n, j) => { const at = g.attributes[n]; for (let c = 0; c < sz[j]; c++) a.push(at.getComponent(i, c)) }); return { p: [v.x, v.y, v.z], a } }
        const emit = (L, poly) => { for (let k = 1; k + 1 < poly.length; k++) for (const q of [poly[0], poly[k], poly[k + 1]]) L.push(q.a) }
        grs.forEach((gr, gi) => { for (let i = gr.start; i < gr.start + gr.count; i += 3) { const tri = [vert(i), vert(i + 1), vert(i + 2)]
          if (!tri.every((q) => Math.abs(q.p[1] - F0) < 0.005)) { emit(OUT[gi], tri); continue } // 윗면이 아닌 면은 그대로
          let ins = tri; for (const f of hp) { ins = clip(ins, f); if (ins.length < 3) break }
          if (ins.length < 3) { emit(OUT[gi], tri); continue }
          cut++; for (let k = 1; k + 1 < ins.length; k++) for (const q of [ins[0], ins[k], ins[k + 1]]) { P3.push(q.p[0], F0, q.p[2]); if (iOff >= 0) I3.push(q.a[iOff], q.a[iOff + 1], q.a[iOff + 2]); else I3.push(0.8, 0.8, 0.8) }
          let rest = tri; for (const f of hp) { const o = clip(rest, (p) => -f(p)); if (o.length >= 3) emit(OUT[gi], o); rest = clip(rest, f); if (rest.length < 3) break } } }) // 구역 밖 조각만 남긴다
        const ng = new T.BufferGeometry(), all = [].concat(...OUT)
        names.forEach((n, j) => { const src = g.attributes[n], A = new (src.array.constructor)(all.length * sz[j]); all.forEach((r, k) => { for (let c = 0; c < sz[j]; c++) A[k * sz[j] + c] = r[off[j] + c] }); ng.setAttribute(n, new T.BufferAttribute(A, sz[j], src.normalized)) })
        if (g.groups.length) { let s = 0; OUT.forEach((L, gi) => { ng.addGroup(s, L.length, grs[gi].materialIndex); s += L.length }) }
        ng.computeBoundingBox(); ng.computeBoundingSphere(); m.geometry = ng }
      P.__carpetCut = cut
      if (P3.length) { const g = new T.BufferGeometry(), n = P3.length / 3, N3 = new Float32Array(n * 3), U2 = new Float32Array(n * 2)
        for (let k = 0; k < n; k++) { N3[k * 3 + 1] = 1; U2[k * 2] = P3[k * 3]; U2[k * 2 + 1] = -P3[k * 3 + 2] }
        g.setAttribute('position', new T.BufferAttribute(new Float32Array(P3), 3)); g.setAttribute('normal', new T.BufferAttribute(N3, 3)); g.setAttribute('uv', new T.BufferAttribute(U2, 2)); g.setAttribute('irr', new T.BufferAttribute(new Float32Array(I3), 3))
        // 500각 카펫 타일 결(1 m = 2×2 장, 쿼터턴: 이웃 장끼리 결 방향이 90° 돈다) — 캔버스 512px
        const cv = document.createElement('canvas'); cv.width = cv.height = 512; const c2 = cv.getContext('2d'); let sd = 77; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647
        for (let ty = 0; ty < 2; ty++) for (let tx = 0; tx < 2; tx++) { const x0 = tx * 256, y0 = ty * 256, hor = (tx + ty) % 2 === 0
          // 10차 요청: 사각 줄눈 · 쿼터턴 결 없이 한 가지 색으로 고르게(짧은 루프 파일 잔결만)
          c2.fillStyle = '#efefef'; c2.fillRect(x0, y0, 256, 256)
          for (let k = 0; k < 1400; k++) { const a = rn() * 256, b = rn() * 256, s = 222 + Math.floor(rn() * 34); c2.fillStyle = `rgb(${s},${s},${s})`; c2.fillRect(x0 + a, y0 + b, 1.2, 1.2) } void hor }
        const tex = new T.CanvasTexture(cv); tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8
        const cm = mkMat('#4E4B4A', 0.97); cm.map = tex
        const mm = new T.Mesh(g, cm); mm.name = '3안 카펫 타일 바닥'; mm.userData.post = 1; mm.receiveShadow = true; sol.add(mm) } }

    // ── 8차: 쇼케이스 창 자리의 엔진 벽 면(로비 u 23.917 · 라이브러리 u 23.764, ±u 를 보는 면)을 둥근 사각 rr(0.006)으로 따낸다. 잘린 가장자리는 리빌(rr 0.012) 뒤에 숨는다
    { const H = rrect(31.70 - 0.006, 34.20 + 0.006, 0.82 - 0.006, 2.38 + 0.006, 0.426), hp = [] // 반시계(v, h) → 안쪽 = 각 변의 왼쪽
      for (let i = 0; i < H.length; i++) { const [a0, a1] = H[i], [b0, b1] = H[(i + 1) % H.length]; hp.push((p) => (b0 - a0) * (p[1] - a1) - (b1 - a1) * (p[0] - a0)) }
      const clip = (poly, f) => { const out = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], fa = f(a.q), fb = f(b.q)
          if (fa >= 0) out.push(a); if ((fa >= 0) !== (fb >= 0)) { const t = fa / (fa - fb); out.push({ q: a.q.map((x, k) => x + (b.q[k] - x) * t), a: a.a.map((x, k) => x + (b.a[k] - x) * t) }) } } return out }
      const walls = [], bb = new T.Box3(); let top = P.G.add; while (top.parent) top = top.parent
      top.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || o.userData.post) return; for (let q = o; q; q = q.parent) if (q === root) return
        bb.setFromObject(o); if (bb.max.x < 23.70 || bb.min.x > 23.97 || -bb.min.z < 31.6 || -bb.max.z > 34.3 || bb.max.y < F0 + 0.75 || bb.min.y > F0 + 2.45) return; walls.push(o) })
      let cutW = 0; const e1 = new T.Vector3(), e2 = new T.Vector3()
      for (const m of walls) { m.updateMatrixWorld(true); const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(), ps = g.attributes.position, v = new T.Vector3()
        const names = Object.keys(g.attributes), sz = names.map((n) => g.attributes[n].itemSize), off = []; let ns = 0; for (const s of sz) { off.push(ns); ns += s }
        const grs = g.groups.length ? g.groups : [{ start: 0, count: ps.count, materialIndex: 0 }], OUT = grs.map(() => []); let hit = 0
        const vert = (i) => { v.fromBufferAttribute(ps, i).applyMatrix4(m.matrixWorld); const a = []; names.forEach((n, j) => { const at = g.attributes[n]; for (let c = 0; c < sz[j]; c++) a.push(at.getComponent(i, c)) }); return { w: v.clone(), q: [-v.z, v.y - F0], a } }
        const emit = (L, poly) => { for (let k = 1; k + 1 < poly.length; k++) for (const q of [poly[0], poly[k], poly[k + 1]]) L.push(q.a) }
        grs.forEach((gr, gi) => { for (let i = gr.start; i < gr.start + gr.count; i += 3) { const tri = [vert(i), vert(i + 1), vert(i + 2)]
          e1.subVectors(tri[1].w, tri[0].w); e2.subVectors(tri[2].w, tri[0].w); e1.cross(e2); const ln = e1.length()
          if (!(ln > 1e-9 && Math.abs(e1.x) / ln > 0.9 && tri.every((q) => q.w.x > 23.70 && q.w.x < 23.97))) { emit(OUT[gi], tri); continue }
          let ins = tri; for (const f of hp) { ins = clip(ins, f); if (ins.length < 3) break }
          if (ins.length < 3) { emit(OUT[gi], tri); continue }
          hit++; let rest = tri; for (const f of hp) { const o = clip(rest, (p) => -f(p)); if (o.length >= 3) emit(OUT[gi], o); rest = clip(rest, f); if (rest.length < 3) break } } })
        if (!hit) continue; cutW += hit
        const ng = new T.BufferGeometry(), all = [].concat(...OUT)
        names.forEach((n, j) => { const src = g.attributes[n], A = new (src.array.constructor)(all.length * sz[j]); all.forEach((r, k) => { for (let c = 0; c < sz[j]; c++) A[k * sz[j] + c] = r[off[j] + c] }); ng.setAttribute(n, new T.BufferAttribute(A, sz[j], src.normalized)) })
        if (g.groups.length) { let s = 0; OUT.forEach((L, gi) => { ng.addGroup(s, L.length, grs[gi].materialIndex); s += L.length }) }
        ng.computeBoundingBox(); ng.computeBoundingSphere(); m.geometry = ng }
      P.__wallCut = [cutW, walls.map((m) => m.name || (m.parent && m.parent.name) || '?').join(' | ')] }

    // ── 9차 정리: (1) ① 북쪽 문 2곳의 원래 회색 문틀(#98a3a5) · 흰 문짝(#d2d1c9) 삼각형을 개구 안에서만 지운다(① 블록의 스틸 라이닝 · 문짝이 대신함)
    //             (2) 홀 유리선 옆(u 18–39, v 12.5–27.1, h -0.012) 흰 띠 메시의 겹친 같은 삼각형을 하나만 남긴다
    { const refilter = (m, keep) => { const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry, ps = g.attributes.position, names = Object.keys(g.attributes), W = [new T.Vector3(), new T.Vector3(), new T.Vector3()]
        const grs = g.groups.length ? g.groups : [{ start: 0, count: ps.count, materialIndex: 0 }], idx = grs.map(() => []); let drop = 0
        grs.forEach((gr, gi) => { for (let i = gr.start; i < gr.start + gr.count; i += 3) { for (let k = 0; k < 3; k++) W[k].fromBufferAttribute(ps, i + k).applyMatrix4(m.matrixWorld); if (keep(W, i)) idx[gi].push(i); else drop++ } })
        if (!drop) return 0
        const ng = new T.BufferGeometry(), all = [].concat(...idx)
        for (const n of names) { const src = g.attributes[n], s = src.itemSize, A = new (src.array.constructor)(all.length * 3 * s); all.forEach((i, k) => { for (let c = 0; c < 3 * s; c++) A[k * 3 * s + c] = src.array[i * s + c] }); ng.setAttribute(n, new T.BufferAttribute(A, s, src.normalized)) }
        if (g.groups.length) { let s = 0; idx.forEach((L, gi) => { ng.addGroup(s, L.length * 3, grs[gi].materialIndex); s += L.length * 3 }) }
        ng.computeBoundingBox(); ng.computeBoundingSphere(); m.geometry = ng; return drop }
      const hex = (o) => (o.material && !Array.isArray(o.material) && o.material.color ? o.material.color.getHexString() : ''), bb = new T.Box3(); let top = P.G.add; while (top.parent) top = top.parent
      const meshes = []; top.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || o.userData.post) return; for (let q = o; q; q = q.parent) if (q === root) return; meshes.push(o) })
      const OP = [[18.20, 19.00], [22.50, 23.30]], inDoor = (p) => -p.z > 35.20 && -p.z < 35.60 && p.y > F0 - 0.02 && p.y < F0 + 2.12 && OP.some(([a, b]) => p.x > a && p.x < b)
      let dDoor = 0, dDup = 0
      for (const m of meshes) { const c = hex(m); m.updateMatrixWorld(true)
        if (c === '98a3a5' || c === 'd2d1c9') { bb.setFromObject(m); if (bb.max.x > 18.2 && bb.min.x < 23.3 && -bb.min.z > 35.2 && -bb.max.z < 35.6) dDoor += refilter(m, (W) => !W.every(inDoor)) }
        if (c === 'ffffff') { bb.setFromObject(m); if (Math.abs(bb.max.y - F0 + 0.012) < 0.002 && bb.min.y > F0 - 0.03) { const seen = new Set()
          dDup += refilter(m, (W) => { const key = W.map((p) => [p.x, p.y, p.z].map((x) => Math.round(x * 500)).join(',')).sort().join('|'); if (seen.has(key)) return false; seen.add(key); return true }) } } }
      P.__clean9 = [dDoor, dDup] }

    // ── 합쳐서 올리기
    const acr = (c, o) => { const m = mkMat(c, 0.2); m.transparent = true; m.opacity = o; m.depthWrite = false; m.side = T.DoubleSide; return m }
    const MAT = { S: mkMat(STS, 0.35, 0.6), M: mkMat(MIR, 0.15, 0.9), R: mkMat(ORr, 0.45, 0.05), U: mkMat(RUGr, 0.85), K: mkMat(INK, 0.6), B: mkMat('#EFE7D6', 0.6), C: mkMat(CCRM, 0.8), D: mkMat(SPN, 0.7), V: mkMat('#fff', 0.75, 0, true), W: mkMat('#EFEEEB', 0.9), O: mkMat('#EFE7D6', 0.5), G: mkMat('#C6421A', 0.4), L: mkMat('#A9532F', 0.6), A: acr('#F58A3E', 0.6), Q: acr('#EA6820', 0.6), Z: acr('#CC4A18', 0.62), P: mkMat('#F0661A', 0.45) }
    const NM = { S: '3안 헤어라인 스틸', M: '3안 미러 스틸', R: '3안 오렌지레드', U: '3안 레드 러그', K: '3안 먹색', B: '3안 자작 상판', C: '3안 크림 쿠션', D: '3안 서가 척추(먹색)', V: '3안 책', W: '3안 벽 · 기둥 도장(벽색)', O: '3안 오크', G: '3안 유광 레드 상판', L: '3안 가죽 기둥', A: '3안 앰버 아크릴', Q: '3안 오렌지 아크릴', Z: '3안 짙은 오렌지 아크릴', P: '3안 팝 오렌지 가죽' }
    for (const k of Object.keys(MAT)) if (PB[k].length) put(merge(PB[k]), MAT[k], NM[k])
    if (GL.cream.length) lit(merge(GL.cream), glow('#FFE0AC', 0.97), '3안 크림 발광면(무지)')
    if (GL.screen.length) put(merge(GL.screen), mkMat('#2E3A44', 0.35), '3안 태블릿 · 매입 화면') // 발광 대신 짙은 청회색 면(꺼진 화면 톤)
    if (GL.band.length) lit(merge(GL.band), glow(OR, 0.82), '3안 우물 띠(오렌지레드)')
    // (16차) 로비 쪽 입구 간판은 뺌 — 사용자 수정 가이드 5장
    // 유리 보울
    { const gm = new T.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.02, metalness: 0, transparent: true, opacity: 0.07, depthWrite: false, side: T.FrontSide }) // 6차: 투명 유리(무색 · 앞면 한 겹만 → 뿌옇지 않게)
if (GLASS.length) { const m = lit(merge(GLASS), gm, '3안 문 유리'); m.renderOrder = 2 }
      const parts = domes.map(([u, v, h, r]) => [new T.SphereGeometry(r, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), M4(u, h, v)]); if (parts.length) { const m = lit(merge(parts), gm, '3안 유리 보울'); m.renderOrder = 2 } }
    const ms = []; root.traverse((o) => { if (o.isMesh) ms.push(o) }); for (const m of ms) { m.updateMatrixWorld(true); const w = m.matrixWorld.clone(); m.removeFromParent(); w.decompose(m.position, m.quaternion, m.scale); m.userData.post = 1; P.G.add.add(m) }
    window.__v3 = { ...ST, domes: domes.length, meshes: ms.length }
  }
  let cur
  Object.defineProperty(window, '__pl', { configurable: true, get: () => cur, set: (v) => { cur = v; if (v && v.ready && v.THREE && !v.__deco) { v.__deco = 1; try { POST(v) } catch (e) { console.error('deco_1F_v3 POST', e); (v.warnings || []).push('deco_1F_v3: ' + e) } } } })
})()
