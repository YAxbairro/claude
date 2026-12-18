const {chromium}=require('playwright');const {spawn}=require('child_process');
const FPS=50,N=Math.round(139.2*FPS),W=+process.argv[2],K=+process.argv[3];
const A0=+process.argv[4],B0=+process.argv[5],a=A0+Math.floor((B0-A0)*W/K),b=A0+Math.floor((B0-A0)*(W+1)/K);
(async()=>{const br=await chromium.launch();const p=await br.newPage({viewport:{width:1920,height:1080}});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+process.cwd()+'/index.html');await p.waitForLoadState('networkidle');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(1500);
const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','50','-c:v','mjpeg','-i','-','-c:v','libx264','-preset','fast','-crf','12','-pix_fmt','yuv420p',`fix${W}.mp4`]);
for(let i=a;i<b;i++){await p.evaluate(t=>seek(t),i/FPS);const buf=await p.screenshot({type:'jpeg',quality:93});
 if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));if(i%250==0)console.log(W,i,b);}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await br.close();console.log('done',W);})()
