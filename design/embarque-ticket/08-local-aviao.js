// Cartaz do local com foto: avião a aterrar sobre a Câmara Municipal da Praia. Uso: NODE_PATH=$(npm root -g) node 08-local-aviao.js
// Fotos base: F Mira, CC BY-SA 2.0 (Wikimedia Commons) e A Nação; editadas com IA (avião, céu, limpeza e upscale).
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const N='#012776',L='#ECFA4D',CR='#FCF5E2',SKY='#6E98E8',DK='#011B57';
const LG=f=>fs.readFileSync(path.resolve(__dirname,'../../materiais/00-logo/aviao',f),'utf8');
const b64=(f,m)=>`data:${m};base64,`+fs.readFileSync(f).toString('base64');
const QR=b64(path.resolve(__dirname,'../../materiais/00-logo/qr-inscricao.png'),'image/png');
const out=path.join(__dirname,'08-local-aviao');fs.mkdirSync(out,{recursive:true});
const html=(foto,cred,lbl='O LOCAL ESTÁ CONFIRMADO',h1='É AQUI QUE O<br>AVIÃO <em>ATERRA.</em>')=>`<html><head><meta charset="utf-8"><style>*{margin:0;box-sizing:border-box}
body{width:1080px;height:1350px;position:relative;overflow:hidden;font-family:Inter;background:${N}}
.ph{position:absolute;left:0;top:0;width:1080px;height:1350px;object-fit:cover;object-position:50% 100%}
.tp{position:absolute;left:0;top:0;width:1080px;height:640px;background:radial-gradient(760px 520px at 0% 0%,rgba(1,27,87,.82) 0%,rgba(1,27,87,.5) 50%,rgba(1,27,87,0) 100%)}
.bt{position:absolute;left:0;right:0;bottom:0;height:300px;background:linear-gradient(180deg,rgba(1,27,87,0) 0%,rgba(1,27,87,.88) 45%,${DK} 75%)}
.top{position:absolute;left:60px;right:60px;top:52px;display:flex;justify-content:space-between;align-items:center}.top svg{height:86px;width:auto}.top b{font:800 23px Inter;letter-spacing:5px;color:${L}}
.hd{position:absolute;left:60px;top:190px}.hd small{font:800 21px Inter;letter-spacing:7px;color:${L}}
.hd h1{margin-top:22px;font:400 104px/.98 Anton;color:${CR};text-shadow:0 4px 24px rgba(1,20,70,.35)}.hd h1 em{font-style:normal;color:${L}}
.rw{position:absolute;left:60px;right:60px;bottom:44px;display:flex;justify-content:space-between;align-items:flex-end}
.rw h2{font:400 46px/1.05 Anton;color:${CR}}.rw p{margin-top:8px;font:600 23px/1.35 Inter;color:#D6DEF0}.rw p b{color:${L}}
.rw img{width:124px;height:124px;background:#fff;padding:8px;border-radius:12px}
.cr{position:absolute;right:14px;top:50%;transform:rotate(90deg) translateX(50%);transform-origin:right top;font:600 12px Inter;color:rgba(255,255,255,.85);text-shadow:0 1px 3px rgba(1,20,70,.7)}
</style></head><body><img class="ph" src="${foto}"><div class="tp"></div><div class="bt"></div>
<div class="top">${LG('logo-aviao-horizontal-sobre-escuro.svg')}</div>
<div class="hd"><small>${lbl}</small><h1>${h1}</h1></div>
<div class="rw"><div><h2>CÂMARA MUNICIPAL DA PRAIA</h2><p>Salão Nobre · Plateau<br><b>Segunda, 4 JAN 2027 · 14H00</b> · entrada gratuita</p></div><img src="${QR}"></div>
<div class="cr">${cred}</div></body></html>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350}});
const V=[['noite','cmp-aviao-noite.png','Foto: F Mira, CC BY-SA 2.0, editada'],['sunset','cmp-aviao-sunset.png','Foto: F Mira, CC BY-SA 2.0, editada'],
 ['nacao-noite','cmp-nacao-aviao-noite.png','Foto: A Nação · editada com IA'],['nacao-sunset','cmp-nacao-aviao-sunset.png','Foto: A Nação · editada com IA']];
const T=[['t1-aterragem','VOO CD 2027 · PRAIA','ATERRAGEM<br><em>CONFIRMADA.</em>'],['t2-casa','PRÓXIMA PARAGEM: PRAIA','BEM-VINDOS<br><em>A CASA.</em>'],['t3-cintos','INÍCIO DA DESCIDA','APERTEM<br>OS <em>CINTOS.</em>']];
for(const [k,lbl,h] of T){await p.setContent(html(b64(path.join(__dirname,'img','cmp-nacao-aviao-sunset.png'),'image/png'),'Foto: A Nação · editada com IA',lbl,h));await p.evaluate(async()=>{await document.fonts.ready});await p.waitForTimeout(300);await p.screenshot({path:`${out}/08-local-aviao-sunset-${k}.png`});}
for(const [k,f,cr] of V){await p.setContent(html(b64(path.join(__dirname,'img',f),'image/png'),cr));await p.evaluate(async()=>{await document.fonts.ready});await p.waitForTimeout(300);await p.screenshot({path:`${out}/08-local-aviao-${k}.png`});}
await b.close();})();
