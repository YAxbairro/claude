const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage({deviceScaleFactor:2});
await p.goto('file://'+__dirname+'/m.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
const V=await p.evaluate(()=>window.V);
for(const [k,s] of Object.entries(V)){fs.writeFileSync(__dirname+`/${k}.svg`,s);
 await p.setContent(`<html><head><style>@font-face{font-family:M;src:url(file:///root/.fonts/Montserrat.ttf)}body{margin:0}</style></head><body>${s}</body></html>`);
 await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(150);await (await p.$('svg')).screenshot({path:__dirname+`/${k}.png`});}
await b.close();})();
