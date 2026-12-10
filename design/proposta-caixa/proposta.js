// Proposta de parceria CAIXA (Caixa Económica de Cabo Verde) — linha embarque, variante da proposta anterior. Gera mockups, slides PNG e PDF.
// Uso: NODE_PATH=$(npm root -g) node proposta.js
const fs=require('fs');const path=require('path');const {chromium}=require('playwright');
const R=p=>path.resolve(__dirname,p);const LG=p=>fs.readFileSync(path.resolve(__dirname,'../../materiais/00-logo',p),'utf8');
const b64=(p,m='image/png')=>`data:${m};base64,`+fs.readFileSync(p).toString('base64');
const CONTACTO=JSON.parse(fs.existsSync(R('contacto.json'))?fs.readFileSync(R('contacto.json'),'utf8'):'{"nome":"[Nome]","tel":"[Telefone]","email":"[E-mail]"}');
const N='#012776',L='#ECFA4D',CR='#FCF5E2',B3='#1E56C8',SKY='#6E98E8',TX='#0B1B4D',MUT='#B9C7E6',DK='#011B57';
const svgc=(f,c)=>LG(f).replace('<svg ',`<svg class="${c}" `);
const lgE=c=>svgc('aviao/logo-aviao-horizontal-sobre-escuro.svg',c), lgC=c=>svgc('aviao/logo-aviao-horizontal-sobre-claro.svg',c);
const syE=c=>svgc('aviao/simbolo-aviao-escuro-transparente.svg',c), syC=c=>svgc('aviao/simbolo-aviao-claro-transparente.svg',c);
const CX=b64(R('img/caixa_logo_verde.svg'),'image/svg+xml'), CXW=b64(R('img/caixa_logo_white.svg'),'image/svg+xml'), G='#6CB33F';
const chip=(h,pad=18)=>`<span class="chip" style="display:inline-flex;align-items:center;background:#fff;border-radius:${Math.round(h*.22)}px;padding:${pad}px ${Math.round(pad*1.4)}px"><img src="${CX}" style="height:${h}px;display:block"></span>`;
const noise=(o,f)=>`url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${f}' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(#n)' opacity='${o}'/></svg>`)}")`;
const arc=(x0,y0,x1,y1,c,o,h=260,w=3)=>`<path d="M${x0},${y0} Q${(x0+x1)/2},${Math.min(y0,y1)-h} ${x1},${y1}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="2 14" stroke-linecap="round" opacity="${o}"/>`;
const flap=(s,cls='')=>`<div class="flap ${cls}">${[...s].map(ch=>ch==' '?'<i></i>':`<b><s>${ch}</s></b>`).join('')}</div>`;
let bars='';{let x=0;const ws=[3,1,2,1,4,1,1,3,2,1,1,2,3,1,2,4,1,1,2,1,3,1,2,2,1,4,1,2,1,3,1,1,2];for(const [i,w] of ws.entries()){if(i%2==0)bars+=`<rect x="${x}" y="0" width="${w*3}" height="200" fill="${N}"/>`;x+=w*3+3;}}
const barSvg=(w,h)=>`<svg width="${w}" height="${h}" viewBox="0 0 180 200" preserveAspectRatio="none">${bars}</svg>`;
let guil='';for(let i=0;i<14;i++){let p=[];for(let x=-20;x<=1960;x+=12)p.push(`${x},${(40+i*13+9*Math.sin(x/80+i*.45)).toFixed(1)}`);guil+=`<polyline points="${p.join(' ')}" fill="none" stroke="${B3}" stroke-width="1.2" opacity=".09"/>`}
const stamp=(t)=>`<svg class="stamp" viewBox="-125 -125 250 250"><defs><path id="cp${t.id}" d="M0,-92 A92,92 0 1 1 -0.1,-92"/><filter id="ink${t.id}"><feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" result="t"/><feColorMatrix in="t" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.5 1.45" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter></defs>
<g filter="url(#ink${t.id})" fill="none" stroke="${t.c||B3}"><circle r="118" stroke-width="6"/><circle r="70" stroke-width="3"/>
<text font-family="Inter" font-weight="800" font-size="19" letter-spacing="5" fill="${t.c||B3}" stroke="none"><textPath href="#cp${t.id}">${t.ring}</textPath></text>
<text y="-6" text-anchor="middle" font-family="Anton" font-size="${t.bs||44}" fill="${t.c||B3}" stroke="none">${t.big}</text>
<text y="26" text-anchor="middle" font-family="Inter" font-weight="800" font-size="18" letter-spacing="3" fill="${t.c||B3}" stroke="none">${t.mid}</text>
<text y="49" text-anchor="middle" font-family="Inter" font-weight="700" font-size="13" letter-spacing="3" fill="${t.c||B3}" stroke="none">${t.low}</text></g></svg>`;
const CSS=`*{margin:0;box-sizing:border-box}
.flap{display:flex;gap:8px}.flap i{width:34px}
.flap b{position:relative;display:flex;align-items:center;justify-content:center;border-radius:9px;background:linear-gradient(180deg,#15327F 0%,#0D2468 49.5%,#03123F 50%,#0A1F5C 100%);box-shadow:0 10px 20px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.09);padding:0 10px}
.flap b s{text-decoration:none;font-family:Anton;color:${CR}}
.flap b:after{content:'';position:absolute;left:0;right:0;top:50%;height:3px;margin-top:-1px;background:#010A2A}
.flap.lime b s{color:${L}}
.stamp{position:absolute}`;

