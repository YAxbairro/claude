// Post oradora Ariana Fernandes Tavares — 3 conceitos na linha embarque (base: 12-oradora-dilma.js). Uso: NODE_PATH=$(npm root -g) node 13-oradora-ariana.js
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const {page,C,stamp}=require('./base');const {N,L,CR,B3,SKY,TX}=C;
const LG=f=>fs.readFileSync(path.resolve(__dirname,'../../materiais/00-logo/aviao',f),'utf8');
const img=f=>'data:image/png;base64,'+fs.readFileSync(path.join(__dirname,'img',f)).toString('base64');
const PH=img('ariana-fernandes-tavares-2-recorte-centrado.png');
const noise=(o,f)=>`url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${f}' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(#n)' opacity='${o}'/></svg>`)}")`;
const arc=(x0,y0,x1,y1,c,o,h=260)=>`<path d="M${x0},${y0} Q${(x0+x1)/2},${Math.min(y0,y1)-h} ${x1},${y1}" fill="none" stroke="${c}" stroke-width="3" stroke-dasharray="2 14" stroke-linecap="round" opacity="${o}"/>`;
const flap=(s,cls='')=>`<div class="flap ${cls}">${[...s].map(ch=>ch==' '?'<i></i>':`<b><s>${ch}</s></b>`).join('')}</div>`;
const FLAP=`.flap{display:flex;gap:8px}.flap i{width:30px}.flap b{position:relative;display:flex;align-items:center;justify-content:center;border-radius:9px;background:linear-gradient(180deg,#15327F 0%,#0D2468 49.5%,#03123F 50%,#0A1F5C 100%);box-shadow:0 10px 20px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.09);padding:0 10px}.flap b s{text-decoration:none;font-family:Anton;color:${CR}}.flap b:after{content:'';position:absolute;left:0;right:0;top:50%;height:3px;margin-top:-1px;background:#010A2A}.flap.lime b s{color:${L}}`;
const out=path.join(__dirname,'13-oradora-ariana');fs.mkdirSync(out,{recursive:true});
const P=[];

// A · CARTÃO DE EMBARQUE com foto e currículo
const CRED=[['ARICAP IMOBILIÁRIA','Fundadora, Praia (2023)'],['MESTRADO','Gestão de serviços imobiliários'],['81 APARTAMENTOS','Alto padrão · KH Imobiliária'],['TECH PARK CABO VERDE','Consultora do Banco Africano de Desenvolvimento']];
P.push(['A-cartao',page({perfTop:1030,stampTxt:false,guilTop:780,wmTop:720,
css:`.ph{position:relative;margin:22px 56px 0;height:440px;border-radius:22px;overflow:hidden;background:radial-gradient(600px 420px at 70% 20%,${B3},${N} 75%)}
.ph svg{position:absolute;inset:0}.ph img{position:absolute;left:50%;top:22px;width:840px;transform:translateX(-50%)}
.ph .tag{position:absolute;left:22px;top:20px;background:${L};color:${N};font:800 22px Inter;letter-spacing:4px;padding:10px 14px;border-radius:7px}
.ph .tag2{position:absolute;left:22px;top:78px;background:${N};color:${CR};font:800 15px Inter;letter-spacing:4px;padding:8px 12px;border-radius:6px;border:1px solid rgba(255,255,255,.25)}
h1{padding:20px 56px 0;font:400 80px/1 Anton;color:${N};white-space:nowrap}
.cv{display:grid;grid-template-columns:1fr 1fr;gap:16px 34px;padding:18px 56px 0}
.cv div{border-left:5px solid ${L};padding-left:14px}.cv small{display:block;font:800 18px Inter;letter-spacing:3px;color:${B3}}.cv b{display:block;font:700 26px/1.25 Inter;color:${N};margin-top:3px}
.stub h2{font-size:50px}.stub p{font-size:23px}.bars{height:140px;width:100px}`,
body:`<div class="ph z"><svg width="840" height="440">${arc(-40,400,520,80,SKY,.6)}${arc(380,500,900,170,L,.7)}<circle cx="900" cy="170" r="7" fill="${L}"/></svg><img src="${PH}"><span class="tag">ORADORA</span><span class="tag2">CONFIRMADA</span></div>
<h1 class="z">ARIANA FERNANDES TAVARES</h1>
<div class="cv z">${CRED.map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join('')}</div>`,
stub:`<div><h2>4 JAN 2027 · PRAIA</h2><p>Da França de volta a casa:<br>ajuda a diáspora a investir em imobiliário</p></div>`})]);

