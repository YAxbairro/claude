// Cartão de inscrição com QR (logo aprovado). Uso: NODE_PATH=$(npm root -g) node qr.js
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const N='#012776',L='#ECFA4D',CR='#FCF5E2',SKY='#6E98E8';
const A=f=>fs.readFileSync(path.resolve(__dirname,'../../materiais/00-logo/aviao',f),'utf8');
const QR='data:image/png;base64,'+fs.readFileSync(path.join(__dirname,'qr-inscricao-aviao.png')).toString('base64');
const card=(W,H,big)=>`<html><head><meta charset="utf-8"><style>*{margin:0;box-sizing:border-box}
body{width:${W}px;height:${H}px;background:radial-gradient(900px 900px at 80% 0%,#0A3A9E,${N} 60%,#011B57);font-family:Inter;color:${CR};display:flex;flex-direction:column;align-items:center;padding:${big?110:80}px 80px}
.lg svg{height:${big?120:100}px;width:auto}.k{margin-top:${big?120:60}px;font:800 24px Inter;letter-spacing:8px;color:${L}}
h1{margin-top:14px;font:400 ${big?170:150}px/1 Anton}.s{margin-top:10px;font:500 32px Inter;color:#D6DEF0}
.qr{margin-top:${big?70:44}px;background:;padding:18px;border-radius:28px}.qr img{display:block;width:${big?560:500}px;height:${big?560:500}px}
.u{margin-top:34px;font:700 30px Inter;color:${CR}}.f{margin-top:auto;font:800 26px Inter;letter-spacing:5px;color:${L}}.e{margin-top:10px;font:italic 500 24px Inter;color:${SKY}}</style></head><body>
<div class="lg">${A('logo-aviao-horizontal-sobre-escuro.svg')}</div>
<div class="k">INSCRIÇÕES ABERTAS</div><h1>INSCREVE-TE</h1><div class="s">Aponta a câmara ao código</div>
<div class="qr"><img src="${QR}"></div><div class="u">form.jotform.com/263344011190041</div>
<div class="f">GRATUITO · LUGARES LIMITADOS</div><div class="e">Registration · Inscription</div></body></html>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage();
for(const [n,W,H,big] of [['inscricao-qr-story',1080,1920,1],['inscricao-qr-post',1080,1350,0]]){await p.setViewportSize({width:W,height:H});await p.setContent(card(W,H,big));await p.evaluate(async()=>{await document.fonts.ready});await p.screenshot({path:path.join(__dirname,n+'.png')});}
await b.close();})();
