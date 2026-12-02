const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1500,height:900}});
const ids=['01','02','03','04','05','06'];
const cl=(f)=>fs.readFileSync('svg/'+f,'utf8').replace(/<rect[^>]*\/>/,'').replace('<svg ','<svg width="440" height="286" ');
const cell=(i,k,bg,c)=>`<div style="width:500px;height:300px;background:${bg};position:relative;display:flex;align-items:center;justify-content:center">${cl(i+'-'+k+'.svg')}<span style="position:absolute;left:16px;top:12px;font:600 22px Inter,Arial;color:${c}">${+i}</span></div>`;
let h=`<body style="margin:0"><div style="display:grid;grid-template-columns:repeat(3,500px)">${ids.map(i=>cell(i,'escuro','#012776','#6E98E8')).join('')}${['01','03','04'].map(i=>cell(i,'claro','#fff','#1E56C8')).join('')}</div></body>`;
await pg.setContent(h);await pg.screenshot({path:'v12.png',fullPage:true});await b.close();})();
