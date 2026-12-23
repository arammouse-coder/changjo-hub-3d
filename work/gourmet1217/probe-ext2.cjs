const { load } = require('./dae.cjs'); const L = load(); const f = (x) => (+x).toFixed(2);
// 1) 서쪽 유리 v11.3 면: 세로 · 가로 프레임을 덩어리(연결된 상자)로
const boxes = (re, flt) => { const out = []; for (const o of L) { if (!re.test(o.path + '|' + o.mat)) continue; const T = []; for (let i = 0; i < o.tri.length; i += 9) { const t = o.tri.slice(i, i + 9); if (flt(t)) T.push(t); }
  const id = new Map(), par = []; const find = (a) => { while (par[a] !== a) a = par[a] = par[par[a]]; return a; }; const key = (t, k) => t.slice(k, k + 3).map((x) => Math.round(x * 500)).join();
  T.forEach((t) => { const q = [0, 3, 6].map((k) => { const s = key(t, k); if (!id.has(s)) { id.set(s, par.length); par.push(par.length); } return find(id.get(s)); }); par[q[1]] = q[0]; par[find(q[2])] = find(q[0]); });
  const B = {}; T.forEach((t) => { const r = find(id.get(key(t, 0))), b = (B[r] ||= [1e9, -1e9, 1e9, -1e9, 1e9, -1e9, 0]); b[6]++; for (let k = 0; k < 9; k++) { const a = k % 3; b[a * 2] = Math.min(b[a * 2], t[k]); b[a * 2 + 1] = Math.max(b[a * 2 + 1], t[k]); } }); out.push(...Object.values(B)); } return out; };
const atV = (t) => [1, 4, 7].every((k) => t[k] > 11.2 && t[k] < 11.6);
const show = (n, B) => { console.log('==', n, B.length); B.sort((a, b) => a[0] - b[0] || a[4] - b[4]).forEach((b) => console.log(`u${f(b[0])}~${f(b[1])} v${f(b[2])}~${f(b[3])} h${f(b[4])}~${f(b[5])} (${b[6]})`)); };
show('프레임 b_frame01 (서쪽 유리)', boxes(/_26_내부유리.*frame01/, atV));
show('줄눈 b_meji', boxes(/_26_내부유리.*meji/, atV).filter((b) => b[1] - b[0] > .05 || b[5] - b[4] > .05));
show('유리 b_glass', boxes(/_26_내부유리.*glass/, atV));
