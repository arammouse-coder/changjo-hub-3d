import fs from 'node:fs';
const J = JSON.parse(fs.readFileSync('work/rev1212/section.json','utf8'));
const show = (name, arr, x0, x1, y0, y1, min=0.35) => { console.log('--- ' + name); const out=[]; for (const [a,b,c,d,k] of arr){ if(Math.max(a,c)<x0||Math.min(a,c)>x1||Math.max(b,d)<y0||Math.min(b,d)>y1) continue; if(Math.hypot(c-a,d-b)<min) continue; out.push(`${k} ${a.toFixed(2)},${b.toFixed(2)} -> ${c.toFixed(2)},${d.toFixed(2)}`);} console.log([...new Set(out)].join('\n')); };
show('1F NE wall (x 15..24.3, y 33.8..36.6)', J.F1, 15, 24.3, 33.8, 36.6);
show('1F east glass (x 17.5..18.5, y 11..28)', J.F1, 17.5, 18.5, 11, 28, 0.2);
show('B1 south wall windows (x 8..17, y 27.0..27.5)', J.B1, 8, 17, 27.0, 27.5, 0.3);
console.log('columns F1:', J.columns.filter(c=>c.levels.includes('F1')).map(c=>`(${c.x},${c.y}) ${c.w}x${c.d}`).join(' '));
