// 12-18 8차(사용자): 바깥(필로티) 천장 구조 · 바닥 · 창 그리드를 실시설계 도면대로.  node patch8.cjs
// 천장 A-705(칸마다 CH 3.5~8.0, 굵은 선 칸만 네 변 선 조명) · 커튼월 A-646 ACW14(가로대 h0.90, 환기창 0.90~1.55, 스팬드럴 4.0 위) · 포장 L-303(포천석 600x1800 + 마천석 띠 400)
require('./patch7.cjs');
const fs = require('fs'), h = __dirname + '/site/index.html';
const one = (s, a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error(n + '곳: ' + a.slice(0, 80)); return s.replace(a, () => b); };
let x = fs.readFileSync(h, 'utf8');
x = one(x, "let n=0; for(const a of (EDIT.add||[])) if(a&&", "let n=0; for(const a of (EDIT.add||[])) if(!(a&&a.id==='외벽 위 스팬드럴'&&a.box[3]<11.4)&&a&&");
// 원본 조각 거르기: 필로티 천장판(새로 만듦) · 얇은 멀리언(가로대 아래로는 없음) · 4.0 위 유리(스팬드럴)
x = one(x, "if(!Q.length) continue; const g=new T.BufferGeometry();", `if(lv==='1F'&&/R12_천장패널|frame01|meji|b_glass/.test(nm)){const o=[],MU=[.525,4.475,8.425,12.375,16.325],MV=[16.275,20.225,24.2];for(let i=0;i<Q.length;i+=9){const t=Q.subarray(i,i+9),U=[t[0],t[3],t[6]],V=[-t[2],-t[5],-t[8]],cu=(U[0]+U[1]+U[2])/3,cv=(V[0]+V[1]+V[2])/3,ch=(t[1]+t[4]+t[7])/3;
   if(/R12/.test(nm)&&cu<24.3&&cv<11.31) continue; const W=V.every(q=>q>11.28&&q<11.43),S=U.every(q=>q>17.88&&q<18.06);
   if(W&&MU.some(m=>U.every(q=>Math.abs(q-m)<.04))) continue; if(S&&MV.some(m=>V.every(q=>Math.abs(q-m)<.04))) continue; if(W&&ch>4.03) continue; o.push(...t);}Q=new Float32Array(o);}
  if(!Q.length) continue; const g=new T.BufferGeometry();`);
