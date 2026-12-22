// Cartaz do local: "onde o avião vai aterrar" — 3 conceitos na linha embarque. Uso: NODE_PATH=$(npm root -g) node 07-local.js
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const {page,C,stamp}=require('./base');const {N,L,CR,B3,SKY,TX}=C;
// ---- dados do local (mudar aqui) ----
const LOCAL1='CÂMARA MUNICIPAL', LOCAL2='DA PRAIA', LOCAL='Câmara Municipal da Praia', ZONA='Salão Nobre · Paços do Concelho, Plateau', HORA='14H00', DATA='4 JAN 2027', DIA='SEGUNDA-FEIRA';
// -------------------------------------
const LG=f=>fs.readFileSync(path.resolve(__dirname,'../../materiais/00-logo/aviao',f),'utf8');
const QR='data:image/png;base64,'+fs.readFileSync(path.resolve(__dirname,'../../materiais/00-logo/qr-inscricao.png')).toString('base64');
const noise=(o,f)=>`url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${f}' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(#n)' opacity='${o}'/></svg>`)}")`;
const arc=(x0,y0,x1,y1,c,o,h=260,w=3)=>`<path d="M${x0},${y0} Q${(x0+x1)/2},${Math.min(y0,y1)-h} ${x1},${y1}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="2 14" stroke-linecap="round" opacity="${o}"/>`;
const flap=(s,cls='')=>`<div class="flap ${cls}">${[...s].map(ch=>ch==' '?'<i></i>':`<b><s>${ch}</s></b>`).join('')}</div>`;
const FLAP=`.flap{display:flex;gap:7px}.flap i{width:24px}.flap b{position:relative;display:flex;align-items:center;justify-content:center;border-radius:8px;background:linear-gradient(180deg,#15327F 0%,#0D2468 49.5%,#03123F 50%,#0A1F5C 100%);box-shadow:0 10px 20px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.09);padding:0 8px}.flap b s{text-decoration:none;font-family:Anton;color:${CR}}.flap b:after{content:'';position:absolute;left:0;right:0;top:50%;height:3px;margin-top:-1px;background:#010A2A}.flap.lime b s{color:${L}}`;
const out=path.join(__dirname,'07-local');fs.mkdirSync(out,{recursive:true});
const P=[];

// A · PAINEL DE CHEGADAS: o destino no placard
P.push(['A-painel',`<html><head><meta charset="utf-8"><style>*{margin:0;box-sizing:border-box}${FLAP}
body{width:1080px;height:1350px;position:relative;overflow:hidden;font-family:Inter;background:radial-gradient(900px 700px at 50% 20%,#0E3CA8,${N} 55%,#010E3A)}
.g{position:absolute;inset:0;background:${noise(.16,.85)};mix-blend-mode:overlay;z-index:30}
.top{position:absolute;left:64px;right:64px;top:60px;display:flex;justify-content:space-between;align-items:center}.top svg{height:92px;width:auto}.top b{font:800 25px Inter;letter-spacing:5px;color:${L}}
.h{position:absolute;left:64px;right:64px;top:230px}.h small{font:800 24px Inter;letter-spacing:7px;color:${SKY}}.h h1{margin-top:34px;font:400 118px/1 Anton;color:${CR}}.h h1 em{font-style:normal;color:${L}}
.bd{position:absolute;left:40px;right:40px;top:600px;border-radius:26px;background:linear-gradient(180deg,rgba(6,24,90,.94),rgba(2,12,51,.97));border:3px solid #18337A;padding:30px 40px 34px}
.bd .hh{display:flex;justify-content:space-between;font:800 19px Inter;letter-spacing:6px;color:${SKY};border-bottom:2px solid #16306F;padding-bottom:16px}.bd .hh em{font-style:normal;color:${L}}
.dst{margin-top:22px}.dst small{font:800 17px Inter;letter-spacing:5px;color:${SKY}}.dst .flap{margin-top:12px}.dst .flap b{height:78px}.dst .flap b s{font-size:56px}
.rw{display:grid;grid-template-columns:1fr 1fr 1.2fr;gap:14px;margin-top:26px;padding-top:20px;border-top:2px solid #16306F}
.rw small{display:block;font:800 16px Inter;letter-spacing:4px;color:${SKY}}.rw b{display:block;font:400 50px Anton;color:${CR};margin-top:4px}.rw b.l{color:${L}}
.foot{position:absolute;left:64px;right:64px;bottom:56px;display:flex;justify-content:space-between;align-items:flex-end}
.foot p{font:600 26px/1.4 Inter;color:${CR}}.foot p b{color:${L}}.foot img{width:150px;height:150px;background:#fff;padding:10px;border-radius:12px}
</style></head><body><svg width="1080" height="1350" style="position:absolute">${arc(-60,520,620,150,SKY,.5)}${arc(560,560,1140,250,L,.7)}<circle cx="1140" cy="250" r="7" fill="${L}"/></svg>
<div class="top">${LG('logo-aviao-horizontal-sobre-escuro.svg')}<b>CHEGADAS · ARRIVALS</b></div>
<div class="h"><small>O LOCAL ESTÁ CONFIRMADO</small><h1>É AQUI QUE<br>O AVIÃO <em>ATERRA.</em></h1></div>
<div class="bd"><div class="hh"><span>VOO CD 2027 · DIÁSPORA → PRAIA</span><em>● A HORAS</em></div>
<div class="dst"><small>DESTINO · DESTINATION</small>${flap(LOCAL1)}<div style="height:10px"></div>${flap(LOCAL2,'lime')}</div>
<div class="rw"><div><small>DATA</small><b>${DATA.replace(' 2027','')}</b></div><div><small>HORA</small><b class="l">${HORA}</b></div><div><small>SALA</small><b>SALÃO NOBRE</b></div></div></div>
<div class="foot"><p>${DIA}, ${DATA}<br><b>Entrada gratuita</b> · inscrição no link da bio</p><img src="${QR}"></div><div class="g"></div></body></html>`]);

