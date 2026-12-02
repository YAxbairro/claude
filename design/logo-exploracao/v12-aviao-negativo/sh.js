const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1600,height:840}});
const k=process.argv[2];const f=fs.readdirSync('svg').filter(x=>x.includes(k)).sort();
let h=`<body style="margin:0;display:grid;grid-template-columns:repeat(4,400px)">`+f.map(x=>`<div style="position:relative">${fs.readFileSync('svg/'+x,'utf8').replace('<svg ','<svg width="400" height="260" ')}<span style="position:absolute;left:12px;top:8px;color:#6E98E8;font:600 20px Arial">${+x.slice(0,2)}</span></div>`).join('')+'</body>';
await pg.setContent(h);await pg.screenshot({path:process.argv[3],fullPage:true});await b.close();})();
