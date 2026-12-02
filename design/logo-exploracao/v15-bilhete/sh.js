const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1500,height:800}});
const meta=fs.readFileSync('meta.txt','utf8').split('\n');
const f=fs.readdirSync('svg').filter(x=>x.includes('escuro')).sort();
let h=`<body style="margin:0;background:#012776;display:grid;grid-template-columns:repeat(5,300px)">`+f.map((x,i)=>`<div style="position:relative;height:230px;display:flex;align-items:center;justify-content:center">${fs.readFileSync('svg/'+x,'utf8').replace(/<rect[^>]*\/>/,'').replace('<svg ','<svg width="280" height="182" ')}<span style="position:absolute;left:12px;top:8px;color:#6E98E8;font:600 15px Inter,Arial">${i+1} · ${meta[i]}</span></div>`).join('')+'</body>';
await pg.setContent(h);await pg.screenshot({path:'bilhete.png',fullPage:true});await b.close();})();
