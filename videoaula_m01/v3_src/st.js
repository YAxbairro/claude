const {chromium}=require('playwright');
(async()=>{const br=await chromium.launch();const p=await br.newPage({viewport:{width:1920,height:1080}});
p.on('console',m=>console.log('LOG',m.text()));p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+process.cwd()+'/index.html');await p.waitForLoadState('networkidle');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(800);
require('fs').mkdirSync('ck',{recursive:true});
for(const t of process.argv.slice(2)){await p.evaluate(t=>seek(t),+t);await p.screenshot({path:`ck/s_${t}.jpg`,type:'jpeg',quality:80});}
await br.close();})();
