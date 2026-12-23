// 창가 카운터 옆면만 주황으로: 바꾸기 전 · 후 3D 캡처의 차이 = 바뀐 면. 그 자리만 컷에서 명암을 살려 색을 입힌다.  node edge.cjs
const sharp=require('G:/창조산업허브/3d-space/work/report1216/node_modules/sharp'),G='G:/창조산업허브/3d-space/generated/gourmet1217/',W='G:/창조산업허브/3d-space/work/gourmet1217/';
(async()=>{for(const [src,a,b,out] of [['c7-final','base12/c7','base13/c7','c7-fin'],['c1-final','base11/c1','base13/c1','c1-fin'],['c2h','base11/c2','base13/c2','c2-fin'],['c3e','base11/c3','base13/c3','c3-fin']]){
 const fs=require('fs');if(!fs.existsSync(G+src+'.png')){console.log('없음',src);continue;}
 const m=await sharp(G+src+'.png').metadata(),w=m.width,h=m.height,rd=f=>sharp(f).removeAlpha().resize(w,h,{fit:'fill'}).raw().toBuffer(),[D,A,B]=await Promise.all([rd(G+src+'.png'),rd(W+a+'.png'),rd(W+b+'.png')]);
 const M=Buffer.alloc(w*h);let n=0;for(let i=0;i<w*h;i++){const r=B[i*3],g=B[i*3+1],bl=B[i*3+2],d=Math.abs(r-A[i*3])+Math.abs(g-A[i*3+1])+Math.abs(bl-A[i*3+2]);if(d>70&&r-bl>70&&r-g>35){M[i]=255;n++;}}
 const K=await sharp(M,{raw:{width:w,height:h,channels:1}}).blur(0.9).raw().toBuffer(),ch=K.length/(w*h);const O=Buffer.from(D);let s=0,c=0;for(let i=0;i<w*h;i++)if(M[i]){s+=D[i*3]*.3+D[i*3+1]*.59+D[i*3+2]*.11;c++;}const av=c?s/c:1;
 for(let i=0;i<w*h;i++){const k=Math.min(1,K[i*ch]/255*1.15);if(k<.02)continue;const L=(D[i*3]*.3+D[i*3+1]*.59+D[i*3+2]*.11)/av,t=Math.max(.55,Math.min(1.25,L)),C=[218*t,90*t,28*t];for(let j=0;j<3;j++)O[i*3+j]=Math.max(0,Math.min(255,D[i*3+j]*(1-k)+C[j]*k));}
 await sharp(O,{raw:{width:w,height:h,channels:3}}).png().toFile(G+out+'.png');console.log(out,'바뀐 점',n);}
})();

