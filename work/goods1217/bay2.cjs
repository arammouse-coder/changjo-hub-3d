// ㄷ자 창의 창틀(powderCoat) 부재를 면 단위로: 어느 높이·자리에 있는지 히스토그램
const fs=require('fs'),zlib=require('zlib');global.window={};eval(fs.readFileSync(process.argv[2]+'/data/2F.js','utf8'));const P=window.PL;
const b=zlib.gunzipSync(Buffer.from(P.gz,'base64'));const ab=b.buffer.slice(b.byteOffset,b.byteOffset+b.length);const F0=5.409;
const S=[];P.parts.forEach((y)=>{const m=P.mats[y.m];if(!m||!/powderCoat|glassExterior|alu/.test(m.name))return;const pos=new Float32Array(ab,y.o.pos,y.n*3),I=new Uint32Array(ab,y.o.idx,y.ni);
 for(let k=0;k<I.length;k+=3){const c=[0,1,2].map(j=>[pos[I[k+j]*3],-pos[I[k+j]*3+2],pos[I[k+j]*3+1]-F0]);S.push([m.name.slice(0,13),y.L,c])}});
// 수평 단면: 높이별로 powderCoat 선분의 (u,v) 범위를 모은다
const cut=(h,u0,u1,v0,v1)=>{const r={};for(const[n,L,c]of S){const hit=[];for(let j=0;j<3;j++){const a=c[j],d=c[(j+1)%3];if((a[2]<h)!==(d[2]<h)){const t=(h-a[2])/(d[2]-a[2]);hit.push([a[0]+(d[0]-a[0])*t,a[1]+(d[1]-a[1])*t])}}
 if(hit.length<2)continue;const us=hit.map(q=>q[0]),vs=hit.map(q=>q[1]);if(Math.max(...us)<u0||Math.min(...us)>u1||Math.max(...vs)<v0||Math.min(...vs)>v1)continue;const k=n+' '+L+' u'+Math.min(...us).toFixed(2)+'~'+Math.max(...us).toFixed(2)+' v'+Math.min(...vs).toFixed(2)+'~'+Math.max(...vs).toFixed(2);r[k]=1}return Object.keys(r).sort()};
for(const h of[0.3,1.5]){console.log('ㄷ자 h='+h);console.log(cut(h,27.9,31.4,-0.8,2.4).join('\n'))}
console.log('일반 창 h=1.5 u33~36');console.log(cut(1.5,33,36.5,-0.9,-0.2).join('\n'));
// 세로 단면: v=2.05 근처 안쪽 창의 가로대 높이
const lv={};for(const[n,L,c]of S){if(!/powder/.test(n))continue;const us=c.map(q=>q[0]),vs=c.map(q=>q[1]),hs=c.map(q=>q[2]);const inBay=Math.max(...us)>28.1&&Math.min(...us)<31.2&&Math.min(...vs)>-0.6&&Math.max(...vs)<2.3&&Math.min(...us)>27.9&&Math.max(...us)<31.4;const inWin=Math.min(...us)>31.9&&Math.max(...us)<39.3&&Math.max(...vs)<-0.2;if(!inBay&&!inWin)continue;const flat=Math.max(...hs)-Math.min(...hs)<0.01;if(!flat)continue;const k=(inBay?'ㄷ자':'일반')+' h'+hs[0].toFixed(2);lv[k]=(lv[k]||0)+1}console.log(lv);