// Post do evento — refinamento dos conceitos 1 (bilhete vertical) e 2 (painel de partidas)
const fs=require('fs');const path=require('path');const {chromium}=require('playwright');
const A=p=>path.resolve(__dirname,'../../materiais/00-logo',p);const rd=p=>fs.readFileSync(A(p),'utf8');
const N='#012776',L='#ECFA4D',CR='#FCF5E2',B3='#1E56C8',SKY='#6E98E8',TX='#0B1B4D',MUT='#B9C7E6';
const logoC=rd('aviao/logo-aviao-horizontal-sobre-claro.svg').replace('<svg ','<svg class="logo" ');
const symC=rd('aviao/simbolo-aviao-claro-transparente.svg').replace('<svg ','<svg class="sym" ');
const symE=rd('aviao/simbolo-aviao-escuro-transparente.svg').replace('<svg ','<svg class="sym" ');
const noise=(o,f)=>`url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${f}' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(#n)' opacity='${o}'/></svg>`)}")`;
const T={h2:'Encontro de Jovens Cabo-verdianos',sub:'Da diáspora a Cabo Verde. Ideias que nos ligam.',a:'Experiências de quem regressou e empreendeu',b:'Conversa com entidades de apoio ao empreendedorismo'};
const arc=(x0,y0,x1,y1,c,o,h=260)=>`<path d="M${x0},${y0} Q${(x0+x1)/2},${Math.min(y0,y1)-h} ${x1},${y1}" fill="none" stroke="${c}" stroke-width="3" stroke-dasharray="2 14" stroke-linecap="round" opacity="${o}"/>`;
let bars='';{let x=0;const ws=[3,1,2,1,4,1,1,3,2,1,1,2,3,1,2,4,1,1,2,1,3,1,2,2,1,4,1,2,1,3];for(const [i,w] of ws.entries()){if(i%2==0)bars+=`<rect x="0" y="${x}" width="120" height="${w*3}" fill="${N}"/>`;x+=w*3+3;}}
let guil='';for(let i=0;i<12;i++){let p=[];for(let x=-20;x<=800;x+=10)p.push(`${x},${(30+i*12+8*Math.sin(x/60+i*.5)).toFixed(1)}`);guil+=`<polyline points="${p.join(' ')}" fill="none" stroke="${B3}" stroke-width="1.1" opacity=".10"/>`}
const stamp=`<svg class="stamp" viewBox="-125 -125 250 250"><defs><path id="cp" d="M0,-92 A92,92 0 1 1 -0.1,-92"/><filter id="ink"><feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" result="t"/><feColorMatrix in="t" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.5 1.45" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter></defs>
<g filter="url(#ink)" fill="none" stroke="${B3}"><circle r="118" stroke-width="6"/><circle r="70" stroke-width="3"/>
<text font-family="Inter" font-weight="800" font-size="19" letter-spacing="5" fill="${B3}" stroke="none"><textPath href="#cp">CHECK-IN · CONECTA DIÁSPORA · 2027 ·</textPath></text>
<text y="-8" text-anchor="middle" font-family="Anton" font-size="44" fill="${B3}" stroke="none">PRAIA</text>
<text y="26" text-anchor="middle" font-family="Inter" font-weight="800" font-size="19" letter-spacing="3" fill="${B3}" stroke="none">04·01·27</text>
<text y="50" text-anchor="middle" font-family="Inter" font-weight="700" font-size="13" letter-spacing="3" fill="${B3}" stroke="none">ADMITIDO</text></g></svg>`;
const base=`*{margin:0;box-sizing:border-box}body{width:1080px;height:1350px;position:relative;overflow:hidden;font-family:Inter}
.grain{position:absolute;inset:0;background:${noise(.16,.85)};mix-blend-mode:overlay;z-index:30;pointer-events:none}`;
const P={};
// ===== 1 — BILHETE VERTICAL =====
P['1-bilhete']=`<style>${base}
body{background:radial-gradient(1000px 800px at 85% 0%,#0A3A9E,${N} 55%,#011B57)}
.art{position:absolute;inset:0}
.back{position:absolute;left:190px;top:80px;width:720px;height:1200px;border-radius:34px;background:${B3};transform:rotate(-4deg);box-shadow:0 30px 60px rgba(0,0,0,.35)}
.back:after{content:'';position:absolute;left:0;right:0;bottom:0;height:300px;background:${SKY};opacity:.55;border-radius:0 0 34px 34px}
.tk{position:absolute;left:170px;top:58px;width:740px;height:1236px;background:${CR};border-radius:34px;transform:rotate(1.8deg);box-shadow:0 44px 90px rgba(0,8,40,.6),0 6px 16px rgba(0,8,40,.35);overflow:hidden}
.tk:before{content:'';position:absolute;inset:0;background:${noise(.10,.65)};mix-blend-mode:multiply;z-index:1;pointer-events:none}
.tk>*{position:relative;z-index:2}
.gl{position:absolute!important;left:0;top:470px;z-index:0!important}
.hd{display:flex;justify-content:space-between;align-items:center;padding:42px 50px 0}.logo{height:76px;width:auto}
.hd b{font:800 15px Inter;letter-spacing:5px;color:${N};text-align:right}.hd b i{display:block;font:400 15px Inter;letter-spacing:1px;color:${B3};margin-top:4px}
.pill{display:inline-block;margin:30px 50px 0;font:800 15px Inter;letter-spacing:5px;color:${L};background:${N};padding:9px 14px;border-radius:6px}
h1{padding:18px 50px 0;font:400 154px/1.04 Anton;color:${N};letter-spacing:.5px}h1 em{font-style:normal;color:${B3};display:block}
.yr{display:flex;align-items:center;gap:16px;padding:14px 50px 0}.yr b{font:400 72px/1 Anton;color:${N}}.yr i{flex:1;border-top:4px dashed ${SKY}}.yr .sym{width:70px;height:auto}
.h2{padding:24px 50px 0;font:800 27px/1.25 Inter;color:${N}}.h2 span{display:block;font-weight:400;font-size:21px;color:${TX};margin-top:4px}
.fs{margin:22px 50px 0;border-top:2px solid rgba(1,39,118,.15)}
.f{display:grid;grid-template-columns:118px 1fr;gap:16px;align-items:center;padding:13px 0;border-bottom:2px solid rgba(1,39,118,.15)}
.f small{font:800 13px Inter;letter-spacing:3px;color:${B3}}.f small.t{justify-self:start;color:${N};background:${L};padding:6px 9px;border-radius:5px}
.f b{font:700 20px/1.3 Inter;color:${N}}
.pf{position:absolute!important;left:0;right:0;top:978px;border-top:4px dashed rgba(1,39,118,.45);z-index:3!important}
.nt{position:absolute!important;top:952px;width:52px;height:52px;border-radius:50%;background:#022a7c;z-index:4!important}
.stub{position:absolute!important;left:0;right:0;top:980px;bottom:0;background:${L};padding:34px 50px}
.stub small{font:800 14px Inter;letter-spacing:4px;color:${N}}.stub h3{font:400 108px/1 Anton;color:${N};margin-top:8px}.stub p{font:700 23px Inter;color:${N};margin-top:6px}
.bc{position:absolute;right:50px;top:38px;width:96px;height:180px}
.stamp{position:absolute!important;z-index:6!important;width:210px;height:210px;right:26px;top:1010px;width:230px;height:230px;transform:rotate(-14deg);opacity:.92}
</style>
<svg class="art" width="1080" height="1350">${arc(-60,330,560,40,SKY,.5)+arc(860,1360,1160,700,SKY,.45)+arc(700,40,1140,420,L,.6,200)+arc(-80,1160,300,1380,L,.45,160)}<circle cx="560" cy="40" r="7" fill="${L}"/><circle cx="1140" cy="420" r="7" fill="${L}"/></svg>
<div class="back"></div>
<div class="tk"><svg class="gl" width="740" height="200">${guil}</svg>
<div class="hd">${logoC}<b>CARTÃO DE EMBARQUE<i>Boarding pass · Carte d’embarquement</i></b></div>
<div class="pill">VOO CD 2027 · JANEIRO</div>
<h1>CONECTA<em>DIÁSPORA</em></h1>
<div class="yr"><b>2027</b><i></i>${symC}<i></i></div>
<div class="h2">${T.h2}<span>${T.sub}</span></div>
<div class="fs"><div class="f"><small class="t">PORTA A</small><b>${T.a}</b></div>
<div class="f"><small class="t">PORTA B</small><b>${T.b}</b></div>
<div class="f"><small>CLASSE</small><b>Empreendedorismo · Partilha · Conexões</b></div></div>
<div class="nt" style="left:-26px"></div><div class="nt" style="right:-26px"></div><div class="pf"></div>
<div class="stub"><small>DATA · DESTINO</small><h3>4 JAN 2027</h3><p>Cidade da Praia · Cabo Verde</p></div>
${stamp}</div><div class="grain"></div>`;
// ===== 2 — PAINEL DE PARTIDAS =====
const flap=(s,c='',flip=-1)=>`<div class="flap ${c}">${[...s].map((ch,i)=>`<b${i==flip?' class="fl"':''}><s>${ch}</s></b>`).join('')}</div>`;
P['2-painel']=`<style>${base}
body{background:radial-gradient(900px 600px at 50% -10%,#0E2A78,#020B2E 60%,#01061C)}
.fr{position:absolute;inset:36px;border-radius:28px;background:linear-gradient(180deg,#06185A 0%,#031040 40%,#020C33 100%);border:3px solid #18337A;box-shadow:0 30px 70px rgba(0,0,0,.6),inset 0 2px 0 rgba(255,255,255,.06),inset 0 0 90px rgba(0,0,0,.55)}
.fr:before{content:'';position:absolute;inset:0;border-radius:28px;background:linear-gradient(160deg,rgba(255,255,255,.07) 0 18%,transparent 40%)}
.sc{position:absolute;width:14px;height:14px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#3A5296,#0B1B4D);z-index:3}
.c{position:absolute;inset:36px;padding:44px 50px;z-index:2}
.top{display:flex;justify-content:space-between;align-items:center;padding-bottom:20px;border-bottom:2px solid #16306F}
.top .l{display:flex;align-items:center;gap:16px;font:800 18px Inter;letter-spacing:6px;color:${CR}}.top .l .sym{width:64px;height:auto}.top .l i{font:400 16px Inter;letter-spacing:4px;color:${SKY};font-style:normal;display:block;margin-top:3px}
.top .r{text-align:right;font:400 46px/1 Anton;color:${L}}.top .r small{display:block;font:800 13px Inter;letter-spacing:4px;color:${SKY};margin-bottom:4px}
.big{margin-top:30px;display:flex;flex-direction:column;gap:12px}
.flap{display:flex;gap:7px}
.flap b{position:relative;display:flex;align-items:center;justify-content:center;width:104px;height:148px;border-radius:9px;background:linear-gradient(180deg,#15327F 0%,#0D2468 49.5%,#03123F 50%,#0A1F5C 100%);box-shadow:0 10px 20px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.09)}
.flap b s{text-decoration:none;font:400 118px/1 Anton;color:${CR}}
.flap b:after{content:'';position:absolute;left:0;right:0;top:50%;height:3px;margin-top:-1px;background:#010A2A}
.flap b:before{content:'';position:absolute;left:-3px;right:-3px;top:50%;height:10px;margin-top:-5px;background:radial-gradient(circle at 3px 5px,#2B4590 3px,transparent 3.5px),radial-gradient(circle at calc(100% - 3px) 5px,#2B4590 3px,transparent 3.5px)}
.flap.lime b s{color:${L}}
.flap b.fl:after{height:3px}
.flap b.fl s{clip-path:inset(0 0 50% 0)}
.flap b.fl{background:linear-gradient(180deg,#15327F 0%,#0D2468 49.5%,#03123F 50%,#0A1F5C 100%)}
.flap b.fl i{position:absolute;left:0;right:0;top:50%;height:46%;border-radius:0 0 9px 9px;background:linear-gradient(180deg,#071a55,#0B2266);transform-origin:top;transform:perspective(300px) rotateX(38deg);box-shadow:0 6px 10px rgba(0,0,0,.5)}
.yr b{width:64px;height:92px}.yr b s{font-size:72px}
.yrw{display:flex;align-items:center;gap:22px}.yrw span{font:800 20px Inter;letter-spacing:5px;color:${SKY}}
.sub{margin-top:40px;font:800 34px/1.25 Inter;color:${CR}}.sub span{display:block;font-weight:400;color:${MUT};font-size:25px;margin-top:4px}
.tb{margin-top:36px}
.hd,.rw{display:grid;grid-template-columns:150px 1fr 170px;align-items:center;gap:10px}
.hd{font:800 13px Inter;letter-spacing:5px;color:${SKY};padding:0 0 10px;border-bottom:2px solid #16306F}
.rw{padding:30px 0;border-bottom:2px solid #16306F;font:700 25px/1.3 Inter;color:${CR}}
.rw .k{font:400 38px Anton;color:${L};letter-spacing:1px}
.st{justify-self:end;font:800 15px Inter;letter-spacing:4px;color:${N};background:${L};padding:9px 12px;border-radius:5px;display:flex;align-items:center;gap:8px}
.st:before{content:'';width:8px;height:8px;border-radius:50%;background:${N}}
.st.o{background:none;color:${L};border:2px solid ${L}}.st.o:before{background:${L};box-shadow:0 0 10px ${L}}
.tick{position:absolute;left:36px;right:36px;bottom:36px;height:80px;background:${L};border-radius:0 0 28px 28px;display:flex;align-items:center;justify-content:space-between;padding:0 50px;z-index:3}
.tick b{font:800 21px Inter;letter-spacing:7px;color:${N}}.tick span{font:400 30px Anton;color:${N};letter-spacing:1px}
.glow{position:absolute;left:36px;right:36px;bottom:116px;height:140px;background:linear-gradient(0deg,rgba(236,250,77,.12),transparent);z-index:1}
</style>
<div class="fr"></div>${[[52,52],[1014,52],[52,1284],[1014,1284]].map(([x,y])=>`<div class="sc" style="left:${x}px;top:${y}px"></div>`).join('')}

<div class="c"><div class="top"><div class="l">${symE}<div>PARTIDAS<i>DEPARTURES · DÉPARTS</i></div></div><div class="r"><small>VOO</small>CD 2027</div></div>
<div class="big">${flap('CONECTA')}${flap('DIÁSPORA','lime')}<div class="yrw">${flap('2027','yr')}<span>JANEIRO · JANUARY</span></div></div>
<div class="sub">${T.h2}<span>${T.sub}</span></div>
<div class="tb"><div class="hd"><span>DATA</span><span>DESTINO / PROGRAMA</span><span style="justify-self:end">ESTADO</span></div>
<div class="rw"><span class="k">04 JAN</span><span>Cidade da Praia · Cabo Verde</span><span class="st">EMBARQUE</span></div>
<div class="rw"><span class="k">PORTA A</span><span>${T.a}</span><span class="st o">ABERTA</span></div>
<div class="rw"><span class="k">PORTA B</span><span>${T.b}</span><span class="st o">ABERTA</span></div></div></div>
<div class="tick"><b>EMPREENDEDORISMO · PARTILHA · CONEXÕES</b><span>RAI</span></div><div class="grain"></div>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350}});
for(const [n,h] of Object.entries(P)){await p.setContent('<html><head><meta charset="utf-8"></head><body>'+h+'</body></html>');await p.waitForTimeout(400);await p.screenshot({path:path.join(__dirname,`04-evento/04-evento-${n}.png`)});}
await b.close();})();
