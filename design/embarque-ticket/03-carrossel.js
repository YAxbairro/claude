// Carrossel 6 slides — conceito "PAINEL DE PARTIDAS" (split-flap), rota contínua entre slides
const fs=require('fs');const path=require('path');const {chromium}=require('playwright');
const A=p=>path.resolve(__dirname,'../../materiais/00-logo',p);const rd=p=>fs.readFileSync(A(p),'utf8');
const N='#012776',L='#ECFA4D',CR='#FCF5E2',B3='#1E56C8',SKY='#6E98E8',TX='#0B1B4D',MUT='#9FB2DA';
const logoE=rd('aviao/logo-aviao-horizontal-sobre-escuro.svg').replace('<svg ','<svg class="logo" ');
const logoA=rd('aviao/logo-aviao-horizontal-sobre-claro.svg').replace('<svg ','<svg class="logo" ');
const symL=rd('aviao/simbolo-aviao-claro-transparente.svg').replace('<svg ','<svg class="psym" ');
const noise=(o,f)=>`url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${f}' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(#n)' opacity='${o}'/></svg>`)}")`;
// split-flap
const flap=(s,cls='')=>`<div class="flap ${cls}">${[...s].map(c=>c===' '?'<i class="sp"></i>':`<b>${c}</b>`).join('')}</div>`;
const W=1080,H=1350,n=6;
// rota contínua
const route=`<svg class="route" width="${W*n}" height="${H}"><defs><linearGradient id="rg" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${W*n}" y2="0"><stop offset="0" stop-color="${SKY}"/><stop offset=".55" stop-color="${SKY}"/><stop offset=".72" stop-color="${CR}"/><stop offset=".86" stop-color="${N}"/><stop offset="1" stop-color="${N}"/></linearGradient></defs><path d="M-40,1150 C500,1240 800,1190 1300,1180 S2300,1250 2700,1180 S3500,1260 3900,1180 S4900,1270 5200,1230 S5900,1260 6520,1180" fill="none" stroke="url(#rg)" stroke-width="4" stroke-dasharray="2 16" stroke-linecap="round" opacity=".7"/>
${[[1300,1180],[2700,1180],[3900,1180]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9" fill="${L}"/><circle cx="${x}" cy="${y}" r="20" fill="none" stroke="${L}" stroke-width="2" opacity=".5"/>`).join('')}</svg>`;
const top=(i,dark=true)=>`<div class="top">${dark?logoE:logoA}<div class="tr"><b>PARTIDAS · DEPARTURES</b><span>${String(i).padStart(2,'0')} / 06</span></div></div>`;
const S=[];
// 1 capa
S.push(`<div class="s">${top(1)}
<div class="lbl">CONTEXTO</div>
<h1>CABO VERDE É<br>MAIOR DO QUE<br>AS SUAS <em>ILHAS.</em></h1>
<div class="board">
<div class="row hd"><span>HORA</span><span>VOO</span><span>DESTINO</span><span>ESTADO</span></div>
<div class="row"><span>09:00</span><span>CD 27</span>${flap('PRAIA','m')}<span class="st on">A EMBARCAR</span></div>
<div class="row dim"><span>—</span><span>LIS · BOS · PAR</span><span>DIÁSPORA</span><span class="st">LIGAÇÃO</span></div>
</div>
<div class="swipe">Desliza →</div></div>`);
// 2 diáspora
S.push(`<div class="s">${top(2)}
<div class="lbl">A DIÁSPORA</div>
<div class="fu">${flap('1,5','xl')}<span class="unit">MILHÃO</span></div>
<p class="lead">de cabo-verdianos e descendentes vivem fora do país, em mais de 40 países.</p>
<div class="bars">
<div class="br"><small>DIÁSPORA</small><div class="bar"><i style="width:100%;background:${L}"></i><b>≈ 1 500 000</b></div></div>
<div class="br"><small>RESIDENTES</small><div class="bar"><i style="width:34.1%;background:${SKY}"></i><b class="out" style="left:36%">511 534</b></div></div>
</div>
<h3>O TRIPLO DA POPULAÇÃO RESIDENTE.</h3>
<div class="src">Fontes: Ministério das Comunidades (2023), via Lusa; INE Cabo Verde (2024).</div></div>`);
// 3 remessas
S.push(`<div class="s">${top(3)}
<div class="lbl">REMESSAS</div>
${flap('11,6%','xl lime')}
<p class="lead b">do PIB vem das remessas dos emigrantes.</p>
<div class="kv"><div><h4>30,6 MIL MILHÕES CVE</h4><span>≈ 278 M€ em 2024 — recorde histórico</span></div>
<div><h4>≈ 3× O INVESTIMENTO DIRETO ESTRANGEIRO</h4><span>(IDE: 4,0% do PIB)</span></div></div>
<div class="src">Fonte: Banco de Cabo Verde — Relatório do Estado da Economia 2024.</div></div>`);
// 4 turismo
S.push(`<div class="s">${top(4)}
<div class="lbl">TURISMO</div>
${flap('25%','xl')}
<p class="lead b">do PIB vem do turismo.</p>
<div class="kv"><div><h4>981 MIL HÓSPEDES</h4><span>em 2024, o máximo de sempre.</span></div>
<div><h4 class="sm">E A DIÁSPORA TAMBÉM VISITA</h4><span>Nas férias, milhares de emigrantes voltam a casa.</span></div></div>
<div class="src">Fontes: Banco Mundial; INE Cabo Verde (2024).</div></div>`);
// 5 problema
const probs=[['BUROCRACIA','Processos lentos e difíceis de seguir à distância.','ATRASADO'],['INFORMAÇÃO DISPERSA','Onde começar? Que apoios existem?','SEM INFO'],['ELO DE COMUNICAÇÃO','Ligação fraca entre o país e as comunidades.','INTERROMPIDO'],['FALTA DE CONFIANÇA','Sem parceiros no terreno, o investimento fica adiado.','ADIADO']];
S.push(`<div class="s">${top(5)}
<div class="lbl">O PROBLEMA</div>
<h1 class="h2">A VONTADE EXISTE.<br>O CAMINHO ESTÁ<br><s>BLOQUEADO.</s></h1>
<div class="board pb">${probs.map(([h,d,st])=>`<div class="prow"><div><h5>${h}</h5><span>${d}</span></div>${flap(st,'st2')}</div>`).join('')}</div></div>`);
// 6 resposta (lima)
S.push(`<div class="s lime">${top(6,false)}
<div class="lbl">A RESPOSTA</div>
<h1 class="dk">UM EVENTO PARA<br>TRANSFORMAR<br>LIGAÇÃO EM<br><em>INVESTIMENTO.</em></h1>
<div class="gate"><div><small>VOO</small><b>CD 2027</b></div><div><small>DATA</small><b>4 JAN 2027</b></div><div><small>DESTINO</small><b>CIDADE DA PRAIA</b></div><div class="go">${flap('EMBARQUE','gm')}</div></div>
<div class="cta">Inscreve-te: link na bio →</div></div>`);
const html=`<html><head><style>
*{margin:0;box-sizing:border-box}
body{width:${W*n}px;height:${H}px;position:relative;overflow:hidden;font-family:Inter;background:linear-gradient(104deg,#011B57 0%,${N} 10%,#013C80 27%,#02587F 43%,#05706C 57%,#178A58 69%,#4FAE47 80%,#B2DE48 90%,${L} 97%)}
.s{position:absolute;top:0;width:${W}px;height:${H}px;padding:0 72px}
${[0,1,2,3,4,5].map(i=>`.s${i}{left:${i*W}px}`).join('')}
.glow{position:absolute;inset:0;z-index:1;background:radial-gradient(1400px 900px at 1100px -200px,rgba(30,86,200,.55),transparent 70%),radial-gradient(1600px 1000px at 3300px 1500px,rgba(110,200,190,.18),transparent 70%),radial-gradient(1400px 900px at 6300px -100px,rgba(255,255,255,.18),transparent 70%)}
.route{position:absolute;left:0;top:0;z-index:2;pointer-events:none}
.s>*{position:relative;z-index:3}
.grain{position:absolute;inset:0;background:${noise(.16,.85)};mix-blend-mode:overlay;z-index:20}
.top{display:flex;justify-content:space-between;align-items:center;padding-top:56px}
.logo{height:84px;width:auto}
.tr{text-align:right;color:${MUT};font:700 18px Inter;letter-spacing:5px}.tr b{display:block;color:${CR}}.tr span{font-weight:500}
.lime .tr{color:${N}}.s4 .tr span{color:${CR}}
.s3 .lead,.s3 .kv span,.s3 .src{color:#EEF3FC}.s3 .kv{border-color:${CR}}.s3 .lbl,.s3 .tr span{color:${CR}}.s4 .board{background:rgba(1,27,87,.88)}
.s4 .lbl{color:${L}}.s4 h1{color:${CR}}.s4 h1 s{color:${N};background:linear-gradient(transparent 12%,${L} 12%,${L} 92%,transparent 92%)}.lime .tr b{color:${N}}
.lbl{margin-top:96px;font:800 22px Inter;letter-spacing:7px;color:${L}}
.lime .lbl{color:${N}}
h1{margin-top:22px;font:400 118px/1.04 Anton;color:${CR}}
h1 em{font-style:normal;color:${L}}h1.h2{font-size:104px}
h1 s{text-decoration:none;background:linear-gradient(transparent 46%,${L} 46%,${L} 56%,transparent 56%)}
h1.dk{color:${N};font-size:108px}h1.dk em{color:${N};background:linear-gradient(transparent 10%,${N} 10%,${N} 94%,transparent 94%);color:${L};padding:0 10px;margin-left:-10px}
.flap{display:flex;gap:8px;margin-top:24px}
.flap b{position:relative;display:flex;align-items:center;justify-content:center;font:400 190px/1 Anton;color:${CR};background:linear-gradient(180deg,#0F2D80 0%,#0B2470 49.6%,#04154A 50%,#0A2063 100%);border-radius:10px;min-width:112px;padding:0 12px;height:228px;box-shadow:0 10px 24px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.08)}
.flap b:after{content:'';position:absolute;left:0;right:0;top:50%;height:3px;margin-top:-1px;background:#011040}
.flap i.sp{width:28px}
.flap.lime b{color:${L}}
.fu{display:flex;align-items:flex-end;gap:26px}.unit{font:400 150px/1 Anton;color:${CR};margin-bottom:2px}
.flap.m{margin:0}.flap.m b{font-size:34px;min-width:30px;padding:0 4px;height:46px;border-radius:5px;gap:4px}.flap.m{gap:4px}.flap.m b:after{height:2px}
.flap.st2{margin:0;gap:4px}.flap.st2 b{font-size:30px;min-width:26px;padding:0 3px;height:42px;border-radius:4px;color:${L}}.flap.st2 b:after{height:2px}.flap.st2 i.sp{width:10px}
.flap.gm{margin:0;gap:5px}.flap.gm b{font-size:38px;min-width:34px;padding:0 4px;height:52px;border-radius:5px;color:${L};background:linear-gradient(180deg,#0A2A7E 0%,${N} 49.6%,#011A58 50%,${N} 100%)}.flap.gm b:after{height:2px}
.board{margin-top:110px;background:rgba(1,16,64,.55);border:1px solid rgba(110,152,232,.25);border-radius:18px;padding:18px 26px;backdrop-filter:blur(2px)}
.row{display:grid;grid-template-columns:110px 220px 1fr 220px;align-items:center;padding:16px 0;border-bottom:1px dashed rgba(110,152,232,.3);font:700 24px Inter;color:${CR};letter-spacing:2px}
.row:last-child{border:0}.row.hd{font-size:15px;letter-spacing:5px;color:${MUT};padding:6px 0 12px}
.row.dim{color:${MUT}}
.st{font:800 18px Inter;letter-spacing:4px;color:${MUT}}.st.on{color:${N};background:${L};padding:8px 12px;border-radius:6px;justify-self:start}
.swipe{position:absolute;right:72px;bottom:72px;font:800 30px Inter;color:${L}}
.lead{margin-top:34px;font:400 34px/1.35 Inter;color:#D6DFF3;max-width:860px}.lead.b{font-weight:700;color:${CR}}
.bars{margin-top:70px;display:flex;flex-direction:column;gap:34px}
.br small{display:block;font:800 18px Inter;letter-spacing:6px;color:${MUT};margin-bottom:12px}
.bar{position:relative;height:66px;border-radius:10px;background:rgba(110,152,232,.14)}
.bar i{position:absolute;left:0;top:0;bottom:0;border-radius:10px}
.bar b{position:absolute;right:22px;top:50%;transform:translateY(-50%);font:800 28px Inter;color:${N}}.bar b.out{right:auto;color:${CR}}
h3{margin-top:70px;font:400 62px/1.05 Anton;color:${L}}
.kv{margin-top:70px;display:flex;flex-direction:column;gap:46px;border-left:4px dashed ${SKY};padding-left:34px}
.kv h4{font:400 64px/1.05 Anton;color:${CR}}.kv h4.sm{font-size:52px}.kv span{display:block;margin-top:8px;font:500 30px Inter;color:${MUT}}
.src{position:absolute;left:72px;bottom:56px;font:italic 400 19px Inter;color:${MUT}}
.board.pb{margin-top:60px;padding:6px 26px}
.prow{display:flex;justify-content:space-between;align-items:center;gap:24px;padding:22px 0;border-bottom:1px dashed rgba(110,152,232,.3)}.prow:last-child{border:0}
.prow h5{font:400 40px/1 Anton;color:${CR}}.prow span{display:block;margin-top:8px;font:400 22px Inter;color:${MUT}}
.gate{margin-top:70px;display:grid;grid-template-columns:auto auto 1fr;gap:26px 40px;background:${CR};border-radius:20px;padding:30px 34px;box-shadow:0 20px 40px rgba(1,39,118,.25)}
.gate small{display:block;font:800 15px Inter;letter-spacing:4px;color:${B3};margin-bottom:6px}.gate b{font:800 28px Inter;color:${N}}
.gate .go{grid-column:1/-1;border-top:3px dashed rgba(1,39,118,.35);padding-top:24px}
.cta{position:absolute;left:72px;bottom:72px;font:800 34px Inter;color:${N}}
</style></head><body><div class="glow"></div>${S.map((x,i)=>x.replace('class="s','class="s s'+i+' ').replace('class="s s'+i+' "','class="s s'+i+'"')).join('')}${route}<div class="grain"></div></body></html>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:W*n,height:H}});await p.setContent(html);await p.waitForTimeout(500);
const out=path.join(__dirname,'03-carrossel');for(let i=0;i<n;i++)await p.screenshot({path:`${out}/03-carrossel-${i+1}.png`,clip:{x:i*W,y:0,width:W,height:H}});
await p.screenshot({path:`${out}/03-carrossel-panorama.png`});await b.close();})();
