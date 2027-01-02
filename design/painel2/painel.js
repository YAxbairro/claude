// Posts do Painel II (uma instituição por post). Uso: NODE_PATH=$(npm root -g) node painel.js
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const N='#012776',L='#ECFA4D',CR='#FCF5E2',B3='#1E56C8',SKY='#6E98E8',TX='#0B1B4D';
const LG=f=>fs.readFileSync(path.resolve(__dirname,'../../materiais/00-logo/aviao',f),'utf8');
const IMG=f=>f.endsWith('.svg')?'data:image/svg+xml;base64,'+fs.readFileSync(path.join(__dirname,'img',f)).toString('base64'):'data:image/png;base64,'+fs.readFileSync(path.join(__dirname,'img',f)).toString('base64');
const ANTON=`@font-face{font-family:Anton;src:url(data:font/woff2;base64,${fs.readFileSync(path.resolve(__dirname,'../confirmacao/fontes/anton.woff2')).toString('base64')}) format('woff2')}`;
const arc=(x0,y0,x1,y1,c,o,h=260)=>`<path d="M${x0},${y0} Q${(x0+x1)/2},${Math.min(y0,y1)-h} ${x1},${y1}" fill="none" stroke="${c}" stroke-width="3" stroke-dasharray="2 14" stroke-linecap="round" opacity="${o}"/>`;
const P=[
 {id:'pro-capital',logo:'pc-branco.svg',lw:520,foto:'jose-varela-busto-recorte.png',fs:0.354,fx:920,fy:20,papel:'ORADOR',nome:'JOSÉ VARELA',cargo:'Analista Financeiro',inst:'Pró-Capital · Sociedade de Capital de Risco'},
 {id:'pro-garante',logo:'pg-branco.svg',lw:640,papel:'ORADORA',nome:'ANTÓNIA CARDOSO',cargo:'Presidente do Conselho de Administração',inst:'Pró-Garante · Sociedade de Garantia Mútua'},
 {id:'moderacao-monica',logoHtml:`<div style="position:absolute;left:60px;top:50%;transform:translateY(-50%)"><div style="font:800 20px Inter;letter-spacing:6px;color:${L}">PAINEL II</div><div style="font:400 76px/0.95 Anton;color:${CR};margin-top:12px">MODERAÇÃO</div><div style="font:600 24px/1.35 Inter;color:${SKY};margin-top:14px">Conduz a conversa<br>com as instituições</div></div>`,fotoCss:'width:560px;left:441px;top:-70px',foto:'monica-tavares-norm.png',papel:'MODERADORA',nome:'MÓNICA TAVARES',cargo:'Formadora e consultora em imagem profissional',inst:'Mestre em Gestão Empresarial · ISCAC Coimbra'},
 {id:'pro-empresa',logo:'pe-branco.png',lw:700,papel:'ORADORA',nome:'INDIRA ALMEIDA',cargo:'Diretora de Gestão de Programas',inst:'Pró-Empresa · Instituto de Apoio e Promoção Empresarial'},
];
const html=p=>`<html><head><meta charset="utf-8"><style>${ANTON}*{margin:0;box-sizing:border-box}
body{width:1080px;height:1350px;position:relative;overflow:hidden;font-family:Inter;background:radial-gradient(1100px 900px at 85% 0%,#0A3A9E,${N} 55%,#011B57)}
.a{position:absolute}.top{left:56px;right:56px;top:54px;display:flex;justify-content:space-between;align-items:center}.top svg{height:84px;width:auto}
.top b{font:800 24px Inter;letter-spacing:6px;color:${L};text-align:right}.top b i{display:block;font:500 20px Inter;letter-spacing:1px;color:${SKY};font-style:normal;margin-top:6px}
.card{left:44px;right:44px;top:190px;height:1040px;border-radius:30px;background:${CR};overflow:hidden;box-shadow:0 34px 70px rgba(0,8,40,.5)}
.hd{left:44px;right:44px;top:34px;display:flex;justify-content:space-between;font:800 18px Inter;letter-spacing:5px;color:${B3}}
.lp{left:40px;right:40px;top:84px;height:300px;border-radius:20px;background:radial-gradient(500px 300px at 75% 10%,${B3},${N} 75%);display:flex;align-items:center;justify-content:center;overflow:hidden}
.lp img{width:${p.lw}px;max-height:190px;object-fit:contain;position:relative}
.tag{left:44px;top:418px;display:flex;gap:10px}.tag span{font:800 20px Inter;letter-spacing:4px;padding:9px 14px;border-radius:7px}
.tag .t1{background:${L};color:${N}}.tag .t2{background:${N};color:${CR}}
.nm{left:44px;right:44px;top:478px;font:400 92px/1 Anton;color:${N};white-space:nowrap}
.cg{left:44px;right:44px;top:590px;border-left:6px solid ${L};padding-left:16px}.cg b{display:block;font:700 30px Inter;color:${N}}.cg span{display:block;margin-top:6px;font:600 24px Inter;color:${B3}}
.pf{left:20px;right:20px;top:730px;border-top:4px dashed rgba(1,39,118,.3)}
.n1,.n2{top:708px;width:46px;height:46px;border-radius:50%;background:${N}}.n1{left:-23px}.n2{right:-23px}
.st{left:0;right:0;top:752px;bottom:0;background:${L};padding:38px 44px}
.st small{display:block;font:800 18px Inter;letter-spacing:5px;color:${N}}
.st h2{margin-top:10px;font:400 64px/1 Anton;color:${N}}.st p{margin-top:12px;font:600 25px/1.35 Inter;color:${N};max-width:760px}
.foto .lp{height:400px}.foto .tag{top:518px}.foto .nm{top:578px}.foto .cg{top:690px}.foto .pf{top:830px}.foto .n1,.foto .n2{top:808px}.foto .st{top:852px;padding:30px 44px}.foto .st h2{margin-top:8px}.foto .st p{max-width:none;margin-top:8px;font-size:22px}
.ft{left:56px;right:56px;bottom:46px;display:flex;justify-content:space-between;font:800 22px Inter;letter-spacing:4px;color:${CR}}.ft span{color:${L}}
</style></head><body class="${p.foto?'foto':''}">
<svg width="1080" height="1350" class="a" style="left:0;top:0">${arc(-60,240,620,60,SKY,.5)}${arc(500,260,1140,120,L,.6,180)}</svg>
<div class="a top">${LG('logo-aviao-horizontal-sobre-escuro.svg')}<b>PAINEL II<i>Do projeto ao investimento</i></b></div>
<div class="a card">
<div class="a hd"><span>CARTÃO DE EMBARQUE · PAINEL II</span><span>CD 2027</span></div>
<div class="a lp"><svg class="a" style="left:0;top:0" width="1000" height="${p.foto?400:300}">${arc(-20,280,420,70,SKY,.45,200)}${p.foto?'':arc(560,300,1010,90,L,.55,160)}</svg>${p.foto?`${p.logoHtml||`<img src="${IMG(p.logo)}" style="position:absolute;left:60px;top:50%;transform:translateY(-50%);width:${Math.min(p.lw,380)}px">`}<img src="${IMG(p.foto)}" style="position:absolute;max-height:none;${p.fotoCss||`width:${1684*p.fs}px;left:${740-p.fx*p.fs}px;top:${34-p.fy*p.fs}px`}">`:`<img src="${IMG(p.logo)}">`}</div>
<div class="a tag"><span class="t1">${p.papel}</span><span class="t2">PAINEL II</span></div>
<div class="a nm" id="nm">${p.nome}</div>
<div class="a cg"><b>${p.cargo}</b><span>${p.inst}</span></div>
<div class="a n1"></div><div class="a n2"></div><div class="a pf"></div>
<div class="a st"><small>TEMA DO PAINEL</small><h2>DO PROJETO AO INVESTIMENTO</h2><p>Instituições, financiamento e oportunidades para empreender em Cabo&nbsp;Verde</p></div>
</div>
<div class="a ft"><div>4 JAN 2027 · <span>14H00</span></div><div>CÂMARA MUNICIPAL DA PRAIA</div></div>
</body></html>`;
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:1080,height:1350}});
for(const p of P){await pg.setContent(html(p));await pg.evaluate(async()=>{await document.fonts.ready;const e=document.getElementById('nm'),w=e.parentElement.clientWidth-88;let f=92;while(e.scrollWidth>w&&f>40){f-=2;e.style.fontSize=f+'px'}});
await pg.waitForTimeout(300);await pg.screenshot({path:path.join(__dirname,`painel2-${p.id}.png`)});}
await b.close();
require('child_process').execSync(`python3 -c "
from PIL import Image
ims=[Image.open('${__dirname}/painel2-'+n+'.png').convert('RGB').resize((540,675)) for n in ['pro-capital','pro-garante','pro-empresa']]
s=Image.new('RGB',(540*3+40,675),'white')
for i,im in enumerate(ims): s.paste(im,(i*560,0))
s.save('${__dirname}/comparar.jpg',quality=88)"`);})();
