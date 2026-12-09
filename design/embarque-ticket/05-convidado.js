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

// A · CARTÃO DE EMBARQUE com foto
P.push(['A-cartao',page({perfTop:1000,stampTxt:{ring:'CONVIDADO · CONECTA DIÁSPORA · 2027 ·',big:'PRAIA',mid:'04·01·27',low:'CONFIRMADO'},stampPos:{r:34,t:770},guilTop:760,wmTop:700,
css:`.ph{position:relative;margin:26px 56px 0;height:500px;border-radius:22px;overflow:hidden;background:radial-gradient(600px 420px at 70% 20%,${B3},${N} 75%)}
.ph svg{position:absolute;inset:0}.ph img{position:absolute;left:50%;top:18px;width:820px;transform:translateX(-50%)}
.ph .tag{position:absolute;left:24px;top:22px;background:${L};color:${N};font:800 19px Inter;letter-spacing:5px;padding:10px 16px;border-radius:7px}
h1{padding:26px 56px 0;font:400 104px/1 Anton;color:${N}}
.fl{display:grid;grid-template-columns:.7fr 1fr 1.2fr;gap:20px;padding:24px 250px 0 56px}
.stub h2{font-size:52px}.stub p{font-size:24px}.bars{height:150px;width:110px}`,
body:`<div class="ph z"><svg width="840" height="500">${arc(-40,420,520,80,SKY,.6)}${arc(380,520,900,180,L,.7)}<circle cx="900" cy="180" r="7" fill="${L}"/></svg><img src="${PH}"><span class="tag">CONVIDADO CONFIRMADO</span></div>
<h1 class="z">ANTÓNIO DE PINA</h1>
<div class="fl z"><div class="f"><small>DE · FROM</small><b>EUA</b></div><div class="f"><small>PARA · TO</small><b>Cabo Verde</b></div><div class="f"><small>CLASSE</small><b>Quem já investiu</b></div></div>`,
stub:`<div><h2>4 JAN 2027 · PRAIA</h2><p>Fundador da Scoutz e da<br>Cabo Verde Basketball League</p></div>`})]);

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
.bio{position:absolute;left:44px;right:44px;top:600px;font:500 24px/1.45 Inter;color:${TX}}.bio b{color:${N}}
.mrz{position:absolute;left:0;right:0;bottom:0;height:150px;background:rgba(1,39,118,.06);padding:28px 44px;font:600 29px/1.5 'Courier New',monospace;letter-spacing:4px;color:${N};white-space:nowrap;overflow:hidden}
.pp .stamp{position:absolute;left:250px;top:370px;width:220px;height:220px;transform:rotate(-14deg);opacity:.9;z-index:4}
.foot{position:absolute;left:64px;right:64px;bottom:70px;display:flex;justify-content:space-between;align-items:flex-end}
.foot h2{font:400 64px/1 Anton;color:${CR}}.foot h2 em{font-style:normal;color:${L}}.foot p{font:800 20px Inter;letter-spacing:5px;color:${SKY};text-align:right}
</style></head><body><svg width="1080" height="1350" style="position:absolute">${arc(-60,300,700,40,SKY,.5)}${arc(200,1420,1140,700,SKY,.4)}</svg>
<div class="top">${LG('logo-aviao-horizontal-sobre-escuro.svg')}<b>CONVIDADO CONFIRMADO<i>Guest · Invité</i></b></div>
<div class="pp"><svg class="gl" width="960" height="900">${gl}</svg><div class="hd"><span>PASSAPORTE · DIÁSPORA</span><span>Nº CD 2027 · 001</span></div>
<div class="ph"><img src="${PH}"></div>
<div class="fd"><div><small>APELIDO · SURNAME</small><b>DE PINA</b></div><div><small>NOME · GIVEN NAME</small><b>ANTÓNIO</b></div>
<div><small>RESIDÊNCIA · RESIDENCE</small><span>Estados Unidos</span></div><div><small>ORIGEM · ORIGIN</small><span>Cabo Verde</span></div></div>
<div class="bio">Ex-jogador profissional na Europa. Fundou a <b>Scoutz</b> e a <b>Cabo Verde Basketball League</b>, a primeira liga profissional de basquetebol do país.</div>
${stamp({ring:'ENTRADA · CONECTA DIÁSPORA · 2027 ·',big:'PRAIA',mid:'04·01·27',low:'CONVIDADO'})}
<div class="mrz">P&lt;CPVDE&lt;PINA&lt;&lt;ANTONIO&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;<br>CD2027&lt;04JAN27&lt;PRAIA&lt;&lt;CONECTA&lt;DIASPORA&lt;&lt;</div></div>
<div class="foot"><h2>DA DIÁSPORA<br><em>PARA A PRAIA.</em></h2><p>4 JAN 2027<br>CIDADE DA PRAIA</p></div><div class="g"></div></body></html>`]);

// C · PAINEL DE CHEGADAS
P.push(['C-chegadas',`<html><head><meta charset="utf-8"><style>*{margin:0;box-sizing:border-box}${FLAP}
body{width:1080px;height:1350px;position:relative;overflow:hidden;font-family:Inter;background:radial-gradient(900px 700px at 50% 25%,#0E3CA8,${N} 55%,#010E3A)}
.g{position:absolute;inset:0;background:${noise(.16,.85)};mix-blend-mode:overlay;z-index:30}
.top{position:absolute;left:64px;right:64px;top:60px;display:flex;justify-content:space-between;align-items:center;z-index:5}.top svg{height:92px;width:auto}
.top b{font:800 22px Inter;letter-spacing:6px;color:${L}}
.ph{position:absolute;left:50%;top:150px;width:1150px;transform:translateX(-50%);-webkit-mask-image:linear-gradient(180deg,#000 62%,transparent 86%);mask-image:linear-gradient(180deg,#000 62%,transparent 86%)}
.bd{position:absolute;left:44px;right:44px;top:780px;bottom:150px;border-radius:26px;background:linear-gradient(180deg,rgba(6,24,90,.94),rgba(2,12,51,.97));border:3px solid #18337A;padding:30px 40px;z-index:4}
.bd .hh{display:flex;justify-content:space-between;align-items:center;font:800 17px Inter;letter-spacing:6px;color:${SKY};border-bottom:2px solid #16306F;padding-bottom:16px}
.bd .hh em{font-style:normal;color:${L}}
.nm{margin-top:22px;display:grid;gap:12px}.nm .flap b{height:96px}.nm .flap b s{font-size:72px}
.rw{display:grid;grid-template-columns:1fr 1fr 1fr 1.25fr;gap:14px;margin-top:22px;padding-top:18px;border-top:2px solid #16306F}
.rw small{display:block;font:800 13px Inter;letter-spacing:4px;color:${SKY}}.rw b{display:block;font:400 34px Anton;color:${CR};margin-top:4px}
.rw .st{align-self:end;justify-self:end;background:${L};color:${N};font:800 17px Inter;letter-spacing:4px;padding:10px 14px;border-radius:6px}
.foot{position:absolute;left:64px;right:64px;bottom:58px;display:flex;justify-content:space-between;align-items:center;font:700 24px Inter;color:${CR}}.foot span{font:800 20px Inter;letter-spacing:5px;color:${SKY}}
</style></head><body><svg width="1080" height="1350" style="position:absolute">${arc(-60,500,600,120,SKY,.5)}${arc(560,700,1140,260,L,.7)}<circle cx="1140" cy="260" r="7" fill="${L}"/></svg>
<div class="top">${LG('logo-aviao-horizontal-sobre-escuro.svg')}<b>CHEGADAS · ARRIVALS</b></div>
<img class="ph" src="${PH}">
<div class="bd"><div class="hh"><span>VOO CD 2027 · CONVIDADO</span><em>● A BORDO</em></div>
<div class="nm">${flap('ANTÓNIO')}${flap('DE PINA','lime')}</div>
<div class="rw"><div><small>ORIGEM</small><b>EUA</b></div><div><small>DESTINO</small><b>PRAIA</b></div><div><small>DATA</small><b>04 JAN</b></div><span class="st">CONFIRMADO</span></div></div>
<div class="foot">Fundador da Cabo Verde Basketball League<span>4 JAN 2027</span></div><div class="g"></div></body></html>`]);

(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350}});
for(const [n,h] of P){await p.setContent(h);await p.waitForTimeout(500);await p.screenshot({path:`${out}/05-convidado-${n}.png`});}
await b.close();
require('child_process').execSync(`python3 -c "
from PIL import Image
ims=[Image.open('${out}/05-convidado-'+n+'.png').convert('RGB').resize((540,675)) for n in ['A-cartao','B-passaporte','C-chegadas']]
s=Image.new('RGB',(540*3+40,675),'white')
for i,im in enumerate(ims): s.paste(im,(i*560,0))
s.save('${out}/comparar.jpg',quality=88)"`);})();
