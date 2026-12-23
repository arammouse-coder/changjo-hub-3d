const s=JSON.parse(require('fs').readFileSync(process.argv[2],'utf8')).filter(q=>/wall|struct/.test(q[4]));
// 격자 0.05 로 채워 벽 · 기둥 면을 읽는다
const list=(f)=>{const r=new Set();for(const q of s){if(!f(q))continue;r.add(q.slice(0,4).map(x=>x.toFixed(2)).join(','))}return[...r]};
console.log('북벽',list(q=>Math.max(q[0],q[2])<16.6&&Math.min(q[0],q[2])>15.7).slice(0,60).join(' | '));
console.log('남벽',list(q=>Math.min(q[0],q[2])>46.5&&Math.max(q[0],q[2])<47.4&&Math.abs(q[0]-q[2])<.02&&Math.abs(q[1]-q[3])>.1).join(' | '));
console.log('북벽 세로면',list(q=>Math.max(q[0],q[2])<16.6&&Math.min(q[0],q[2])>15.4&&Math.abs(q[0]-q[2])<.02).join(' | '));