// =============== MOCKUPS (novo design) ===============
const MK={};
MK.post=[1080,1350,`<style>${CSS}
body{width:1080px;height:1350px;position:relative;overflow:hidden;font-family:Inter;background:radial-gradient(1100px 900px at 85% 0%,#0A3A9E,${N} 55%,${DK})}
.bg{position:absolute;inset:0;background:${noise(.16,.85)};mix-blend-mode:overlay;z-index:20}
.back{position:absolute;left:92px;top:92px;width:952px;height:1170px;border-radius:30px;background:${B3};transform:rotate(3.2deg)}
.card{position:absolute;left:64px;top:70px;width:952px;height:1210px;background:${CR};border-radius:30px;overflow:hidden;transform:rotate(-1.6deg);box-shadow:0 40px 80px rgba(0,8,40,.55)}
.hd{display:flex;justify-content:space-between;align-items:center;padding:42px 56px 0}.lg{height:100px;width:auto}
.hd b{font:800 21px Inter;letter-spacing:6px;color:${N};text-align:right}.hd b i{display:block;font:400 19px Inter;letter-spacing:1px;color:${B3}}
.pill{display:inline-block;margin:40px 56px 0;background:${N};color:${L};font:800 22px Inter;letter-spacing:6px;padding:12px 22px;border-radius:8px}
.bai{display:block;margin:54px 56px 10px;height:150px}
.t{padding:40px 56px 0;font:400 92px/1 Anton;color:${N}}.t em{font-style:normal;color:${B3}}
.f{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;padding:40px 56px 0}.f small{display:block;font:700 15px Inter;letter-spacing:3px;color:${B3};margin-bottom:6px}.f b{font:800 26px/1.2 Inter;color:${N}}
.pf{position:absolute;left:0;right:0;top:960px;border-top:4px dashed rgba(1,39,118,.45)}.nt{position:absolute;top:932px;width:60px;height:60px;border-radius:50%;background:${N}}
.stub{position:absolute;left:0;right:0;top:962px;bottom:0;background:${L};padding:50px 56px}.stub h2{font:400 82px/1 Anton;color:${N}}.stub p{font:700 26px Inter;color:${N};margin-top:10px}
.bc{position:absolute;right:56px;top:50px}
</style><div class="back"></div><div class="card"><div class="hd">${lgC('lg')}<b>CARTÃO DE EMBARQUE<i>Boarding pass</i></b></div>
<div class="pill">PARCEIRA PRINCIPAL</div><img class="bai" src="${CX}">
<div class="t">ANFITRIÃ DO<br><em>CONECTA DIÁSPORA 2027</em></div>
<div class="f"><div><small>LOCAL</small><b>Auditório da Caixa</b></div><div><small>DESTINO</small><b>Cidade da Praia</b></div><div><small>VOO</small><b>CD 2027</b></div></div>
<div class="nt" style="left:-30px"></div><div class="nt" style="right:-30px"></div><div class="pf"></div>
<div class="stub"><h2>4 JAN 2027</h2><p>A Caixa combina com a diáspora</p><div class="bc">${barSvg(120,200)}</div></div></div><div class="bg"></div>`];
MK.cracha=[600,920,`<style>${CSS}
body{width:600px;height:920px;position:relative;overflow:hidden;font-family:Inter;background:transparent}
.c{position:absolute;inset:0;border-radius:28px;background:${CR};overflow:hidden;box-shadow:0 20px 40px rgba(0,0,0,.25)}
.c:before{content:'';position:absolute;inset:0;background:${noise(.10,.65)};mix-blend-mode:multiply}
.hole{position:absolute;left:250px;top:26px;width:100px;height:22px;border-radius:11px;background:#9aa3b8;z-index:3}
.hd{position:relative;background:${N};height:200px;padding:74px 36px 0;display:flex;justify-content:space-between;align-items:flex-start}.lg{height:86px;width:auto}
.hd b{font:800 14px Inter;letter-spacing:4px;color:${L};text-align:right;margin-top:10px}.hd b i{display:block;font:400 13px Inter;color:${MUT};letter-spacing:1px}
.n{position:relative;padding:40px 36px 0}.n small{font:800 14px Inter;letter-spacing:4px;color:${B3}}.n h1{font:400 84px/1 Anton;color:${N};margin-top:6px}.n p{font:700 22px Inter;color:${TX};margin-top:8px}
.rt{position:relative;display:flex;align-items:center;gap:14px;padding:34px 36px 0}.rt b{font:400 64px/1 Anton;color:${N}}.rt i{flex:1;border-top:3px dashed ${SKY}}.sy{width:60px;height:auto}
.pf{position:absolute;left:0;right:0;top:640px;border-top:3px dashed rgba(1,39,118,.45)}
.stub{position:absolute;left:0;right:0;top:642px;bottom:0;background:${L};padding:30px 36px}.stub h2{font:400 58px/1 Anton;color:${N}}
.stub small{display:block;font:800 13px Inter;letter-spacing:4px;color:${N};margin-top:26px}.stub img{height:86px;margin-top:8px}
</style><div class="c"><div class="hd">${lgE('lg')}<b>PARTICIPANTE<i>Boarding pass</i></b></div><div class="hole"></div>
<div class="n"><small>PASSAGEIRO</small><h1>NOME<br>APELIDO</h1><p>Lisboa, Portugal</p></div>
<div class="rt"><b>DSP</b><i></i>${syC('sy')}<i></i><b>RAI</b></div><div class="pf"></div>
<div class="stub"><h2>4 JAN 2027</h2><small>PARCEIRA PRINCIPAL</small><div style="margin-top:10px">${chip(56,14)}</div></div></div>`];
let rep='';for(let r=0;r<5;r++)for(let c=0;c<5;c++){const x=40+c*330+(r%2?165:0)-165,y=50+r*200;rep+=((r+c)%2)?`<img src="${CXW}" style="position:absolute;left:${x+30}px;top:${y+22}px;width:240px">`:`<div style="position:absolute;left:${x}px;top:${y}px;width:300px">${lgE('rl')}</div>`;}
MK.backdrop=[1600,1000,`<style>${CSS}body{width:1600px;height:1000px;position:relative;overflow:hidden;background:${N}}.rl{width:300px;height:auto}
.g{position:absolute;inset:0;background:${noise(.14,.85)};mix-blend-mode:overlay}</style>${rep}<div class="g"></div>`];

