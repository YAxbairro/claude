const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1500,height:1000}});
const files=fs.readdirSync('svg').filter(f=>f.includes(process.argv[2]||'claro')).sort();
let h=`<body style="margin:0;display:grid;grid-template-columns:repeat(3,500px)">`+files.map(f=>`<div style="width:500px;height:500px">${fs.readFileSync('svg/'+f,'utf8').replace('<svg ','<svg width="500" height="500" ')}</div>`).join('')+'</body>';
await pg.setContent(h);await pg.screenshot({path:process.argv[3]||'sheet.png'});await b.close();})();
