// Grava um vídeo HTML com window.seek(t) e window.DUR.  Uso:
//   node ferramentas/render_video.js campanha/videos/obra-casa/obra-casa.html saida.mp4 [som.wav]
//   node ferramentas/render_video.js <html> <pasta> --frames 0.5,3,8     (só imagens, para rever)
const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),{spawn}=require('child_process');
const [html,saida,x,y]=process.argv.slice(2),FPS=30,N=4;
(async()=>{const b=await chromium.launch();
const abre=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERRO',e.message));await p.goto('file://'+path.resolve(html));console.log('fontes',await p.evaluate(()=>window.ready));return p;};
const foto=async(p,t)=>{await p.evaluate(t=>new Promise(r=>{seek(t);requestAnimationFrame(()=>requestAnimationFrame(r));}),t);return p.screenshot({type:'jpeg',quality:95});};
if(x==='--frames'){const p=await abre();for(const t of y.split(',')){fs.writeFileSync(path.join(saida,'q-'+(+t).toFixed(2).padStart(5,'0')+'.jpg'),await foto(p,+t));}await b.close();return;}
const ps=await Promise.all(Array.from({length:N},abre)),total=Math.round(await ps[0].evaluate(()=>DUR)*FPS),q=[];let prox=0;
await Promise.all(ps.map(async p=>{while(prox<total){const i=prox++;q[i]=await foto(p,i/FPS);}}));await b.close();
const f=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-r',FPS,'-i','-',...(x?['-i',x]:[]),'-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','slow','-crf','18','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',...(x?['-c:a','aac','-b:a','192k','-shortest']:[]),'-movflags','+faststart',saida],{stdio:['pipe','inherit','inherit']});
for(const j of q)if(!f.stdin.write(j))await new Promise(r=>f.stdin.once('drain',r));f.stdin.end();await new Promise(r=>f.on('close',r));console.log(total,'fotogramas');})();