// =============== SLIDES 1920×1080 ===============
const S=[];
const SCSS=`${CSS}
body{margin:0;font-family:Inter}
.sl{position:relative;width:1920px;height:1080px;overflow:hidden;page-break-after:always;break-after:page}
.dark{background:radial-gradient(1400px 1000px at 85% 0%,#0A3A9E,${N} 55%,${DK})}
.cream{background:${CR}}
.cream:before{content:'';position:absolute;inset:0;background:${noise(.10,.65)};mix-blend-mode:multiply;z-index:0}
.grain{position:absolute;inset:0;background:${noise(.15,.85)};mix-blend-mode:overlay;z-index:40;pointer-events:none}
.art{position:absolute;inset:0;z-index:1}
.in{position:absolute;inset:0;padding:90px 110px;z-index:5}
.lbl{font:800 22px Inter;letter-spacing:7px;color:${L}}.cream .lbl{color:${B3}}
.h{margin-top:20px;font:400 96px/1.02 Anton;color:${CR}}.cream .h{color:${N}}.h em{font-style:normal;color:${L}}.cream .h em{color:${B3}}
.foot{position:absolute;left:110px;right:110px;bottom:46px;display:flex;justify-content:space-between;align-items:center;z-index:6;font:800 15px Inter;letter-spacing:5px;color:${SKY}}
.cream .foot{color:${B3}}.foot .fl{height:44px;width:auto}
.src{font:italic 400 17px Inter;letter-spacing:0;color:${MUT}}.cream .src{color:#4D6390}`;
const foot=(n,dark=true,src='')=>`<div class="foot">${dark?lgE('fl'):lgC('fl')}<span class="src">${src}</span><span>PROPOSTA CAIXA · ${String(n).padStart(2,'0')} / 09</span></div>`;
const bgArt=(a)=>`<svg class="art" width="1920" height="1080">${a}</svg>`;

