// 창문만 고치기: node winfix.cjs cut | paste
const sh=require('sharp'),fs=require('fs'),W=__dirname,G='G:/창조산업허브/3d-space/generated';fs.mkdirSync(W+'/win',{recursive:true});
// 칸: 2576×1449 로 본 좌표 [x0,y0,x1,y1], 실제로 덮을 곳 mask
const J={g1:{src:G+'/report1216/2f-g1.png',ref:W+'/base/goods.png',crop:[690,520,1290,920],mask:[803,596,982,850]},g2:{src:G+'/report1216/2f-g2.png',ref:W+'/base/fold2.png',crop:[1740,460,2460,940],mask:[1905,546,2222,922]}};
(async()=>{for(const[k,j]of Object.entries(J)){const m=await sh(j.src).metadata(),s=m.width/2576,box=(b,f)=>({left:Math.round(b[0]*f),top:Math.round(b[1]*f),width:Math.round((b[2]-b[0])*f),height:Math.round((b[3]-b[1])*f)});
 if(process.argv[2]==='cut'){await sh(j.src).extract(box(j.crop,s)).resize(1536,1024,{fit:'fill'}).png().toFile(`${W}/win/${k}-src.png`);const r=await sh(j.ref).metadata();await sh(j.ref).extract(box(j.crop,r.width/2576)).resize(1536,1024,{fit:'fill'}).png().toFile(`${W}/win/${k}-ref.png`)}
 else{const c=box(j.crop,s),b=box(j.mask,s),f=Math.round(5*s),e=await sh(`${W}/win/${k}-edit.png`).removeAlpha().resize(c.width,c.height,{fit:'fill'}).toBuffer();
  const a=await sh({create:{width:b.width,height:b.height,channels:3,background:'#000'}}).composite([{input:await sh({create:{width:b.width-2*f,height:b.height-2*f,channels:3,background:'#fff'}}).png().toBuffer(),left:f,top:f}]).blur(f/2).extractChannel(0).toBuffer({resolveWithObject:true});
  const p=await sh(e).extract({left:b.left-c.left,top:b.top-c.top,width:b.width,height:b.height}).joinChannel(await sh(a.data,{raw:a.info}).png().toBuffer()).png().toBuffer();
  fs.mkdirSync(G+'/report1217',{recursive:true});const o=`${G}/report1217/2f-${k}-window.png`;await sh(j.src).composite([{input:p,left:b.left,top:b.top}]).png().toFile(o);console.log(o)}}})()