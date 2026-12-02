// Post do evento — 4 conceitos diferentes (bilhete vertical, painel de partidas, janela do avião, passaporte carimbado)
const fs=require('fs');const path=require('path');const {chromium}=require('playwright');
const A=p=>path.resolve(__dirname,'../../materiais/00-logo',p);const rd=p=>fs.readFileSync(A(p),'utf8');
const N='#012776',L='#ECFA4D',CR='#FCF5E2',B3='#1E56C8',SKY='#6E98E8',TX='#0B1B4D',MUT='#B9C7E6';
const logoC=rd('aviao/logo-aviao-horizontal-sobre-claro.svg').replace('<svg ','<svg class="logo" ');
const logoE=rd('aviao/logo-aviao-horizontal-sobre-escuro.svg').replace('<svg ','<svg class="logo" ');
const logoA=rd('aviao/logo-aviao-horizontal-azul.svg').replace('<svg ','<svg class="logo" ');
const symE=rd('aviao/simbolo-aviao-escuro-transparente.svg').replace('<svg ','<svg class="sym" ');
const noise=(o,f)=>`url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${f}' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(#n)' opacity='${o}'/></svg>`)}")`;
const flap=(s,c='')=>`<div class="flap ${c}">${[...s].map(ch=>ch==' '?'<i></i>':`<b>${ch}</b>`).join('')}</div>`;
const T={h2:'Encontro de Jovens Cabo-verdianos',sub:'Da diáspora a Cabo Verde. Ideias que nos ligam.',a:'Experiências de quem regressou e empreendeu',b:'Conversa com entidades de apoio ao empreendedorismo'};
const ink=`<filter id="ink"><feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="2" result="t"/><feColorMatrix in="t" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.4" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter>`;
let bars='';{let x=0;const ws=[3,1,2,1,4,1,1,3,2,1,1,2,3,1,2,4,1,1,2,1,3,1,2,2,1,4,1,2];for(const [i,w] of ws.entries()){if(i%2==0)bars+=`<rect x="0" y="${x}" width="120" height="${w*3}" fill="${N}"/>`;x+=w*3+3;}}
const base=`*{margin:0;box-sizing:border-box}body{width:1080px;height:1350px;position:relative;overflow:hidden;font-family:Inter}
.grain{position:absolute;inset:0;background:${noise(.16,.85)};mix-blend-mode:overlay;z-index:30;pointer-events:none}
.flap{display:flex;gap:7px}.flap i{width:30px}
.flap b{position:relative;display:flex;align-items:center;justify-content:center;font-family:Anton;font-weight:400;color:${CR};background:linear-gradient(180deg,#132F7E 0%,#0C2366 49.6%,#03123F 50%,#0A1F5E 100%);border-radius:8px;box-shadow:0 8px 18px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.07)}
.flap b:after{content:'';position:absolute;left:0;right:0;top:50%;height:3px;margin-top:-1px;background:#010C30}`;
const P={};
// 1 — BILHETE VERTICAL: o post inteiro é um cartão de embarque em pé
P['1-bilhete-vertical']=`<style>${base}
body{background:radial-gradient(1000px 800px at 80% 0%,#0A3A9E,${N} 55%,#011B57)}
.tk{position:absolute;left:170px;top:52px;width:740px;height:1246px;background:${CR};border-radius:34px;transform:rotate(2.2deg);box-shadow:0 40px 80px rgba(0,8,40,.55);overflow:hidden}
.tk:before{content:'';position:absolute;inset:0;background:${noise(.10,.65)};mix-blend-mode:multiply;z-index:1}
.tk>*{position:relative;z-index:2}
.hd{display:flex;justify-content:space-between;align-items:center;padding:40px 48px 0}.logo{height:78px;width:auto}
.hd b{font:800 16px Inter;letter-spacing:5px;color:${N};text-align:right}.hd b i{display:block;font:400 15px Inter;letter-spacing:1px;color:${B3}}
h1{padding:34px 48px 0;font:400 150px/.98 Anton;color:${N}}h1 em{font-style:normal;color:${B3};display:block}
.yr{display:flex;align-items:center;gap:16px;padding:16px 48px 0;font:400 64px/1 Anton;color:${N}}.yr i{flex:1;border-top:4px dashed ${SKY}}
.fs{display:grid;grid-template-columns:1fr 1fr;gap:22px 28px;padding:30px 48px 0}
.f small{display:block;font:800 13px Inter;letter-spacing:3px;color:${B3};margin-bottom:6px}.f b{font:800 22px/1.25 Inter;color:${N}}.f.w{grid-column:1/-1}
.pf{position:absolute;left:0;right:0;top:958px;border-top:4px dashed rgba(1,39,118,.45);z-index:3}
.nt{position:absolute;top:932px;width:52px;height:52px;border-radius:50%;background:#022a7c;z-index:4}
.stub{position:absolute;left:0;right:0;top:960px;bottom:0;background:${L};padding:34px 48px;z-index:2}
.stub small{font:800 14px Inter;letter-spacing:4px;color:${N}}.stub h3{font:400 104px/1 Anton;color:${N};margin-top:6px}.stub p{font:700 24px Inter;color:${N};margin-top:6px}
.bc{position:absolute;right:48px;top:40px;width:110px;height:200px}
</style>
<div class="tk"><div class="hd">${logoC}<b>CARTÃO DE EMBARQUE<i>Boarding pass</i></b></div>
<h1>CONECTA<em>DIÁSPORA</em></h1><div class="yr">2027<i></i><span style="font:800 18px Inter;letter-spacing:4px;color:${B3}">VOO CD 2027</span></div>
<div class="fs"><div class="f w"><small>PASSAGEIROS</small><b>${T.h2}</b></div>
<div class="f"><small>ROTA</small><b>Diáspora → Cabo Verde</b></div><div class="f"><small>BAGAGEM</small><b>Ideias que nos ligam</b></div>
<div class="f w"><small>PORTA A</small><b>${T.a}</b></div><div class="f w"><small>PORTA B</small><b>${T.b}</b></div>
<div class="f w"><small>CLASSE</small><b>Empreendedorismo · Partilha · Conexões</b></div></div>
<div class="nt" style="left:-26px"></div><div class="nt" style="right:-26px"></div><div class="pf"></div>
<div class="stub"><small>DATA · DESTINO</small><h3>4 JAN 2027</h3><p>Cidade da Praia · Cabo Verde</p><svg class="bc" viewBox="0 0 120 170" preserveAspectRatio="none">${bars}</svg></div></div><div class="grain"></div>`;
// 2 — PAINEL DE PARTIDAS: o post inteiro é o painel do aeroporto
P['2-painel-partidas']=`<style>${base}
body{background:#020B2E}
.fr{position:absolute;inset:40px;border-radius:26px;background:linear-gradient(180deg,#041548,#020D35);border:2px solid #10296E;box-shadow:inset 0 0 80px rgba(0,0,0,.6)}
.c{position:absolute;inset:40px;padding:46px 50px}
.top{display:flex;justify-content:space-between;align-items:center;font:800 18px Inter;letter-spacing:6px;color:${SKY}}.top b{color:${L};display:flex;align-items:center;gap:12px}.top b:before{content:'';width:12px;height:12px;border-radius:50%;background:${L};box-shadow:0 0 14px ${L}}
.big{margin-top:34px;display:flex;flex-direction:column;gap:12px}
.big .flap b{font-size:118px;width:104px;height:150px}.big .lime b{color:${L}}
.big .yr b{font-size:70px;width:62px;height:90px}
.sub{margin-top:34px;font:700 32px/1.3 Inter;color:${CR}}.sub span{display:block;font-weight:400;color:${MUT};font-size:26px}
.tb{margin-top:30px;border-top:2px solid #13306F}
.hd,.rw{display:grid;grid-template-columns:150px 1fr 190px;align-items:center;padding:16px 0;border-bottom:2px solid #13306F}
.hd{font:800 14px Inter;letter-spacing:5px;color:${SKY};padding:12px 0}
.rw{font:700 25px/1.3 Inter;color:${CR};padding:28px 0}.rw .k{font:400 34px Anton;color:${L};letter-spacing:1px}
.st{justify-self:end;font:800 16px Inter;letter-spacing:4px;color:${N};background:${L};padding:8px 12px;border-radius:5px}
.st.o{background:none;color:${SKY};border:2px solid ${SKY}}
.tick{position:absolute;left:40px;right:40px;bottom:40px;height:74px;background:${L};border-radius:0 0 26px 26px;display:flex;align-items:center;justify-content:center;font:800 22px Inter;letter-spacing:8px;color:${N}}
</style>
<div class="fr"></div><div class="c"><div class="top"><span>PARTIDAS · DEPARTURES</span><b>A EMBARCAR</b></div>
<div class="big">${flap('CONECTA')}${flap('DIÁSPORA','lime')}${flap('2027','yr')}</div>
<div class="sub">${T.h2}<span>${T.sub}</span></div>
<div class="tb"><div class="hd"><span>DATA</span><span>DESTINO</span><span style="justify-self:end">ESTADO</span></div>
<div class="rw"><span class="k">04 JAN</span><span>Cidade da Praia · Cabo Verde</span><span class="st">EMBARQUE</span></div>
<div class="rw"><span class="k">PORTA A</span><span>${T.a}</span><span class="st o">ABERTA</span></div>
<div class="rw"><span class="k">PORTA B</span><span>${T.b}</span><span class="st o">ABERTA</span></div></div></div>
<div class="tick">EMPREENDEDORISMO · PARTILHA · CONEXÕES</div><div class="grain"></div>`;
// 3 — JANELA DO AVIÃO: fundo creme, a janela mostra o céu (azul → lima) com a rota
P['3-janela']=`<style>${base}
body{background:${CR}}body:before{content:'';position:absolute;inset:0;background:${noise(.12,.65)};mix-blend-mode:multiply}
.c{position:absolute;inset:0;padding:64px 72px}
.top{display:flex;justify-content:space-between;align-items:center}.logo{height:80px;width:auto}.top span{font:800 17px Inter;letter-spacing:5px;color:${B3}}
h1{margin-top:40px;font:400 178px/.98 Anton;color:${N}}h1 em{font-style:normal;color:${B3}}
.row{display:flex;gap:46px;margin-top:40px}
.tx{flex:1;padding-top:6px}
.tx h2{font:800 31px/1.18 Inter;color:${N}}.tx p{margin-top:12px;font:400 25px/1.4 Inter;color:${TX}}
.tags{margin-top:26px;display:flex;flex-direction:column;gap:10px}.tags span{align-self:flex-start;font:800 17px Inter;letter-spacing:4px;color:${N};background:${L};padding:8px 14px;border-radius:30px}
.pt{margin-top:28px;display:flex;flex-direction:column;gap:14px}.pt div{font:500 22px/1.3 Inter;color:${TX};padding-left:18px;border-left:4px solid ${B3}}.pt b{display:block;font:800 13px Inter;letter-spacing:3px;color:${B3};margin-bottom:2px}
.win{flex:none;width:400px;height:590px;border-radius:200px;background:#D9D2BD;padding:22px;box-shadow:inset 0 6px 14px rgba(0,0,0,.18),0 2px 0 #fff}
.win .in{position:relative;width:100%;height:100%;border-radius:180px;overflow:hidden;background:linear-gradient(in oklab 180deg,#011B57 0%,${N} 30%,#3E7CB8 68%,${L} 100%);box-shadow:inset 0 0 0 10px #EFE9D8,inset 0 0 40px rgba(0,0,0,.35)}
.win svg{position:absolute;inset:0}
.win .sh{position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,.22) 0 22%,transparent 22% 30%,rgba(255,255,255,.08) 30% 36%,transparent 36%)}
.bot{position:absolute;left:0;right:0;bottom:0;height:112px;background:${N};display:flex;align-items:center;justify-content:space-between;padding:0 72px}
.bot b{font:400 56px Anton;color:${L}}.bot span{font:800 20px Inter;letter-spacing:5px;color:${CR}}
</style>
<div class="c"><div class="top">${logoA}<span>LUGAR 27A · JANELA</span></div>
<h1>CONECTA<br><em>DIÁSPORA</em></h1>
<div class="row"><div class="tx"><h2>${T.h2}</h2><p>${T.sub}</p>
<div class="tags"><span>EMPREENDEDORISMO</span><span>PARTILHA</span><span>CONEXÕES</span></div>
<div class="pt"><div><b>PORTA A</b>${T.a}</div><div><b>PORTA B</b>${T.b}</div></div></div>
<div class="win"><div class="in"><svg width="356" height="546"><path d="M-20,470 C90,380 180,300 380,120" fill="none" stroke="${CR}" stroke-width="4" stroke-dasharray="2 14" stroke-linecap="round" opacity=".8"/><circle cx="300" cy="185" r="8" fill="${L}"/>
<text x="178" y="330" text-anchor="middle" font-family="Anton" font-size="118" fill="${CR}" opacity=".95">2027</text></svg><div class="sh"></div></div></div></div></div>
<div class="bot"><b>4 JAN 2027</b><span>CIDADE DA PRAIA · CABO VERDE</span></div><div class="grain"></div>`;
// 4 — PASSAPORTE CARIMBADO: fundo lima, carimbos de tinta com os temas e a data
const stampR=(x,y,r,rot,ring,big,mid,c=N)=>`<g transform="translate(${x},${y}) rotate(${rot})" filter="url(#ink)" fill="none" stroke="${c}"><defs><path id="p${x}" d="M0,${-(r-30)} A${r-30},${r-30} 0 1 1 -0.1,${-(r-30)}"/></defs><circle r="${r}" stroke-width="6"/><circle r="${r-52}" stroke-width="3"/>
<text font-family="Inter" font-weight="800" font-size="${r/6.5}" letter-spacing="4" fill="${c}" stroke="none"><textPath href="#p${x}">${ring}</textPath></text>
<text y="${r*.08}" text-anchor="middle" font-family="Anton" font-size="${r*.36}" fill="${c}" stroke="none">${big}</text><text y="${r*.36}" text-anchor="middle" font-family="Inter" font-weight="800" font-size="${r*.14}" letter-spacing="3" fill="${c}" stroke="none">${mid}</text></g>`;
const stampB=(x,y,w,h,rot,t1,t2,c=N)=>`<g transform="translate(${x},${y}) rotate(${rot})" filter="url(#ink)" fill="none" stroke="${c}"><rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="10" stroke-width="5"/><rect x="${-w/2+10}" y="${-h/2+10}" width="${w-20}" height="${h-20}" rx="6" stroke-width="2"/>
<text y="${-4}" text-anchor="middle" font-family="Anton" font-size="${h*.34}" fill="${c}" stroke="none">${t1}</text><text y="${h*.3}" text-anchor="middle" font-family="Inter" font-weight="800" font-size="${h*.13}" letter-spacing="3" fill="${c}" stroke="none">${t2}</text></g>`;
let gl='';for(let i=0;i<16;i++){let p=[];for(let x=-20;x<=1100;x+=12)p.push(`${x},${(860+i*14+10*Math.sin(x/80+i*.5)).toFixed(1)}`);gl+=`<polyline points="${p.join(' ')}" fill="none" stroke="${N}" stroke-width="1.2" opacity=".07"/>`}
P['4-passaporte']=`<style>${base}
body{background:radial-gradient(900px 700px at 20% 0%,#F6FF9A,${L} 55%,#DCEB3C)}
.c{position:absolute;inset:0;padding:64px 72px;z-index:2}
.top{display:flex;justify-content:space-between;align-items:center}.logo{height:80px;width:auto}.top span{font:800 17px Inter;letter-spacing:5px;color:${N}}
h1{margin-top:40px;font:400 176px/.98 Anton;color:${N}}h1 em{font-style:normal;display:block}
.tx{margin-top:30px;max-width:760px}.tx h2{font:800 38px/1.18 Inter;color:${N}}.tx p{margin-top:10px;font:500 26px/1.4 Inter;color:${N}}
.pt{margin-top:28px;display:flex;flex-direction:column;gap:12px;max-width:600px}.pt div{font:600 23px/1.3 Inter;color:${N}}.pt b{font:800 14px Inter;letter-spacing:3px;background:${N};color:${L};padding:5px 9px;border-radius:4px;margin-right:12px}
.art{position:absolute;inset:0;z-index:1}.st{position:absolute;inset:0;z-index:3;mix-blend-mode:multiply;opacity:1}
.bot{position:absolute;left:72px;bottom:60px;z-index:4;font:800 20px Inter;letter-spacing:5px;color:${N}}
.mrz{position:absolute;left:0;right:0;bottom:0;height:40px;background:${N};z-index:4;display:flex;align-items:center;padding:0 72px;font:700 18px ui-monospace,monospace;letter-spacing:4px;color:${L};opacity:.95;white-space:nowrap;overflow:hidden}
</style>
<svg class="art" width="1080" height="1350">${gl}</svg>
<div class="c"><div class="top">${logoA}<span>PASSAPORTE · DIÁSPORA</span></div>
<h1>CONECTA<em>DIÁSPORA 2027</em></h1>
<div class="tx"><h2>${T.h2}</h2><p>${T.sub}</p></div>
<div class="pt"><div><b>A</b>${T.a}</div><div><b>B</b>${T.b}</div></div></div>
<svg class="st" width="1080" height="1350"><defs>${ink}</defs>
${stampR(850,690,150,-12,'CHECK-IN · CIDADE DA PRAIA · CABO VERDE ·','04·01·27','ADMITIDO',N)}
${stampB(300,1110,330,120,-6,'EMPREENDEDORISMO','ENTRADA · ENTRY',B3)}
${stampB(700,1150,230,110,8,'PARTILHA','PRAIA · RAI',N)}
${stampB(900,1040,240,110,-16,'CONEXÕES','DIÁSPORA → CV',B3)}</svg>
<div class="bot">4 JAN 2027 · CIDADE DA PRAIA</div>
<div class="mrz">P&lt;CPV&lt;CONECTA&lt;&lt;DIASPORA&lt;&lt;&lt;&lt;&lt;&lt;040127&lt;PRAIA&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;</div><div class="grain"></div>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350}});
for(const [n,h] of Object.entries(P)){await p.setContent('<html><head><meta charset="utf-8"></head><body>'+h+'</body></html>');await p.waitForTimeout(400);await p.screenshot({path:path.join(__dirname,`04-evento/conceito-${n}.png`)});}
await b.close();})();