// 1 CAPA — o próprio cartão de embarque
S.push(`<div class="sl dark">${bgArt(arc(-80,300,900,60,SKY,.5,300)+arc(1300,1120,2000,560,SKY,.4,300)+arc(1350,60,1990,380,L,.6,220)+'<circle cx="900" cy="60" r="8" fill="'+L+'"/>')}
<style>.cv{position:absolute;left:120px;top:110px;width:1680px;height:820px;z-index:5;display:flex;transform:rotate(-1.2deg);filter:drop-shadow(0 40px 60px rgba(0,8,40,.55))}
.cv .bk{position:absolute;left:30px;top:24px;width:1680px;height:820px;border-radius:34px;background:${B3};transform:rotate(2.6deg);z-index:-1}
.cv .m{position:relative;flex:1;background:${CR};border-radius:34px 0 0 34px;padding:56px 64px;overflow:hidden}
.cv .m:before{content:'';position:absolute;inset:0;background:${noise(.10,.65)};mix-blend-mode:multiply}
.cv .m>*{position:relative}
.cv .gl{position:absolute!important;left:0;top:470px}
.cv .hd{display:flex;justify-content:space-between;align-items:center}.cv .lg{height:96px;width:auto}
.cv .hd b{font:800 20px Inter;letter-spacing:6px;color:${N};text-align:right}.cv .hd b i{display:block;font:400 18px Inter;letter-spacing:1px;color:${B3}}
.cv .pill{display:inline-block;margin-top:40px;background:${N};color:${L};font:800 20px Inter;letter-spacing:6px;padding:11px 20px;border-radius:8px}
.cv h1{margin-top:22px;font:400 98px/1.02 Anton;color:${N}}.cv h1 em{font-style:normal;color:${B3}}
.cv .fs{display:flex;gap:64px;margin-top:34px}.cv .fs small{display:block;font:800 15px Inter;letter-spacing:4px;color:${B3};margin-bottom:6px}.cv .fs b{font:800 26px Inter;color:${N}}
.cv .s{position:relative;width:440px;background:${L};border-radius:0 34px 34px 0;border-left:5px dashed rgba(1,39,118,.45);padding:56px 48px;display:flex;flex-direction:column}
.cv .s small{font:800 15px Inter;letter-spacing:4px;color:${N}}.cv .s h2{font:400 100px/1 Anton;color:${N};margin-top:6px}.cv .s p{font:700 24px/1.3 Inter;color:${N};margin-top:8px}
.cv .s .x{margin-top:auto;display:flex;align-items:center;gap:18px}.cv .s .x img{height:96px}.cv .s .x span{font:400 40px Anton;color:${N}}
.cv .nt{position:absolute;right:412px;width:56px;height:56px;border-radius:50%;background:${N};z-index:3}
.cv .stamp{width:220px;height:220px;right:130px;top:360px;transform:rotate(-14deg);opacity:.92;z-index:4}
</style>
<div class="cv"><div class="bk"></div><div class="m"><svg class="gl" width="1300" height="220">${guil}</svg>
<div class="hd">${lgC('lg')}<b>CARTÃO DE EMBARQUE<i>Proposta de parceria · Partnership proposal</i></b></div>
<div class="pill">À ATENÇÃO DA ADMINISTRAÇÃO · CAIXA ECONÓMICA DE CABO VERDE</div>
<h1>O BANCO QUE COMBINA<br>COMIGO TAMBÉM COMBINA<br><em>COM QUEM ESTÁ LÁ FORA.</em></h1>
<div class="fs"><div><small>PASSAGEIRO</small><b>Caixa Económica de Cabo Verde</b></div><div><small>CLASSE</small><b>Parceira principal & anfitriã</b></div><div><small>VOO</small><b>CD 2027</b></div></div></div>
<div class="s"><small>DATA · DESTINO</small><h2>4 JAN<br>2027</h2><p>Auditório da Caixa<br>Cidade da Praia</p><div class="x">${chip(70,20)}</div></div>
<div class="nt" style="top:-28px"></div><div class="nt" style="bottom:-28px"></div>
${stamp({id:'c',ring:'CHECK-IN · CONECTA DIÁSPORA · 2027 ·',big:'PRAIA',mid:'04·01·27',low:'CAIXA · ANFITRIÃ'})}</div>
<div class="grain"></div></div>`);

// 2 OPORTUNIDADE — painel de partidas com os números
S.push(`<div class="sl dark">${bgArt(arc(-60,980,700,760,SKY,.35,200))}<style>
.op .flap b{height:150px}.op .flap b s{font-size:112px}
.nums{display:grid;grid-template-columns:repeat(3,1fr);gap:50px;margin-top:56px}
.nums p{margin-top:22px;font:500 25px/1.35 Inter;color:${MUT}}.nums p b{color:${CR}}
.orig{margin-top:56px}.orig small{font:800 16px Inter;letter-spacing:5px;color:${SKY}}
.bar{display:flex;height:64px;margin-top:14px;border-radius:10px;overflow:hidden}.bar div{display:flex;align-items:center;padding:0 20px;font:800 21px Inter;color:${N}}
.op .q{margin-top:40px;font:700 28px/1.35 Inter;color:${CR};max-width:1500px}.op .q em{font-style:normal;color:${L}}
</style><div class="in op"><div class="lbl">A OPORTUNIDADE</div><div class="h">A DIÁSPORA JÁ SUSTENTA A ECONOMIA.</div>
<div class="nums"><div>${flap('1,5 M')}<p><b>cabo-verdianos na diáspora</b>, em mais de 40 países: três vezes a população residente.</p></div>
<div>${flap('278 M€','lime')}<p><b>em remessas em 2024</b>, o valor mais alto de sempre.</p></div>
<div>${flap('+12%')}<p><b>de remessas no 1.º trimestre de 2026</b> face ao ano anterior. O fluxo continua a crescer.</p></div></div>
<div class="orig"><small>DE ONDE VÊM AS REMESSAS</small><div class="bar"><div style="width:32%;background:${L}">32 % Portugal</div><div style="width:29%;background:${CR}">29 % EUA</div><div style="width:19%;background:${SKY}">19 % França</div><div style="width:20%;background:#9FB2DA">20 % Outros</div></div></div>
<div class="q">As remessas já valem 11,6 % do PIB. Quem as envia é quem, um dia, quer comprar casa, abrir empresa ou investir. <em>E escolhe o banco de casa em que confia.</em></div></div>
${foot(2,true,'Fontes: Ministério das Comunidades (2023); Banco de Cabo Verde (2024; 1.º trim. 2026); INE (2024).')}<div class="grain"></div></div>`);

