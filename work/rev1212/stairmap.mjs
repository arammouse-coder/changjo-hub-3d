import fs from 'node:fs';
const s = JSON.parse(fs.readFileSync('work/rev1212/section.json','utf8')).stair;
// 격자 0.5 m 칸마다 계단 부재의 가장 낮은 높이(B1 FL 기준 m)
const cell = 0.5, X0 = -0.5, X1 = 8.5, Y0 = 27.0, Y1 = 36.0;
const nx = Math.round((X1-X0)/cell), ny = Math.round((Y1-Y0)/cell);
const g = Array.from({length: ny}, () => Array(nx).fill(null));
for (const [a,b,c,d,k,h] of s) {
  const n = Math.max(2, Math.ceil(Math.hypot(c-a, d-b)/0.1));
  for (let i=0;i<=n;i++){ const x=a+(c-a)*i/n, y=b+(d-b)*i/n; const ix=Math.floor((x-X0)/cell), iy=Math.floor((y-Y0)/cell); if(ix<0||iy<0||ix>=nx||iy>=ny) continue; const v=h+5.4; if(g[iy][ix]===null||v<g[iy][ix]) g[iy][ix]=v; }
}
console.log('     x: ' + Array.from({length:nx},(_,i)=>(X0+i*cell).toFixed(1).padStart(5)).join(''));
for (let iy=ny-1; iy>=0; iy--) console.log(('y '+(Y0+iy*cell).toFixed(1)).padEnd(8) + g[iy].map(v=>v===null?'    .':v.toFixed(1).padStart(5)).join(''));
