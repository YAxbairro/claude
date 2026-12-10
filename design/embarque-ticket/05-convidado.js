// Post convidado António de Pina — 3 conceitos na linha embarque. Uso: NODE_PATH=$(npm root -g) node 05-convidado.js
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const {page,C,stamp}=require('./base');const {N,L,CR,B3,SKY,TX}=C;
const LG=f=>fs.readFileSync(path.resolve(__dirname,'../../materiais/00-logo/aviao',f),'utf8');
const img=f=>'data:image/png;base64,'+fs.readFileSync(path.join(__dirname,'img',f)).toString('base64');
const PH=img('antonio-depina-recorte.png'), DR=img('antonio-depina-retrato-recorte.png');
const noise=(o,f)=>`url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${f}' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(#n)' opacity='${o}'/></svg>`)}")`;
const arc=(x0,y0,x1,y1,c,o,h=260)=>`<path d="M${x0},${y0} Q${(x0+x1)/2},${Math.min(y0,y1)-h} ${x1},${y1}" fill="none" stroke="${c}" stroke-width="3" stroke-dasharray="2 14" stroke-linecap="round" opacity="${o}"/>`;
const flap=(s,cls='')=>`<div class="flap ${cls}">${[...s].map(ch=>ch==' '?'<i></i>':`<b><s>${ch}</s></b>`).join('')}</div>`;
const FLAP=`.flap{display:flex;gap:8px}.flap i{width:30px}.flap b{position:relative;display:flex;align-items:center;justify-content:center;border-radius:9px;background:linear-gradient(180deg,#15327F 0%,#0D2468 49.5%,#03123F 50%,#0A1F5C 100%);box-shadow:0 10px 20px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.09);padding:0 10px}.flap b s{text-decoration:none;font-family:Anton;color:${CR}}.flap b:after{content:'';position:absolute;left:0;right:0;top:50%;height:3px;margin-top:-1px;background:#010A2A}.flap.lime b s{color:${L}}`;
const out=path.join(__dirname,'05-convidado');fs.mkdirSync(out,{recursive:true});
const P=[];

// A · CARTÃO DE EMBARQUE com foto e currículo
const CRED=[['FORBES AFRICA','30 Under 30 · capa (2021)'],['SCOUTZ','Fundador & CEO · sports tech'],['DOLPHINS BC','Dono · 4× campeões do Botsuana'],['MIPAD 100','Afrodescendentes mais influentes (2024)']];
P.push(['A-cartao',page({perfTop:1030,stampTxt:false,guilTop:780,wmTop:720,
css:`.ph{position:relative;margin:22px 56px 0;height:470px;border-radius:22px;overflow:hidden;background:radial-gradient(600px 420px at 70% 20%,${B3},${N} 75%)}
.ph svg{position:absolute;inset:0}.ph img{position:absolute;left:50%;top:14px;width:800px;transform:translateX(-50%)}
.ph .tag{position:absolute;left:22px;top:20px;background:${L};color:${N};font:800 18px Inter;letter-spacing:4px;padding:10px 14px;border-radius:7px}
.ph .tag2{position:absolute;left:22px;top:70px;background:${N};color:${CR};font:800 15px Inter;letter-spacing:4px;padding:8px 12px;border-radius:6px;border:1px solid rgba(255,255,255,.25)}
h1{padding:20px 56px 0;font:400 98px/1 Anton;color:${N}}
.cv{display:grid;grid-template-columns:1fr 1fr;gap:16px 34px;padding:18px 56px 0}
.cv div{border-left:5px solid ${L};padding-left:14px}.cv small{display:block;font:800 15px Inter;letter-spacing:3px;color:${B3}}.cv b{display:block;font:700 23px/1.25 Inter;color:${N};margin-top:3px}
.stub h2{font-size:50px}.stub p{font-size:23px}.bars{height:140px;width:100px}`,
body:`<div class="ph z"><svg width="840" height="470">${arc(-40,400,520,80,SKY,.6)}${arc(380,500,900,170,L,.7)}<circle cx="900" cy="170" r="7" fill="${L}"/></svg><img src="${PH}"><span class="tag">FORBES AFRICA 30 UNDER 30</span><span class="tag2">CONVIDADO CONFIRMADO</span></div>
<h1 class="z">ANTÓNIO DE PINA</h1>
<div class="cv z">${CRED.map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join('')}</div>`,
stub:`<div><h2>4 JAN 2027 · PRAIA</h2><p>Da diáspora nos EUA para África:<br>fundador da Cabo Verde Basketball League</p></div>`})]);

