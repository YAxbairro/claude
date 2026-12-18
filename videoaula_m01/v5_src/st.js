const {chromium}=require('playwright');
(async()=>{const br=await chromium.launch();const p=await br.newPage({viewport:{width:1920,height:1080}});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('CERR',m.text())});
await p.goto('file://'+process.cwd()+'/index.html');await p.waitForLoadState('networkidle');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(800);
const ts=process.argv.slice(2).map(Number);require('fs').mkdirSync('ck',{recursive:true});
for(const t of ts){await p.evaluate(t=>seek(t),t);await p.screenshot({path:`ck/${t.toFixed(2)}.jpg`,type:'jpeg',quality:80});}
await br.close();})()
