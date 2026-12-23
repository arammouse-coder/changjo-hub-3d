const sharp=require('G:/창조산업허브/3d-space/work/report1216/node_modules/sharp'),o='G:/창조산업허브/3d-space/generated/gourmet1217/',k=2720/1400;
// 바뀐 구역만 원본 컷에 얹는다: [원본, 새 것, 결과, 구역(1400 폭 좌표)]
const J={c3:['c3h','c3-cnt','c3-fin3',[[1040,170,360,385]]],c5:['c5e','c5-bar','c5-fin3',[[553,313,62,172]]],c5w:['c5-fin','c5-win','c5-fin2',[[451,313,62,172]]],c6:['c6e','c6-bar','c6-fin',[[1010,318,198,132],[1288,318,112,132]]]};
(async()=>{for(const id of process.argv.slice(2)){const [a,b,c,R]=J[id],m=await sharp(o+a+'.png').metadata(),W=m.width,H=m.height;const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${R.map(([x,y,w,h])=>`<rect x="${x*k}" y="${y*k}" width="${w*k}" height="${h*k}" rx="${id[1]==='5'?w*k/2:0}" fill="#fff"/>`).join('')}</svg>`;
const mask=await sharp(Buffer.from(svg)).blur(id[1]==='5'?3:7).extractChannel(3).raw().toBuffer(),top=await sharp(o+b+'.png').resize(W,H,{fit:'fill'}).removeAlpha().raw().toBuffer(),bs=await sharp(o+a+'.png').removeAlpha().raw().toBuffer();
for(let i=0;i<W*H;i++){const f=mask[i]/255;if(f)for(let q=0;q<3;q++)bs[i*3+q]=Math.round(bs[i*3+q]*(1-f)+top[i*3+q]*f);}await sharp(bs,{raw:{width:W,height:H,channels:3}}).png().toFile(o+c+'.png');console.log(c);}})()


