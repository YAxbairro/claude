const {chromium}=require('playwright');
(async()=>{const br=await chromium.launch();const p=await br.newPage({viewport:{width:1920,height:1080}});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+process.cwd()+'/index.html');await p.waitForLoadState('networkidle');
const r=await p.evaluate(()=>{const out=[];const pn=[...document.querySelectorAll('.pn')];
 const ts=window.__SC||null;return pn.map(el=>[...el.querySelectorAll('[data-a]')].map(e=>e.dataset.a.split(' ').slice(1).map(Number)))});
const T=await p.evaluate(()=>EVENTS().map(e=>e[0]));
// panels are in DOM order of creation; EVENTS sorted. map by order of creation assumed sorted already
r.forEach((an,i)=>{if(!an.length)return;const a=T[i],nx=T[i+1]||139.2;const M=.55;const first=Math.min(...an.map(x=>x[0]));const last=Math.max(...an.map(x=>x[0]+x[1]));
 const f=[];if(first-a>0.35)f.push('EMPTY '+(first-a).toFixed(2));if(last>nx-M+0.05)f.push('LATE '+(last-(nx-M)).toFixed(2));if(f.length)console.log(i,a.toFixed(2),f.join(' '));});
await br.close();})()
