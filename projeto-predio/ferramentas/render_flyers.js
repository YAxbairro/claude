// Renderiza campanha/flyers/flyers.html em campanha/flyers/finais/REIS-flyer-NN.jpg (1080×1350, 2x).
const {chromium}=require('playwright');const path=require('path');
(async()=>{const dir=path.resolve(__dirname,'../campanha/flyers');const b=await chromium.launch();
const p=await b.newPage({viewport:{width:1200,height:1400},deviceScaleFactor:2});await p.goto('file://'+dir+'/flyers.html');
await p.waitForLoadState('networkidle');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(800);
// uso: node render_flyers.js [11 12 ...] (sem argumentos, faz todos)
const todos=['01','01b',...Array.from({length:20},(_,i)=>String(i+2).padStart(2,'0'))];const quais=process.argv.slice(2);
for(const n of quais.length?quais:todos){await (await p.$('#f'+n)).screenshot({path:dir+'/finais/REIS-flyer-'+n+'.jpg',type:'jpeg',quality:90});}
console.log(await p.evaluate(()=>[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family+' '+f.weight).join(', ')));
await b.close();})();
