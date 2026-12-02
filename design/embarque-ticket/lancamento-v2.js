const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const A=p=>path.resolve(__dirname,'../../materiais/00-logo',p);
const logo=fs.readFileSync(A('aviao/logo-aviao-horizontal-sobre-claro.svg'),'utf8').replace('<svg ','<svg class="logo" ');
const sym=fs.readFileSync(A('aviao/simbolo-aviao-claro-transparente.svg'),'utf8').replace('<svg ','<svg class="sym" ');
const qr='data:image/png;base64,'+fs.readFileSync(A('qr-inscricao.png')).toString('base64');
const N='#012776',L='#ECFA4D',CR='#FCF5E2',B3='#1E56C8',SKY='#6E98E8',TX='#0B1B4D';
const noise=(o,f)=>`url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${f}' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(#n)' opacity='${o}'/></svg>`)}")`;
const wm=fs.readFileSync(A('aviao/simbolo-aviao-claro-transparente.svg'),'utf8').replace(/fill="#[0-9A-F]+"/g,'fill="#1E56C8"').replace('<svg ','<svg class="wm" ');
let guil='';for(let i=0;i<14;i++){let p=[];for(let x=-20;x<=980;x+=10)p.push(`${x},${(40+i*13+9*Math.sin(x/70+i*.45)).toFixed(1)}`);guil+=`<polyline points="${p.join(' ')}" fill="none" stroke="#1E56C8" stroke-width="1.2" opacity=".10"/>`}
const guilSvg=`<svg class="guil" width="952" height="240">${guil}</svg>`;
let arcs='';const arc=(x0,y0,x1,y1,c,o,w=3)=>`<path d="M${x0},${y0} Q${(x0+x1)/2},${Math.min(y0,y1)-260} ${x1},${y1}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="2 14" stroke-linecap="round" opacity="${o}"/>`;
arcs+=arc(-60,300,700,40,'#6E98E8',.55)+arc(200,1420,1140,700,'#6E98E8',.45)+arc(-80,1100,560,1380,'#6E98E8',.35)+arc(760,60,1160,420,'#ECFA4D',.6);
const bgSvg=`<svg class="bgart" width="1080" height="1350">${arcs}<circle cx="700" cy="40" r="7" fill="#ECFA4D"/><circle cx="1140" cy="700" r="7" fill="#ECFA4D"/></svg>`;
let bars='';{let x=0;const ws=[3,1,2,1,4,1,1,3,2,1,1,2,3,1,2,4,1,1,2,1,3,1,2,2,1,4,1,2,1,3,1,1,2,3];for(const [i,w] of ws.entries()){if(i%2==0)bars+=`<rect x="${x}" y="0" width="${w*3}" height="200" fill="#012776"/>`;x+=w*3+3;}}
const barSvg=`<svg class="bars" width="130" height="200" viewBox="0 0 190 200" preserveAspectRatio="none">${bars}</svg>`;
const html=`<html><head><style>
*{margin:0;box-sizing:border-box}
body{width:1080px;height:1350px;background:radial-gradient(1200px 900px at 85% 0%,#0A3A9E 0%,${N} 55%,#011B57 100%);font-family:Inter;position:relative;overflow:hidden}
.grain{position:absolute;inset:0;background:${noise(.16,.85)};mix-blend-mode:overlay;z-index:9;pointer-events:none}
.bgart{position:absolute;left:0;top:0}
.back{position:absolute;left:92px;top:92px;width:952px;height:1190px;border-radius:30px;background:#1E56C8;transform:rotate(3.2deg);box-shadow:0 30px 60px rgba(0,0,0,.35)}
.back:after{content:'';position:absolute;left:0;right:0;bottom:0;height:280px;background:#6E98E8;border-radius:0 0 30px 30px;opacity:.6}
.wm{position:absolute;right:-60px;top:330px;width:520px;height:auto;opacity:.06}
.guil{position:absolute;left:0;top:560px}
.paper{position:absolute;inset:0;background:${noise(.10,.65)};mix-blend-mode:multiply;pointer-events:none;z-index:4}
.bars{position:absolute;right:56px;top:50%;transform:translateY(-50%);opacity:.9}
.card{position:absolute;left:64px;top:70px;width:952px;height:1210px;background:${CR};border-radius:30px;overflow:hidden;transform:rotate(-1.6deg);box-shadow:0 40px 80px rgba(0,8,40,.55),0 6px 16px rgba(0,8,40,.35)}
.head,.pill,.route,.date,.grid{position:relative;z-index:5}
.head{display:flex;justify-content:space-between;align-items:center;padding:44px 56px 0}
.logo{height:108px;width:auto}
.bp{text-align:right;color:${N}}
.bp b{display:block;font:800 22px Inter;letter-spacing:6px}
.bp i{font:400 21px Inter;color:${B3}}
.pill{margin:34px 56px 0;display:inline-block;background:${N};color:${L};font:800 21px Inter;letter-spacing:6px;padding:12px 22px;border-radius:8px}
.route{display:flex;align-items:center;padding:34px 56px 0;gap:20px}
.pt{flex:0 0 auto}
.pt small{display:block;font:700 17px Inter;letter-spacing:4px;color:${B3}}
.pt .code{font:400 150px/1 Anton;color:${N};letter-spacing:2px}
.pt span{display:block;font:500 20px Inter;color:${TX};margin-top:4px}
.r{text-align:right}
.mid{flex:1;position:relative;height:150px;display:flex;align-items:center;justify-content:center}
.mid{gap:14px}.mid i{flex:1;border-top:4px dashed ${SKY};opacity:.9}
.sym{position:relative;width:96px;height:auto}
.date{padding:26px 56px 0;font:400 132px/1 Anton;color:${N}}
.date em{font-style:normal;color:${B3}}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:26px 20px;padding:36px 56px 0}
.f small{display:block;font:700 15px Inter;letter-spacing:3px;color:${B3};margin-bottom:6px}
.f b{font:800 27px/1.2 Inter;color:${N}}
.perf{position:absolute;left:0;right:0;top:930px;height:0;border-top:4px dashed rgba(1,39,118,.45);z-index:2}
.notch{position:absolute;z-index:3;top:902px;width:60px;height:60px;border-radius:50%;background:${N}}
.stub{z-index:5;position:absolute;padding-right:200px!important;left:0;right:0;top:932px;bottom:0;background:${L};display:flex;align-items:center;padding:0 56px;gap:40px}
.stub img{width:200px;height:200px;background:#fff;padding:12px;border-radius:14px}
.stub h2{font:400 58px/1 Anton;color:${N}}
.stub p{font:700 26px/1.35 Inter;color:${N};margin-top:12px}
.stub p i{font-weight:400;font-size:21px;color:${TX}}
</style></head><body>${bgSvg}<div class="back"></div><div class="card">${wm}${guilSvg}<div class="paper"></div>
<div class="head">${logo}<div class="bp"><b>CARTÃO DE EMBARQUE</b><i>Boarding pass · Carte d’embarquement</i></div></div>
<div class="pill">INSCRIÇÕES ABERTAS</div>
<div class="route"><div class="pt"><small>DE · FROM</small><div class="code">DSP</div><span>Diáspora · onde estiveres</span></div>
<div class="mid"><i></i>${sym}<i></i></div>
<div class="pt r"><small>PARA · TO</small><div class="code">RAI</div><span>Cidade da Praia · Cabo Verde</span></div></div>
<div class="date">4 JAN <em>2027</em></div>
<div class="grid">
<div class="f"><small>PASSAGEIRO</small><b>Tu</b></div>
<div class="f"><small>VOO</small><b>CD 2027</b></div>
<div class="f"><small>DESTINO</small><b>Cidade da Praia</b></div>
<div class="f"><small>CLASSE</small><b>Investimento<br>& networking</b></div>
<div class="f"><small>TARIFA</small><b>Entrada gratuita</b></div>
<div class="f"><small>LUGARES</small><b>Limitados</b></div>
</div>
<div class="notch" style="left:-30px"></div><div class="notch" style="right:-30px"></div><div class="perf"></div>
<div class="stub"><img src="${qr}"><div><h2>FAZ O TEU CHECK-IN</h2><p>Inscrição pelo link na bio<br><i>Registration open · Inscriptions ouvertes</i></p></div>${barSvg}</div>
</div><div class="grain"></div></body></html>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350}});await p.setContent(html);await p.waitForTimeout(300);
await p.screenshot({path:path.join(__dirname,'01-lancamento-embarque-v2.png')});await b.close();})();
