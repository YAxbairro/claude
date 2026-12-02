const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1600,height:1060}});
const ids=['01','02','03','04'];
const clean=(f,w)=>fs.readFileSync('svg/'+f,'utf8').replace(/<rect[^>]*\/>/,'').replace('<svg ',`<svg width="${w}" height="${w}" `);
const cell=(f,bg,fg)=>`<div style="width:400px;height:470px;background:${bg};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:34px">${clean(f,290)}<div style="display:flex;gap:22px;align-items:end">${clean(f,48)}${clean(f,28)}${clean(f,16)}</div></div>`;
let h=`<body style="margin:0;font-family:Inter,Arial,sans-serif"><div style="display:flex">${ids.map(i=>cell(i+'-claro.svg','#fff')).join('')}</div><div style="display:flex">${ids.map(i=>cell(i+'-escuro.svg','#012776')).join('')}</div><div style="display:flex;height:120px;align-items:center;color:#012776;font-size:28px;font-weight:600">${['1','2','3','4'].map(n=>`<div style="width:400px;text-align:center">${n}</div>`).join('')}</div></body>`;
await pg.setContent(h);await pg.screenshot({path:'conceitos-v7.png'});await b.close();})();
