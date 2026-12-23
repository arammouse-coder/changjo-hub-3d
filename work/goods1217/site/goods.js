// 2F 굿즈 추가 안(배치 4) — 겹친 합판 + 알루미늄 프로파일 + 주황 포인트. 좌표는 layout.js
(() => {
  const L = window.GL, img = {}, M = {}, PICS = ['s1', 's2', 's3', 's5', 's6', ...Array.from({ length: 12 }, (_, i) => 'p' + i)];
  const CREAM = '#e9dfc9', INK = '#26282b', FONT = "Pretendard,'Malgun Gothic',sans-serif";
  window.GOODS = {
    async load() { await Promise.all([...PICS, 'oak'].map(async (n) => { const i = new Image(); i.src = 'tex/' + n + '.jpg'; await i.decode(); img[n] = i })) },
    init(Tt, mk, T) {
      const tex = (src, rep) => { const t = new T.Texture(src); t.colorSpace = 'srgb'; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping } t.needsUpdate = true; return t }
      const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c }
      const mapped = (t, r = .6) => { const m = mk('#ffffff', r); m.map = t; return m }
      M.cream = mk(CREAM, .5); M.creamD = mk('#d8ccb2', .55); M.cloth = mk('#f1ead9', .95); M.mat = mk('#b3ad9d', .85)
      M.oak = mapped(tex(img.oak, true), .55); M.endg = mk('#b98a56', .7); M.slot = mk('#3a2a1c', .9); M.orange = mk('#e35f1b', .5); M.groove = mk('#74797c', .5, .4); M.ply = mapped(tex(cv(8, 72, (g, w, h) => { for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#b88c5a' : '#e0c193'; g.fillRect(0, i * 8, w, 8) } })), .7); M.steel = mk('#bfc2c4', .3, .8); M.alu = mk('#b4b8bb', .34, .78); M.duct = mk('#d3d6d8', .28, .75)
      M.paper = mk('#f2efe7', .85); M.grey = mk('#a9a9a4', .6); M.dark = mk('#3a3c3f', .5); M.black = mk('#1c1d1f', .5); M.ink = mk(INK, .7)
      M.sage = mk('#8d9a84', .85); M.dusk = mk('#7b93a8', .85); M.brick = mk('#b4573b', .85); M.mustard = mk('#cf9f3f', .85); M.clay = mk('#d3a596', .85)
      // 타공: 구멍 지름 20, 간격 98mm
      M.peg = mapped(tex(cv(1536, 1536, (g, w) => { g.drawImage(img.oak, 0, 0, w, w); const n = 12, d = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = (i + .5) * d, y = (j + .5) * d; g.fillStyle = '#a97c49'; g.beginPath(); g.arc(x, y, 14.5, 0, 7); g.fill(); g.fillStyle = '#4a3521'; g.beginPath(); g.arc(x, y - 1.5, 12.5, 0, 7); g.fill() } }), true), .55)
      for (const n of PICS) M[n] = mapped(tex(img[n]), .85)
      const glow = (r, g, b) => new T.MeshBasicMaterial({ color: new T.Color(r, g, b) })
      M.tube = glow(4.1, 3.2, 2.15); M.spot = glow(4.6, 3.5, 2.3)
      M.glass = new T.MeshBasicMaterial({ color: new T.Color(.75, .64, .45), transparent: true, opacity: .1, side: 2, depthWrite: false })
      M.amber = new T.MeshBasicMaterial({ color: new T.Color(.55, .2, .03), transparent: true, opacity: .62, depthWrite: false })
      // 화면 · 안내판은 글자 없이 그림과 숫자만
      M.ui = new T.MeshBasicMaterial({ map: tex(cv(512, 340, (g, w, h) => { g.fillStyle = '#f7f4ec'; g.fillRect(0, 0, w, h); g.fillStyle = INK; g.fillRect(0, 0, w, 34); g.drawImage(img.s2, 130, 20, 560, 560, 26, 62, 250, 250); for (let i = 0; i < 4; i++) { g.fillStyle = [INK, '#b4573b', '#cf9f3f', '#7b93a8'][i]; g.fillRect(302 + i * 48, 72, 36, 36) } g.fillStyle = '#dcd6c8'; g.fillRect(302, 136, 180, 18); g.fillRect(302, 168, 140, 18); g.fillStyle = INK; g.fillRect(302, 262, 180, 46) })), color: new T.Color(.95, .78, .52) })
      M.guide = mapped(tex(cv(1800, 1200, (g, w, h) => { g.fillStyle = '#efe7d5'; g.fillRect(0, 0, w, h); ['s6', 's1', 's5', 's3'].forEach((k, i) => { const x = 80 + i * 420; g.drawImage(img[k], x, 380, 380, 380); g.fillStyle = INK; g.font = `700 120px ${FONT}`; g.textAlign = 'left'; g.fillText(i + 1, x, 300); g.fillStyle = '#cbbfa5'; g.fillRect(x, 830, 380, 10); g.fillRect(x, 880, 260, 10) }) })), .7)
      M.shadow = new T.MeshBasicMaterial({ map: tex(cv(128, 128, (g) => { g.filter = 'blur(11px)'; g.fillStyle = 'rgba(0,0,0,.62)'; g.fillRect(24, 24, 80, 80) })), transparent: true, depthWrite: false, color: 0 })
      this.T = T
    },
    build(group) {
      let bag = new Map(), soft = []; const T = this.T, PX = .85 // 텍스처 한 장 = 1/PX m
      const G = (m) => { if (!M[m]) throw Error('재질 없음 ' + m); let b = bag.get(m); if (!b) bag.set(m, b = { p: [], n: [], t: [], i: [] }); return b }
      // 사각면: o 원점, a·b 두 변(모두 [u,h,v]), n 법선. uv: 실제 길이(m) 또는 0~1
      const quad = (m, o, a, b, n, fit, seg = .4) => {
        const g = G(m), la = Math.hypot(...a), lb = Math.hypot(...b), na = Math.max(1, Math.ceil(la / seg)), nb = Math.max(1, Math.ceil(lb / seg)), s = g.p.length / 3
        for (let j = 0; j <= nb; j++) for (let i = 0; i <= na; i++) { const p = [0, 1, 2].map((k) => o[k] + a[k] * i / na + b[k] * j / nb); g.p.push(p[0], p[1], -p[2]); g.n.push(n[0], n[1], -n[2]); g.t.push(...(fit ? [i / na, j / nb] : [(o[0] + o[2] + la * i / na) * PX, (o[1] + lb * j / nb) * PX])) }
        const A = [a[0], a[1], -a[2]], B = [b[0], b[1], -b[2]], c = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]], f = c[0] * n[0] + c[1] * n[1] - c[2] * n[2] > 0
        for (let j = 0; j < nb; j++) for (let i = 0; i < na; i++) { const q = s + j * (na + 1) + i, r = q + 1, t = q + na + 1, w = t + 1; g.i.push(...(f ? [q, r, w, q, w, t] : [q, w, r, q, t, w])) }
      }
      const box = (m, u0, u1, v0, v1, h0, h1, edge) => {
        const U = u1 - u0, V = v1 - v0, H = h1 - h0, e = edge || m
        const F = (o, a, b, n) => { const la = Math.hypot(...a), lb = Math.hypot(...b), thin = Math.min(la, lb) < .045; if (thin && e === 'ply') la < lb ? quad('ply', o, b, a, n, true) : quad('ply', o, a, b, n, true); else quad(thin ? e : m, o, a, b, n) }
        F([u1, h0, v0], [0, 0, V], [0, H, 0], [1, 0, 0]); F([u0, h0, v0], [0, 0, V], [0, H, 0], [-1, 0, 0]); F([u0, h0, v1], [U, 0, 0], [0, H, 0], [0, 0, 1]); F([u0, h0, v0], [U, 0, 0], [0, H, 0], [0, 0, -1])
        const [a, b] = U > V ? [[0, 0, V], [U, 0, 0]] : [[U, 0, 0], [0, 0, V]]
        F([u0, h1, v0], a, b, [0, 1, 0]); if (h0 > .02) F([u0, h0, v0], a, b, [0, -1, 0])
      }
      // 원통: p→q([u,h,v]), 반지름 r
      const cyl = (m, p, q, r, N = 14, cap = true) => {
        const g = G(m), P = new T.Vector3(p[0], p[1], -p[2]), Q = new T.Vector3(q[0], q[1], -q[2]), d = Q.clone().sub(P), len = d.length(); d.normalize()
        const x = new T.Vector3(Math.abs(d.y) > .9 ? 1 : 0, Math.abs(d.y) > .9 ? 0 : 1, 0).cross(d).normalize(), y = d.clone().cross(x), K = Math.max(1, Math.ceil(len / .5)), s = g.p.length / 3
        for (let k = 0; k <= K; k++) for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, n = x.clone().multiplyScalar(Math.cos(a)).addScaledVector(y, Math.sin(a)), c = P.clone().addScaledVector(d, len * k / K).addScaledVector(n, r); g.p.push(...c.toArray()); g.n.push(...n.toArray()); g.t.push(i / N, k / K) }
        for (let k = 0; k < K; k++) for (let i = 0; i < N; i++) { const a = s + k * (N + 1) + i, b = a + 1, c = a + N + 1, e = c + 1; g.i.push(a, b, e, a, e, c) }
        if (cap) for (const [C, sg] of [[P, -1], [Q, 1]]) { const o = g.p.length / 3, n = d.clone().multiplyScalar(sg); g.p.push(...C.toArray()); g.n.push(...n.toArray()); g.t.push(0, 0); for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, c = C.clone().addScaledVector(x, Math.cos(a) * r).addScaledVector(y, Math.sin(a) * r); g.p.push(...c.toArray()); g.n.push(...n.toArray()); g.t.push(0, 0) } for (let i = 0; i < N; i++) g.i.push(...(sg > 0 ? [o, o + 1 + i, o + 2 + i] : [o, o + 2 + i, o + 1 + i])) }
      }
      // 회전체(세로축): pr = [[반지름, 높이]…] 위에서 아래로
      const lathe = (m, u, v, pr, flip) => { const g = G(m), N = 26, q = flip ? -1 : 1
        for (let k = 0; k < pr.length - 1; k++) { const [r0, h0] = pr[k], [r1, h1] = pr[k + 1], l = Math.hypot(r1 - r0, h1 - h0) || 1, nr = -(h1 - h0) / l, nh = (r1 - r0) / l, s = g.p.length / 3
          for (const [r, h] of [pr[k], pr[k + 1]]) for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2; g.p.push(u + Math.cos(a) * r, h, -v + Math.sin(a) * r); g.n.push(q * nr * Math.cos(a), q * nh, q * nr * Math.sin(a)); g.t.push(i / N, k) }
          for (let i = 0; i < N; i++) { const a = s + i, b = a + 1, c = a + N + 1, e = c + 1; g.i.push(...(flip ? [a, c, b, b, c, e] : [a, b, c, b, e, c])) } } }
      const pic = (m, face, at, a0, a1, h0, h1) => {
        const H = [0, h1 - h0, 0], W = a1 - a0
        if (face === '+u') quad(m, [at, h0, a0], [0, 0, W], H, [1, 0, 0], true); if (face === '-u') quad(m, [at, h0, a1], [0, 0, -W], H, [-1, 0, 0], true)
        if (face === '-v') quad(m, [a0, h0, at], [W, 0, 0], H, [0, 0, -1], true); if (face === '+v') quad(m, [a1, h0, at], [-W, 0, 0], H, [0, 0, 1], true)
      }
      const shadow = (u0, u1, v0, v1, k = .3) => { const w = u1 - u0 + 2.6 * k, d = v1 - v0 + 2.6 * k; const q = new T.PlaneGeometry(w, d); q.rotateX(-Math.PI / 2); q.translate((u0 + u1) / 2, .006, -(v0 + v1) / 2); const me = new T.Mesh(q, M.shadow); me.userData.ghost = 1; soft.push(me) }

      // ── 공통 부품: 알루미늄 프로파일 · 합판 · 원뿔 발 · 바퀴
      const ax3 = (k, x) => [0, 1, 2].map((i) => i === k ? x : 0)
      const prof = (p, q, s = .015) => { const k = [0, 1, 2].find((i) => Math.abs(p[i] - q[i]) > 1e-6), lo = p.map((x, i) => i === k ? Math.min(x, q[i]) : x - s), hi = p.map((x, i) => i === k ? Math.max(x, q[i]) : x + s), w = s * .5, O = [0, 1, 2].filter((i) => i !== k)
        box('alu', lo[0], hi[0], lo[2], hi[2], lo[1], hi[1])
        for (const [j, l] of [O, [O[1], O[0]]]) for (const sg of [1, -1]) { const o = [0, 0, 0]; o[k] = lo[k]; o[j] = p[j] + sg * (s + .0008); o[l] = p[l] - w / 2; quad('groove', o, ax3(k, hi[k] - lo[k]), ax3(l, w), ax3(j, sg)) } }
      const tri = (m, A, B, C, n) => { const g = G(m), s = g.p.length / 3, w = (p) => [p[0], p[1], -p[2]], [a, b, c] = [A, B, C].map(w), N = w(n), x = b.map((q, i) => q - a[i]), y = c.map((q, i) => q - a[i]), f = (x[1] * y[2] - x[2] * y[1]) * N[0] + (x[2] * y[0] - x[0] * y[2]) * N[1] + (x[0] * y[1] - x[1] * y[0]) * N[2] > 0; for (const p of [a, b, c]) { g.p.push(...p); g.n.push(...N); g.t.push(0, 0) } g.i.push(...(f ? [s, s + 1, s + 2] : [s, s + 2, s + 1])) }
      // 모서리 브래킷: k 가로 축(0 u, 2 v), dn 위·아래
      const gus = (p, k, sg, dn = -1, s = .015, g = .045) => { const l = k ? 0 : 2, t = .011, P = (x, y, z) => { const o = [...p]; o[k] += sg * x; o[1] += dn * y; o[l] += z; return o }
        for (const z of [-t, t]) tri('steel', P(s, s, z), P(s + g, s, z), P(s, s + g, z), ax3(l, Math.sign(z)))
        const e = ax3(k, -sg * g), n = ax3(k, sg * .707); e[1] = dn * g; n[1] = dn * .707; quad('steel', P(s + g, s, -t), e, ax3(l, 2 * t), n) }
      const foot = (u, v, h = .085) => { cyl('steel', [u, .03, v], [u, h, v], .007, 10); lathe('steel', u, v, [[0, .046], [.013, .046], [.015, .036], [.036, .006], [.037, 0]]); box('steel', u - .019, u + .019, v - .019, v + .019, h - .012, h) }
      const caster = (u, v, h = .12, r = .04) => { cyl('steel', [u, h - .03, v], [u, h, v], .009, 10); box('steel', u - .02, u + .024, v - .019, v + .019, r + .012, h - .028); cyl('black', [u + .014, r, v - .013], [u + .014, r, v + .013], r, 24); cyl('steel', [u + .014, r, v - .017], [u + .014, r, v + .017], .013, 12); box('steel', u - .045, u - .016, v - .012, v + .012, r + .028, r + .036) }
      const pframe = (us, vs, top, hu, hv, s = .015, b = .085) => {
        for (const u of us) for (const v of vs) { foot(u, v, b); prof([u, b, v], [u, top, v], s) }
        for (const h of hu) for (const v of vs) for (let i = 0; i < us.length - 1; i++) { prof([us[i] + s, h, v], [us[i + 1] - s, h, v], s); const d = h < .3 ? 1 : -1; gus([us[i], h, v], 0, 1, d, s); gus([us[i + 1], h, v], 0, -1, d, s) }
        for (const h of hv) for (const u of us) { prof([u, h, vs[0] + s], [u, h, vs[1] - s], s); const d = h < .3 ? 1 : -1; gus([u, h, vs[0]], 2, 1, d, s); gus([u, h, vs[1]], 2, -1, d, s) } }
      const wood = (u0, u1, v0, v1, h0, h1) => box('oak', u0, u1, v0, v1, h0, h1, 'ply')
      // 면에 얇게 붙이는 조각: 주황 띠, 손잡이 구멍, 짜맞춤 모서리
      const FC = { '+u': [0, 1], '-u': [0, -1], '+v': [2, 1], '-v': [2, -1] }
      const strip = (m, f, at, a0, a1, h0, h1, t = .0014) => { const [k, sg] = FC[f], x0 = Math.min(at, at + sg * t), x1 = Math.max(at, at + sg * t); k ? box(m, a0, a1, x0, x1, h0, h1) : box(m, x0, x1, a0, a1, h0, h1) }
      const disc = (m, f, at, c, h, r, t = .0014) => { const [k, sg] = FC[f]; k ? cyl(m, [c, h, at], [c, h, at + sg * t], r, 26) : cyl(m, [at, h, c], [at + sg * t, h, c], r, 26) }
      const slot = (m, f, at, c, h, w, hh, t) => { strip(m, f, at, c - w / 2 + hh / 2, c + w / 2 - hh / 2, h - hh / 2, h + hh / 2, t); for (const s of [-1, 1]) disc(m, f, at, c + s * (w / 2 - hh / 2), h, hh / 2, t) }
      const joint = (f, at, a0, a1, h0, h1) => { const n = Math.max(1, Math.round((h1 - h0) / .05)), d = (h1 - h0) / n; for (let i = 0; i < n; i += 2) strip('endg', f, at, a0, a1, h0 + i * d, h0 + (i + 1) * d, .0008) }
      const dots = (f, at, c, h, p, r) => { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { disc('endg', f, at, c + i * p, h + j * p, r, .001); disc('orange', f, at, c + i * p, h + j * p - r * .08, r * .88, .0018) } }
      const cols = ['paper', 'grey', 'ink', 'sage', 'dusk', 'brick', 'cream', 'mustard'], prints = PICS.slice(5)
      const rnd = ((s) => () => (s = (s * 16807) % 2147483647) / 2147483647)(1217), pick = (a) => a[Math.floor(rnd() * a.length)]
      const fold = (u0, u1, v0, v1, h, n) => { for (let i = 0; i < n; i++) { const j = (rnd() - .5) * .01; box(pick(['paper', 'cream', 'grey', 'ink', 'paper', 'sage', 'dusk']), u0 + j, u1 + j, v0 - j, v1 - j, h + i * .028, h + i * .028 + .025) } }
      const vase = (u, v, h, k) => { const m = ['cream', 'orange', 'paper', 'sage', 'ink', 'dusk', 'mustard'][k % 7]; if (k % 3 === 0) cyl(m, [u, h, v], [u, h + .095, v], .038, 22); else if (k % 3 === 1) lathe(m, u, v, [[0, h + .15], [.018, h + .15], [.02, h + .11], [.045, h + .06], [.032, h]]); else lathe(m, u, v, [[0, h + .08], [.03, h + .072], [.046, h + .042], [.03, h + .008], [.02, h]]) }
      const tablet = (u, h, v, f) => { const [F, S] = f === '+u' ? [[1, 0, 0], [0, 0, 1]] : f === '+v' ? [[0, 0, 1], [-1, 0, 0]] : [[0, 0, -1], [1, 0, 0]], at = (a, b, c) => [u + F[0] * a + S[0] * c, h + b, v + F[2] * a + S[2] * c]
        cyl('oak', at(-.04, 0, 0), at(-.04, .018, 0), .07, 24); cyl('steel', at(-.04, .018, 0), at(-.06, .17, 0), .009, 10)
        const n = [F[0] * .78, .62, F[2] * .78], o = at(.06, .09, -.14), up = [-F[0] * .13, .165, -F[2] * .13], sd = S.map((x) => x * .28); quad('black', o, sd, up, n); quad('black', o.map((x, k) => x - n[k] * .01), sd, up, n.map((x) => -x))
        quad('ui', o.map((x, k) => x + n[k] * .002 + up[k] * .04 + sd[k] * .03), sd.map((x) => x * .94), up.map((x) => x * .92), n, true) }
      const dome = (u, h, v, top) => { const p = [[.022, h + .17], [.03, h + .13], [.05, h + .115], [.175, h + .03], [.185, h]]; lathe('cream', u, v, [[0, h + .17], ...p]); lathe('paper', u, v, p.map(([r, y]) => [Math.max(.01, r - .006), y - .003]), true); cyl('tube', [u, h + .055, v], [u, h + .085, v], .042, 18); cyl('steel', [u, h + .17, v], [u, h + .2, v], .012, 10); cyl('ink', [u, h + .2, v], [u, top, v], .0035, 8); this.spots.push({ p: [u, h + .05, v], d: [0, -1, 0], I: 1.9, c: Math.cos(1.15) }) }
      this.spots = []; this.items = {}; this.meshes = []; const sum = { meshes: 0, tris: 0, bad: [] }, PLACE = window.PLACE || {}
      const flush = (b, sh, fit) => { const out = []
        for (const [k, g] of b) { if (g.p.some((x) => !Number.isFinite(x)) || g.n.some((x) => !Number.isFinite(x))) sum.bad.push(k); const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(g.p, 3)); q.setAttribute('normal', new T.Float32BufferAttribute(g.n, 3)); q.setAttribute('uv', new T.Float32BufferAttribute(g.t, 2)); q.setIndex(g.i); if (fit) fit(q); const me = new T.Mesh(q, M[k]); me.name = '굿즈 ' + k; group.add(me); this.meshes.push(me); out.push(me); sum.meshes++; sum.tris += g.i.length / 3 }
        for (const me of sh) { if (fit) fit(me.geometry); group.add(me); out.push(me) } return out }
      // 옮길 수 있는 집기 하나: place.json 의 자리 · 각도로 놓는다. 앵글 페이지에서는 GOODS.move 로 바로 옮긴다
      const I = (id, fn) => { const f = L.items.find((x) => x.id === id); if (!f) throw Error('집기 없음 ' + id); const kb = bag, ks = soft, n0 = this.spots.length; bag = new Map(); soft = []; fn()
        const c = [(f.box[0] + f.box[1]) / 2, (f.box[2] + f.box[3]) / 2], p = { u: c[0], v: c[1], r: 0, off: false, ...PLACE[id] }, co = Math.cos(p.r), si = Math.sin(p.r), tf = (u, v) => [u * co - v * si, u * si + v * co]
        for (const w of this.spots.slice(n0)) { const [x, y] = tf(w.p[0] - c[0], w.p[2] - c[1]), [dx, dy] = tf(w.d[0], w.d[2]); w.p = [p.u + x, w.p[1], p.v + y]; w.d = [dx, w.d[1], dy]; if (p.off) w.I = 0 }
        const meshes = flush(bag, soft, (q) => { q.translate(-c[0], 0, c[1]); q.rotateY(p.r); q.translate(p.u, 0, -p.v) }); for (const m of meshes) m.visible = !p.off
        this.items[id] = { p, meshes }; bag = kb; soft = ks }
      // 벤치: 나무 상판 + 주황 X 다리, 상판에 같은 색 X 선
      const slab = (m, cu, cv, d, len, th, h0, h1) => { const n = [-d[2], 0, d[0]], at = (a, b, h) => [cu + d[0] * a + n[0] * b, h, cv + d[2] * a + n[2] * b], A = d.map((x) => x * len), B = [0, h1 - h0, 0], N = n.map((x) => x * th)
        quad(m, at(-len / 2, th / 2, h0), A, B, n); quad(m, at(-len / 2, -th / 2, h0), A, B, n.map((x) => -x)); quad(m, at(len / 2, -th / 2, h0), N, B, d); quad(m, at(-len / 2, -th / 2, h0), N, B, d.map((x) => -x)) }
      const seat = (cu, cv, len) => { const H = .45, T = .04, W = .34, x = len / 2 - .25; box('oak', cu - len / 2, cu + len / 2, cv - W / 2, cv + W / 2, H - T, H)
        for (const s of [-1, 1]) for (const z of [-1, 1]) { const l = Math.hypot(.17, .145), d = [.17 / l, 0, z * .145 / l], c = cu + s * x, n = [-d[2] * .0035, 0, d[0] * .0035]; slab('orange', c, cv, d, 2 * l, .008, 0, H - T); quad('orange', [c - d[0] * l - n[0], H + .0008, cv - d[2] * l - n[2]], d.map((q) => q * 2 * l), n.map((q) => q * 2), [0, 1, 0]) }
        shadow(cu - len / 2 + .05, cu + len / 2 - .05, cv - .12, cv + .12, .16) }

      // ── 1. 전시벽: 합판 타공판 1.3m 6장 + 겹쳐 붙인 판과 얇은 선반
      { const W = L.peg, X = W.u1, V = (i) => W.v0 + W.bay * i, end = V(W.n)
        for (let i = 0; i < W.n; i++) box('peg', W.u0, W.u1, V(i) + .002, V(i + 1) - .002, W.h0, W.h1, 'ply')
        wood(X, X + .018, W.v0, end, W.h0, W.h0 + .13); strip('orange', '+u', X, W.v0, end, W.h0 + .13, W.h0 + .142, .012)                       // 아래 겹침판 + 주황 선
        wood(X, X + .018, 3.24, 4.66, 1.0, 2.16); joint('+u', X + .018, 3.24, 3.27, 1.0, 2.16); joint('+u', X + .018, 4.63, 4.66, 1.0, 2.16)      // 의류 샘플 겹침판
        const dowel = (v, h, l = .07) => cyl('endg', [X, h, v], [X + l, h, v], .009, 10)
        const ledge = (a, b, h, d = .17, x = X) => { wood(x, x + d, a, b, h - .018, h); for (const [f, v] of [['-v', a], ['+v', b]]) strip('orange', f, v, x, x + d, h - .018, h); for (const v of [a + .08, b - .08]) cyl('endg', [x, h - .027, v], [x + d - .03, h - .027, v], .009, 10) }
        const art = (v, h, w, hh, m, line = 'ink', x = X + .03) => { box(line, x, x + .016, v - w / 2, v + w / 2, h, h + hh, 'ply'); pic(m, '+u', x + .0175, v - w / 2 + .012, v + w / 2 - .012, h + .012, h + hh - .012) }
        const card = (v, h, w, hh, tilt, m) => { const c = Math.cos(tilt), s = Math.sin(tilt); quad(m, [X + .014, h - hh / 2 * c - w / 2 * s, v - w / 2 * c + hh / 2 * s], [0, w * s, w * c], [0, hh * c, -hh * s], [1, 0, 0], true); cyl('endg', [X, h + hh * .47, v - hh * .5 * s], [X + .022, h + hh * .47, v - hh * .5 * s], .009, 10) }
        const charm = (v, h, k) => { const c = ['orange', 'dusk', 'mustard', 'sage', 'paper', 'ink', 'clay'][k % 7], u = X + .045; cyl('steel', [u, h - .022, v - .0015], [u, h - .022, v + .0015], .012, 12); if (k % 3 === 0) cyl(c, [u - .003, h - .075, v], [u + .003, h - .075, v], .033, 22); else if (k % 3 === 1) box(c, u - .003, u + .003, v - .027, v + .027, h - .108, h - .042); else box(c, u - .003, u + .003, v - .02, v + .02, h - .125, h - .04) }
        for (let r = 0; r < 5; r++) for (let c = 0; c < 12; c++) { if ((r * 5 + c * 3) % 11 === 4) continue; const v = .8 + c * .196, h = 2.18 - r * .235; dowel(v, h, .06); charm(v, h, c * 2 + r * 3) }
        art(3.62, 1.32, .56, .7, 's3', 'oak', X + .03); art(4.28, 1.32, .56, .7, 's2', 'oak', X + .03); ledge(3.2, 4.7, 1.12, .22, X + .018); for (let i = 0; i < 4; i++) fold(X + .04, X + .22, 3.32 + i * .33, 3.56 + i * .33, 1.12, 3 + i % 3)
        ledge(4.84, 5.5, 2.06); art(5.02, 2.06, .24, .24, 'p0'); art(5.32, 2.06, .2, .26, 'p1', 'oak')
        ledge(4.95, 6.35, 1.7); art(5.2, 1.7, .34, .26, 'p2', 'oak'); vase(X + .09, 5.5, 1.7, 1); vase(X + .09, 5.64, 1.7, 5); art(5.95, 1.7, .26, .32, 's5', 'oak'); vase(X + .09, 6.2, 1.7, 3)
        ledge(4.84, 5.75, 1.34); for (let i = 0; i < 5; i++) vase(X + .09, 4.95 + i * .17, 1.34, i * 2 + 1)
        ledge(5.95, 6.75, 1.36); art(6.12, 1.36, .22, .28, 'p3'); vase(X + .09, 6.4, 1.36, 4); vase(X + .09, 6.57, 1.36, 2)
        ledge(5.75, 6.75, 2.08); art(6.0, 2.08, .3, .22, 'p4', 'oak'); vase(X + .09, 6.28, 2.08, 6); art(6.54, 2.08, .22, .26, 'p5')
        for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) card(7.06 + c * .33, 2.16 - r * .315, .2, .25, r % 2 ? .12 : -.12, prints[(r * 4 + c * 5 + r) % 12])
        const B = L.back, n = 4, w = (B.v1 - B.v0) / n; wood(B.u0, B.u1, B.v0, B.v1, .08, B.h); box('endg', B.u0, B.u1 - .05, B.v0 + .03, B.v1 - .03, 0, .08); for (let i = 0; i < n; i++) { const c = B.v0 + (i + .5) * w; wood(B.u1, B.u1 + .018, c - w / 2 + .003, c + w / 2 - .003, .085, B.h - .035); slot('slot', '+u', B.u1 + .018, c, B.h - .13, .16, .045) } }

      // ── 2. 인포데스크: 합판을 겹쳐 짜맞춘 판 구조, 손잡이 구멍과 주황 띠
      { const D = L.desk, t = .03, f = D.u1, g = f + .024, s = D.split - .06, hi = D.hi
        I('desk', () => {
        wood(f - t, f, D.v0, D.v1 - .02, .1, D.lo - t); wood(f, g, s, D.v1, .1, hi)                                                        // 앞판, 그 위에 겹친 높은 판
        for (const [a, b, x0, x1] of [[D.v0, D.v0 + .16, f - t, f], [s, s + .18, f, g], [D.v1 - .18, D.v1, f, g]]) wood(x0, x1, a, b, 0, .1)   // 발
        wood(D.u0, f - t, D.v0, D.v0 + t, .1, D.lo - t); wood(D.u0, D.u0 + .14, D.v0, D.v0 + t, 0, .1); wood(D.u0, f, D.v1 - t, D.v1, .1, hi); wood(D.u0, D.u0 + .14, D.v1 - t, D.v1, 0, .1); wood(f - .14, f, D.v1 - t, D.v1, 0, .1)
        wood(D.u0 - .02, f + .05, D.v0 - .04, s, D.lo - t, D.lo); wood(D.u0, f - t, s, D.v1 - t, D.lo - t, D.lo); wood(f - .28, g + .035, s - .04, D.v1 + .04, hi, hi + t); wood(f - .26, f, s, s + .024, D.lo, hi)
        strip('orange', '+u', f, D.v0 + t, s, D.lo - t - .02, D.lo - t, .004); strip('orange', '-v', s, f, g, .1, hi); strip('orange', '+v', D.v1 + .04, f - .28, g + .035, hi, hi + t)
        joint('+u', f, D.v0, D.v0 + t, .1, D.lo - t - .02); joint('+u', g, D.v1 - t, D.v1, 0, hi); joint('+v', D.v1, f - .006, g, .05, hi)
        const c = (s + D.v1) / 2; slot('slot', '+u', g, c, .9, .46, .085); strip('orange', '+u', g, c - .17, c + .17, .7, .724); strip('orange', '+u', g, c - .1, c + .08, .2, .224); strip('orange', '+u', f, D.v0 + .3, D.v0 + .52, .2, .224)
        tablet(f - .2, D.lo, D.v0 + .42, '+u'); wood(f - .34, f - .06, D.v0 + .76, D.v0 + 1.16, D.lo, D.lo + .016); for (let k = 0; k < 6; k++) { const v = D.v0 + .85 + (k % 3) * .12, u = f - .27 + Math.floor(k / 3) * .12; cyl(['orange', 'mustard', 'dusk', 'sage', 'ink', 'clay'][k], [u, D.lo + .016, v], [u, D.lo + .022, v], .03, 20) }
        vase(f - .1, D.v1 - .22, hi + t, 1); vase(f - .12, D.v1 - .42, hi + t, 2); box('black', D.u0 + .2, D.u0 + .22, D.split + .35, D.split + .85, D.lo + .1, D.lo + .4); cyl('steel', [D.u0 + .23, D.lo, D.split + .6], [D.u0 + .23, D.lo + .2, D.split + .6], .012, 12)
        shadow(D.u0, g, D.v0, D.v1) })
        I('kiosk', () => { const K = L.kiosk; wood(K.u - .02, K.u + .004, K.v - .2, K.v + .2, 0, 1.7); wood(K.u - .22, K.u - .02, K.v - .012, K.v + .012, 0, 1.0); wood(K.u - .24, K.u + .16, K.v - .2, K.v + .2, 0, .02); box('black', K.u + .004, K.u + .03, K.v - .165, K.v + .165, 1.04, 1.62); pic('ui', '+u', K.u + .032, K.v - .155, K.v + .155, 1.22, 1.43); wood(K.u + .004, K.u + .14, K.v - .16, K.v + .16, .9, .918); strip('orange', '+u', K.u + .004, K.v - .1, K.v + .1, .6, .622); strip('orange', '+v', K.v + .2, K.u - .02, K.u + .004, 0, 1.7); shadow(K.u - .2, K.u + .14, K.v - .16, K.v + .16, .15) }) }

      // ── 3. 창가 유리 쇼케이스 4대 + 태블릿 3: 주문 · 편집
      { const S = L.show
        for (let i = 0; i < S.n; i++) I('show' + i, () => { const a = S.u0 + i * S.w + .015, b = a + S.w - .03, us = [a + .02, b - .02], vs = [S.v0 + .02, S.v1 - .02]
          pframe(us, vs, S.h - .012, [.16], [.16], .0125); wood(a + .004, b - .004, S.v0 - .012, S.v1 + .02, .173, .191); wood(a + .004, b - .004, S.v0 - .012, S.v1 + .02, .65, .674); strip('orange', '+v', S.v1 + .02, a + .004, b - .004, .65, .674)
          box('glass', a, b, S.v0, S.v1, S.h - .01, S.h); pic('glass', '+v', S.v1 - .004, a + .03, b - .03, .676, S.h - .012); for (const v of vs) prof([a + .033, S.h - .022, v], [b - .033, S.h - .022, v], .008)
          if (i % 2) quad('s6', [a + .95, .676, S.v0 + .48], [-.66, 0, 0], [0, 0, -.42], [0, 1, 0], true)
          else for (let c = 0; c < 6; c++) for (let r = 0; r < 2; r++) { const u = a + .16 + c * .185, v = S.v1 - .16 - r * .2, k = c + r * 2 + i, h = .674 + (k % 3) * .018; if (k % 3) box('cloth', u - .05, u + .05, v - .05, v + .05, .674, h); if (k % 2) cyl(cols[(k + 2) % 8], [u, h, v], [u, h + .01, v], .032, 20); else box(cols[(k + 3) % 8], u - .028, u + .028, v - .028, v + .028, h, h + .012) }
          for (let k = 0; k < 2; k++) { const p = a + .07 + k * .57; wood(p, p + .54, S.v0 + .05, S.v1 - .03, .193, .46); slot((i + k) % 3 ? 'slot' : 'orange', '+v', S.v1 - .03, p + .27, .39, .16, .042) }
          for (const u of L.tablets) if (u > a && u < b) tablet(u, S.h, S.v0 + .26, '+v'); shadow(a, b, S.v0, S.v1, .2) }) }

      // ── 4. 중앙 양면 진열대: 앞뒤 어느 쪽에서나 꺼내 보고 고른다
      { const K = L.rack, w = (K.u1 - K.u0) / K.n, us = Array.from({ length: K.n + 1 }, (_, i) => K.u0 + w * i), vm = (K.v0 + K.v1) / 2, v0 = K.v0 - .045, v1 = K.v1 + .045, d0 = K.v0 + .02, d1 = K.v1 - .02
        I('rack', () => {
        pframe(us, [K.v0, K.v1], K.h, [.14, K.h - .015], [.14, K.h - .015]); const IN = (i) => [us[i] + .016, us[i + 1] - .016]
        const shelf = (i, h, o) => { const [a, b] = IN(i); wood(a, b, v0, v1, h - .018, h); if (o) { strip('orange', '+v', v1, a, b, h - .018, h); strip('orange', '-v', v0, a, b, h - .018, h) } }
        for (let i = 0; i < K.n; i++) shelf(i, .174)
        for (const i of [1, 2]) wood(us[i] - .009, us[i] + .009, K.v0 + .016, K.v1 - .016, .174, 1.12)                                             // 칸막이
        for (const [u, f, s] of [[us[0] - .015, '-u', -1], [us[3] + .015, '+u', 1]]) { const x = u + s * .018; wood(Math.min(u, x), Math.max(u, x), K.v0 - .03, K.v1 + .03, .1, 1.16); slot('slot', f, x, vm, 1.0, .34, .075); strip('orange', f, x, vm - .16, vm + .16, .84, .862); strip('orange', f, x, vm - .16, vm - .02, .2, .222); joint(f, x, K.v0 - .03, K.v0 - .005, .1, 1.16); joint(f, x, K.v1 + .005, K.v1 + .03, .1, 1.16) }   // 끝판
        { const [a] = IN(0); for (const h of [.62, 1.04, 1.46]) shelf(0, h, h === 1.04)
          for (const [s, v] of [[0, d0 + .16], [1, d1 - .16]]) { for (let c = 0; c < 4; c++) vase(a + .14 + c * .25, v, 1.46, c * 2 + s * 3 + 1); for (let c = 0; c < 3; c++) box(['paper', 'cream', 'grey'][(c + s) % 3], a + .04 + c * .34, a + .3 + c * .34, v - .12, v + .12, 1.04, 1.04 + [.16, .22, .12][c]); for (let c = 0; c < 3; c++) fold(a + .04 + c * .34, a + .32 + c * .34, v - .14, v + .14, .62, 4 + (c + s) % 3); for (let c = 0; c < 3; c++) fold(a + .04 + c * .34, a + .32 + c * .34, v - .14, v + .14, .174, 5 + (c * 2 + s) % 4) } }
        { const [a, b] = IN(1), m = (a + b) / 2; prof([a, K.h - .06, vm], [b, K.h - .06, vm], .01); box('cloth', a + .06, b - .06, vm - .003, vm + .003, 1.16, K.h - .07)
          pic('p6', '+v', vm + .0045, m - .3, m + .3, 1.28, 1.88); pic('p7', '-v', vm - .0045, m - .3, m + .3, 1.28, 1.88); shelf(1, .94, 1)
          tablet(m, .94, d1 - .16, '+v'); tablet(m, .94, d0 + .16, '-v'); for (const [s, v] of [[0, d0 + .16], [1, d1 - .16]]) { vase(a + .12, v, .94, 3 + s); vase(b - .12, v, .94, 1 + s * 4); const f = s ? '+v' : '-v'; for (let c = 0; c < 2; c++) { const p = a + .03 + c * .52; wood(p, p + .5, Math.min(v - .17, v + .17), Math.max(v - .17, v + .17), .176, .56); if (c) dots(f, v + (s ? .17 : -.17), p + .25, .36, .095, .032); else slot('slot', f, v + (s ? .17 : -.17), p + .25, .47, .16, .045) } } }
        { const [a, b] = IN(2); prof([a, 1.8, vm], [b, 1.8, vm], .011)
          for (let k = 0; k < 11; k++) { const u = a + .09 + k * .088, c = ['paper', 'cream', 'ink', 'sage', 'paper', 'dusk', 'grey', 'orange', 'cream', 'paper', 'ink'][k], z = (rnd() - .5) * .03; cyl('steel', [u, 1.66, vm], [u, 1.812, vm], .003, 6); box(c, u - .012, u + .012, vm - .2 + z, vm + .2 + z, 1.02, 1.6); box(c, u - .01, u + .01, vm - .28 + z, vm - .2 + z, 1.3, 1.585); box(c, u - .01, u + .01, vm + .2 + z, vm + .28 + z, 1.3, 1.585); box(c, u - .011, u + .011, vm - .11 + z, vm + .11 + z, 1.6, 1.635) }
          for (const v of [d0 + .16, d1 - .16]) for (let c = 0; c < 3; c++) fold(a + .04 + c * .34, a + .32 + c * .34, v - .14, v + .14, .174, 5 + c) }
        shadow(K.u0, K.u1, K.v0, K.v1) }) }

      // ── 5. 작업대 2대: 프로파일 프레임 + 합판 상판, 타공 끝판, 꺼내 쓰는 이동 수납장, 겹친 나무 보와 갓등
      L.island.forEach(([a, b, c, d], n) => I('table' + n, () => { const H = L.islandH, t = .03, s = .02, m = (a + b) / 2, vm = (c + d) / 2, us = [a + .04, a + .7, b - 1.06, b - .04], vs = [c + .06, d - .06], hr = H - t - s
        for (const u of us) for (const v of vs) { foot(u, v); prof([u, .085, v], [u, H - t, v], s) }
        for (const v of vs) { prof([us[0] + s, hr, v], [us[3] - s, hr, v], s); for (const [u, q] of [[us[0], 1], [us[1], -1], [us[1], 1], [us[2], -1], [us[2], 1], [us[3], -1]]) gus([u, hr, v], 0, q, -1, s); prof([us[0] + s, .14, v], [us[1] - s, .14, v], s) }
        for (const u of us) { for (const h of [.14, hr]) prof([u, h, vs[0] + s], [u, h, vs[1] - s], s); gus([u, hr, vs[0]], 2, 1, -1, s); gus([u, hr, vs[1]], 2, -1, -1, s) }
        wood(a, b, c, d, H - t, H); wood(a + .45, b - .45, vm - .13, vm + .13, H, H + .018); for (const [f, u] of [['-u', a + .45], ['+u', b - .45]]) strip('orange', f, u, vm - .13, vm + .13, H, H + .018)      // 상판 위 공구 자리(겹침)
        box('peg', b - .05, b - .032, c + .08, d - .08, .165, H - t - .042, 'ply'); box('peg', a + .032, a + .05, c + .08, d - .08, .165, H - t - .042, 'ply')                                          // 타공 끝판
        wood(a + .052, a + .7, c + .04, d - .04, .161, .179); for (const v of [vm - .28, vm + .28]) { wood(a + .1, a + .64, v - .22, v + .22, .181, .44); slot('orange', v > vm ? '+v' : '-v', v + (v > vm ? .22 : -.22), a + .37, .37, .16, .042) }
        // 이동 수납장: 가는 봉과 이음쇠, 검은 바퀴, 문에 주황 구멍
        I('cart' + n, () => { const p = b - 1.0, q = b - .12, y0 = d - .26, y1 = d + .3, h0 = .15, h1 = .55; wood(p + .02, q - .02, y0 + .02, y1 - .02, h0, h1); for (const u of [p + .012, q - .012]) for (const v of [y0 + .012, y1 - .012]) { caster(u, v, .12); cyl('steel', [u, .12, v], [u, .61, v], .009, 12); for (const h of [.14, .6]) box('steel', u - .017, u + .017, v - .017, v + .017, h - .014, h + .014) }
          for (const h of [.14, .6]) { for (const v of [y0 + .012, y1 - .012]) cyl('steel', [p - .02, h, v], [q + .02, h, v], .007, 12); for (const u of [p + .012, q - .012]) cyl('steel', [u, h, y0 - .02], [u, h, y1 + .02], .007, 12) }
          const f = y1 - .02; wood(p + .03, p + .33, f, f + .016, h0 + .015, h1 - .02); wood(p + .34, q - .03, f, f + .016, h0 + .015, h1 - .02); dots('+v', f + .016, (p + .34 + q - .03) / 2, (h0 + h1) / 2, .115, .038); slot('slot', '+v', f + .016, p + .18, h1 - .09, .12, .036); strip('orange', '+u', q - .02, y0 + .1, y0 + .3, h1 - .1, h1 - .08); shadow(p, q, y0, y1, .16) })
        // 겹친 나무 보: 기둥 한 장을 보 두 장이 감싼다
        const x0 = a + .85, x1 = b - .85, top = 2.12; for (const u of [x0, x1]) { wood(u - .035, u + .035, vm - .012, vm + .012, H + .018, top + .05); wood(u - .07, u + .07, vm - .05, vm + .05, H + .018, H + .036) } for (const z of [-1, 1]) { const y = vm + z * .012, e = y + z * .018; wood(x0 - .16, x1 + .16, Math.min(y, e), Math.max(y, e), top - .075, top); for (const u of [x0, x1]) for (const h of [top - .055, top - .02]) cyl('steel', [u, h, e], [u, h, e + z * .004], .007, 10) }
        for (const [f, u] of [['-u', x0 - .16], ['+u', x1 + .16]]) strip('orange', f, u, vm - .03, vm + .03, top - .075, top)
        for (const u of [m - .5, m + .5]) dome(u, H + .68, vm, top - .07)
        for (const u of [a + .85, b - 1.65]) { box('mat', u, u + .7, c + .08, c + .42, H, H + .003); box('mat', u, u + .7, d - .42, d - .08, H, H + .003) }
        quad(n ? 's2' : 's1', [a + 1.42, H + .006, d - .1], [-.4, 0, 0], [0, 0, -.3], [0, 1, 0], true); fold(b - .55, b - .3, d - .42, d - .15, H + .002, 3); quad('p' + (8 + n), [b - 1.1, H + .006, c + .38], [-.24, 0, 0], [0, 0, -.28], [0, 1, 0], true)
        for (const [i, u] of [m - .24, m + .2].entries()) { cyl('cream', [u, H + .018, vm], [u, H + .12, vm], .036, 22); for (let k = 0; k < 5; k++) cyl(['ink', 'orange', 'paper', 'mustard', 'dusk'][(k + i) % 5], [u - .016 + (k % 3) * .015, H + .04, vm - .015 + (k % 2) * .03], [u - .03 + k * .014, H + .19 + (k % 3) * .015, vm - .03 + (k % 2) * .05], .0045, 8) }
        shadow(a + .05, b - .05, c + .08, d - .08) }))

      // ── 5-1. 벤치: 작업대 앞뒤 + 창고와 포토존 사이
      L.seats.forEach(([u, v, l], i) => I('seat' + i, () => seat(u, v, l)))

      // ── 6. 장비대 4대 창가. 장비는 별도 반입, 자리만 잡은 무상표 형태
      I('bench', () => { const B = L.bench, end = B.u0 + B.w * B.n, us = Array.from({ length: B.n + 1 }, (_, i) => B.u0 + B.w * i), vs = [B.v0 + .05, B.v1 - .05]
        us[0] += .04; us[B.n] -= .04; pframe(us, vs, B.h - .03, [.15, B.h - .05], [.15, B.h - .05], .02); wood(B.u0, end, B.v0, B.v1, B.h - .03, B.h); wood(us[0] - .02, us[B.n] + .02, vs[0] - .02, vs[1] + .03, .171, .189); strip('orange', '+v', vs[1] + .03, us[0] - .02, us[B.n] + .02, .171, .189)
        for (const [x, y] of [[B.u0 + .03, B.u0 + .048], [end - .048, end - .03]]) box('peg', x, y, vs[0] + .02, vs[1] - .02, .19, B.h - .075, 'ply')
        for (let i = 0; i < B.n; i++) { const a = B.u0 + B.w * i + .03
          for (const [p, q] of [[a + .08, a + .66], [a + .78, a + 1.34]]) { if ((i + (p > a + .5)) % 2) { wood(p, q, B.v0 + .1, B.v1 - .1, .191, .52); if (i % 2) dots('+v', B.v1 - .1, (p + q) / 2, .355, .095, .032); else slot('slot', '+v', B.v1 - .1, (p + q) / 2, .44, .16, .045) } else for (const r of [.09, .25, .41]) cyl('paper', [p + .02 + r, .191 + .062, B.v0 + .1], [p + .02 + r, .191 + .062, B.v1 - .1], .06, 18) }
          const h = B.h, v0 = B.v0 + .12, v1 = B.v1 - .06
          if (i === 0) { box('paper', a + .12, a + 1.02, v0, v1 - .1, h, h + .4); box('dark', a + .12, a + 1.02, v1 - .1, v1 - .096, h + .12, h + .32); box('grey', a + .3, a + .84, v1 - .3, v1 + .12, h + .13, h + .145); box('paper', a + .34, a + .8, v1 - .05, v1 + .1, h + .145, h + .15); box('black', a + .88, a + .98, v1 - .096, v1 - .09, h + .34, h + .385) }
          if (i === 1) { box('dark', a + .08, a + .92, v0 + .06, v1 - .14, h + .14, h + .34); for (const x of [.1, .86]) box('steel', a + x, a + x + .03, v0 + .1, v1 - .2, h, h + .14); cyl('paper', [a + .16, h + .4, v0 + .14], [a + .84, h + .4, v0 + .14], .05, 18); quad('paper', [a + .18, h + .02, v1 - .02], [.64, 0, 0], [0, .16, -.12], [0, .6, .8]); box('black', a + 1.02, a + 1.4, v0 + .1, v1 - .1, h, h + .06); box('grey', a + 1.03, a + 1.39, v0 + .12, v1 - .12, h + .2, h + .26); box('black', a + 1.18, a + 1.24, v0 + .06, v0 + .12, h, h + .42); cyl('steel', [a + 1.21, h + .37, v0 + .1], [a + 1.21, h + .37, v1 - .02], .012, 12) }
          if (i === 2) { box('paper', a + .25, a + 1.15, v0, v1 - .04, h, h + .25); box('amber', a + .3, a + 1.1, v0 + .06, v1 - .08, h + .252, h + .285); box('dark', a + .25, a + 1.15, v0, v0 + .06, h + .25, h + .31) }
          if (i === 3) { box('paper', a + .22, a + 1.2, v0, v1 - .12, h, h + .15); box('paper', a + .22, a + 1.2, v0 + .1, v1 - .26, h + .28, h + .48); for (const x of [.22, 1.12]) box('grey', a + x, a + x + .08, v0 + .1, v1 - .26, h + .15, h + .28); box('dark', a + .34, a + 1.08, v1 - .42, v1 - .12, h + .15, h + .16) } }
        shadow(B.u0, end, B.v0, B.v1) })
      if (L.duct) { const D = L.duct; cyl('duct', [D.u0, D.h, D.v], [D.u1, D.h, D.v], D.r, 22); for (let u = D.u0 + 1.5; u < D.u1; u += 1.5) { cyl('duct', [u - .025, D.h, D.v], [u + .025, D.h, D.v], D.r + .008, 22); box('alu', u - .012, u + .012, D.v - .006, D.v + .006, D.h + D.r, 2.79) }
        for (const u of D.drops) { const v = D.dropV; cyl('duct', [u, D.h, D.v], [u, D.h, v], .075, 18); cyl('duct', [u, D.h + .07, v], [u, 1.2, v], .06, 18) } }

      // ── 7. 포토존: 프로파일 틀에 건 미색 천 배경 + 촬영 · 편집 거치대
      { const H = L.photo, u = H.u - .03, v0 = H.v0 + .03, v1 = H.v1 - .03; I('photo', () => { pframe([u - .5, u], [v0, v1], H.h, [.12], [H.h - .015]); for (const v of [v0, v1]) { prof([u - .485, H.h - .015, v], [u - .015, H.h - .015, v]); wood(u - .46, u - .02, v - .009, v + .009, .14, 1.0) }
        cyl('cloth', [u - .03, H.h - .07, v0 + .06], [u - .03, H.h - .07, v1 - .06], .03, 18); const x = u - .06
        box('cloth', x, x + .004, v0 + .08, v1 - .08, .25, H.h - .07); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI / 2, b = (k + 1) / 8 * Math.PI / 2, Q = .25, p = (t) => [x - Q + Q * Math.cos(t), Q - Q * Math.sin(t) + .004]; const [x0, y0] = p(a), [x1, y1] = p(b), m = (a + b) / 2; quad('cloth', [x0, y0, v0 + .08], [0, 0, v1 - v0 - .16], [x1 - x0, y1 - y0, 0], [-Math.cos(m), Math.sin(m), 0]) }
        quad('cloth', [H.front, .005, v0 + .08], [0, 0, v1 - v0 - .16], [x - .25 - H.front, 0, 0], [0, 1, 0]); cyl('tube', [u - .5, H.h - .045, v0 + .1], [u - .5, H.h - .045, v1 - .1], .011, 12); for (const t of [.2, .5, .8]) this.spots.push({ p: [H.u - .5, 2.3, H.v0 + 2.7 * t], d: [0, -1, 0], I: .9, c: -2 }) })
        I('booth', () => { const K = L.booth; wood(K.u - .02, K.u + .004, K.v - .24, K.v + .24, 0, 1.62); wood(K.u - .24, K.u - .02, K.v - .012, K.v + .012, 0, 1.0); wood(K.u - .26, K.u + .16, K.v - .24, K.v + .24, 0, .02); box('black', K.u + .004, K.u + .03, K.v - .22, K.v + .22, 1.06, 1.36); pic('ui', '+u', K.u + .032, K.v - .21, K.v + .21, 1.075, 1.345); box('black', K.u + .004, K.u + .08, K.v - .07, K.v + .07, 1.44, 1.54); cyl('dark', [K.u + .08, 1.49, K.v], [K.u + .14, 1.49, K.v], .035, 18); slot('slot', '+u', K.u + .004, K.v, .84, .26, .06); strip('orange', '+u', K.u + .004, K.v - .12, K.v + .12, .68, .702); cyl('steel', [K.u - .01, 1.7, K.v - .3], [K.u - .01, 1.7, K.v + .3], .01, 12); cyl('steel', [K.u - .01, 1.6, K.v], [K.u - .01, 1.7, K.v], .01, 12); for (const s of [-1, 1]) { cyl('paper', [K.u, 1.7, K.v + s * .3], [K.u + .04, 1.7, K.v + s * .3], .08, 24); cyl('tube', [K.u + .04, 1.7, K.v + s * .3], [K.u + .043, 1.7, K.v + s * .3], .07, 24) } shadow(K.u - .2, K.u + .14, K.v - .2, K.v + .2, .15) }) }

      // ── 8. 창가 기둥 앞 진열대 2대: 프로파일 + 겹친 선반 + 걸개 천
      L.pole.forEach(([a, b, c, d], n) => I('pole' + n, () => { const us = [a + .05, b - .05], vs = [c + .02, d - .02], m = (a + b) / 2; pframe(us, vs, 2.52, [2.505], [.14, 2.505])
        for (const [h, o] of [[.36, 0], [.78, 1], [1.2, 0]]) { wood(us[0] + .016, us[1] - .016, vs[0] - .03, vs[1] + .05, h - .018, h); if (o) strip('orange', '+v', vs[1] + .05, us[0] + .016, us[1] - .016, h - .018, h) }
        for (const u of [us[0] - .033, us[1] + .015]) wood(u, u + .018, vs[0] - .02, vs[1] + .02, .1, 1.3); for (const [f, u] of [['-u', us[0] - .033], ['+u', us[1] + .033]]) { slot('slot', f, u, (c + d) / 2, 1.14, .18, .05); strip('orange', f, u, (c + d) / 2 - .08, (c + d) / 2 + .08, 1.02, 1.04) }
        box('cloth', a + .14, b - .14, vs[1] - .003, vs[1] + .003, 1.42, 2.49); pic(['p1', 'p11'][n], '+v', vs[1] + .0045, m - .3, m + .3, 1.6, 2.2)
        for (let k = 0; k < 4; k++) vase(a + .22 + k * .22, d - .1, 1.2, k * 2 + n + 1); for (let k = 0; k < 3; k++) fold(a + .1 + k * .31, a + .36 + k * .31, c + .05, d - .05, .36, 5 + (k + n) % 3); for (let k = 0; k < 3; k++) box(['cream', 'paper', 'grey'][(k + n) % 3], a + .1 + k * .31, a + .37 + k * .31, c + .05, d - .05, .78, .78 + [.22, .16, .24][k]); shadow(a, b, c, d, .2) }))

      // ── 9. 이용 안내판, 창고 선반
      { const g = L.guide; wood(g.u - .025, g.u, g.v0 - .04, g.v1 + .04, g.h0 - .04, g.h1 + .04); pic('guide', '-u', g.u - .027, g.v0, g.v1, g.h0, g.h1) }
      L.racks.forEach(([a, b, c, d], i) => I('store' + i, () => { for (const u of [a, b - .03]) for (const v of [c, d - .03]) box('alu', u, u + .03, v, v + .03, 0, 2.1); for (const h of [.15, .62, 1.09, 1.56, 2.05]) { box('alu', a, b, c, d, h, h + .025); if (h < 2) for (let k = 0; k < 3; k++) box(['paper', 'grey', 'cream'][(k + Math.round(h * 3)) % 3], a + .03, b - .03, c + .05 + k * .38, c + .38 + k * .38, h + .025, h + .33) } shadow(a, b, c, d) }))

      // ── 10. 레일조명
      for (const [ax, fix, a, b, n, du, dv, hh] of L.rails) { const at = (t) => ax === 'v' ? [fix, t] : [t, fix]; const [p, q] = [at(a), at(b)]; box('alu', p[0] - (ax === 'v' ? .016 : 0), q[0] + (ax === 'v' ? .016 : 0), p[1] - (ax === 'u' ? .016 : 0), q[1] + (ax === 'u' ? .016 : 0), 2.76, 2.782)
        for (let i = 0; i < n; i++) { const [u, v] = at(a + (b - a) * (i + .5) / n), o = [u, 2.65, v], d = [du, hh - 2.65, dv], l = Math.hypot(...d), e = d.map((x) => x / l); cyl('alu', [u, 2.76, v], [u, 2.66, v], .007, 8); cyl('steel', o.map((x, k) => x - e[k] * .06), o.map((x, k) => x + e[k] * .07), .027, 20); cyl('spot', o.map((x, k) => x + e[k] * .0705), o.map((x, k) => x + e[k] * .0715), .021, 18); this.spots.push({ p: o, d: e, I: 5.2, c: Math.cos(.42) }) } }

      flush(bag, soft); window.__goods = { ...sum, items: Object.keys(this.items).length }
    },
    // 집기 하나를 새 자리 · 각도로(만든 자리와의 차이만큼 메시를 옮긴다. 빛은 다음에 열 때 다시 계산)
    move(id, u, v, r, off) { const it = this.items[id]; if (!it) return false; const d = r - it.p.r, c = Math.cos(d), s = Math.sin(d), U = it.p.u, V = it.p.v; for (const m of it.meshes) { m.rotation.y = d; m.position.set(u - (U * c - V * s), 0, -v + U * s + V * c); m.visible = !off } return true },
    // 레일 스팟 · 갓등의 빛을 집기 면에 더한다(엔진의 바탕 빛 계산이 끝난 뒤 한 번)
    relight() { for (const m of this.meshes) { const A = m.geometry.attributes; if (!A.irr || m.material.isMeshBasicMaterial) continue; const p = A.position.array, n = A.normal.array, r = A.irr.array; for (let i = 0; i < p.length; i += 3) { let e = 0; for (const s of this.spots) { const x = s.p[0] - p[i], y = s.p[1] - p[i + 1], z = -s.p[2] - p[i + 2], d2 = x * x + y * y + z * z; if (d2 > 30) continue; const l = Math.sqrt(d2) || 1, c = (x * n[i] + y * n[i + 1] + z * n[i + 2]) / l; if (c <= 0) continue; const k = -(x * s.d[0] + y * s.d[1] - z * s.d[2]) / l, w = s.c < -1 ? 1 : Math.max(0, Math.min(1, (k - s.c) / .08)); e += s.I * c * w / (d2 + .35) } const j = i; r[j] += e * 1.28; r[j + 1] += e; r[j + 2] += e * .66 } A.irr.needsUpdate = true } },
  }
})()