// 3 PORQUÊ A CAIXA — três portas de embarque (o que a Caixa já faz)
const why=[['PORTA 01','CONTA EMIGRANTE','A Caixa já abre contas a quem vive fora, por consulado ou correio. No evento, abre-se cara a cara.'],['PORTA 02','EDUCAÇÃO FINANCEIRA','O formato que a Caixa levou aos CVMA («Talento no Palco, Segurança nas Finanças»), agora para quem quer investir em casa.'],['PORTA 03','IMÓVEIS & CRÉDITO','Imóveis Caixa e crédito para emigrantes: o que a diáspora procura quando vem de férias.']];
S.push(`<div class="sl cream"><style>
.gates{display:grid;grid-template-columns:repeat(3,1fr);gap:40px;margin-top:64px}
.gt{position:relative;background:#fff;border-radius:24px;overflow:hidden;box-shadow:0 20px 40px rgba(1,39,118,.12);height:440px;display:flex;flex-direction:column}
.gt .tp{background:${N};padding:26px 34px;display:flex;justify-content:space-between;align-items:center}.gt .tp b{font:400 44px Anton;color:${L}}.gt .tp span{font:800 15px Inter;letter-spacing:4px;color:${SKY}}
.gt.on .tp{background:${L}}.gt.on .tp b{color:${N}}.gt.on .tp span{color:${N}}
.gt h3{padding:34px 34px 0;font:400 46px/1.05 Anton;color:${N}}.gt p{padding:16px 34px 0;font:500 25px/1.4 Inter;color:${TX}}
.gt .st{margin:auto 34px 30px;align-self:flex-start;font:800 15px Inter;letter-spacing:4px;color:${N};border:2px solid ${N};padding:8px 12px;border-radius:6px}
.gt .st i{display:inline-block;width:11px;height:11px;border-radius:50%;background:${G};margin-right:8px}
.note{margin-top:46px;font:500 26px/1.4 Inter;color:${TX};max-width:1640px}.note b{color:${N}}
</style><div class="in"><div class="lbl">PORQUÊ A CAIXA</div><div class="h">A CAIXA JÁ ESTÁ <em>NA DIÁSPORA.</em></div>
<div class="gates">${why.map(([g,h,d],i)=>`<div class="gt${i==1?' on':''}"><div class="tp"><b>${g}</b><span>EMBARQUE</span></div><h3>${h}</h3><p>${d}</p><span class="st"><i></i>JÁ FAZ · NO EVENTO</span></div>`).join('')}</div>
<div class="note"><b>Quase um século de história e cerca de um terço do mercado.</b> A Caixa é o banco de Cabo Verde, e a diáspora é o Cabo Verde que está lá fora. Ser a anfitriã do primeiro grande encontro com ela é a extensão natural do que já faz.</div></div>
${foot(3,false,'Fontes: caixa.cv (Emigrantes; Notícias, jun. 2026); canal oficial da Caixa.')}<div class="grain"></div></div>`);

