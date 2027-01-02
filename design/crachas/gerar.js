// Crachás Conecta Diáspora 2027 — A6 vertical (105x148 mm, 1240x1748 px a 300 dpi), estilo cartão de embarque.
// Uso: NODE_PATH=$(npm root -g) node gerar.js   (lê ../confirmacao/participantes.json, que não vai para o repositório)
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const R=p=>path.resolve(__dirname,p);
const N='#012776',L='#ECFA4D',CR='#FCF5E2',B3='#1E56C8',SKY='#6E98E8',DK='#011B57',TX='#0B1B4D';
const LG=f=>fs.readFileSync(R('../../materiais/00-logo/aviao/'+f),'utf8');
const logoD=LG('logo-aviao-horizontal-sobre-escuro.svg').replace('<svg ','<svg class="lg" ');
const simb=LG('simbolo-aviao-claro-transparente.svg').replace('<svg ','<svg class="sy" ');
const simbD=LG('simbolo-aviao-escuro-transparente.svg').replace('<svg ','<svg class="syd" ');
const ANTON=`@font-face{font-family:Anton;src:url(data:font/woff2;base64,${fs.readFileSync(R('../confirmacao/fontes/anton.woff2')).toString('base64')}) format('woff2')}`;
const img=p=>'data:image/png;base64,'+fs.readFileSync(R(p)).toString('base64');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const nomeBonito=s=>s.trim().replace(/\s+/g,' ').toLowerCase().split(' ').map((w,i)=>(i>0&&['da','de','do','das','dos','e'].includes(w))?w:w.replace(/(^|[.\-])(\p{L})/gu,(m,p,c)=>p+c.toUpperCase())).join(' ');
const slug=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
let bars='';{let x=0;const ws=[3,1,2,1,4,1,1,3,2,1,1,2,3,1,2,4,1,1,2,1,3,1,2,2,1,4,1,2,1,3,1,1,2];for(const [i,w] of ws.entries()){if(i%2==0)bars+=`<rect x="${x}" y="0" width="${w*3}" height="200" fill="${N}"/>`;x+=w*3+3}}
const W=1240,H=1748,PERF=1300;
// papéis: cor do talão
const COR={ORADOR:[L,N],ORADORA:[L,N],MODERADORA:[SKY,N],'ORADOR(A)':[L,N],PARTICIPANTE:[N,CR],ORGANIZAÇÃO:[B3,CR],'MESTRE DE CERIMÓNIAS':[SKY,N]};
const css=`${ANTON}*{margin:0;padding:0;box-sizing:border-box}
body{width:${W}px;height:${H}px;overflow:hidden;font-family:Inter;position:relative;background:${CR}}
.hd{position:absolute;left:0;right:0;top:0;height:360px;background:radial-gradient(900px 500px at 80% 0%,#0A3A9E,${N} 60%,${DK});overflow:hidden}
.slot{position:absolute;left:50%;top:54px;width:200px;height:34px;margin-left:-100px;border-radius:17px;background:${CR};opacity:.95}
.lg{position:absolute;left:50%;top:118px;height:150px;width:auto;transform:translateX(-50%)}
.bp{position:absolute;left:0;right:0;top:290px;text-align:center;font:800 24px Inter;letter-spacing:9px;color:${L}}
.gu{position:absolute;left:0;top:360px}
.bd{position:absolute;left:80px;right:80px;top:400px;bottom:${H-PERF+30}px;text-align:center}
small{display:block;font:800 24px Inter;letter-spacing:6px;color:${B3}}
.nm{font-family:Anton;color:${N};line-height:1.02;margin:0 auto}
.cg{margin-top:18px;font:600 34px/1.3 Inter;color:${TX}}
.ph{width:400px;height:400px;border-radius:50%;margin:0 auto;overflow:hidden;position:relative;border:10px solid ${L};background:${SKY}}
.ph img{position:absolute;width:125%;left:-12.5%;top:-6%}
.ph .ini{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:400 170px Anton;color:${CR}}
.rt{position:absolute;left:80px;right:80px;bottom:${H-PERF+215}px;display:flex;align-items:center;gap:22px}
.rt b{font:400 46px/1 Anton;color:${N}}.rt i{flex:1;border-top:4px dashed ${SKY}}.sy{width:64px;height:auto}
.fs{position:absolute;left:80px;right:80px;bottom:${H-PERF+60}px;display:grid;grid-template-columns:1fr .8fr 1.5fr;gap:18px;text-align:left}
.fs b{display:block;margin-top:8px;font:800 30px/1.15 Inter;color:${N}}
.perf{position:absolute;left:0;right:0;top:${PERF}px;border-top:6px dashed rgba(1,39,118,.45);z-index:3}
.nt{position:absolute;top:${PERF-34}px;width:68px;height:68px;border-radius:50%;background:${N};z-index:4}
.st{position:absolute;left:0;right:0;top:${PERF+3}px;bottom:0;padding:60px 80px 0;display:flex;justify-content:space-between;align-items:flex-start}
.st h2{font:400 120px/0.95 Anton}.st p{margin-top:16px;font:800 28px/1.3 Inter;letter-spacing:2px}
.st .rgt{text-align:right}.st .num{font:400 90px/1 Anton}
.paper{position:absolute;inset:0;pointer-events:none;mix-blend-mode:multiply;opacity:.5;background:url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.7' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(#n)' opacity='.12'/></svg>`)}")}`;
let guil='';for(let i=0;i<16;i++){let p=[];for(let x=-20;x<=W+20;x+=12)p.push(`${x},${(20+i*26+14*Math.sin(x/90+i*.45)).toFixed(1)}`);guil+=`<polyline points="${p.join(' ')}" fill="none" stroke="${B3}" stroke-width="1.3" opacity=".08"/>`}
const fit=`<script>document.fonts.ready.then(()=>{document.querySelectorAll('[data-fit]').forEach(e=>{const mw=+e.dataset.fit,ml=+(e.dataset.lines||1);let fs=+e.dataset.fs;e.style.fontSize=fs+'px';
for(let k=0;k<40;k++){const lh=fs*1.02;const lines=Math.round(e.scrollHeight/lh);if(e.scrollWidth<=mw+1&&lines<=ml)break;fs*=.96;e.style.fontSize=fs+'px'}});window.PRONTO=true})</script>`;
// frente
function frente(o){ // o: {nome, papel, sub, cargo, foto, ini, num, tipo:'orador'|'part'|'org'|'branco'}
 const [bg,fg]=COR[o.papel]||[CR,N];
 let body='';
 if(o.tipo==='orador'){
  const ph=o.foto?`<img src="${o.foto}" style="${o.fotoCss||''}">`:`<div class="ini">${esc(o.ini||'')}</div>`;
  body=`<div class="ph" style="border-color:${L}">${ph}</div>
  <div class="nm" data-fit="1080" data-lines="1" data-fs="104" style="margin-top:34px;max-width:1080px;white-space:nowrap">${esc(o.nome)}</div>
  <div class="cg">${esc(o.cargo||'')}</div>`;
 }else if(o.tipo==='branco'){
  body=`<div class="ph" style="width:300px;height:300px;border-color:${bg===CR?L:bg};background:${CR};border-style:dashed"><div class="ini" style="color:${SKY};font-size:60px;font-family:Inter;font-weight:800;letter-spacing:6px">FOTO</div></div>
  <div style="margin:30px auto 0;width:900px;border-bottom:4px solid ${N};height:80px"></div><small style="margin-top:16px">NOME · NAME</small>
  <div style="margin:26px auto 0;width:900px;border-bottom:3px solid ${SKY};height:46px"></div><small style="margin-top:16px;color:${SKY}">INSTITUIÇÃO · CARGO</small>`;
 }else{ // participante / organização
  body=`<small style="margin-top:40px">${o.tipo==='org'?'EQUIPA · STAFF':'PASSAGEIRO · PASSENGER'}</small>
  ${o.nome?`<div class="nm" data-fit="1080" data-lines="2" data-fs="150" style="margin-top:40px;max-width:1080px">${esc(o.nome)}</div>`:`<div style="margin:110px auto 0;width:1000px;border-bottom:5px solid ${N};height:110px"></div><small style="margin-top:18px">ESCREVE O TEU NOME · WRITE YOUR NAME</small>`}
  <div style="margin:${o.nome?70:80}px auto 0;display:flex;justify-content:center">${simb.replace('class="sy"','class="sy" style="width:190px;height:auto"')}</div>`;
 }
 return `<html><head><meta charset="utf-8"><style>${css}</style></head><body>
 <div class="hd"><div class="slot"></div>${logoD}<div class="bp">CARTÃO DE EMBARQUE · BOARDING PASS</div></div>
 <svg class="gu" width="${W}" height="440">${guil}</svg><div class="paper"></div>
 <div class="bd">${body}</div>
 <div class="rt"><b>DIÁSPORA</b><i></i>${simb}<i></i><b>PRAIA</b></div>
 <div class="fs"><div><small style="font-size:20px">DATA</small><b>04 JAN 2027</b></div><div><small style="font-size:20px">HORA</small><b>14H00</b></div><div><small style="font-size:20px">PORTA</small><b>SALÃO DO MUNÍCIPE</b></div></div>
 <div class="nt" style="left:-34px"></div><div class="nt" style="right:-34px"></div><div class="perf"></div>
 <div class="st" style="background:${bg};color:${fg}"><div><h2 data-fit="800" data-fs="120" style="white-space:nowrap">${esc(o.papel)}</h2><p>${o.sub||''}</p></div>
  <div class="rgt">${o.num?`<div class="num" style="color:${o.tipo==='part'?L:fg}">Nº ${String(o.num).padStart(3,'0')}</div>`:''}<svg width="170" height="${o.num?110:190}" viewBox="0 0 180 200" preserveAspectRatio="none" style="margin-top:14px">${bars.replace(new RegExp(N,'g'),fg)}</svg></div></div>
 ${fit}</body></html>`;
}
// verso: programa
const PROG=[['14H00','Receção e credenciação'],['14H15','Sessão de abertura e apresentação do projeto'],['14H30','Conferência inaugural · PRAIA EMPREENDE'],['15H00','Painel I · Da Ideia à Conquista'],['16H20','Painel II · Do Projeto ao Investimento'],['17H45','Debate aberto e interação com as instituições'],['17H55','Síntese, agradecimentos e encerramento']];
const verso=()=>`<html><head><meta charset="utf-8"><style>${css}
body{background:radial-gradient(1300px 900px at 80% 0%,#0A3A9E,${N} 55%,${DK})}
.pt{position:absolute;left:90px;right:90px;top:200px}.pt h1{font:400 120px/1 Anton;color:${CR}}.pt h1 span{color:${L}}
.pt .meta{margin-top:18px;font:800 26px/1.5 Inter;letter-spacing:3px;color:${SKY}}
.row{display:flex;gap:34px;padding:26px 0;border-bottom:2px dashed rgba(110,152,232,.45);align-items:baseline}
.row b{font:400 50px/1 Anton;color:${L};width:170px;flex:none}.row i{font:700 33px/1.3 Inter;color:${CR};font-style:normal}
.syd{position:absolute;right:-180px;bottom:-140px;width:900px;height:auto;opacity:.08}
</style></head><body><div class="slot" style="background:${CR}"></div>${simbD}
<div class="pt"><h1>PROGRAMA <span>·</span> 04 JAN</h1><div class="meta">SALÃO DO MUNÍCIPE · CÂMARA MUNICIPAL DA PRAIA</div>
<div style="margin-top:40px">${PROG.map(([h,a])=>`<div class="row"><b>${h}</b><i>${esc(a)}</i></div>`).join('')}</div></div>
<div style="position:absolute;left:90px;right:90px;bottom:90px;display:flex;justify-content:space-between;align-items:center">${logoD.replace('class="lg"','style="height:120px;width:auto"')}<span style="font:800 24px Inter;letter-spacing:6px;color:${SKY}">#CONECTADIASPORA2027</span></div>
</body></html>`;
// ---------- pessoas ----------
const P1='../embarque-ticket/img/painel1/';
const ORADORES=[
 {nome:'ARIANA FERNANDES TAVARES',papel:'ORADORA',sub:'PAINEL I<br>DA IDEIA À CONQUISTA',cargo:'Fundadora da ARICAP Imobiliária',foto:img(P1+'ariana.png')},
 {nome:'ALZIRA PINTO',papel:'ORADORA',sub:'PAINEL I<br>DA IDEIA À CONQUISTA',cargo:'Empresária, auditora e mentora',foto:img(P1+'alzira.png')},
 {nome:'DILMA VIEIRA',papel:'ORADORA',sub:'PAINEL I<br>DA IDEIA À CONQUISTA',cargo:'Gestora da Incubadora BIC',foto:img(P1+'dilma.png')},
 {nome:'ANTÓNIO DE PINA',papel:'ORADOR',sub:'PAINEL I<br>DA IDEIA À CONQUISTA',cargo:'Fundador da Cabo Verde Basketball League',foto:img(P1+'antonio.png')},
 {nome:'ANA MILEIDA LEAL',papel:'MODERADORA',sub:'PAINEL I<br>DA IDEIA À CONQUISTA',cargo:'Relações públicas · liderança juvenil',foto:img(P1+'ana.png')},
 {nome:'JOSÉ VARELA',papel:'ORADOR',sub:'PAINEL II<br>DO PROJETO AO INVESTIMENTO',cargo:'Analista Financeiro · Pró-Capital',foto:img('../painel2/img/jose-varela-busto-recorte.png'),fotoCss:'width:150%;left:-38%;top:-2%'},
 {nome:'MÓNICA TAVARES',papel:'MODERADORA',sub:'PAINEL II<br>DO PROJETO AO INVESTIMENTO',cargo:'Formadora e consultora em imagem profissional',foto:img(P1+'monica.png')},
 {nome:'LARISSA MOREIRA',papel:'MESTRE DE CERIMÓNIAS',sub:'CONECTA DIÁSPORA 2027',cargo:'Comunicação · liderança juvenil',foto:img(P1+'larissa.png'),fotoCss:'width:150%;left:-25%;top:-14%'},
 {nome:'INDIRA ALMEIDA',papel:'ORADORA',sub:'PAINEL II<br>DO PROJETO AO INVESTIMENTO',cargo:'Diretora de Gestão de Programas · Pró-Empresa',ini:'IA'},
].map(o=>({...o,tipo:'orador'}));
const BRANCOS=[{papel:'ORADOR(A)',sub:'CONFERÊNCIA INAUGURAL<br>PRAIA EMPREENDE',tipo:'branco',f:'orador-branco-conferencia'},{papel:'ORADOR(A)',sub:'PAINEL II<br>DO PROJETO AO INVESTIMENTO',tipo:'branco',f:'orador-branco-painel2'},
 {papel:'MODERADORA',sub:'',tipo:'branco',f:'moderacao-branco'},{papel:'ORGANIZAÇÃO',sub:'CONECTA DIÁSPORA 2027',tipo:'org',f:'organizacao'},{papel:'PARTICIPANTE',sub:'CONECTA DIÁSPORA 2027',tipo:'part',f:'participante-branco'}];
