// 서쪽 바깥(처마 · 바닥 · 외벽 유리) 원본 조각 조회
const { load } = require('./dae.cjs'); const L = load();
const R = { u: [-6, 26], v: [-2, 12.2], h: [-1.2, 6] }, G = {};
for (const o of L) for (let i = 0; i < o.tri.length; i += 9) { const t = o.tri.slice(i, i + 9), mn = [0, 1, 2].map((k) => Math.min(t[k], t[k + 3], t[k + 6])), mx = [0, 1, 2].map((k) => Math.max(t[k], t[k + 3], t[k + 6]));
  if (mx[0] < R.u[0] || mn[0] > R.u[1] || mx[1] < R.v[0] || mn[1] > R.v[1] || mx[2] < R.h[0] || mn[2] > R.h[1]) continue;
  const k = o.path.split('/').slice(1, 5).join('/').slice(0, 90) + ' | ' + o.mat, g = (G[k] ||= { n: 0, a: [1e9, 1e9, 1e9], b: [-1e9, -1e9, -1e9] }); g.n++; for (let q = 0; q < 3; q++) { g.a[q] = Math.min(g.a[q], mn[q]); g.b[q] = Math.max(g.b[q], mx[q]); } }
const f = (x) => x.toFixed(2);
for (const [k, g] of Object.entries(G).sort((a, b) => b[1].n - a[1].n).slice(0, 90)) console.log(g.n, `u${f(g.a[0])}~${f(g.b[0])} v${f(g.a[1])}~${f(g.b[1])} h${f(g.a[2])}~${f(g.b[2])}`, k);
