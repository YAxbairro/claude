// Carrossel Painel I — «Da ideia à conquista»: capa + 4 oradores + moderadora + fecho (7 slides, 1080x1350).
// Fotos normalizadas em img/painel1/*.png (900x1100, olhos em (450,380), distância entre olhos = 100 px).
// Uso: NODE_PATH=$(npm root -g) node 14-painel1.js
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const {C}=require('./base');const {N,L,CR,B3,SKY}=C;
const LG=f=>fs.readFileSync(path.resolve(__dirname,'../../materiais/00-logo/aviao',f),'utf8');
const b64=(p,t='png')=>`data:image/${t};base64,`+fs.readFileSync(p).toString('base64');
const PH=k=>b64(path.join(__dirname,'img/painel1',k+'.png'));
const QR=b64(path.resolve(__dirname,'../inscricao-qr/qr-inscricao-aviao.png'));
const out=path.join(__dirname,'14-painel1');fs.mkdirSync(out,{recursive:true});
const TOTAL=7;

// foto: io = distância entre olhos pretendida, (ex,ey) = posição dos olhos na caixa
const foto=(k,io,ex,ey)=>{const s=io/100;return `<img src="${PH(k)}" style="position:absolute;width:${900*s}px;left:${ex-450*s}px;top:${ey-380*s}px">`;};

const P=[
 {k:'ariana',tag:'ORADORA',nome:'ARIANA FERNANDES TAVARES',papel:'Fundadora da ARICAP Imobiliária',
  f:[['PERCURSO','Emigrou para França e regressou 20 anos depois'],['HOJE','Acompanha investidores da diáspora no imobiliário']],stub:'Regressou da diáspora<br>e criou o seu negócio'},
 {k:'alzira',tag:'ORADORA',nome:'ALZIRA PINTO',papel:'Empresária, auditora e mentora',
  f:[['NEGÓCIOS','Gráfica, agência de viagens, rent-a-car e imobiliário'],['MENTORA','Apoia jovens a empreender']],stub:'Da gestão pública<br>ao empreendedorismo'},
 {k:'dilma',tag:'ORADORA',nome:'DILMA VIEIRA',papel:'Gestora da Incubadora BIC',
  f:[['IMPACTO','Mais de 1500 empreendedores formados'],['EXPERIÊNCIA','+20 anos, 9 em promoção empresarial']],stub:'Ajuda a transformar<br>ideias em negócios'},
 {k:'antonio',tag:'ORADOR',nome:'ANTÓNIO DE PINA',papel:'Fundador da Cabo Verde Basketball League',
  f:[['FORBES AFRICA','30 Under 30 · capa (2021)'],['PERCURSO','Nasceu nos EUA, jogou na Europa, voltou a Cabo Verde']],stub:'Da diáspora nos EUA<br>para Cabo Verde'},
 {k:'ana',tag:'MODERADORA',nome:'ANA MILEIDA LEAL',papel:'Relações públicas · liderança juvenil',
  f:[['JUVENTUDE DOS PALOP','Coordenadora Nacional · Cabo Verde'],['100 MULHERES PALOP 2026','E Líder Emergente · Cabo Verde 100']],stub:'Conduz a conversa<br>do Painel I'},
];

// rota contínua: a mesma linha tracejada atravessa todos os slides; cada slide tem a sua escala
const rota=i=>`<svg class="rota" width="1080" height="80"><line x1="0" y1="40" x2="1080" y2="40" stroke="${SKY}" stroke-width="3" stroke-dasharray="2 14" stroke-linecap="round" opacity=".7"/>
<circle cx="540" cy="40" r="11" fill="${i===TOTAL-1?L:CR}"/><circle cx="540" cy="40" r="20" fill="none" stroke="${L}" stroke-width="2" opacity=".6"/></svg>`;