// 4 O EVENTO — degradê azul → lima (como o carrossel)
S.push(`<div class="sl" style="background:linear-gradient(in oklab 100deg,${DK} 0%,${N} 30%,#3F7B9A 72%,${L} 112%)">${bgArt(arc(1100,980,1990,300,CR,.5,300))}<style>
.ev{display:grid;grid-template-columns:1fr 760px;gap:80px}
.ev .h{font-size:88px}.ev .tg{margin-top:30px;font:800 22px Inter;letter-spacing:6px;color:${L}}
.ev .sb{margin-top:22px;font:500 28px/1.4 Inter;color:${CR};max-width:820px}
.ev .bd{margin-top:-10px;background:rgba(1,16,64,.82);border:2px solid rgba(110,152,232,.3);border-radius:26px;padding:20px 40px}
.ev .r{display:grid;grid-template-columns:210px 1fr;gap:20px;padding:22px 0;border-bottom:2px dashed rgba(110,152,232,.3)}.ev .r:last-child{border:0}
.ev .r small{font:400 32px/1.1 Anton;color:${L}}.ev .r span{font:600 23px/1.35 Inter;color:${CR}}
</style><div class="in"><div class="ev"><div><div class="lbl">O EVENTO</div><div class="h">UM ENCONTRO PARA TRANSFORMAR <em>LIGAÇÃO EM INVESTIMENTO.</em></div>
<div class="sb">O Conecta Diáspora 2027 junta jovens cabo-verdianos da diáspora e de cá, empreendedores, investidores e as instituições que decidem, no mesmo dia e na mesma sala.</div>
<div class="tg">EMPREENDEDORISMO · PARTILHA · CONEXÕES</div></div>
<div class="bd"><div class="r"><small>QUANDO</small><span>4 de janeiro de 2027, quando a diáspora está em casa de férias</span></div>
<div class="r"><small>PORTA A</small><span>Experiências de quem regressou e empreendeu</span></div>
<div class="r"><small>PORTA B</small><span>Conversa com entidades de apoio ao empreendedorismo e ao investimento</span></div>
<div class="r"><small>JÁ A BORDO</small><span>António de Pina, empreendedor da diáspora nos EUA, fundador da Cabo Verde Basketball League</span></div></div></div></div>
${foot(4,true)}<div class="grain"></div></div>`);

// 5 A PROPOSTA — três bilhetes
const pr=[['01','ANFITRIÃ','O Conecta Diáspora 2027 acontece no Auditório da sede da Caixa, na Praia, e é comunicado como «Auditório da Caixa · Praia».'],['02','PARCEIRA PRINCIPAL','A Caixa é o único banco parceiro da primeira edição (exclusividade no setor bancário) e assina o evento ao lado da organização.'],['03','SESSÃO CAIXA','Um momento do programa conduzido pela Caixa: «Investir em casa, com segurança», no formato do workshop dos CVMA.']];
S.push(`<div class="sl cream"><style>
.tks{display:grid;grid-template-columns:repeat(3,1fr);gap:40px;margin-top:64px}
.tk{position:relative;border-radius:26px;overflow:hidden;height:470px;display:flex;flex-direction:column;box-shadow:0 24px 44px rgba(1,39,118,.18)}
.tk .a{flex:1;background:${N};padding:36px 36px 0}.tk.on .a{background:${L}}
.tk .a b{font:400 72px/1 Anton;color:${L}}.tk.on .a b{color:${N}}
.tk h3{margin-top:14px;font:400 44px/1.05 Anton;color:${CR}}.tk.on h3{color:${N}}
.tk p{margin-top:14px;font:500 23px/1.4 Inter;color:${MUT}}.tk.on p{color:${N}}
.tk .z{height:84px;background:${CR};border-top:4px dashed rgba(1,39,118,.4);display:flex;align-items:center;justify-content:space-between;padding:0 36px;font:800 16px Inter;letter-spacing:4px;color:${N}}
.tk .z svg{height:44px;width:120px}
.tk .nt{position:absolute;bottom:62px;width:44px;height:44px;border-radius:50%;background:${CR}}
.pnote{margin-top:44px;font:italic 500 26px Inter;color:#4D6390}
</style><div class="in"><div class="lbl">A PROPOSTA</div><div class="h">CAIXA, <em>PARCEIRA PRINCIPAL E ANFITRIÃ.</em></div>
<div class="tks">${pr.map(([n,h,d],i)=>`<div class="tk${i==1?' on':''}"><div class="a"><b>${n}</b><h3>${h}</h3><p>${d}</p></div><div class="z"><span>CD 2027 · CAIXA</span>${barSvg(120,44)}</div><div class="nt" style="left:-22px"></div><div class="nt" style="right:-22px"></div></div>`).join('')}</div>
<div class="pnote">Apoio financeiro e/ou em espécie (técnica, catering, impressos) a acordar em reunião. Estamos abertos a outros formatos.</div></div>
${foot(5,false)}<div class="grain"></div></div>`);

