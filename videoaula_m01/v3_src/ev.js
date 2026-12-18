const {chromium}=require('playwright');
(async()=>{const br=await chromium.launch();const p=await br.newPage({viewport:{width:1920,height:1080}});
await p.goto('file://'+process.cwd()+'/index.html');
const r=await p.evaluate(()=>{const a=[...document.querySelectorAll('[data-a]')].map(e=>e.dataset.a.split(' '));
 const c=[];for(let i=0;i<=1392;i++){const t=i/10;const [x,y,lz]=camAt(t);c.push([t,x,y,lz]);}return {a,c};});
require('fs').writeFileSync('ev.json',JSON.stringify(r));await br.close();})();
