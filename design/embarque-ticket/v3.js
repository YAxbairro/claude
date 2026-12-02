const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const A=p=>path.resolve(__dirname,'../../materiais/00-logo',p);
const rd=p=>fs.readFileSync(A(p),'utf8');
const logoC=rd('aviao/logo-aviao-horizontal-sobre-claro.svg').replace('<svg ','<svg class="logo" ');
const logoE=rd('aviao/logo-aviao-horizontal-sobre-escuro.svg').replace('<svg ','<svg class="logo" ');
const sym=rd('aviao/simbolo-aviao-claro-transparente.svg').replace('<svg ','<svg class="sym" ');
const symN=rd('aviao/simbolo-aviao-claro-transparente.svg').replace(/fill="#[0-9A-F]+"/g,'fill="#012776"').replace('<svg ','<svg class="hsym" ');
const wm=rd('aviao/simbolo-aviao-claro-transparente.svg').replace(/fill="#[0-9A-F]+"/g,'fill="#1E56C8"').replace('<svg ','<svg class="wm" ');
const qr='data:image/png;base64,'+fs.readFileSync(A('qr-inscricao.png')).toString('base64');
const foto='data:image/png;base64,'+fs.readFileSync(path.join(__dirname,'img/janela-ia.png')).toString('base64');
const N='#012776',L='#ECFA4D',CR='#FCF5E2',B3='#1E56C8',SKY='#6E98E8',TX='#0B1B4D';
const noise=(o,f)=>`url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${f}' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(#n)' opacity='${o}'/></svg>`)}")`;
let guil='';for(let i=0;i<14;i++){let p=[];for(let x=-20;x<=980;x+=10)p.push(`${x},${(40+i*13+9*Math.sin(x/70+i*.45)).toFixed(1)}`);guil+=`<polyline points="${p.join(' ')}" fill="none" stroke="${B3}" stroke-width="1.2" opacity=".10"/>`}
const arc=(x0,y0,x1,y1,c,o,w=3)=>`<path d="M${x0},${y0} Q${(x0+x1)/2},${Math.min(y0,y1)-260} ${x1},${y1}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="2 14" stroke-linecap="round" opacity="${o}"/>`;
const bgSvg=`<svg class="bgart" width="1080" height="1350">${arc(-60,300,700,40,SKY,.55)+arc(200,1420,1140,700,SKY,.45)+arc(-80,1100,560,1380,SKY,.35)+arc(760,60,1160,420,L,.6)}<circle cx="700" cy="40" r="7" fill="${L}"/><circle cx="1140" cy="700" r="7" fill="${L}"/></svg>`;
let bars='';{let x=0;const ws=[3,1,2,1,4,1,1,3,2,1,1,2,3,1,2,4,1,1,2,1,3,1,2,2,1,4,1,2,1,3,1,1,2,3];for(const [i,w] of ws.entries()){if(i%2==0)bars+=`<rect x="${x}" y="0" width="${w*3}" height="200" fill="${N}"/>`;x+=w*3+3;}}
const barSvg=`<svg class="bars" width="130" height="200" viewBox="0 0 190 200" preserveAspectRatio="none">${bars}</svg>`;
// carimbo
const stamp=`<svg class="stamp" width="250" height="250" viewBox="-125 -125 250 250"><defs><path id="cp" d="M0,-92 A92,92 0 1 1 -0.1,-92"/><filter id="ink"><feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" result="t"/><feColorMatrix in="t" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.35" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter></defs>
<g filter="url(#ink)" fill="none" stroke="${B3}"><circle r="118" stroke-width="6"/><circle r="70" stroke-width="3"/>
<text font-family="Inter" font-weight="800" font-size="20" letter-spacing="5" fill="${B3}" stroke="none"><textPath href="#cp">CHECK-IN · CONECTA DIÁSPORA · 2027 ·</textPath></text>
<text y="-8" text-anchor="middle" font-family="Anton" font-size="44" fill="${B3}" stroke="none">PRAIA</text>
<text y="26" text-anchor="middle" font-family="Inter" font-weight="800" font-size="19" letter-spacing="3" fill="${B3}" stroke="none">04·01·27</text>
<text y="50" text-anchor="middle" font-family="Inter" font-weight="700" font-size="13" letter-spacing="3" fill="${B3}" stroke="none">ADMITIDO</text></g></svg>`;
function page(o){return `<html><head><style>
*{margin:0;box-sizing:border-box}
body{width:1080px;height:1350px;background:radial-gradient(1200px 900px at 85% 0%,#0A3A9E 0%,${N} 55%,#011B57 100%);font-family:Inter;position:relative;overflow:hidden}
.grain{position:absolute;inset:0;background:${noise(.16,.85)};mix-blend-mode:overlay;z-index:20;pointer-events:none}
.bgart{position:absolute;left:0;top:0}
.back{position:absolute;left:92px;top:92px;width:952px;height:1190px;border-radius:30px;background:${B3};transform:rotate(3.2deg);box-shadow:0 30px 60px rgba(0,0,0,.35)}
.back:after{content:'';position:absolute;left:0;right:0;bottom:0;height:280px;background:${SKY};border-radius:0 0 30px 30px;opacity:.6}
.card{position:absolute;left:64px;top:70px;width:952px;height:1210px;background:${CR};border-radius:30px;overflow:hidden;transform:rotate(-1.6deg);box-shadow:0 40px 80px rgba(0,8,40,.55),0 6px 16px rgba(0,8,40,.35)}
.wm{position:absolute;right:-60px;top:${o.photo?420:330}px;width:500px;height:auto;opacity:.06}
.guil{position:absolute;left:0;top:${o.photo?640:560}px}
.paper{position:absolute;inset:0;background:${noise(.10,.65)};mix-blend-mode:multiply;pointer-events:none;z-index:4}
.z{position:relative;z-index:5}
.photo{position:relative;height:300px;background:url(${foto}) center 40%/cover;z-index:5}
.photo:after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(1,27,87,.78) 0%,rgba(1,39,118,.25) 45%,rgba(1,39,118,.0) 70%,rgba(1,39,118,.35) 100%)}
.photo .head{position:absolute;left:0;right:0;top:0;z-index:2}
.photo .pill{position:absolute;left:56px;bottom:26px;margin:0;z-index:2;background:${L};color:${N}}
.head{display:flex;justify-content:space-between;align-items:center;padding:40px 56px 0}
.logo{height:${o.photo?96:108}px;width:auto}
.bp{text-align:right;color:${o.photo?CR:N}}
.bp b{display:block;font:800 22px Inter;letter-spacing:6px}
.bp i{font:400 21px Inter;color:${o.photo?'#C9D3E8':B3}}
.pill{margin:34px 56px 0;display:inline-block;background:${N};color:${L};font:800 21px Inter;letter-spacing:6px;padding:12px 22px;border-radius:8px}
.route{display:flex;align-items:center;padding:${o.photo?26:34}px 56px 0;gap:20px}
.pt small{display:block;font:700 17px Inter;letter-spacing:4px;color:${B3}}
.pt .code{font:400 ${o.photo?132:150}px/1 Anton;color:${N};letter-spacing:2px}
.pt span{display:block;font:500 20px Inter;color:${TX};margin-top:4px}
.r{text-align:right}
.mid{flex:1;display:flex;align-items:center;gap:14px;height:130px}.mid i{flex:1;border-top:4px dashed ${SKY}}
.sym{width:92px;height:auto}
.date{padding:${o.photo?18:26}px 56px 0;font:400 ${o.photo?112:132}px/1 Anton;color:${N}}
.date em{font-style:normal;color:${B3}}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:${o.photo?20:26}px 20px;padding:${o.photo?28:36}px 56px 0}
.f small{display:block;font:700 15px Inter;letter-spacing:3px;color:${B3};margin-bottom:6px}
.f b{font:800 ${o.photo?25:27}px/1.2 Inter;color:${N}}
.perf{position:absolute;left:0;right:0;top:930px;border-top:4px dashed rgba(1,39,118,.45);z-index:6}
.notch{position:absolute;z-index:7;top:902px;width:60px;height:60px;border-radius:50%;background:${N}}
.stub{position:absolute;left:0;right:0;top:932px;bottom:0;background:${L};display:flex;align-items:center;padding:0 200px 0 56px;gap:40px;z-index:5}
.stub img{width:200px;height:200px;background:#fff;padding:12px;border-radius:14px}
.stub h2{font:400 58px/1 Anton;color:${N}}
.stub p{font:700 26px/1.35 Inter;color:${N};margin-top:12px}.stub p i{font-weight:400;font-size:21px;color:${TX}}
.bars{position:absolute;right:56px;top:50%;transform:translateY(-50%)}
.stamp{position:absolute;z-index:8;width:205px;height:205px;right:60px;top:${o.photo?548:520}px;transform:rotate(-14deg);opacity:.85;mix-blend-mode:multiply}
.holo{position:absolute;z-index:9;width:118px;height:118px;border-radius:50%;right:${o.photo?70:300}px;top:${o.photo?205:120}px;background:conic-gradient(from 30deg,#ECFA4D,#9FF0D8,#6E98E8,#C9B6FF,#FCF5E2,#ECFA4D);box-shadow:0 6px 14px rgba(0,8,40,.35),inset 0 0 0 5px rgba(255,255,255,.55);display:flex;align-items:center;justify-content:center;transform:rotate(12deg)}
.holo:before{content:'';position:absolute;inset:0;border-radius:50%;background:repeating-linear-gradient(115deg,rgba(255,255,255,.0) 0 8px,rgba(255,255,255,.35) 8px 10px);mix-blend-mode:overlay}
.hsym{width:70px;height:auto;position:relative;opacity:.9}
</style></head><body>${bgSvg}<div class="back"></div><div class="card">${wm}<svg class="guil" width="952" height="240">${guil}</svg><div class="paper"></div>
${o.photo?`<div class="photo"><div class="head">${logoE}<div class="bp"><b>CARTÃO DE EMBARQUE</b><i>Boarding pass · Carte d’embarquement</i></div></div><div class="pill">INSCRIÇÕES ABERTAS</div></div>`
:`<div class="head z">${logoC}<div class="bp"><b>CARTÃO DE EMBARQUE</b><i>Boarding pass · Carte d’embarquement</i></div></div><div class="pill z">INSCRIÇÕES ABERTAS</div>`}
<div class="route z"><div class="pt"><small>DE · FROM</small><div class="code">DSP</div><span>Diáspora · onde estiveres</span></div><div class="mid"><i></i>${sym}<i></i></div><div class="pt r"><small>PARA · TO</small><div class="code">RAI</div><span>Cidade da Praia · Cabo Verde</span></div></div>
<div class="date z">4 JAN <em>2027</em></div>
<div class="grid z"><div class="f"><small>PASSAGEIRO</small><b>Tu</b></div><div class="f"><small>VOO</small><b>CD 2027</b></div><div class="f"><small>DESTINO</small><b>Cidade da Praia</b></div><div class="f"><small>CLASSE</small><b>Investimento<br>& networking</b></div><div class="f"><small>TARIFA</small><b>Entrada gratuita</b></div><div class="f"><small>LUGARES</small><b>Limitados</b></div></div>
${o.stamp?stamp:''}${o.stamp?`<div class="holo">${symN}</div>`:''}
<div class="notch" style="left:-30px"></div><div class="notch" style="right:-30px"></div><div class="perf"></div>
<div class="stub"><img src="${qr}"><div><h2>FAZ O TEU CHECK-IN</h2><p>Inscrição pelo link na bio<br><i>Registration open · Inscriptions ouvertes</i></p></div>${barSvg}</div>
</div><div class="grain"></div></body></html>`}
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350}});
for(const [n,o] of [['A-foto',{photo:1}],['B-carimbo',{stamp:1}],['C-foto-carimbo',{photo:1,stamp:1}]]){await p.setContent(page(o));await p.waitForTimeout(400);await p.screenshot({path:path.join(__dirname,`01-lancamento-v3-${n}.png`)});}
await b.close();})();