// B · PÁGINA DE PASSAPORTE
let gl='';for(let i=0;i<26;i++){let p=[];for(let x=-20;x<=1000;x+=10)p.push(`${x},${(30+i*30+12*Math.sin(x/60+i*.5)).toFixed(1)}`);gl+=`<polyline points="${p.join(' ')}" fill="none" stroke="${B3}" stroke-width="1.1" opacity=".09"/>`}
P.push(['B-passaporte',`<html><head><meta charset="utf-8"><style>*{margin:0;box-sizing:border-box}
body{width:1080px;height:1350px;position:relative;overflow:hidden;font-family:Inter;background:radial-gradient(1100px 900px at 85% 0%,#0A3A9E,${N} 55%,#011B57)}
.g{position:absolute;inset:0;background:${noise(.16,.85)};mix-blend-mode:overlay;z-index:30}
.top{position:absolute;left:64px;right:64px;top:64px;display:flex;justify-content:space-between;align-items:center}.top svg{height:96px;width:auto}
.top b{font:800 22px Inter;letter-spacing:6px;color:${L};text-align:right}.top b i{display:block;font:400 19px Inter;letter-spacing:1px;color:${SKY}}
.pp{position:absolute;left:60px;top:230px;width:960px;height:900px;transform:rotate(-2deg);border-radius:26px;background:${CR};overflow:hidden;box-shadow:0 40px 80px rgba(0,8,40,.55)}
.pp:before{content:'';position:absolute;inset:0;background:${noise(.10,.65)};mix-blend-mode:multiply;z-index:3}
.pp>svg.gl{position:absolute;inset:0}
.hd{position:relative;display:flex;justify-content:space-between;padding:34px 44px 0;font:800 18px Inter;letter-spacing:5px;color:${B3}}
.ph{position:absolute;left:44px;top:100px;width:330px;height:420px;border-radius:12px;overflow:hidden;background:linear-gradient(180deg,${SKY},${B3})}
.ph img{position:absolute;left:50%;top:10px;width:700px;transform:translateX(-50%)}
.fd{position:absolute;left:410px;right:40px;top:100px;display:grid;gap:22px}
.fd small{display:block;font:700 14px Inter;letter-spacing:3px;color:${B3}}.fd b{display:block;font:400 54px/1 Anton;color:${N};margin-top:4px}.fd span{display:block;font:700 23px/1.3 Inter;color:${N};margin-top:4px}
.vz{position:absolute;left:44px;right:44px;top:560px}.vz>small{font:700 14px Inter;letter-spacing:3px;color:${B3}}.vs{display:flex;gap:20px;margin-top:14px}.v{flex:1;border:4px solid;border-radius:12px;padding:12px 8px;text-align:center;opacity:.88}.v i{display:block;font:800 13px Inter;letter-spacing:2px;font-style:normal}.v b{display:block;font:400 34px/1.1 Anton;margin:4px 0}
.mrz{position:absolute;left:0;right:0;bottom:0;height:150px;background:rgba(1,39,118,.06);padding:28px 44px;font:600 29px/1.5 'Courier New',monospace;letter-spacing:4px;color:${N};white-space:nowrap;overflow:hidden}
.pp .stamp{position:absolute;left:240px;top:330px;width:210px;height:210px;transform:rotate(-14deg);opacity:.9;z-index:4}
.foot{position:absolute;left:64px;right:64px;bottom:70px;display:flex;justify-content:space-between;align-items:flex-end}
.foot h2{font:400 64px/1 Anton;color:${CR}}.foot h2 em{font-style:normal;color:${L}}.foot p{font:800 20px Inter;letter-spacing:5px;color:${SKY};text-align:right}
</style></head><body><svg width="1080" height="1350" style="position:absolute">${arc(-60,300,700,40,SKY,.5)}${arc(200,1420,1140,700,SKY,.4)}</svg>
<div class="top">${LG('logo-aviao-horizontal-sobre-escuro.svg')}<b>CONVIDADO CONFIRMADO<i>Guest · Invité</i></b></div>
<div class="pp"><svg class="gl" width="960" height="900">${gl}</svg><div class="hd"><span>PASSAPORTE · DIÁSPORA</span><span>Nº CD 2027 · 001</span></div>
<div class="ph"><img src="${PH}"></div>
<div class="fd"><div><small>APELIDO · SURNAME</small><b>DE PINA</b></div><div><small>NOME · GIVEN NAME</small><b>ANTÓNIO</b></div>
<div><small>PROFISSÃO · OCCUPATION</small><span>Empreendedor · CEO da Scoutz</span></div><div><small>ORIGEM · RESIDÊNCIA</small><span>Cabo Verde · EUA</span></div></div>
<div class="vz"><small>VISTOS · CONQUISTAS</small><div class="vs">${[['FORBES AFRICA','30 UNDER 30','2021 · CAPA'],['DOLPHINS BC','DONO','BOTSUANA'],['MIPAD 100','INFLUENTE','2024'],['CV BASKETBALL','FUNDADOR','LEAGUE']].map(([a,b,c],i)=>`<div class="v" style="transform:rotate(${[-6,4,-3,7][i]}deg);border-color:${[B3,N,B3,N][i]};color:${[B3,N,B3,N][i]}"><i>${a}</i><b>${b}</b><i>${c}</i></div>`).join('')}</div></div>
${stamp({ring:'ENTRADA · CONECTA DIÁSPORA · 2027 ·',big:'PRAIA',mid:'04·01·27',low:'CONVIDADO'})}
<div class="mrz">P&lt;CPVDE&lt;PINA&lt;&lt;ANTONIO&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;<br>CD2027&lt;04JAN27&lt;PRAIA&lt;&lt;CONECTA&lt;DIASPORA&lt;&lt;</div></div>
<div class="foot"><h2>DA DIÁSPORA<br><em>PARA A PRAIA.</em></h2><p>4 JAN 2027<br>CIDADE DA PRAIA</p></div><div class="g"></div></body></html>`]);

