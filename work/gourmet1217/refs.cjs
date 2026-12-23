const sharp=require('G:/창조산업허브/3d-space/work/report1216/node_modules/sharp'),d='C:/Users/LG/.claude/projects/g--------/bec7cd97-746c-4adb-9c11-16aa5484c3b5/tool-results/';
(async()=>{const m=await sharp(d+'image-537f05f92ec9b8bb0793a4f18c3de29ff993ef5c7c14dced10f1f32f8f33471e.png').metadata();const k=m.width/2576;console.log(m.width,m.height);
await sharp(d+'image-537f05f92ec9b8bb0793a4f18c3de29ff993ef5c7c14dced10f1f32f8f33471e.png').extract({left:Math.round(960*k),top:Math.round(575*k),width:Math.round(700*k),height:Math.round(370*k)}).resize(1600).png().toFile('ref-minibar.png');
await sharp(d+'image-d2a74af73981356310a4854bbbf8e50555b6b6f7a5d5682eb714b42fa2ee20da.png').png().toFile('ref-artbook.png');})()
