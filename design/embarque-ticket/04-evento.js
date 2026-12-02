// Post do evento (anúncio) — linha embarque: título + 2027 split-flap + portões + bilhete com data
const fs=require('fs');const path=require('path');const {chromium}=require('playwright');
const A=p=>path.resolve(__dirname,'../../materiais/00-logo',p);const rd=p=>fs.readFileSync(A(p),'utf8');
const N='#012776',L='#ECFA4D',CR='#FCF5E2',B3='#1E56C8',SKY='#6E98E8',TX='#0B1B4D',MUT='#B9C7E6';
const big=rd('aviao/simbolo-aviao-escuro-transparente.svg').replace('<svg ','<svg class="big" ');
const symT=rd('aviao/simbolo-aviao-claro-transparente.svg').replace('<svg ','<svg class="st" ');
const noise=(o,f)=>`url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${f}' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(#n)' opacity='${o}'/></svg>`)}")`;
const flap=s=>`<div class="flap">${[...s].map(c=>`<b>${c}</b>`).join('')}</div>`;
const arcs=1;const arc=(x0,y0,x1,y1,c,o,h=260)=>`<path d="M${x0},${y0} Q${(x0+x1)/2},${Math.min(y0,y1)-h} ${x1},${y1}" fill="none" stroke="${c}" stroke-width="3" stroke-dasharray="2 14" stroke-linecap="round" opacity="${o}"/>`;
function page(v){return `<html><head><style>
*{margin:0;box-sizing:border-box}
body{width:1080px;height:1350px;position:relative;overflow:hidden;font-family:Inter;
background:${v.grad?`linear-gradient(in oklab 160deg,#011B57 0%,${N} 35%,#0E3E8E 62%,#4F8F8A 82%,#B9DA6A 100%)`:`radial-gradient(1100px 900px at 85% 10%,#0A3A9E 0%,${N} 55%,#011B57 100%)`}}
.grain{position:absolute;inset:0;background:${noise(.16,.85)};mix-blend-mode:overlay;z-index:20}
.art{position:absolute;inset:0;z-index:1}
.big{position:absolute;z-index:2;width:1050px;height:auto;right:-430px;top:430px;transform:rotate(-8deg);opacity:${v.grad?.18:1}}
.c{position:relative;z-index:5;padding:70px 72px 0}
.top{display:flex;justify-content:space-between;font:800 19px Inter;letter-spacing:6px;color:${MUT}}.top b{color:${L}}
h1{margin-top:34px;font:400 182px/1.07 Anton;color:${CR};letter-spacing:1px}h1 em{display:block;font-style:normal;color:${L}}
.flap{display:flex;gap:8px;margin-top:22px}
.flap b{position:relative;display:flex;align-items:center;justify-content:center;font:400 84px/1 Anton;color:${CR};background:linear-gradient(180deg,#0F2D80 0%,#0B2470 49.6%,#04154A 50%,#0A2063 100%);border-radius:8px;width:72px;height:104px;box-shadow:0 8px 18px rgba(0,0,0,.35)}
.flap b:after{content:'';position:absolute;left:0;right:0;top:50%;height:2px;background:#011040}
h2{margin-top:40px;font:800 44px/1.15 Inter;color:${CR}}
.sub{margin-top:12px;font:400 29px/1.35 Inter;color:${MUT};}
.tags{margin-top:30px;font:800 21px Inter;letter-spacing:5px;color:${L}}
.gates{margin-top:38px;display:flex;flex-direction:column;gap:16px}
.g{display:flex;gap:20px;align-items:center}
.g i{font-style:normal;flex:none;font:800 15px/1.2 Inter;letter-spacing:3px;color:${N};background:${L};padding:10px 12px;border-radius:6px;text-align:center;width:118px;white-space:nowrap}
.g span{font:500 27px/1.3 Inter;color:${CR}}
.tk{position:absolute;z-index:6;left:56px;right:56px;bottom:62px;height:220px;display:flex;border-radius:24px;overflow:hidden;transform:rotate(-1.2deg);box-shadow:0 30px 60px rgba(0,8,40,.5)}
.tk .m{flex:1;background:${CR};display:flex;align-items:center;gap:22px;padding:0 40px;position:relative}
.tk .m:before{content:'';position:absolute;inset:0;background:${noise(.10,.65)};mix-blend-mode:multiply}
.pt{position:relative}.pt small{display:block;font:800 14px Inter;letter-spacing:4px;color:${B3}}.pt b{display:block;font:400 92px/1 Anton;color:${N}}.pt span{font:600 18px Inter;color:${TX}}
.r{text-align:right}
.mid{flex:1;display:flex;align-items:center;gap:10px;position:relative}.mid i{flex:1;border-top:3px dashed ${SKY}}
.st{width:96px;height:auto}
.tk .s{width:300px;white-space:nowrap;background:${L};border-left:4px dashed rgba(1,39,118,.45);display:flex;flex-direction:column;justify-content:center;padding:0 30px;position:relative}
.tk .s small{font:800 14px Inter;letter-spacing:4px;color:${N}}.tk .s b{font:400 84px/1 Anton;margin:4px 0;color:${N}}.tk .s span{font:800 22px Inter;letter-spacing:4px;color:${N}}
.n{position:absolute;z-index:7;width:44px;height:44px;border-radius:50%;background:${v.grad?'#4a7f8f':N}}
</style></head><body>
<svg class="art" width="1080" height="1350">${arc(-60,300,640,60,SKY,.5)+arc(560,1350,1160,620,SKY,.4,300)+arc(700,70,1140,380,L,.6,200)}<circle cx="640" cy="60" r="7" fill="${L}"/></svg>
${v.big?big:''}
<div class="c">
<div class="top"><span>PARTIDAS · DEPARTURES</span><b>VOO CD 2027</b></div>
<h1>CONECTA<em>DIÁSPORA</em></h1>
${flap('2027')}
<h2>Encontro de Jovens Cabo-verdianos</h2>
<p class="sub">Da diáspora a Cabo Verde. Ideias que nos ligam.</p>
<div class="tags">EMPREENDEDORISMO · PARTILHA · CONEXÕES</div>
<div class="gates"><div class="g"><i>PORTA A</i><span>Experiências de quem regressou e empreendeu</span></div>
<div class="g"><i>PORTA B</i><span>Conversa com entidades de apoio ao empreendedorismo</span></div></div>
</div>
<div class="tk"><div class="m"><div class="pt"><small>DE · FROM</small><b>DSP</b><span>Diáspora</span></div><div class="mid"><i></i>${symT}<i></i></div><div class="pt r"><small>PARA · TO</small><b>RAI</b><span>Cidade da Praia</span></div></div>
<div class="s"><small>DATA · DATE</small><b>4 JAN</b><span>2027</span></div></div>
<div class="grain"></div></body></html>`}
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350}});
for(const [n,v] of [['A',{}],['B-degrade',{grad:1}]]){await p.setContent(page(v));await p.waitForTimeout(400);await p.screenshot({path:path.join(__dirname,`04-evento/04-evento-${n}.png`)});}
await b.close();})();