x = one(x, "{const sh=new T.Shape([[-60,-60],[90,-60],[90,90],[-60,90]]", "{const sh=new T.Shape([[-60,-60],[90,-60],[90,90],[-.72,90],[-.72,15.8],[-60,15.8]]"); // 북쪽(v 15.8 동쪽)은 지하1층 높이 마당
x = one(x, "const cam=new T.PerspectiveCamera(70", `/* 필로티 */
{M.pceil=std('#c9c4bb',.8);M.prise=std('#b9b3a8',.8);M.pjoint=std('#4b4844',.9);M.pline=new T.MeshBasicMaterial({color:'#fff6e6'});M.pfr=std('#3a3c3f',.45,.35);M.pspan=std('#3f4347',.18,.2);M.pcol=std('#b7b0a5',.75);M.pgrav=std('#d6d2c9',.95);M.pgreen=std('#8c9a7c',.95);M.ptr=std('#7d7266',.95);
 const B=(b,m,nm)=>box(b,m,'필로티 '+nm), C=[]; const col=(u0,u1,rows)=>rows.forEach(([v0,v1,H,L])=>C.push({u0,u1,v0,v1,H,L}));
 col(-.65,3.4,[[7.35,11.28,6,1],[3.4,7.35,7,0],[-.75,3.4,8,0]]); col(3.4,7.35,[[7.35,11.28,5,0],[3.4,7.35,6,1],[-.75,3.4,7.5,1]]);
 col(7.35,11.3,[[8.45,11.28,4.5,1],[3.4,8.45,5.5,0],[-.75,3.4,7,0]]); col(11.3,15.25,[[8.45,11.28,4,0],[3.4,8.45,5,1],[-.75,3.4,6,1]]);
 col(15.25,19.8,[[8.45,11.28,4,1],[3.4,8.45,4,0],[-.75,3.4,4,0]]); col(19.8,24.25,[[8.45,11.28,3.5,1],[3.4,8.45,3.5,0],[-.75,3.4,3.5,0]]);
 for(const c of C){const {u0,u1,v0,v1,H,L}=c,j=.006;B([u0,u1,v0,v1,H,H+.03],'pceil','판');
  for(const b of [[u0,u0+j,v0,v1],[u1-j,u1,v0,v1],[u0,u1,v0,v0+j],[u0,u1,v1-j,v1]]) B([...b,H-.002,H],'pjoint','줄눈');
  const a0=u0+.25,a1=u1-.25,b0=v0+.25,b1=v1-.25,w=L?.045:.005;for(const b of [[a0,a0+w,b0,b1],[a1-w,a1,b0,b1],[a0,a1,b0,b0+w],[a0,a1,b1-w,b1]]) B([...b,H-.004,H-.001],L?'pline':'pjoint',L?'선 조명':'판 줄눈');}
 for(let i=0;i<C.length;i++)for(let k=i+1;k<C.length;k++){const a=C[i],b=C[k],lo=Math.min(a.H,b.H),hi=Math.max(a.H,b.H);if(hi-lo<.01)continue;const ou=[Math.max(a.u0,b.u0),Math.min(a.u1,b.u1)],ov=[Math.max(a.v0,b.v0),Math.min(a.v1,b.v1)];
  if(Math.abs(ou[1]-ou[0])<.001&&ov[1]-ov[0]>.05) B([ou[0]-.01,ou[0]+.01,ov[0],ov[1],lo,hi+.03],'prise','단'); else if(Math.abs(ov[1]-ov[0])<.001&&ou[1]-ou[0]>.05) B([ou[0],ou[1],ov[0]-.01,ov[0]+.01,lo,hi+.03],'prise','단');}
 for(const u of [0,7.9,15.8,23.7]) for(const v of [0,3.95]){const H=C.find(c=>u>=c.u0&&u<c.u1&&v>=c.v0&&v<c.v1)?.H||4;B([u-.38,u+.38,v-.38,v+.38,-.02,H],'pcol','기둥');for(let q=1.2;q<H;q+=1.2)B([u-.382,u+.382,v-.382,v+.382,q,q+.006],'pjoint','기둥 줄눈');B([u-.75,u+.75,v-.75,v+.75,-.03,-.004],'pgrav','자갈');}
 B([23.32,24.08,15.41,16.17,-.02,3.5],'pcol','기둥'); B([27.4,31.6,15.6,20.1,-.02,4],'pcol','코어');
 // 커튼월 가로대 · 환기창 · 스팬드럴
 const F=(b)=>B(b,'pfr','창틀'),vv=[11.29,11.45]; for(const b of [-.65,3.4,7.35,11.3,15.25]){const m1=b+(b<0?1.175:1.075),m2=b+(b<0?2.075:1.975);F([b,m2,...vv,.875,.925]);F([m1,m2,...vv,1.525,1.575]);F([m1-.026,m1+.026,...vv,.9,4]);F([m1+.026,m1+.06,11.285,11.36,.925,1.525]);F([m2-.06,m2-.026,11.285,11.36,.925,1.525]);F([m1,m2,11.285,11.36,.925,.96]);F([m1,m2,11.285,11.36,1.49,1.525]);}
 for(const [b,m1,m2] of [[15.2,16.275,17.175],[19.15,20.225,21.125],[23.1,24.2,25.1]]){const U=[17.87,18.03];F([...U,b,m2,.875,.925]);F([...U,m1,m2,1.525,1.575]);F([...U,m1-.026,m1+.026,.9,4]);}
 for(const [a,b,m,H] of [[-.65,3.4,1.425,6],[3.4,7.35,5.375,5],[7.35,11.3,9.325,4.5]]){B([a,b,11.3,11.34,4,H],'pspan','스팬드럴');for(const u of [a+.03,m,b-.03])F([u-.026,u+.026,11.28,11.34,4,H]);F([a,b,11.28,11.34,H-.05,H]);}
 B([-.6,18,11.46,11.5,3.52,4.0],'pspan','천장 속 막음');
 // 바닥: L-303
 const pave=(u0,u1,v0,v1,draw)=>{const q=150,c=document.createElement('canvas');c.width=Math.round((u1-u0)*q);c.height=Math.round((v1-v0)*q);const g=c.getContext('2d'),R=(a,b,d,e,f)=>{g.fillStyle=f;g.fillRect((a-u0)*q,(v1-e)*q,(b-a)*q,(e-d)*q);},LU=(u,d,e)=>R(u-.004,u+.004,d,e,'#6f6c66'),LV=(v,a,b)=>R(a,b,v-.004,v+.004,'#6f6c66');draw(R,LU,LV);
  const im=g.getImageData(0,0,c.width,c.height),D=im.data;let s=7;for(let i=0;i<D.length;i+=4){s=(s*16807)%2147483647;const k=((s%1000)/1000-.5)*26;D[i]+=k;D[i+1]+=k;D[i+2]+=k;}g.putImageData(im,0,0);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=16;const o=new T.Mesh(new T.PlaneGeometry(u1-u0,v1-v0).rotateX(-Math.PI/2),std('#ffffff',.75,0,{map:t}));o.position.set((u0+u1)/2,-.009,-(v0+v1)/2);o.name='필로티 바닥 판석';scene.add(o);};
 const PO='#bdb9b0',MA='#6d6c6a',GO='#a29d96';
 pave(-.7,30,-.86,11.3,(R,LU,LV)=>{R(-.7,30,-.86,11.3,PO);for(let u=-.4;u<18.02;u+=.6)LU(u,-.86,11.3);for(let u=18.52;u<30;u+=.6)LU(u,-.86,11.3);for(let v=.73;v<11.3;v+=1.8)LV(v,-.7,18.02);for(let v=.16;v<11.3;v+=1.8)LV(v,18.02,30);
  R(6.77,18.02,-.86,8.41,MA);for(let u=6.77;u<18.02;u+=.4)LU(u,-.86,8.41);for(let v=.73;v<8.41;v+=1.8)LV(v,6.77,18.02);
  for(const [u,d] of [[.58,-.86],[2.99,-.86],[5.6,-.86],[6.77,8.41],[9.37,8.41],[11.97,8.41],[13.12,8.41],[15.72,8.41]]){const w=u<1?.2:.4;R(u,u+w,d,11.3,MA);for(let v=.73;v<11.3;v+=1.8)if(v>d)LV(v,u,u+w);}});
 pave(18.03,30,11.3,27.1,(R,LU,LV)=>{R(18,30,11.3,15,PO);R(18,30,15,27.1,GO);for(let u=18.52;u<30;u+=.6)LU(u,11.3,27.1);for(let v=12.76;v<27.1;v+=1.8)LV(v,18,30);});
 {const o=new T.Mesh(new T.PlaneGeometry(60,4).rotateX(-Math.PI/2),std('#aaa69d',.9));o.position.set(24,-.012,2.86);o.name='보도 블록';scene.add(o);}
 {const o=new T.Mesh(new T.PlaneGeometry(60,75).rotateX(-Math.PI/2),std('#a9a89b',.95));o.position.set(-30.7,-5.4,-53.3);o.name='북쪽 아래 마당';scene.add(o);B([-60,-.72,15.5,15.8,-5.4,-.35],'concrete','북쪽 옹벽');}
 for(const [u,v,r] of [[-5,18,1.7],[-7.5,23,2],[-4.8,28,1.6],[-9,32,2.1],[-11,19.5,2.2],[-5.5,11.5,1.5],[-8,6,1.7]]){const y0=v>15.8?-5.4:-.35,cy=v>15.8?.4:3;const t=new T.Mesh(new T.CylinderGeometry(.09,.13,cy-y0,8),M.ptr);t.position.set(u,(cy+y0)/2,-v);scene.add(t);for(let i=0;i<7;i++){const o=new T.Mesh(new T.IcosahedronGeometry(r*.55,2),M.pgreen);o.position.set(u+Math.cos(i*2.1)*r*.5,cy+((i*37)%10-5)*.12*r,-v+Math.sin(i*2.1)*r*.5);scene.add(o);}}}
/* 필로티 끝 */
const cam=new T.PerspectiveCamera(70`);
fs.writeFileSync(h, x); console.log('8차 수정 완료');