// 6 O QUE A CAIXA RECEBE — painel de partidas
const cp=[['VISIBILIDADE','Logo no backdrop, palco, roll-ups, crachás, fitas, t-shirts e ecrã. «Auditório da Caixa» em toda a comunicação.'],['VOZ NO PALCO','Intervenção na abertura e a Sessão Caixa de educação financeira para quem quer investir em Cabo Verde.'],['BALCÃO CAIXA','Stand próprio, como nas feiras: Conta Emigrante, Caixanet e Caixa Mobile, cartão Tubarão, crédito e Imóveis Caixa.'],['CAMPANHA','Anúncio de parceira, presença em todas as publicações até 4 de janeiro e conteúdo conjunto sobre investir em casa.'],['RELAÇÃO','Convites para a administração e contacto com os participantes que o aceitem (com consentimento).'],['RELATÓRIO','Depois do evento: participantes, países de origem, alcance digital, fotografias e vídeo.']];
S.push(`<div class="sl" style="background:radial-gradient(1200px 700px at 50% -10%,#0E2A78,#020B2E 60%,#01061C)"><style>
.bdx{position:absolute;left:70px;right:70px;top:60px;bottom:120px;border-radius:30px;background:linear-gradient(180deg,#06185A,#020C33);border:3px solid #18337A;box-shadow:inset 0 0 90px rgba(0,0,0,.5);z-index:2}
.bdi{position:absolute;left:70px;right:70px;top:60px;padding:46px 60px;z-index:5}
.bdi .tt{display:flex;justify-content:space-between;align-items:flex-end;padding-bottom:22px;border-bottom:2px solid #16306F}
.bdi .tt .flap b{height:96px}.bdi .tt .flap b s{font-size:70px}.bdi .tt span{font:800 18px Inter;letter-spacing:6px;color:${SKY}}
.bdi .hd,.bdi .rw{display:grid;grid-template-columns:90px 330px 1fr 190px;gap:20px;align-items:center}
.bdi .hd{padding:18px 0 10px;font:800 14px Inter;letter-spacing:5px;color:${SKY};border-bottom:2px solid #16306F}
.bdi .rw{padding:19px 0;border-bottom:2px solid #16306F}.bdi .rw:last-child{border:0}
.bdi .rw .k{font:400 34px Anton;color:${SKY}}.bdi .rw h4{font:400 36px Anton;color:${L};letter-spacing:.5px}.bdi .rw p{font:500 22px/1.35 Inter;color:${CR}}
.bdi .rw .st{justify-self:end;font:800 15px Inter;letter-spacing:4px;color:${N};background:${L};padding:9px 12px;border-radius:5px}
</style><div class="bdx"></div><div class="bdi"><div class="tt">${flap('O QUE A CAIXA RECEBE','lime')}<span>CHEGADAS · ARRIVALS</span></div>
<div class="hd"><span>Nº</span><span>CONTRAPARTIDA</span><span>DETALHE</span><span style="justify-self:end">ESTADO</span></div>
${cp.map(([h,d],i)=>`<div class="rw"><span class="k">0${i+1}</span><h4>${h}</h4><p>${d}</p><span class="st">INCLUÍDO</span></div>`).join('')}</div>
${foot(6,true)}<div class="grain"></div></div>`);

// 7 ASSIM FICARIA — mockups
S.push(`<div class="sl cream"><style>
.mk{position:absolute;z-index:5}.mk img{display:block;border-radius:16px;box-shadow:0 24px 50px rgba(1,39,118,.25)}
.mk span{display:block;margin-top:14px;font:800 15px Inter;letter-spacing:4px;color:${B3}}
</style><div class="in"><div class="lbl">ASSIM FICARIA</div><div class="h">A CAIXA EM <em>CADA PORTA DE EMBARQUE.</em></div></div>
<div class="mk" style="left:110px;top:330px"><img src="MK_post" style="height:600px"><span>ANÚNCIO DE PARCEIRO · INSTAGRAM</span></div>
<div class="mk" style="left:640px;top:330px"><img src="MK_backdrop" style="height:600px;width:960px;object-fit:cover"><span>BACKDROP PARA FOTOGRAFIAS</span></div>
<div class="mk" style="left:1640px;top:420px;transform:rotate(4deg)"><img src="MK_cracha" style="height:440px;box-shadow:none;filter:drop-shadow(0 20px 30px rgba(1,39,118,.3))"><span>CRACHÁ</span></div>
${foot(7,false)}<div class="grain"></div></div>`);

