const fs=require('fs'),zlib=require('zlib');global.window={};eval(fs.readFileSync(process.argv[2]+'/data/2F.js','utf8'));const P=window.PL;
const b=zlib.gunzipSync(Buffer.from(P.gz,'base64'));const ab=b.buffer.slice(b.byteOffset,b.byteOffset+b.length);
console.log(Object.keys(P),JSON.stringify(P.parts[0]),P.parts.length);
const F0=5.409,H=+(process.argv[3]||1.0),seg=[];
for(const y of P.parts){const pos=new Float32Array(ab,y.o.pos,y.n*3);const I=y.o.idx!=null?new Uint32Array(ab,y.o.idx,y.ni||y.i||0):null;const N=I?I.length:y.n;
 for(let k=0;k<N;k+=3){const p=[0,1,2].map(j=>{const q=(I?I[k+j]:k+j)*3;return[pos[q],pos[q+1]-F0,-pos[q+2]]});const hit=[];for(let j=0;j<3;j++){const a=p[j],c=p[(j+1)%3];if((a[1]<H)!==(c[1]<H)){const t=(H-a[1])/(c[1]-a[1]);hit.push([a[0]+(c[0]-a[0])*t,a[2]+(c[2]-a[2])*t])}}
  if(hit.length===2&&Math.max(hit[0][0],hit[1][0])>15&&Math.min(hit[0][0],hit[1][0])<50.5&&Math.min(hit[0][1],hit[1][1])<12.2&&Math.max(hit[0][1],hit[1][1])>-1.2)seg.push([...hit[0],...hit[1],y.g].map(v=>typeof v==='number'?+v.toFixed(3):v))}}
fs.writeFileSync(process.argv[4],JSON.stringify(seg));console.log('선분',seg.length);
// 기둥 · 벽 덩어리 자리
const g={};for(const s of seg){if(!/wall|struct/.test(s[4]))continue;const u=(s[0]+s[2])/2,v=(s[1]+s[3])/2;for(const[cu,cv]of[[23.7,3.95],[31.6,3.95],[31.6,7.9],[39.5,7.9],[39.5,3.95],[23.7,7.9],[23.7,0],[27.6,0],[31.6,0],[39.5,0],[15.8,3.95],[47.4,3.95]])if(Math.abs(u-cu)<.75&&Math.abs(v-cv)<.75){const k=cu+','+cv,q=g[k]||(g[k]=[99,-99,99,-99,0]);q[0]=Math.min(q[0],s[0],s[2]);q[1]=Math.max(q[1],s[0],s[2]);q[2]=Math.min(q[2],s[1],s[3]);q[3]=Math.max(q[3],s[1],s[3]);q[4]++}}
console.log(g);