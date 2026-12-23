import fs from 'node:fs';
const J = JSON.parse(fs.readFileSync('work/rev1212/section.json','utf8'));
const s = J.stair;
// 계단참 가장자리 선: 긴 수평/수직 선분의 좌표와 높이
const rows = new Map();
for (const [a,b,c,d,k,h] of s){ const len=Math.hypot(c-a,d-b); if(len<0.6) continue; const H=(h+5.4);
  if(Math.abs(b-d)<0.02){ const key='y='+b.toFixed(2); const r=rows.get(key)||{x0:1e9,x1:-1e9,h0:1e9,h1:-1e9}; r.x0=Math.min(r.x0,a,c);r.x1=Math.max(r.x1,a,c);r.h0=Math.min(r.h0,H);r.h1=Math.max(r.h1,H);rows.set(key,r);} 
  else if(Math.abs(a-c)<0.02){ const key='x='+a.toFixed(2); const r=rows.get(key)||{x0:1e9,x1:-1e9,h0:1e9,h1:-1e9}; r.x0=Math.min(r.x0,b,d);r.x1=Math.max(r.x1,b,d);r.h0=Math.min(r.h0,H);r.h1=Math.max(r.h1,H);rows.set(key,r);} }
for (const [k,r] of [...rows].sort()) console.log(k.padEnd(9), 'span', r.x0.toFixed(2), '~', r.x1.toFixed(2), ' h', r.h0.toFixed(2), '~', r.h1.toFixed(2));
// B1 단면(FL+1.2)에서 계단 구역 안 벽선
console.log('--- B1 section lines in stair bay');
for (const [a,b,c,d,k] of J.B1){ if(Math.max(a,c)<-0.8||Math.min(a,c)>8.3||Math.max(b,d)<27.2||Math.min(b,d)>36.2) continue; if(Math.hypot(c-a,d-b)<0.5) continue; console.log(k, a.toFixed(2),b.toFixed(2),'->',c.toFixed(2),d.toFixed(2)); }
