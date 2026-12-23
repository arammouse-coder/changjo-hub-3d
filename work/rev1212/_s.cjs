const s=JSON.parse(require('fs').readFileSync('work/rev1212/section.json','utf8'));const a=new Set();
for(const [x,y,c,d,k] of s.F1){const mx=Math.max(x,c),mn=Math.min(x,c),My=Math.max(y,d),my=Math.min(y,d);if(mn>23&&mx<26.4&&my>26.5&&My<37)a.add([k,mn.toFixed(2),mx.toFixed(2),my.toFixed(2),My.toFixed(2)].join(' '))}console.log([...a].sort().join('\n'));