// B · PASSAPORTE: origem e ligação a Cabo Verde
let gl='';for(let i=0;i<30;i++){let p=[];for(let x=-20;x<=1000;x+=10)p.push(`${x},${(30+i*30+12*Math.sin(x/60+i*.5)).toFixed(1)}`);gl+=`<polyline points="${p.join(' ')}" fill="none" stroke="${B3}" stroke-width="1.1" opacity=".09"/>`}
P.push(['B-passaporte',`<html><head><meta charset="utf-8"><style>*{margin:0;box-sizing:border-box}
body{width:1080px;height:1350px;position:relative;overflow:hidden;font-family:Inter;background:radial-gradient(1100px 900px at 85% 0%,#0A3A9E,${N} 55%,#011B57)}
.g{position:absolute;inset:0;background:${noise(.16,.85)};mix-blend-mode:overlay;z-index:30}
.top{position:absolute;left:56px;right:56px;top:50px;display:flex;justify-content:space-between;align-items:center}.top svg{height:90px;width:auto}
.top b{font:800 24px Inter;letter-spacing:5px;color:${L};text-align:right}.top b i{display:block;font:500 21px Inter;letter-spacing:1px;color:${SKY};font-style:normal;margin-top:4px}
.pp{position:absolute;left:44px;top:190px;width:992px;height:960px;transform:rotate(-1.5deg);border-radius:26px;background:${CR};overflow:hidden;box-shadow:0 40px 80px rgba(0,8,40,.55)}
.pp:before{content:'';position:absolute;inset:0;background:${noise(.10,.65)};mix-blend-mode:multiply;z-index:3}
.pp>svg.gl{position:absolute;inset:0}
.hd{position:relative;display:flex;justify-content:space-between;padding:30px 40px 0;font:800 19px Inter;letter-spacing:5px;color:${B3}}
.ph{position:absolute;left:40px;top:86px;width:320px;height:410px;border-radius:12px;overflow:hidden;background:linear-gradient(180deg,${SKY},${B3})}
.ph img{position:absolute;left:50%;top:14px;width:660px;transform:translateX(-50%)}
.fd{position:absolute;left:392px;right:30px;top:84px;display:grid;grid-template-columns:1fr 1fr;gap:18px 20px}
.fd .w{grid-column:1/3}
.fd small{display:block;font:800 16px Inter;letter-spacing:3px;color:${B3}}.fd b{display:block;font:400 64px/1 Anton;color:${N};margin-top:2px}.fd span{display:block;font:800 29px/1.2 Inter;color:${N};margin-top:4px}
.fd span em{font-style:normal;background:${L};padding:0 6px}
.qt{position:absolute;left:40px;right:40px;top:530px;border-left:8px solid ${L};padding:6px 0 6px 26px}
.qt p{font:400 46px/1.12 Anton;color:${N}}.qt p em{font-style:normal;color:${B3}}.qt small{display:block;margin-top:12px;font:700 19px Inter;color:#4D6390}
.mrz{position:absolute;left:0;right:0;bottom:0;height:130px;background:rgba(1,39,118,.06);padding:24px 40px;font:700 30px/1.45 'Courier New',monospace;letter-spacing:4px;color:${N};white-space:nowrap;overflow:hidden}
.pp .stamp{position:absolute;right:26px;top:560px;width:230px;height:230px;transform:rotate(-14deg);opacity:.9;z-index:4}
.foot{position:absolute;left:56px;right:56px;bottom:46px;display:flex;justify-content:space-between;align-items:flex-end}
.foot h2{font:400 58px/1 Anton;color:${CR}}.foot h2 em{font-style:normal;color:${L}}.foot p{font:800 22px/1.4 Inter;letter-spacing:4px;color:${CR};text-align:right}
</style></head><body><svg width="1080" height="1350" style="position:absolute">${arc(-60,300,700,40,SKY,.5)}${arc(200,1420,1140,700,SKY,.4)}</svg>
<div class="top">${LG('logo-aviao-horizontal-sobre-escuro.svg')}<b>ORADORA CONFIRMADA<i>Fundadora · ARICAP Imobiliária</i></b></div>
<div class="pp"><svg class="gl" width="992" height="960">${gl}</svg><div class="hd"><span>PASSAPORTE · CONECTA</span><span>Nº CD 2027 · ORA</span></div>
<div class="ph"><img src="${PH}"></div>
<div class="fd"><div class="w"><small>APELIDO · SURNAME</small><b>FERNANDES TAVARES</b></div><div class="w"><small>NOME · GIVEN NAME</small><b>ARIANA</b></div>
<div><small>NATURAL DE</small><span>Santa Catarina</span></div><div><small>MESTRADO</small><span>Gestão imobiliária</span></div>
<div><small>FUNÇÃO</small><span><em>Fundadora</em></span></div><div><small>PERCURSO</small><span>França → CV</span></div></div>
<div class="qt"><p>VINTE ANOS<br>DEPOIS,<br><em>DE VOLTA A CASA.</em></p><small>Para participar no desenvolvimento do seu país.</small></div>
${stamp({ring:'ENTRADA · CONECTA DIÁSPORA · 2027 ·',big:'PRAIA',mid:'04·01·27',low:'ORADORA'})}
<div class="mrz">P&lt;CD2027&lt;FERNANDES&lt;TAVARES&lt;&lt;ARIANA&lt;&lt;&lt;<br>CD2027&lt;04JAN27&lt;PRAIA&lt;&lt;ORADORA&lt;&lt;&lt;&lt;&lt;&lt;&lt;</div></div>
<div class="foot"><h2>INVESTIR EM CASA,<br><em>COM QUEM CONHECE.</em></h2><p>4 JAN 2027<br>CIDADE DA PRAIA</p></div><div class="g"></div></body></html>`]);

