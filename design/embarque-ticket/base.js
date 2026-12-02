// Moldura comum "cartão de embarque" (versão B aprovada: carimbo, sem holo)
const fs=require('fs');const path=require('path');
const A=p=>path.resolve(__dirname,'../../materiais/00-logo',p);
const rd=p=>fs.readFileSync(A(p),'utf8');
const C={N:'#012776',L:'#ECFA4D',CR:'#FCF5E2',B3:'#1E56C8',SKY:'#6E98E8',TX:'#0B1B4D'};
const {N,L,CR,B3,SKY,TX}=C;
const logoC=rd('aviao/logo-aviao-horizontal-sobre-claro.svg').replace('<svg ','<svg class="logo" ');
const sym=rd('aviao/simbolo-aviao-claro-transparente.svg').replace('<svg ','<svg class="sym" ');
const wm=rd('aviao/simbolo-aviao-claro-transparente.svg').replace(/fill="#[0-9A-F]+"/g,'fill="#1E56C8"').replace('<svg ','<svg class="wm" ');
const qr='data:image/png;base64,'+fs.readFileSync(A('qr-inscricao.png')).toString('base64');
const noise=(o,f)=>`url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${f}' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(#n)' opacity='${o}'/></svg>`)}")`;
let guil='';for(let i=0;i<14;i++){let p=[];for(let x=-20;x<=980;x+=10)p.push(`${x},${(40+i*13+9*Math.sin(x/70+i*.45)).toFixed(1)}`);guil+=`<polyline points="${p.join(' ')}" fill="none" stroke="${B3}" stroke-width="1.2" opacity=".10"/>`}
const arc=(x0,y0,x1,y1,c,o,w=3)=>`<path d="M${x0},${y0} Q${(x0+x1)/2},${Math.min(y0,y1)-260} ${x1},${y1}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="2 14" stroke-linecap="round" opacity="${o}"/>`;
const bgSvg=(W,H)=>`<svg class="bgart" width="${W}" height="${H}">${arc(-60,H*.22,W*.65,40,SKY,.55)+arc(W*.18,H+70,W+60,H*.52,SKY,.45)+arc(-80,H*.81,W*.52,H+30,SKY,.35)+arc(W*.7,60,W+80,H*.31,L,.6)}<circle cx="${W*.65}" cy="40" r="7" fill="${L}"/><circle cx="${W+60}" cy="${H*.52}" r="7" fill="${L}"/></svg>`;
let bars='';{let x=0;const ws=[3,1,2,1,4,1,1,3,2,1,1,2,3,1,2,4,1,1,2,1,3,1,2,2,1,4,1,2,1,3,1,1,2,3];for(const [i,w] of ws.entries()){if(i%2==0)bars+=`<rect x="${x}" y="0" width="${w*3}" height="200" fill="${N}"/>`;x+=w*3+3;}}
const barSvg=`<svg class="bars" width="130" height="200" viewBox="0 0 190 200" preserveAspectRatio="none">${bars}</svg>`;
const stamp=(t={})=>`<svg class="stamp" width="250" height="250" viewBox="-125 -125 250 250"><defs><path id="cp" d="M0,-92 A92,92 0 1 1 -0.1,-92"/><filter id="ink"><feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" result="t"/><feColorMatrix in="t" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.35" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter></defs>
<g filter="url(#ink)" fill="none" stroke="${B3}"><circle r="118" stroke-width="6"/><circle r="70" stroke-width="3"/>
<text font-family="Inter" font-weight="800" font-size="20" letter-spacing="5" fill="${B3}" stroke="none"><textPath href="#cp">${t.ring||'CHECK-IN · CONECTA DIÁSPORA · 2027 ·'}</textPath></text>
<text y="-8" text-anchor="middle" font-family="Anton" font-size="44" fill="${B3}" stroke="none">${t.big||'PRAIA'}</text>
<text y="26" text-anchor="middle" font-family="Inter" font-weight="800" font-size="19" letter-spacing="3" fill="${B3}" stroke="none">${t.mid||'04·01·27'}</text>
<text y="50" text-anchor="middle" font-family="Inter" font-weight="700" font-size="13" letter-spacing="3" fill="${B3}" stroke="none">${t.low||'ADMITIDO'}</text></g></svg>`;
// o = {W,H, card:{l,t,w,h}, perfTop, body(html), stub(html), css, stampTxt, stampPos:{r,t}}
function page(o){const W=o.W||1080,H=o.H||1350;const cw=W-128,ch=H-140;const pt=o.perfTop;
return `<html><head><style>
*{margin:0;box-sizing:border-box}
body{width:${W}px;height:${H}px;background:radial-gradient(${W*1.1}px ${H*.67}px at 85% 0%,#0A3A9E 0%,${N} 55%,#011B57 100%);font-family:Inter;position:relative;overflow:hidden}
.grain{position:absolute;inset:0;background:${noise(.16,.85)};mix-blend-mode:overlay;z-index:20;pointer-events:none}
.bgart{position:absolute;left:0;top:0}
.back{position:absolute;left:92px;top:92px;width:${cw}px;height:${ch-20}px;border-radius:30px;background:${B3};transform:rotate(3.2deg);box-shadow:0 30px 60px rgba(0,0,0,.35)}
.back:after{content:'';position:absolute;left:0;right:0;bottom:0;height:280px;background:${SKY};border-radius:0 0 30px 30px;opacity:.6}
.card{position:absolute;left:64px;top:70px;width:${cw}px;height:${ch}px;background:${CR};border-radius:30px;overflow:hidden;transform:rotate(-1.6deg);box-shadow:0 40px 80px rgba(0,8,40,.55),0 6px 16px rgba(0,8,40,.35)}
.wm{position:absolute;right:-60px;top:${o.wmTop||330}px;width:500px;height:auto;opacity:.06}
.guil{position:absolute;left:0;top:${o.guilTop||560}px}
.paper{position:absolute;inset:0;background:${noise(.10,.65)};mix-blend-mode:multiply;pointer-events:none;z-index:4}
.z{position:relative;z-index:5}
.head{display:flex;justify-content:space-between;align-items:center;padding:40px 56px 0}
.logo{height:108px;width:auto}
.bp{text-align:right;color:${N}}
.bp b{display:block;font:800 22px Inter;letter-spacing:6px}
.bp i{font:400 21px Inter;color:${B3}}
.pill{margin:34px 56px 0;display:inline-block;background:${N};color:${L};font:800 21px Inter;letter-spacing:6px;padding:12px 22px;border-radius:8px}
.sym{width:92px;height:auto}
.f small{display:block;font:700 15px Inter;letter-spacing:3px;color:${B3};margin-bottom:6px}
.f b{font:800 27px/1.2 Inter;color:${N}}
.perf{position:absolute;left:0;right:0;top:${pt}px;border-top:4px dashed rgba(1,39,118,.45);z-index:6}
.notch{position:absolute;z-index:7;top:${pt-28}px;width:60px;height:60px;border-radius:50%;background:${N}}
.stub{position:absolute;left:0;right:0;top:${pt+2}px;bottom:0;background:${L};display:flex;align-items:center;padding:0 200px 0 56px;gap:40px;z-index:5}
.stub h2{font:400 58px/1 Anton;color:${N}}
.stub p{font:700 26px/1.35 Inter;color:${N};margin-top:12px}.stub p i{font-weight:400;font-size:21px;color:${TX}}
.stub img{width:200px;height:200px;background:#fff;padding:12px;border-radius:14px}
.bars{position:absolute;right:56px;top:50%;transform:translateY(-50%)}
.stamp{position:absolute;z-index:8;width:205px;height:205px;right:${(o.stampPos||{}).r??60}px;top:${(o.stampPos||{}).t??520}px;transform:rotate(-14deg);opacity:.85;mix-blend-mode:multiply}
${o.css||''}
</style></head><body>${bgSvg(W,H)}<div class="back"></div><div class="card">${wm}<svg class="guil" width="${cw}" height="240">${guil}</svg><div class="paper"></div>
<div class="head z">${logoC}<div class="bp"><b>CARTÃO DE EMBARQUE</b><i>Boarding pass · Carte d’embarquement</i></div></div>
${o.body}
${o.stampTxt===false?'':stamp(o.stampTxt)}
<div class="notch" style="left:-30px"></div><div class="notch" style="right:-30px"></div><div class="perf"></div>
<div class="stub">${o.stub}${o.noBars?'':barSvg}</div>
</div><div class="grain"></div></body></html>`}
async function shoot(list){const {chromium}=require('playwright');const b=await chromium.launch();
for(const [file,o] of list){const p=await b.newPage({viewport:{width:o.W||1080,height:o.H||1350}});await p.setContent(page(o));await p.waitForTimeout(400);await p.screenshot({path:file});await p.close();}
await b.close();}
module.exports={page,shoot,C,sym,qr,stamp};