const css=`*{margin:0;box-sizing:border-box}
body{width:1080px;height:1350px;position:relative;overflow:hidden;font-family:Inter;background:radial-gradient(1100px 900px at 85% 0%,#0A3A9E,${N} 55%,#011B57);color:${CR}}
.top{position:absolute;left:60px;right:60px;top:52px;display:flex;justify-content:space-between;align-items:center}.top svg{height:84px;width:auto}
.top b{font:800 22px Inter;letter-spacing:6px;color:${L};text-align:right}.top b i{display:block;font:600 18px Inter;letter-spacing:3px;color:${SKY};font-style:normal;margin-top:6px}
.rota{position:absolute;left:0;bottom:118px}
.foot{position:absolute;left:60px;right:60px;bottom:50px;display:flex;justify-content:space-between;font:800 20px Inter;letter-spacing:4px;color:${SKY}}.foot em{font-style:normal;color:${CR}}
.card{position:absolute;left:56px;right:56px;top:178px;height:952px;border-radius:30px;background:${CR};overflow:hidden;box-shadow:0 40px 80px rgba(0,8,40,.55);color:${N}}
.ph{position:relative;height:590px;overflow:hidden;background:radial-gradient(640px 480px at 70% 18%,${B3},${N} 78%)}
.ph .tag{position:absolute;left:28px;top:26px;background:${L};color:${N};font:800 22px Inter;letter-spacing:5px;padding:10px 15px;border-radius:8px;z-index:2}
.ph .pn{position:absolute;right:28px;top:26px;font:800 18px Inter;letter-spacing:5px;color:${CR};border:2px solid rgba(252,245,226,.4);padding:9px 13px;border-radius:8px;z-index:2}
.nm{padding:26px 44px 0;font:400 86px/1 Anton;white-space:nowrap}
.pp{padding:8px 44px 0;font:700 29px/1.25 Inter;color:${B3}}
.fx{display:grid;grid-template-columns:1fr 1fr;gap:28px;padding:22px 44px 0}
.fx div{border-left:5px solid ${L};padding-left:14px}.fx small{display:block;font:800 16px Inter;letter-spacing:3px;color:${B3}}.fx span{display:block;font:700 23px/1.28 Inter;margin-top:4px}
.stub{position:absolute;left:0;right:0;bottom:0;height:112px;background:${L};border-top:4px dashed rgba(1,39,118,.45);display:flex;align-items:center;justify-content:space-between;padding:0 44px}
.stub p{font:400 34px/1.05 Anton;color:${N}}.stub b{font:800 17px Inter;letter-spacing:4px;color:${N};text-align:right}.stub b i{display:block;font:400 44px Anton;letter-spacing:1px;font-style:normal}`;

const fit=`<script>document.fonts.ready.then(()=>{for(const e of document.querySelectorAll('.nm')){const w=e.parentElement.clientWidth-88;let f=86;while(e.scrollWidth>w&&f>40){f-=2;e.style.fontSize=f+'px'}}})</script>`;
const page=(i,body,extra='')=>`<html><head><meta charset="utf-8"><style>${css}${extra}</style></head><body>
<div class="top">${LG('logo-aviao-horizontal-sobre-escuro.svg')}<b>PAINEL I<i>${i+1} / ${TOTAL}</i></b></div>
${body}${rota(i)}<div class="foot"><span><em>4 JAN 2027</em> · 14H00</span><span>CÂMARA MUNICIPAL DA PRAIA</span></div>${fit}</body></html>`;

const S=[];
// 1 · CAPA
S.push(page(0,`<div class="cv">
<span class="lb">PAINEL I</span>
<h1>DA IDEIA<em>À CONQUISTA</em></h1>
<p class="sb">Jovens que empreendem e constroem em Cabo&nbsp;Verde</p>
<div class="ro">${P.slice(0,4).map(p=>`<div class="pr"><div class="ci">${foto(p.k,62,110,100)}</div><b>${p.nome.split(' ')[0]}<br><i>${p.nome.split(' ').slice(-1)[0]==='PINA'?'DE PINA':p.nome.split(' ').slice(-1)[0]}</i></b></div>`).join('')}</div>
<div class="md"><div class="ci sm">${foto('ana',40,58,52)}</div><span><small>MODERAÇÃO</small>ANA MILEIDA LEAL</span></div>
</div>`,`.cv{position:absolute;left:60px;right:60px;top:200px}
.lb{display:inline-block;background:${L};color:${N};font:800 24px Inter;letter-spacing:6px;padding:11px 16px;border-radius:8px}
h1{margin-top:30px;font:400 140px/1.04 Anton;color:${CR}}h1 em{display:block;margin-top:22px;font-style:normal;color:${L}}
.sb{margin-top:22px;font:600 34px/1.3 Inter;color:${CR}}
.ro{display:grid;grid-template-columns:repeat(4,1fr);gap:22px;margin-top:40px}
.pr b{display:block;margin-top:14px;font:400 30px/1.05 Anton;color:${CR};text-align:center}.pr b i{font-style:normal;color:${SKY}}
.ci{position:relative;width:220px;height:220px;border-radius:50%;overflow:hidden;background:radial-gradient(160px 160px at 60% 25%,${B3},#0A2A86);border:4px solid ${CR};margin:0 auto}
.md{display:flex;align-items:center;gap:20px;margin-top:30px;padding-top:24px;border-top:2px solid rgba(110,152,232,.35)}
.ci.sm{width:116px;height:116px;margin:0;border-width:3px}
.md span{font:400 40px/1.05 Anton;color:${CR}}.md small{display:block;font:800 17px Inter;letter-spacing:5px;color:${L};margin-bottom:6px}`));

