const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1800,height:1240},deviceScaleFactor:1});
const ids=['A','B','C'],names=['A · Entre margens','B · Duas metades','C · Bilhete'];
const cell=(f)=>`<div style="width:600px;height:560px;display:flex;align-items:center;justify-content:center">${fs.readFileSync('svg/'+f,'utf8').replace(/<rect[^>]*\/>/,'').replace('<svg ','<svg width="400" height="400" ')}</div>`;
let h=`<body style="margin:0;font-family:Inter,Arial,sans-serif"><div style="display:grid;grid-template-columns:repeat(3,600px);background:#fff">${ids.map(i=>cell(i+'-claro.svg')).join('')}</div><div style="display:grid;grid-template-columns:repeat(3,600px);background:#012776">${ids.map(i=>cell(i+'-escuro.svg')).join('')}</div><div style="display:grid;grid-template-columns:repeat(3,600px);background:#fff;height:120px;align-items:center;text-align:center;font-size:30px;font-weight:600;color:#012776">${names.map(n=>`<div>${n}</div>`).join('')}</div></body>`;
await pg.setContent(h);await pg.screenshot({path:'conceitos-v6.png'});await b.close();})();
