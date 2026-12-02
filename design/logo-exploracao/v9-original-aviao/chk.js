const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1500,height:900}});
const f=fs.readdirSync('svg').filter(x=>x.includes(process.argv[2])).sort();
let h=`<body style="margin:0;display:grid;grid-template-columns:repeat(5,300px)">`+f.map(x=>`<div style="position:relative">${fs.readFileSync('svg/'+x,'utf8').replace('<svg ','<svg width="300" height="300" ')}<span style="position:absolute;left:10px;top:8px;color:#888;font:16px Arial">${x.slice(0,2)}</span></div>`).join('')+'</body>';
await pg.setContent(h);await pg.screenshot({path:process.argv[3]});await b.close();})();
