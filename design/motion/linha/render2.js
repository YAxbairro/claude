// Render do vídeo vertical: node render.js [fps] [saida.mp4]
const {chromium}=require('playwright');const {execSync}=require('child_process');const fs=require('fs'),path=require('path');
(async()=>{const fps=+(process.argv[2]||30),out=process.argv[3]||path.join(__dirname,'linha-v2-mudo.mp4');const dir='/tmp/claude-0/s/317056105256/fl';fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+path.join(__dirname,'video2.html'));await p.waitForFunction(()=>window.PRONTO,{timeout:60000});
const N=Math.round(53*fps);for(let i=0;i<N;i++){await p.evaluate(t=>window.frame(t),i/fps);await p.screenshot({path:`${dir}/${String(i).padStart(5,'0')}.jpg`,type:'jpeg',quality:92});}
await b.close();execSync(`ffmpeg -y -loglevel error -framerate ${fps} -i ${dir}/%05d.jpg -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -movflags +faststart ${out}`);console.log('ok',out)})();