// 8 PRÓXIMOS PASSOS — itinerário de voo
const tl=[['ESTA SEMANA','Reunião de 30 minutos e visita ao auditório'],['ATÉ 17 DEZ','Acordo sobre o formato da parceria'],['ATÉ 19 DEZ','Termo assinado e logo da Caixa nos materiais'],['20 DEZ – 3 JAN','Campanha digital com a Caixa'],['4 JAN 2027','Conecta Diáspora no Auditório da Caixa'],['JANEIRO','Relatório final para a Caixa']];
S.push(`<div class="sl dark">${bgArt(`<path d="M150,560 C450,420 700,700 960,560 S1500,420 1780,560" fill="none" stroke="${SKY}" stroke-width="5" stroke-dasharray="2 18" stroke-linecap="round"/>`)}<style>
.it{position:absolute;left:110px;right:110px;top:470px;height:200px;z-index:5}
.st8{position:absolute;width:280px;transform:translateX(-50%);text-align:center}
.st8 .d{width:34px;height:34px;border-radius:50%;background:${N};border:5px solid ${SKY};margin:0 auto}.st8.on .d{background:${L};border-color:${L};box-shadow:0 0 0 12px rgba(236,250,77,.2)}
.st8 h4{margin-top:22px;font:400 38px Anton;color:${CR}}.st8.on h4{color:${L}}.st8 p{margin-top:8px;font:500 21px/1.35 Inter;color:${MUT}}
.nb{position:absolute;left:110px;right:110px;bottom:140px;z-index:5;font:700 28px/1.4 Inter;color:${CR}}.nb em{font-style:normal;color:${L}}
</style><div class="in"><div class="lbl">PRÓXIMOS PASSOS</div><div class="h">O ITINERÁRIO <em>ATÉ 4 DE JANEIRO.</em></div></div>
<div class="it">${tl.map(([h,d],i)=>{const xs=[40,370,700,1030,1360,1660],ys=[90,40,95,90,40,90];return `<div class="st8${i==4?' on':''}" style="left:${xs[i]}px;top:${ys[i]-17}px"><div class="d"></div><h4>${h}</h4><p>${d}</p></div>`}).join('')}</div>
<div class="nb">O calendário é curto porque o evento aproveita as férias da diáspora. <em>Uma decisão até 17 de dezembro dá tempo para tudo.</em></div>
${foot(8,true)}<div class="grain"></div></div>`);

// 9 FECHO
S.push(`<div class="sl dark">${bgArt(arc(-60,330,900,60,SKY,.5,300)+arc(1100,1120,2000,560,SKY,.4,300)+arc(1300,60,1990,380,L,.6,220)+'<circle cx="900" cy="60" r="8" fill="'+L+'"/>')}<style>
.fc{display:grid;grid-template-columns:1fr 640px;gap:80px;align-items:center;height:100%}
.fc .h{font-size:120px}
.fc .ct{background:${CR};border-radius:28px;overflow:hidden;box-shadow:0 30px 60px rgba(0,8,40,.5);transform:rotate(2deg)}
.fc .ct .a{padding:40px 44px}.fc .ct small{display:block;font:800 15px Inter;letter-spacing:4px;color:${B3};margin-top:22px}.fc .ct small:first-child{margin-top:0}
.fc .ct b{display:block;font:800 30px Inter;color:${N};margin-top:4px}
.fc .ct .z{background:${L};border-top:4px dashed rgba(1,39,118,.45);padding:30px 44px;display:flex;align-items:center;justify-content:space-between}
.fc .ct .z span{font:400 46px Anton;color:${N}}.fc .ct .z img{height:80px}
</style><div class="in"><div class="fc"><div><div class="lbl">VAMOS CONVERSAR?</div><div class="h">DA DIÁSPORA<br>A CABO VERDE.<br><em>IDEIAS QUE<br>NOS LIGAM.</em></div></div>
<div class="ct"><div class="a"><small>CONTACTO</small><b>${CONTACTO.nome}</b>${CONTACTO.tel?`<small>TELEFONE</small><b>${CONTACTO.tel}</b>`:''}<small>E-MAIL</small><b>${CONTACTO.email}</b></div>
<div class="z"><span>4 JAN 2027</span>${chip(54,14)}</div></div></div></div>
${foot(9,true)}<div class="grain"></div></div>`);

(async()=>{const b=await chromium.launch();const out=R('saida');fs.mkdirSync(out+'/slides',{recursive:true});fs.mkdirSync(out+'/mockups',{recursive:true});
const p=await b.newPage();
const mk={};for(const [k,[w,h,html]] of Object.entries(MK)){await p.setViewportSize({width:w,height:h});await p.setContent('<html><head><meta charset="utf-8"></head><body style="margin:0">'+html+'</body></html>');await p.waitForTimeout(300);
const f=`${out}/mockups/caixa-${k}.png`;await p.screenshot({path:f,omitBackground:k==='cracha'});mk[k]=b64(f);}
const doc='<html><head><meta charset="utf-8"><style>'+SCSS+'@page{size:1920px 1080px;margin:0}</style></head><body>'+S.join('').replace('MK_post',mk.post).replace('MK_backdrop',mk.backdrop).replace('MK_cracha',mk.cracha)+'</body></html>';
await p.setViewportSize({width:1920,height:1080});await p.setContent(doc);await p.waitForTimeout(800);
const els=await p.$$('.sl');for(let i=0;i<els.length;i++)await els[i].screenshot({path:`${out}/slides/slide-${String(i+1).padStart(2,'0')}.png`});
// PDF leve (≈2 MB) a partir dos PNG
require('child_process').execSync(`python3 -c "from PIL import Image;import glob;i=[Image.open(f).convert('RGB') for f in sorted(glob.glob('${out}/slides/*.png'))];i[0].save('${out}/Proposta_Parceria_Caixa_Conecta_Diaspora_2027.pdf',save_all=True,append_images=i[1:],resolution=144,quality=85)"`);
await b.close();})();
