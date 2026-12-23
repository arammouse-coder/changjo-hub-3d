// 키맵 — 현재 위치와 바라보는 방향. 왼쪽 = 북, 위 = 동 (평면 시점 · 도면과 같은 방향)
(() => {
  if (new URLSearchParams(location.search).has('still')) return
  const CFG = {
    '2F': {
      ext: [-1.6, 50.6, -1.6, 37.2], // [u0,u1,v0,v1]
      zones: [['전시존', [-1, 17.03, 11.5, 36.5], [8.2, 24]], ['굿즈창작존', [15.4, 49.7, -1, 9.17], [33, 4.4]], ['보이드', [19.55, 31.8, 15.4, 27.9], [24.2, 21.5]], ['상상비즈', [34.4, 48, 20, 36.5], [41, 28]], ['홀', [16, 34.4, 9.17, 36.5], [25.5, 12.6]], ['복도', [34.4, 64, 9.17, 20], null]],
      blocked: [[19.55, 31.8, 15.4, 27.9]], out: [[-9, 15.45, -9, 11.45]], // out: 건물 바깥
    },
    // B1 · 1F: 범위 · 구역은 edit_<층>.js 가 window.PL_KEYMAP[층] = {ext, zones, blocked, out} 로 덮어쓴다
    'B1': { ext: [-1.6, 88.6, -1.6, 41.2], zones: [], blocked: [], out: [] },
    '1F': { ext: [-1.6, 88.6, -1.6, 41.2], zones: [], blocked: [], out: [] },
    '3F': { ext: [46, 88.6, -1.6, 20.6], zones: [['창고', [47.5, 51.6, 11.6, 16.6], [49.6, 14.1]], ['복도', [46, 51.6, 4, 11.6], null], ['넥스트', [51.6, 88, -1, 16.6], [69, 8]]], blocked: [], out: [] },
  }
  const DIR = ['북', '북동', '동', '남동', '남', '남서', '서', '북서']
  function start() {
    const P = window.__pl; if (!P || document.getElementById('keymap')) return
    const C = CFG[P.data.floor] || CFG['2F'], Z0 = window.PL_KEYMAP && window.PL_KEYMAP[P.data.floor]; if (Z0) Object.assign(C, Z0)
    const [u0, u1, v0, v1] = C.ext, S = 2, KEY = 'playlab-keymap', save = () => { try { localStorage.setItem(KEY, JSON.stringify({ big, off })) } catch (e) {} }
    let big = false, off = false, W = 0, k = 1, H = 0; try { ({ big = false, off = false } = JSON.parse(localStorage.getItem(KEY)) || {}) } catch (e) {}
    const width = () => { const s = innerWidth < 1100 || innerHeight < 620 ? 156 : 170; return Math.round(big ? Math.max(s, Math.min(280, innerWidth * 0.26, innerHeight * 0.45)) : s) }
    const X = (u) => (u - u0) * k, Y = (v) => (v1 - v) * k
    const st = document.createElement('style')
    st.textContent = `#keymap{position:fixed;right:16px;top:16px;background:#fffffff0;border-radius:8px;box-shadow:0 1px 8px #0003;overflow:hidden;color:#222;font-size:11px;user-select:none;z-index:25}#keymap.big{font-size:13px}
#keymap header{display:flex;align-items:center;gap:4px;padding:5px 5px 5px 8px}#keymap.big header{padding:7px 8px 7px 12px}#keymap b{font-weight:600;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#keymap button{border:0;background:#0000000f;border-radius:5px;padding:3px 4px;font:inherit;color:#222;cursor:pointer;flex:none}#keymap.big button{padding:4px 9px;font-size:12px}#keymap button:hover{background:#0000001f}
#keymap canvas{display:block;cursor:pointer;touch-action:none}#keymap.off canvas,#keymap.off .sz{display:none}#keymap.off{width:auto!important}#keymap.off header{gap:10px}`
    document.head.append(st)
    const box = document.createElement('div'); box.id = 'keymap'; box.innerHTML = '<header><b></b><button type="button" class="sz"></button><button type="button" class="fd"></button></header><canvas></canvas>'; document.body.append(box)
    const label = box.querySelector('b'), btn = box.querySelector('.fd'), sz = box.querySelector('.sz'), cv = box.querySelector('canvas'), c = cv.getContext('2d'); cv.title = '클릭하면 그 자리로 이동'
    for (const t of ['pointerdown', 'pointermove', 'pointerup', 'click', 'dblclick', 'wheel', 'contextmenu']) box.addEventListener(t, (e) => e.stopPropagation())
    const look = () => { box.classList.toggle('off', off); box.classList.toggle('big', big); btn.textContent = off ? '키맵 펴기' : '접기'; sz.textContent = big ? '작게' : '크게' }
    btn.onclick = () => { off = !off; look(); save(); btn.blur() }; sz.onclick = () => { big = !big; look(); paint(); save(); sz.blur() }

    const inO = (u, v) => C.out.some((b) => u > b[0] && u < b[1] && v > b[2] && v < b[3])
    // ── 바탕 평면
    const g = P.grid, at = (i, j) => i >= 0 && j >= 0 && i < g.nx && j < g.nz && g.data[j * g.nx + i], U = (i) => g.x0 + i * g.cell, V = (j) => -(g.z0 + j * g.cell)
    const doors = (P.edit.add || []).filter((o) => o.type === 'folding'), tvs = (P.edit.add || []).filter((o) => o.type === 'tv'), door = new Set(), drop = new Set()
    const i0 = Math.floor((u0 - g.x0) / g.cell), i1 = Math.ceil((u1 - g.x0) / g.cell), j0 = Math.floor((-v1 - g.z0) / g.cell), j1 = Math.ceil((-v0 - g.z0) / g.cell)
    for (let i = i0; i < i1; i++) for (let j = j0; j < j1; j++) { if (!at(i, j)) continue; const u = U(i + 0.5), v = V(j + 0.5), id = j * g.nx + i; if (inO(u, v)) { drop.add(id); continue }
      for (const d of doors) { const L = Math.hypot(d.to[0] - d.from[0], d.to[1] - d.from[1]), a = (d.to[0] - d.from[0]) / L, b = (d.to[1] - d.from[1]) / L, s = (u - d.from[0]) * a + (v - d.from[1]) * b, q = Math.abs(-(u - d.from[0]) * b + (v - d.from[1]) * a); if (s < -0.1 || s > L + 0.1) continue; if (q < 0.16) drop.add(id); else if (d.open > 0.1 && q < 1.15 && Math.min(s, L - s) < 0.75) door.add(id) }
      for (const t of tvs) if (Math.hypot(u - t.at[0], v - t.at[1]) < 1.25) drop.add(id) }
    // 작은 부스러기는 지운다
    const seen = new Set(), wall = []
    for (let i = i0; i < i1; i++) for (let j = j0; j < j1; j++) { const id = j * g.nx + i; if (!at(i, j) || drop.has(id) || seen.has(id)) continue; const q = [[i, j]], all = []; seen.add(id); while (q.length) { const [a, b] = q.pop(); all.push([a, b]); for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) { const n = (b + y) * g.nx + a + x; if (a + x < i0 || a + x >= i1 || b + y < j0 || b + y >= j1 || !at(a + x, b + y) || drop.has(n) || seen.has(n)) continue; seen.add(n); q.push([a + x, b + y]) } } if (all.length > 7) wall.push(...all) }
    const base = document.createElement('canvas'), m = base.getContext('2d'), SHORT = { 굿즈창작존: '굿즈', 상상비즈: '상상' }
    const paint = () => { // 크기를 바꾸거나 창이 달라지면 다시 그린다
    const w0 = width(); if (w0 === W) return; W = w0; k = W / (u1 - u0); H = Math.round((v1 - v0) * k); box.style.width = cv.style.width = W + 'px'; cv.style.height = H + 'px'; base.width = cv.width = W * S; base.height = cv.height = H * S; m.scale(S, S); const F = W > 220 ? 11 : 10
    m.fillStyle = '#f4f3f0'; m.fillRect(0, 0, W, H)
    const r = g.cell * k
    for (const [i, j] of wall) if (!door.has(j * g.nx + i)) { m.fillStyle = '#4a4c50'; m.fillRect(X(U(i)) - 0.15, Y(V(j)) - 0.15, r + 0.4, r + 0.4) }
    for (const b of C.out) { m.fillStyle = '#ffffff'; m.fillRect(0, Y(b[3]), X(b[1]), H) }
    for (const b of C.blocked) { m.fillStyle = '#cfd3d8'; m.fillRect(X(b[0] + 0.35), Y(b[3] - 0.35), (b[1] - b[0] - 0.7) * k, (b[3] - b[2] - 0.7) * k) }
    m.strokeStyle = '#1a73e8'; m.lineCap = 'butt'
    for (const d of doors) { const L = Math.hypot(d.to[0] - d.from[0], d.to[1] - d.from[1]), a = (d.to[0] - d.from[0]) / L, b = (d.to[1] - d.from[1]) / L, ln = (p, q, w) => { m.lineWidth = w; m.beginPath(); m.moveTo(X(p[0]), Y(p[1])); m.lineTo(X(q[0]), Y(q[1])); m.stroke() }
      if (d.open > 0.1) { const f = (d.fold ?? 1) * 0.95; for (const [p, s] of [[d.from, 0.3], [d.to, -0.3]]) ln([p[0] + a * s + b * f, p[1] + b * s - a * f], [p[0] + a * s, p[1] + b * s], 3); m.setLineDash([2, 2]); ln(d.from, d.to, 0.8); m.setLineDash([]) } else ln(d.from, d.to, 2.4) }
    for (const t of tvs) { m.save(); m.translate(X(t.at[0]), Y(t.at[1])); m.rotate(-((t.rot || 0) * Math.PI) / 180); m.fillStyle = '#111'; m.fillRect(-1.12 * k, -1.2, 2.24 * k, 2.4); m.restore(); m.fillStyle = '#111'; m.font = "600 9px Pretendard,'Malgun Gothic',sans-serif"; m.textAlign = 'center'; m.textBaseline = 'alphabetic'; m.fillText('TV', X(t.at[0]), Y(t.at[1]) - 4) }
    m.textAlign = 'center'; m.textBaseline = 'middle'
    for (const [z, b, p] of C.zones) if (p) { m.font = `600 ${F}px Pretendard,'Malgun Gothic',sans-serif`; const n = m.measureText(z).width > (b[1] - b[0]) * k - 4 && SHORT[z] ? SHORT[z] : z; m.lineWidth = 3; m.strokeStyle = '#ffffffd0'; m.strokeText(n, X(p[0]), Y(p[1])); m.fillStyle = '#333'; m.fillText(n, X(p[0]), Y(p[1])) }
    // 북쪽 표시(왼쪽). 빈 자리인 왼쪽 아래
    { const x = 11, y = H - 11; m.strokeStyle = m.fillStyle = '#222'; m.lineWidth = 1.4; m.beginPath(); m.moveTo(x + 30, y); m.lineTo(x + 14, y); m.stroke(); m.beginPath(); m.moveTo(x + 9, y); m.lineTo(x + 17, y - 4); m.lineTo(x + 17, y + 4); m.fill(); m.font = "700 11px Pretendard,'Malgun Gothic',sans-serif"; m.fillText('북', x, y) }
    }
    look(); paint(); addEventListener('resize', paint)

    // ── 걸어갈 수 있는 자리
    const Z = 0.2, nx = Math.ceil((u1 - u0) / Z), ny = Math.ceil((v1 - v0) / Z), free = new Uint8Array(nx * ny), uc = (i) => u0 + (i + 0.5) * Z, vc = (j) => v0 + (j + 0.5) * Z
    const inB = (u, v) => C.blocked.some((b) => u > b[0] && u < b[1] && v > b[2] && v < b[3]), qq = []
    const push = (i, j) => { if (i < 0 || j < 0 || i >= nx || j >= ny || free[j * nx + i]) return; const u = uc(i), v = vc(j); if (v < -0.35 || inB(u, v) || inO(u, v) || P.hit(u, v) || P.hit(u + 0.06, v + 0.06) || P.hit(u - 0.06, v - 0.06)) return; free[j * nx + i] = 1; qq.push([i, j]) }
    for (const w of P.views) if (w.eye && !w.bird && !w.plan && !w.rcp) push(Math.floor((w.eye[0] - u0) / Z), Math.floor((w.eye[1] - v0) / Z))
    while (qq.length) { const [i, j] = qq.pop(); push(i + 1, j); push(i - 1, j); push(i, j + 1); push(i, j - 1) }
    const near = (u, v) => { let d = 1e9, o = null; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) if (free[j * nx + i]) { const q = (uc(i) - u) ** 2 + (vc(j) - v) ** 2; if (q < d) { d = q; o = [uc(i), vc(j)] } } return d < 0.03 && !P.hit(u, v) ? [u, v] : o }

    // ── 현재 위치
    let last = null
    cv.onclick = (e) => { const b = cv.getBoundingClientRect(), u = u0 + (e.clientX - b.left) / k, v = v1 - (e.clientY - b.top) / k, t = near(u, v), y = last ? last[2] : P.look()[0]; if (t) P.setPose(t[0], t[1], y, 0) }
    const zone = (u, v) => { for (const [n, b] of C.zones) if (u >= b[0] && u <= b[1] && v >= b[2] && v <= b[3]) return n; return P.data.floor }
    const loop = () => {
      requestAnimationFrame(loop)
      const on = P.isWalking(); if (on) { const p = P.pos(); last = [p[0], p[1], P.look()[0]] }
      if (!last) return
      const [u, v, y] = last, du = -Math.sin(y), dv = Math.cos(y) // 보는 방향: u=남, v=동
      const az = (Math.atan2(dv, -du) * 180) / Math.PI // 북 0, 동 90
      const t = on ? big ? `${zone(u, v)} · ${DIR[Math.round((az + 360) / 45) % 8]}쪽` : `${zone(u, v)} ${DIR[Math.round((az + 360) / 45) % 8]}` : '마지막 위치'; if (label.textContent !== t) label.textContent = label.title = t
      if (box.classList.contains('off')) return
      c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(base, 0, 0); c.setTransform(S, 0, 0, S, 0, 0)
      const x = X(u), yy = Y(v), a = Math.atan2(-dv, du), h = Math.atan(Math.tan(((on ? P.cam.fov : 62) * Math.PI) / 360) * P.cam.aspect), R = W > 220 ? 44 : 30
      c.globalAlpha = on ? 1 : 0.35
      const gr = c.createRadialGradient(x, yy, 2, x, yy, R); gr.addColorStop(0, '#e8472bb0'); gr.addColorStop(1, '#e8472b10'); c.fillStyle = gr; c.beginPath(); c.moveTo(x, yy); c.arc(x, yy, R, a - h, a + h); c.closePath(); c.fill()
      c.fillStyle = '#e8472b'; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(x, yy, W > 220 ? 5 : 4, 0, 7); c.fill(); c.stroke(); c.globalAlpha = 1
    }
    loop(); window.__keymap = { X, Y, reach: free.reduce((s, q) => s + q, 0) * Z * Z, near }
  }
  if (window.__pl && window.__pl.ready) start()
  else { addEventListener('pl-ready', start, { once: true }); const t = setInterval(() => { if (window.__pl && (window.__pl.ready || window.__pl.error)) { clearInterval(t); if (window.__pl.ready) start() } }, 200) }
})()