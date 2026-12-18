// Renderiza os posts de localização (campanha/localizacao/posts-localizacao.html) em JPG 1080×1350.
const {chromium}=require('playwright');const path=require('path');
(async()=>{const dir=path.resolve(__dirname,'../campanha/localizacao');const b=await chromium.launch();
const p=await b.newPage({viewport:{width:1200,height:1400}});await p.goto('file://'+dir+'/posts-localizacao.html');
await p.waitForLoadState('networkidle');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(500);
for(const id of ['l1','l2','l3','l4']){await (await p.$('#'+id)).screenshot({path:dir+'/post-loc-'+id.slice(1)+'.jpg',type:'jpeg',quality:92});}
await b.close();})();