// B · ROTA: a linha da diáspora a aterrar no pino
P.push(['B-rota',`<html><head><meta charset="utf-8"><style>*{margin:0;box-sizing:border-box}
body{width:1080px;height:1350px;position:relative;overflow:hidden;font-family:Inter;background:${CR}}
body:before{content:'';position:absolute;inset:0;background:${noise(.10,.65)};mix-blend-mode:multiply;z-index:1}
.top{position:absolute;left:64px;right:64px;top:60px;display:flex;justify-content:space-between;align-items:center;z-index:5}.top svg{height:92px;width:auto}.top b{font:800 23px Inter;letter-spacing:5px;color:${B3};text-align:right}
.art{position:absolute;left:0;top:0;z-index:2}
.lab{position:absolute;font:800 22px Inter;letter-spacing:6px;color:${B3};z-index:5}
.h{position:absolute;left:64px;right:64px;top:720px;z-index:5}.h small{font:800 22px Inter;letter-spacing:7px;color:${B3}}
.h h1{margin-top:30px;font:400 112px/1 Anton;color:${N}}.h h1 em{font-style:normal;color:${B3}}
.h p{margin-top:16px;font:600 30px Inter;color:${TX}}
.st{position:absolute;left:0;right:0;bottom:0;height:200px;background:${L};border-top:5px dashed rgba(1,39,118,.45);display:flex;align-items:center;justify-content:space-between;padding:0 64px;z-index:5}
.st h2{font:400 64px/1 Anton;color:${N}}.st span{display:block;font:800 22px Inter;letter-spacing:4px;color:${N};margin-top:10px}.st img{width:140px;height:140px;background:#fff;padding:10px;border-radius:12px}
</style></head><body>
<div class="top">${LG('logo-aviao-horizontal-sobre-claro.svg')}<b>PORTA DE EMBARQUE<br><span style="font-weight:400;letter-spacing:1px;font-size:20px">Gate · Porte</span></b></div>
<svg class="art" width="1080" height="1350"><path d="M80,620 C260,300 620,240 820,470" fill="none" stroke="${B3}" stroke-width="5" stroke-dasharray="3 18" stroke-linecap="round"/>
<circle cx="80" cy="620" r="12" fill="${N}"/><circle cx="820" cy="470" r="64" fill="${L}" opacity=".45"/><circle cx="820" cy="470" r="34" fill="${L}" stroke="${N}" stroke-width="6"/><circle cx="820" cy="470" r="9" fill="${N}"/></svg>
<div class="lab" style="left:64px;top:650px">DIÁSPORA</div><div class="lab" style="left:735px;top:560px;color:${N}">PRAIA · CMP</div>
<div class="h"><small>ONDE O AVIÃO ATERRA</small><h1>${LOCAL1}<br><em>${LOCAL2}</em></h1><p>${ZONA}</p></div>
<div class="st"><div><h2>${DATA} · ${HORA}</h2><span>${DIA} · ENTRADA GRATUITA</span></div><img src="${QR}"></div></body></html>`]);

// C · CARTÃO DE EMBARQUE: o local no bilhete (moldura base)
P.push(['C-cartao',page({perfTop:1000,guilTop:760,wmTop:640,stampTxt:{ring:'ATERRAGEM · CONECTA · 2027 ·',big:'CMP',mid:'04·01·27',low:'14H00'},stampPos:{r:80,t:760},
css:`.lbl{padding:46px 56px 0;font:800 22px Inter;letter-spacing:7px;color:${B3}}
h1{padding:34px 56px 0;font:400 104px/1 Anton;color:${N}}h1 em{font-style:normal;color:${B3}}
.zn{padding:16px 56px 0;font:600 30px Inter;color:${TX}}
.fs{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;padding:46px 56px 0}.fs small{display:block;font:800 17px Inter;letter-spacing:4px;color:${B3}}.fs b{display:block;margin-top:6px;font:400 54px Anton;color:${N}}
.stub{gap:30px}.stub h2{font-size:56px}.stub img{width:180px;height:180px}`,
body:`<div class="lbl z">O AVIÃO ATERRA NA</div><h1 class="z">${LOCAL1}<br><em>${LOCAL2}</em></h1><div class="zn z">${ZONA}</div>
<div class="fs z"><div><small>DATA</small><b>${DATA.replace(' 2027','')}</b></div><div><small>HORA</small><b>${HORA}</b></div><div><small>VOO</small><b>CD 2027</b></div></div>`,
stub:`<img src="${QR}"><div><h2>${DIA}<br>${DATA}</h2><p>Entrada gratuita · inscreve-te já</p></div>`,noBars:true})]);

(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350}});
for(const [n,h] of P){await p.setContent(h);await p.waitForTimeout(500);await p.screenshot({path:`${out}/07-local-${n}.png`});}
await b.close();
require('child_process').execSync(`python3 -c "
from PIL import Image
ims=[Image.open('${out}/07-local-'+n+'.png').convert('RGB').resize((540,675)) for n in ['A-painel','B-rota','C-cartao']]
s=Image.new('RGB',(540*3+40,675),'white')
for i,im in enumerate(ims): s.paste(im,(i*560,0))
s.save('${out}/comparar.jpg',quality=88)"`);})();
