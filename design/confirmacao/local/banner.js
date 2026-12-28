// Imagem do e-mail "local e hora": foto real da CMP + data/hora. Uso: NODE_PATH=$(npm root -g) node banner.js
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const N='#012776',L='#ECFA4D',CR='#FCF5E2';
const b64=(f,m)=>`data:${m};base64,`+fs.readFileSync(f).toString('base64');
const FOTO=b64(path.resolve(__dirname,'../../embarque-ticket/img/cmp-real-sunset.jpg'),'image/jpeg');
const LOGO=fs.readFileSync(path.resolve(__dirname,'../../../materiais/00-logo/aviao/logo-aviao-horizontal-sobre-escuro.svg'),'utf8');
const ANTON=`@font-face{font-family:Anton;src:url(${b64(path.resolve(__dirname,'../fontes/anton.woff2'),'font/woff2')}) format('woff2')}`;
const html=(t1,t2,lbl,d='DATA',dv='SEG · 4 JAN',h='HORA')=>`<html><head><meta charset="utf-8"><style>${ANTON}*{margin:0;box-sizing:border-box}
body{width:1200px;height:700px;position:relative;overflow:hidden;font-family:Inter;background:${N}}
.f{position:absolute;right:0;top:0;width:640px;height:700px;object-fit:cover;object-position:40% 55%}
.g{position:absolute;inset:0;background:linear-gradient(90deg,${N} 44%,rgba(1,39,118,.6) 58%,rgba(1,39,118,0) 78%)}
.c{position:absolute;left:64px;top:60px;width:620px;color:${CR}}.c svg{height:62px;width:auto}
.k{margin-top:70px;font:800 18px Inter;letter-spacing:6px;color:${L}}
h1{margin-top:14px;font:400 86px/1.02 Anton}h1 em{font-style:normal;color:${L}}
.r{margin-top:34px;display:flex;gap:40px;font:800 15px Inter;letter-spacing:3px;color:#9DB4EC}.r b{display:block;margin-top:8px;font:400 40px/1 Anton;letter-spacing:1px;color:${CR}}</style></head>
<body><img class="f" src="${FOTO}"><div class="g"></div><div class="c">${LOGO}<div class="k">${lbl}</div><h1>${t1}<br><em>${t2}</em></h1>
<div class="r"><div>${d}<b>${dv}</b></div><div>${h}<b>14H00</b></div></div></div></body></html>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:700}});
for(const [f,t1,t2,lbl,d,dv,h] of [['banner-pt','CÂMARA MUNICIPAL','DA PRAIA','LOCAL CONFIRMADO · PLATEAU'],['banner-fr','MAIRIE DE PRAIA','PLATEAU','LIEU CONFIRMÉ · CÂMARA MUNICIPAL','DATE','LUN · 4 JANV','HEURE']]){
await p.setContent(html(t1,t2,lbl,d,dv,h));await p.evaluate(async()=>{await document.fonts.ready});await p.waitForTimeout(300);await p.screenshot({path:path.join(__dirname,f+'.png')});}
await b.close();})();