const LISTA=JSON.parse(fs.readFileSync(R('../confirmacao/participantes.json'),'utf8'));
const CANCELADOS=new Set([15]);
const PARTS=LISTA.map((p,i)=>({num:i+1,nome:nomeBonito(p.nome),papel:'PARTICIPANTE',sub:'CONECTA DIÁSPORA 2027',tipo:'part'})).filter(p=>!CANCELADOS.has(p.num));
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:W,height:H}});
 const shot=async(html,file)=>{fs.mkdirSync(path.dirname(file),{recursive:true});await pg.setContent(html);await pg.waitForFunction(()=>window.PRONTO!==false,{timeout:20000}).catch(()=>{});await pg.waitForTimeout(250);await pg.screenshot({path:file});};
 const out={oradores:[],brancos:[],participantes:[]};
 for(const o of ORADORES){const f=R(`saida/oradores/${slug(o.nome)}.png`);await shot(frente(o),f);out.oradores.push(f)}
 for(const o of BRANCOS){const f=R(`saida/em-branco/${o.f}.png`);await shot(frente(o),f);out.brancos.push(f)}
 for(const o of PARTS){const f=R(`saida/participantes/${String(o.num).padStart(3,'0')}-${slug(o.nome)}.png`);await shot(frente(o),f);out.participantes.push(f)}
 await pg.setContent(verso());await pg.waitForTimeout(300);await pg.screenshot({path:R('saida/verso-programa.png')});
 // folhas A4 para imprimir: 4 crachás por folha (100x141 mm cada, com marcas de corte)
 const sheet=(files,title)=>{let pages='';for(let i=0;i<files.length;i+=4){pages+=`<div class="pg">${files.slice(i,i+4).map((f,k)=>`<img src="file://${f}" style="left:${5+(k%2)*100}mm;top:${7.5+Math.floor(k/2)*141}mm">`).join('')}
  ${[5,105,205].map(x=>`<i style="left:${x}mm;top:0;width:0;height:6mm;border-left:.2mm solid #999"></i><i style="left:${x}mm;bottom:0;width:0;height:6mm;border-left:.2mm solid #999"></i>`).join('')}
  ${[7.5,148.5,289.5].map(y=>`<i style="top:${y}mm;left:0;height:0;width:4mm;border-top:.2mm solid #999"></i><i style="top:${y}mm;right:0;height:0;width:4mm;border-top:.2mm solid #999"></i>`).join('')}</div>`}
  return `<html><head><style>@page{size:A4;margin:0}*{margin:0}.pg{width:210mm;height:297mm;position:relative;page-break-after:always;overflow:hidden}.pg img{position:absolute;width:100mm;height:141mm}.pg i{position:absolute}</style></head><body>${pages}</body></html>`};
 fs.mkdirSync(R('saida/pdf'),{recursive:true});
 const toJpg=f=>{const j=f.replace(/\.png$/,'.jpg').replace('/saida/','/saida/_jpg/');fs.mkdirSync(path.dirname(j),{recursive:true});require('child_process').execFileSync('ffmpeg',['-y','-loglevel','error','-i',f,'-q:v','3',j]);return j};
 const pdf=async(files,name)=>{files=files.map(toJpg);const p2=await b.newPage();const hf=R('saida/pdf/_tmp.html');fs.writeFileSync(hf,sheet(files));await p2.goto('file://'+hf);await p2.waitForLoadState('load');await p2.waitForTimeout(500);await p2.pdf({path:R('saida/pdf/'+name),format:'A4',printBackground:true});await p2.close()};
 await pdf(out.oradores,'oradores-a4.pdf');await pdf([...out.brancos,...out.brancos.slice(-1),...out.brancos.slice(-1),...out.brancos.slice(-1)],'em-branco-a4.pdf');
 for(let i=0;i<out.participantes.length;i+=24)await pdf(out.participantes.slice(i,i+24),`participantes-a4-parte${i/24+1}.pdf`);await pdf(Array(4).fill(R('saida/verso-programa.png')),'verso-programa-a4.pdf');
 fs.rmSync(R('saida/pdf/_tmp.html'),{force:true});fs.rmSync(R('saida/_jpg'),{recursive:true,force:true});await b.close();console.log('ok',out.oradores.length,out.brancos.length,out.participantes.length)})();
