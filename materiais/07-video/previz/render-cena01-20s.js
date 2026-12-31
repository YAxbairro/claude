const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:960,height:540}});p.on('pageerror',e=>console.log('PERR',e.message));
await p.goto('http://localhost:8765/cena01-anim.html');await p.waitForFunction(()=>window.PRONTO,{timeout:60000});
// novo tempo (20 s) -> tempo original (32 s), por troços
const K=[[0,0],[0.6,1.2],[1.5,2.4],[2.6,4.0],[3.4,5.2],[4.5,8],
 [5.3,9.6],[6.8,12.6],[7.6,14],[9,16],
 [9.7,17.2],[10.4,18.4],[11.2,19.6],[11.9,20.6],[13,22.5],[14,24],
 [14.9,25.6],[15.9,27.2],[16.5,28.2],[17.3,29.4],[18.8,31.2],[20,32]];
const map=t=>{for(let i=1;i<K.length;i++)if(t<=K[i][0]){const [a,A]=K[i-1],[b2,B]=K[i];return A+(B-A)*(t-a)/(b2-a)}return 32};
const FPS=24,N=20*FPS;for(let i=0;i<N;i++){const t=i/FPS;await p.evaluate(([o,n])=>{window.frame(o);const pl=n<4.5?'1.1':n<9?'1.2':n<14?'1.3':'1.4';document.getElementById('tc').textContent=`CENA 1 · ${pl} · ${n.toFixed(1)} s`},[map(t),t]);
 await p.screenshot({path:`/tmp/claude-0/s/317056105256/fr/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:85});}
await b.close();console.log('frames',N)})()