// 2–6 · PESSOAS
P.forEach((p,j)=>{const n=j<4?`ORADOR${p.tag.endsWith('A')?'A':''} ${j+1}/4`:'MODERAÇÃO PAINEL I';
S.push(page(j+1,`<div class="card"><div class="ph">${foto(p.k,104,484,262)}<span class="tag">${p.tag}</span><span class="pn">PAINEL I</span></div>
<div class="nm">${p.nome}</div><div class="pp">${p.papel}</div>
<div class="fx">${p.f.map(([a,b])=>`<div><small>${a}</small><span>${b}</span></div>`).join('')}</div>
<div class="stub"><p>${p.stub}</p><b>${n.split(' ')[0]}<i>${n.split(' ')[1]}</i></b></div></div>`));});

// 7 · FECHO: os perfis do painel + inscrição
const PERF=['Regressaram da diáspora e criaram negócios em Cabo Verde','Regressaram com ideias e estão a desenvolver projetos','Transformaram projetos em negócios','Nunca emigraram e criaram os seus próprios negócios'];
S.push(page(6,`<div class="cv"><span class="lb">NO PALCO</span>
<h2>JOVENS CABO-VERDIANOS QUE:</h2>
<ol>${PERF.map((t,i)=>`<li><span>0${i+1}</span>${t}</li>`).join('')}</ol>
<div class="ins"><img src="${QR}"><div><small>INSCRIÇÃO</small><b>form.jotform.com/<br>263344011190041</b><p>Lugares limitados.</p></div></div></div>`,
`.cv{position:absolute;left:60px;right:60px;top:200px}
.lb{display:inline-block;background:${L};color:${N};font:800 24px Inter;letter-spacing:6px;padding:11px 16px;border-radius:8px}
h2{margin-top:26px;font:400 74px/1 Anton;color:${CR}}
ol{list-style:none;margin-top:30px}li{display:grid;grid-template-columns:86px 1fr;align-items:center;padding:20px 0;border-top:2px solid rgba(110,152,232,.35);font:700 31px/1.25 Inter;color:${CR}}
li span{font:400 46px Anton;color:${L}}
.ins{display:flex;align-items:center;gap:30px;margin-top:34px;background:${CR};border-radius:24px;padding:24px 30px;color:${N}}
.ins img{width:190px;height:190px}.ins small{font:800 18px Inter;letter-spacing:5px;color:${B3}}.ins b{display:block;margin-top:8px;font:400 40px/1.08 Anton}.ins p{margin-top:10px;font:700 22px Inter;color:${B3}}`));

(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350}});
for(const [i,h] of S.entries()){await p.setContent(h);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);await p.screenshot({path:`${out}/painel1-${i+1}.png`});}
await b.close();
require('child_process').execSync(`python3 -c "
from PIL import Image
ims=[Image.open('${out}/painel1-%d.png'%i).convert('RGB').resize((360,450)) for i in range(1,${TOTAL}+1)]
s=Image.new('RGB',(360*${TOTAL},450),'white')
for i,im in enumerate(ims): s.paste(im,(i*360,0))
s.save('${out}/comparar.jpg',quality=88)"`);})();
