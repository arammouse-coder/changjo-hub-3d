// 12-18 9차(사용자): 외부 유리 안쪽 잔넬 타이틀 · 북측 창밖(나무 · 건물 창)과 맑은 유리 · 판석 무늬 정리.  node patch9.cjs  (여러 번 돌려도 됨)
// 바탕은 8차까지 끝난 site/index.p8.html(고정 사본). 가구 코드는 patch7.cjs 까지로 이미 만들어져 있다
const fs = require('fs'), h = __dirname + '/site/index.html';
const one = (s, a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error(n + '곳: ' + a.slice(0, 80)); return s.replace(a, () => b); };
let x = fs.readFileSync(__dirname + '/site/index.p8.html', 'utf8');
x = one(x, '11.46,11.5,3.52,3.98]', '11.46,11.5,3.52,4.0]');
x = one(x, "-.5)*26;", "-.5)*5;");
x = one(x, "m.side=T.DoubleSide; smat.set(nm,m);", "m.side=T.DoubleSide; if(/유리|glass/.test(nm)) m.opacity=.035; smat.set(nm,m);");
x = one(x, "[-5.5,11.5,1.5],[-8,6,1.7]]){const y0=v>15.8?-5.4:-.35,cy=v>15.8?.4:3;", "[-5.5,11.5,1.5],[-8,6,1.7],[-8.5,15.5,1.9],[-12,25.5,2.3],[-6.5,20.6,1.5],[-13.5,16.8,2.2]]){const y0=v>15.8?-5.4:-.35,cy=v>15.8?1.5+(v%3)*.35:3;");
x = one(x, "/* 필로티 끝 */", `/* 북쪽 건물 창 */
for(const [u,v0,v1,h] of [[-22.97,-1,29,12],[-25.97,32,56,16]]){const q=40,c=document.createElement('canvas');c.width=(v1-v0)*q;c.height=(h+5.4)*q;const g=c.getContext('2d');g.fillStyle='#cdc9c1';g.fillRect(0,0,c.width,c.height);
 for(let y=.9;y<h+5.4-1.2;y+=3.5)for(let z=.8;z<v1-v0-1.4;z+=2.4){g.fillStyle='#7e8a92';g.fillRect(z*q,y*q,1.5*q,1.9*q);g.fillStyle='#5b6368';g.fillRect((z+.73)*q,y*q,3,1.9*q);g.fillRect(z*q,(y+1.3)*q,1.5*q,3);}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const o=new T.Mesh(new T.PlaneGeometry(v1-v0,h+5.4).rotateY(Math.PI/2),std('#ffffff',.9,0,{map:t}));o.position.set(u,(h-5.4)/2,-(v0+v1)/2);o.name='북쪽 건물 창';scene.add(o);}
/* 잔넬 타이틀: 오픈스튜디오와 같은 방식(백색 채널 문자 · 상부 봉 매달기 · 유리 안쪽) */
const CHS=[{u:14.26,v:11.62},{u:20.88,v:27.42}].map(o=>({lines:['CONTENT','LIBRARY','& SHOP'],top:3.2,cap:.205,pitch:.3,depth:.05,...o})); /* 필로티 서쪽 창 · 로비 문 옆 남쪽 창 */
{const f=await (await fetch('data/ch-title.json')).json(),glyph=(s,size,depth)=>{const sp=new T.ShapePath(),{p,t}=f[s];for(let i=0;i<t.length;i++){const k=t[i]&7,X=(n)=>p[2*n],Y=(n)=>p[2*n+1];if(k===0)sp.moveTo(X(i),Y(i));else if(k===1)sp.lineTo(X(i),Y(i));else{sp.bezierCurveTo(X(i),Y(i),X(i+1),Y(i+1),X(i+2),Y(i+2));i+=2;}}return new T.ExtrudeGeometry(sp.toShapes(),{depth:depth/size,bevelEnabled:false,curveSegments:8}).scale(size,size,size);},wm=std('#fbfaf6',.45,0,{emissive:'#ffffff',emissiveIntensity:.35}),rod=std('#1d1e20',.5,.3);M.chrod=rod;
 for(const CH of CHS){const size=CH.cap/716;
 CH.lines.forEach((s,i)=>{const g=glyph(s,size,CH.depth);g.computeBoundingBox();const b=g.boundingBox,o=new T.Mesh(g,wm);o.position.set(CH.u-(b.min.x+b.max.x)/2,CH.top-CH.cap-i*CH.pitch-b.min.y-.003,-CH.v);o.name='잔넬 타이틀 '+s;scene.add(o);
  for(const k of [.3,.75]){const y=CH.top-CH.cap-i*CH.pitch+CH.cap*k;box([CH.u-.5,CH.u+.5,CH.v+.004,CH.v+.02,y-.008,y+.008],'chrod','잔넬 가로대');}});
 const lo=CH.top-CH.cap-(CH.lines.length-1)*CH.pitch;for(const s of [-.42,.42]){box([CH.u+s-.01,CH.u+s+.01,CH.v+.01,CH.v+.03,lo,3.5],'chrod','잔넬 봉');box([CH.u+s-.035,CH.u+s+.035,CH.v-.015,CH.v+.055,3.485,3.5],'chrod','잔넬 봉 받침');}}}

/* 필로티 끝 */`);
x = one(x, "['Zine','INDEPENDENT']", "['Zine','INDEPENDENT'],['Art Book','LARGE FORMAT']"); // 낮은 서가 추가분
fs.writeFileSync(h, x); console.log('9차 수정 완료');
