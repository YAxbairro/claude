const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1500,height:1300}});
const ids=['00','01','02','03','04','05','06','07','08'];
const cl=(f,w)=>fs.readFileSync('svg/'+f,'utf8').replace(/<rect[^>]*\/>/,'').replace('<svg ',`<svg width="${w}" height="${w}" `);
const lab=i=>i==='00'?'original':String(+i);
const cell=(i,k,bg,c)=>`<div style="width:300px;height:300px;background:${bg};position:relative;display:flex;align-items:center;justify-content:center">${cl(i+'-'+k+'.svg',250)}<span style="position:absolute;left:14px;top:10px;font:600 20px Inter,Arial;color:${c}">${lab(i)}</span></div>`;
let h=`<body style="margin:0"><div style="display:grid;grid-template-columns:repeat(5,300px)">${ids.map(i=>cell(i,'escuro','#012776','#6E98E8')).join('')}<div style="background:#012776"></div>${ids.slice(1).map(i=>cell(i,'claro','#fff','#1E56C8')).join('')}</div></body>`;
await pg.setContent(h);await pg.screenshot({path:'conceitos-v9.png',fullPage:true});await b.close();})();
