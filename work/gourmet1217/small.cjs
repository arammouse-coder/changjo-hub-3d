const sharp=require('G:/창조산업허브/3d-space/work/report1216/node_modules/sharp');
(async()=>{for(const a of process.argv.slice(2)){const [i,o]=a.split('>');await sharp(i).resize(1400).jpeg({quality:85}).toFile(o);}})()
