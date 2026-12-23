// 골조 추출: SKP 변환본 → site/data/shell.json (1F 실내 구조 + 지하로 내려가는 계단실). edit_1F.js 의 remove 규칙을 그대로 적용한다.  node shell.cjs
const fs = require('fs'), vm = require('vm'), { load } = require('./dae.cjs');
const W = { PL: { mats: [], F0: 0, floor: '1F' }, addEventListener() {} }; W.window = W; W.parent = W; W.document = { querySelector: () => null }; W.console = console; W.location = { search: '' }; vm.createContext(W);
for (const f of ['sunken_W', 'stair_B1_1F', 'edit_1F']) { try { vm.runInContext(fs.readFileSync(`site/src/${f}.js`, 'utf8'), W); } catch (e) { console.log(f, e.message); } }
const RULE = W.EDIT.remove, hits = RULE.map(() => 0), L = load(), OUT = {}, cnt = {};
const F1 = { u: [-1.6, 41], v: [9.5, 41.5] }, B1 = { u: [-1.2, 24.2], v: [26.9, 38.6] };
for (const o of L) { const p = o.path, g = p.split('/').slice(1);
  if (/_33_건축참고용|_34_실내_범위/.test(p)) continue; // 외벽 유리 · 멀리언은 edit_1F 의 커튼월(도면 좌표)이 맡는다
  const st = /_31_지하1층_연결계단/.test(p), b1 = /^B1_/.test(g[0]); if (b1 && /원본_추가_root_G3(6|70)/.test(p)) continue; // 연결계단 중복본
  const xf = st || b1, R = b1 ? B1 : st ? { u: [-1, 9], v: [27, 36.2] } : F1;
  for (let i = 0; i < o.tri.length; i += 9) { const t = o.tri.slice(i, i + 9), c = [0, 1, 2].map((k) => (t[k] + t[k + 3] + t[k + 6]) / 3);
    const mn = [0, 1, 2].map((k) => Math.min(t[k], t[k + 3], t[k + 6])), mx = [0, 1, 2].map((k) => Math.max(t[k], t[k + 3], t[k + 6]));
    if (mx[0] < R.u[0] || mn[0] > R.u[1] || mx[1] < R.v[0] || mn[1] > R.v[1]) continue;
    const inB = (q, b) => q[0] >= b[0] && q[0] <= b[1] && q[1] >= b[2] && q[1] <= b[3] && q[2] >= b[4] && q[2] <= b[5];
    let kill = false; for (let r = 0; r < RULE.length && !kill; r++) { const q = RULE[r]; if (q.xf === false && xf) continue; if (q.xf === true && !xf) continue; if (q.mat && !q.mat.test(o.mat.replace(/_/g, ' ')) && !q.mat.test(o.mat)) continue; if (q.g && !(q.g.includes('ceiling') && /천장/.test(o.mat)) && !(q.g.includes('floor') && /바닥/.test(o.mat))) continue;
      if (inB(c, q.box) || (q.any && [0, 3, 6].some((k) => inB(t.slice(k, k + 3), q.box)))) { kill = true; hits[r]++; } }
    if (kill) continue;
    const key = (st ? '계단' : b1 ? 'B1' : '1F') + '|' + g[1].replace(/^구조$/, '기둥') + '|' + o.mat; (OUT[key] ||= []).push(...t.map((x) => Math.round(x * 1000))); } }
for (const [k, a] of Object.entries(OUT)) cnt[k] = a.length / 9;
fs.mkdirSync('site/data', { recursive: true }); fs.writeFileSync('site/data/shell.json', JSON.stringify(OUT)); console.log('파일', (fs.statSync('site/data/shell.json').size / 1e6).toFixed(1) + 'MB'); console.log(cnt); RULE.forEach((r, i) => hits[i] && console.log('뺌', hits[i], r.id));
// 검산: 1F 기둥 자리
const col = {}; for (const [k, a] of Object.entries(OUT)) if (/^1F\|기둥/.test(k)) for (let i = 0; i < a.length; i += 3) { const key = Math.round(a[i] / 3950) + ',' + Math.round(a[i + 1] / 3950); const c = (col[key] ||= [1e9, -1e9, 1e9, -1e9]); c[0] = Math.min(c[0], a[i]); c[1] = Math.max(c[1], a[i]); c[2] = Math.min(c[2], a[i + 1]); c[3] = Math.max(c[3], a[i + 1]); }
console.log('1F 기둥', Object.values(col).map((c) => c.map((x) => (x / 1000).toFixed(2)).join('~')).join(' / '));
