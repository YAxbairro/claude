const {chromium}=require('playwright');
(async()=>{const br=await chromium.launch();const p=await br.newPage({viewport:{width:1920,height:1080}});
await p.goto('file://'+process.cwd()+'/index.html');
const r=await p.evaluate(()=>{const o=[];for(let i=0;i<=6960;i++){const t=i/50;const [x,y,lz,rr]=camAt(t);o.push([t,x,y,lz,rr]);}return o;});
let worst=[];for(let i=1;i<r.length;i++){const [t,x,y,lz]=r[i],[,px,py,plz]=r[i-1];const z=Math.exp(lz);const sp=Math.hypot(x-px,y-py)*z+Math.abs(lz-plz)*1000;worst.push([sp,t]);}
worst.sort((a,b)=>b[0]-a[0]);console.log('top speeds px/frame',worst.slice(0,8).map(w=>w.map(v=>v.toFixed(2)).join('@')).join(' '));
// zoom overshoot check: ratio relative to keys
let acc=[];for(let i=2;i<r.length;i++){const a=(r[i][1]-2*r[i-1][1]+r[i-2][1])*Math.exp(r[i][3]);acc.push([Math.abs(a),r[i][0]]);}acc.sort((a,b)=>b[0]-a[0]);console.log('top accel',acc.slice(0,6).map(w=>w.map(v=>v.toFixed(2)).join('@')).join(' '));
await br.close();})();
