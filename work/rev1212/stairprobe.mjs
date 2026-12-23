import fs from 'node:fs';
const s = JSON.parse(fs.readFileSync('work/rev1212/section.json','utf8')).stair;
const probes = {
  'A west (-0.5,33)':[-0.5,33],'A north (2,35.5)':[2,35.55],'A/B (2,31.1)':[2,31.1],'A inside (1,33.5)':[1,33.5],
  'run2 (2.75,32.25)':[2.75,32.25],'B west (-0.5,29)':[-0.5,29],'B/C (4,29)':[4.0,29],'run3 (2.5,28)':[2.5,28.0],'run3 mid (2.5,28.5)':[2.5,28.5],
  'C east (7.5,31)':[7.6,31],'C inside (5.5,31)':[5.5,31],'run1 (5,34.25)':[5,34.25],'run1 (4.3,34.25)':[4.3,34.25],'top (6.75,34.25)':[6.75,34.25],'top (7.3,34.25)':[7.3,34.25],
  'A inside (3,34.5)':[3,34.5],'B inside (1,29.5)':[1,29.5], 'x4 (4,32)':[4.0,32], 'x4 (4,34.2)':[4.0,34.2]
};
function dseg(px,py,a,b,c,d){const vx=c-a,vy=d-b;const L=vx*vx+vy*vy;let t=L?((px-a)*vx+(py-b)*vy)/L:0;t=Math.max(0,Math.min(1,t));return Math.hypot(px-(a+vx*t),py-(b+vy*t));}
for (const [n,[px,py]] of Object.entries(probes)){
  const hs=new Set();
  for(const [a,b,c,d,k,h] of s){ if(dseg(px,py,a,b,c,d)<0.18) hs.add((h+5.4).toFixed(2)); }
  const arr=[...hs].map(Number).sort((a,b)=>a-b);
  // 연속 구간으로 묶기
  const runs=[];for(const v of arr){const l=runs[runs.length-1];if(l&&v-l[1]<0.1)l[1]=v;else runs.push([v,v]);}
  console.log(n.padEnd(22), runs.map(r=>r[0]===r[1]?r[0].toFixed(2):r[0].toFixed(2)+'~'+r[1].toFixed(2)).join('  ')||'-');
}
// x,y 범위
let xs=[1e9,-1e9],ys=[1e9,-1e9];for(const [a,b,c,d] of s){xs=[Math.min(xs[0],a,c),Math.max(xs[1],a,c)];ys=[Math.min(ys[0],b,d),Math.max(ys[1],b,d)];}
console.log('stair bbox x',xs.map(v=>v.toFixed(2)),'y',ys.map(v=>v.toFixed(2)));
