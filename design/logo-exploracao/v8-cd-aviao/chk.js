const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1600,height:800}});
const cl=(f,w)=>fs.readFileSync('svg/'+f,'utf8').replace('<svg ',`<svg width="${w}" height="${w}" `);
const k=process.argv[2];
let h=`<body style="margin:0;display:grid;grid-template-columns:repeat(4,400px)">${[1,2,3,4].map(i=>`<div>${cl(i+'-cd-'+k+'.svg',400)}</div>`).join('')}${[1,2,3,4].map(i=>`<div>${cl(i+'-aviao-'+k+'.svg',400)}</div>`).join('')}</body>`;
await pg.setContent(h);await pg.screenshot({path:process.argv[3]});await b.close();})();
