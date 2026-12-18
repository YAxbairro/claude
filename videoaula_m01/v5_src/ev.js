const {chromium}=require('playwright');
(async()=>{const br=await chromium.launch();const p=await br.newPage({viewport:{width:1920,height:1080}});
await p.goto('file://'+process.cwd()+'/index.html');await p.waitForLoadState('networkidle');
const ev=await p.evaluate(()=>({a:[...document.querySelectorAll('[data-a]')].map(e=>e.dataset.a.split(' ')),s:EVENTS()}));
require('fs').writeFileSync('ev.json',JSON.stringify(ev));await br.close();console.log(ev.a.length,ev.s.length)})()
