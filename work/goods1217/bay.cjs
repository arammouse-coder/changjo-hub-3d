const fs=require('fs'),zlib=require('zlib');global.window={};eval(fs.readFileSync(process.argv[2]+'/data/2F.js','utf8'));const P=window.PL;
const b=zlib.gunzipSync(Buffer.from(P.gz,'base64'));const ab=b.buffer.slice(b.byteOffset,b.byteOffset+b.length);const F0=5.409;
// ㄷ자 창 구간 [27.8~31.5] x [-0.9~2.4] 안의 물체를 이어진 조각별 상자로
const out=[];
P.parts.forEach((y,pi)=>{const pos=new Float32Array(ab,y.o.pos,y.n*3),I=new Uint32Array(ab,y.o.idx,y.ni);const mat=P.mats[y.m];
 const key=(i)=>[0,1,2].map(k=>Math.round(pos[i*3+k]*500)).join();const par=new Map();const find=(a)=>{while(par.get(a)!==a){par.set(a,par.get(par.get(a)));a=par.get(a)}return a};const tri=[];
 for(let k=0;k<I.length;k+=3){const c=[0,1,2].map(j=>[pos[I[k+j]*3],-pos[I[k+j]*3+2],pos[I[k+j]*3+1]-F0]);const mx=(d)=>Math.max(...c.map(q=>q[d])),mn=(d)=>Math.min(...c.map(q=>q[d]));
  if(mx(0)<27.8||mn(0)>31.5||mx(1)<-1.1||mn(1)>2.5||mx(2)<-0.5||mn(2)>3.1)continue;if(mx(0)-mn(0)>6||mx(1)-mn(1)>6)continue;const ks=[0,1,2].map(j=>key(I[k+j]));ks.forEach(q=>par.has(q)||par.set(q,q));par.set(find(ks[0]),find(ks[1]));par.set(find(ks[1]),find(ks[2]));tri.push([ks[0],c])}
 const g=new Map();for(const[k,c]of tri){const r=find(k),q=g.get(r)||[99,-99,99,-99,99,-99,0];for(const p of c)for(let d=0;d<3;d++){q[d*2]=Math.min(q[d*2],p[d]);q[d*2+1]=Math.max(q[d*2+1],p[d])}q[6]++;g.set(r,q)}
 for(const q of g.values()){if((q[1]-q[0])*(q[3]-q[2])+(q[5]-q[4])*(q[1]-q[0]+q[3]-q[2])<.02)continue;out.push([y.L+'/'+y.g,mat?mat.name.slice(0,26)+(mat.glass?'(유리)':''):'-',...q.map((v,i)=>i<6?+v.toFixed(2):v)].join(' '))}});
console.log(out.length);console.log([...new Set(out)].sort().join('\n').slice(0,9000));