// C · PAINEL DE CHEGADAS
P.push(['C-chegadas',`<html><head><meta charset="utf-8"><style>*{margin:0;box-sizing:border-box}${FLAP}
body{width:1080px;height:1350px;position:relative;overflow:hidden;font-family:Inter;background:radial-gradient(900px 700px at 50% 25%,#0E3CA8,${N} 55%,#010E3A)}
.g{position:absolute;inset:0;background:${noise(.16,.85)};mix-blend-mode:overlay;z-index:30}
.top{position:absolute;left:64px;right:64px;top:60px;display:flex;justify-content:space-between;align-items:center;z-index:5}.top svg{height:92px;width:auto}
.top b{font:800 25px Inter;letter-spacing:5px;color:${L}}
.ph{position:absolute;left:50%;top:120px;width:730px;transform:translateX(-50%);-webkit-mask-image:linear-gradient(180deg,#000 62%,transparent 86%);mask-image:linear-gradient(180deg,#000 62%,transparent 86%)}
.bd{position:absolute;left:36px;right:36px;top:470px;bottom:110px;border-radius:26px;background:linear-gradient(180deg,rgba(6,24,90,.94),rgba(2,12,51,.97));border:3px solid #18337A;padding:30px 40px;z-index:4}
.bd .hh{display:flex;justify-content:space-between;align-items:center;font:800 20px Inter;letter-spacing:6px;color:${SKY};border-bottom:2px solid #16306F;padding-bottom:16px}
.bd .hh em{font-style:normal;color:${L}}
.nm{margin-top:18px;display:flex;gap:22px}.nm .flap b{height:74px;padding:0 6px}.nm .flap b s{font-size:54px}.nm .flap{gap:6px}.nm .flap i{width:18px}
.ls{margin-top:14px}.li{display:grid;grid-template-columns:100px 1fr 210px;align-items:center;padding:12px 0;border-top:2px solid #16306F}.li span{font:400 34px Anton;color:${SKY}}.li b{font:400 38px Anton;color:${CR};letter-spacing:.5px}.li em{justify-self:end;font:800 17px Inter;font-style:normal;letter-spacing:3px;color:${N};background:${L};padding:7px 11px;border-radius:6px}
.rw{display:grid;grid-template-columns:1fr 1fr 1fr 1.25fr;gap:14px;margin-top:22px;padding-top:18px;border-top:2px solid #16306F}
.rw small{display:block;font:800 16px Inter;letter-spacing:4px;color:${SKY}}.rw b{display:block;font:400 34px Anton;color:${CR};margin-top:4px}
.rw .st{align-self:end;justify-self:end;background:${L};color:${N};font:800 20px Inter;letter-spacing:4px;padding:10px 14px;border-radius:6px}
.foot{position:absolute;left:56px;right:56px;bottom:44px;display:flex;justify-content:space-between;align-items:center;font:700 26px Inter;color:${CR}}.foot span{font:800 21px Inter;letter-spacing:3px;color:${SKY}}
</style></head><body><svg width="1080" height="1350" style="position:absolute">${arc(-60,500,600,120,SKY,.5)}${arc(560,700,1140,260,L,.7)}<circle cx="1140" cy="260" r="7" fill="${L}"/></svg>
<div class="top">${LG('logo-aviao-horizontal-sobre-escuro.svg')}<b>CHEGADAS · ARRIVALS</b></div>
<img class="ph" src="${PH}">
<div class="bd"><div class="hh"><span>VOO CD 2027 · O PERCURSO</span><em>● ATERROU</em></div>
<div class="nm">${flap('ARIANA')}${flap('TAVARES','lime')}</div>
<div class="ls">${[['FR','EMIGROU PARA FRANÇA','PARTIDA'],['MSC','MESTRADO EM GESTÃO IMOBILIÁRIA','FORMAÇÃO'],['KH','81 APARTAMENTOS DE ALTO PADRÃO','PROJETO'],['BAD','TECH PARK CABO VERDE','CONSULTORA'],['ARI','FUNDADORA DA ARICAP IMOBILIÁRIA','HOJE']].map(([a,b,c])=>`<div class="li"><span>${a}</span><b>${b}</b><em>${c}</em></div>`).join('')}</div>
<div class="rw"><div><small>ORIGEM</small><b>FONTE LIMA</b></div><div><small>FUNÇÃO</small><b>ORADORA</b></div><div><small>DESTINO</small><b>PRAIA</b></div><span class="st">CONFIRMADA</span></div></div>
<div class="foot">ARICAP Imobiliária · Atelier Marazul<span>4 JAN 2027 · PRAIA</span></div><div class="g"></div></body></html>`]);

(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350}});
for(const [n,h] of P){await p.setContent(h);await p.waitForTimeout(500);await p.screenshot({path:`${out}/13-oradora-ariana-${n}.png`});}
await b.close();
require('child_process').execSync(`python3 -c "
from PIL import Image
ims=[Image.open('${out}/13-oradora-ariana-'+n+'.png').convert('RGB').resize((540,675)) for n in ['A-cartao','B-passaporte','C-chegadas']]
s=Image.new('RGB',(540*3+40,675),'white')
for i,im in enumerate(ims): s.paste(im,(i*560,0))
s.save('${out}/comparar.jpg',quality=88)"`);})();