// C · PAINEL DE CHEGADAS
P.push(['C-chegadas',`<html><head><meta charset="utf-8"><style>*{margin:0;box-sizing:border-box}${FLAP}
body{width:1080px;height:1350px;position:relative;overflow:hidden;font-family:Inter;background:radial-gradient(900px 700px at 50% 25%,#0E3CA8,${N} 55%,#010E3A)}
.g{position:absolute;inset:0;background:${noise(.16,.85)};mix-blend-mode:overlay;z-index:30}
.top{position:absolute;left:64px;right:64px;top:60px;display:flex;justify-content:space-between;align-items:center;z-index:5}.top svg{height:92px;width:auto}
.top b{font:800 22px Inter;letter-spacing:6px;color:${L}}
.ph{position:absolute;left:50%;top:120px;width:860px;transform:translateX(-50%);-webkit-mask-image:linear-gradient(180deg,#000 62%,transparent 86%);mask-image:linear-gradient(180deg,#000 62%,transparent 86%)}
.bd{position:absolute;left:44px;right:44px;top:560px;bottom:130px;border-radius:26px;background:linear-gradient(180deg,rgba(6,24,90,.94),rgba(2,12,51,.97));border:3px solid #18337A;padding:30px 40px;z-index:4}
.bd .hh{display:flex;justify-content:space-between;align-items:center;font:800 17px Inter;letter-spacing:6px;color:${SKY};border-bottom:2px solid #16306F;padding-bottom:16px}
.bd .hh em{font-style:normal;color:${L}}
.nm{margin-top:18px;display:flex;gap:30px}.nm .flap b{height:84px;padding:0 8px}.nm .flap b s{font-size:62px}.nm .flap{gap:6px}.nm .flap i{width:18px}
.ls{margin-top:14px}.li{display:grid;grid-template-columns:90px 1fr 150px;align-items:center;padding:11px 0;border-top:2px solid #16306F}.li span{font:400 28px Anton;color:${SKY}}.li b{font:400 30px Anton;color:${CR};letter-spacing:.5px}.li em{justify-self:end;font:800 14px Inter;font-style:normal;letter-spacing:3px;color:${N};background:${L};padding:6px 10px;border-radius:5px}
.rw{display:grid;grid-template-columns:1fr 1fr 1fr 1.25fr;gap:14px;margin-top:22px;padding-top:18px;border-top:2px solid #16306F}
.rw small{display:block;font:800 13px Inter;letter-spacing:4px;color:${SKY}}.rw b{display:block;font:400 34px Anton;color:${CR};margin-top:4px}
.rw .st{align-self:end;justify-self:end;background:${L};color:${N};font:800 17px Inter;letter-spacing:4px;padding:10px 14px;border-radius:6px}
.foot{position:absolute;left:64px;right:64px;bottom:58px;display:flex;justify-content:space-between;align-items:center;font:700 24px Inter;color:${CR}}.foot span{font:800 20px Inter;letter-spacing:5px;color:${SKY}}
</style></head><body><svg width="1080" height="1350" style="position:absolute">${arc(-60,500,600,120,SKY,.5)}${arc(560,700,1140,260,L,.7)}<circle cx="1140" cy="260" r="7" fill="${L}"/></svg>
<div class="top">${LG('logo-aviao-horizontal-sobre-escuro.svg')}<b>CHEGADAS · ARRIVALS</b></div>
<img class="ph" src="${PH}">
<div class="bd"><div class="hh"><span>VOO CD 2027 · CONVIDADO</span><em>● A BORDO</em></div>
<div class="nm">${flap('ANTÓNIO')}${flap('DE PINA','lime')}</div>
<div class="ls">${[['2021','FORBES AFRICA 30 UNDER 30','CAPA'],['CEO','SCOUTZ · SPORTS TECH','FUNDADOR'],['BOT','DOLPHINS BASKETBALL CLUB','DONO'],['CV','CABO VERDE BASKETBALL LEAGUE','FUNDADOR'],['2024','MIPAD 100 · AFRODESCENDENTES','INFLUENTE']].map(([a,b,c])=>`<div class="li"><span>${a}</span><b>${b}</b><em>${c}</em></div>`).join('')}</div>
<div class="rw"><div><small>ORIGEM</small><b>EUA</b></div><div><small>DESTINO</small><b>PRAIA</b></div><div><small>DATA</small><b>04 JAN</b></div><span class="st">CONFIRMADO</span></div></div>
<div class="foot">Empreendedor da diáspora · EUA ↔ África<span>4 JAN 2027 · PRAIA</span></div><div class="g"></div></body></html>`]);

(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350}});
for(const [n,h] of P){await p.setContent(h);await p.waitForTimeout(500);await p.screenshot({path:`${out}/05-convidado-${n}.png`});}
await b.close();
require('child_process').execSync(`python3 -c "
from PIL import Image
ims=[Image.open('${out}/05-convidado-'+n+'.png').convert('RGB').resize((540,675)) for n in ['A-cartao','B-passaporte','C-chegadas']]
s=Image.new('RGB',(540*3+40,675),'white')
for i,im in enumerate(ims): s.paste(im,(i*560,0))
s.save('${out}/comparar.jpg',quality=88)"`);})();
