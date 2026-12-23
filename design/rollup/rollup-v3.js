// Roll-up 85 x 200 cm — v3: simples (só nome + logo) com padrão/textura de fundo. 6 opções.
// Uso: NODE_PATH=$(npm root -g) node rollup-v3.js [escala]   (1 px = 1 mm; impressão: escala 5)
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const N='#012776',L='#ECFA4D',CR='#FCF5E2',B3='#1E56C8',SKY='#6E98E8',DK='#011B57';
const A=f=>fs.readFileSync(path.resolve(__dirname,'../../materiais/00-logo/aviao',f),'utf8');
const SYM='data:image/svg+xml;base64,'+Buffer.from(A('simbolo-aviao-escuro-transparente.svg')).toString('base64');
const SC=Number(process.argv[2]||1),W=850,H=2000;
const out=path.join(__dirname,SC>1?'impressao-v3':'preview-v3');fs.mkdirSync(out,{recursive:true});
const base=`*{margin:0;box-sizing:border-box}body{width:${W}px;height:${H}px;position:relative;overflow:hidden}.a{position:absolute}svg{display:block}
.lg{left:50%;top:330px;transform:translateX(-50%);width:700px;z-index:5}.lg svg{width:100%;height:auto}`;
const logo=(v='sobre-escuro')=>`<div class="a lg">${A('logo-aviao-vertical-'+v+'.svg')}</div>`;
const grain=(op=.10)=>`<svg class="a" style="left:0;top:0;z-index:4;opacity:${op};mix-blend-mode:overlay" width="${W}" height="${H}"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="100%" height="100%" filter="url(#g)"/></svg>`;
// arcos do símbolo (dois círculos entrelaçados) repetidos em ondas
const ondas=(cx,cy,col,op)=>{let s='';for(let r=120;r<2200;r+=46){s+=`<circle cx="${cx-59*r/100}" cy="${cy}" r="${r}" fill="none" stroke="${col}" stroke-opacity="${op}" stroke-width="2"/><circle cx="${cx+59*r/100}" cy="${cy}" r="${r}" fill="none" stroke="${col}" stroke-opacity="${op}" stroke-width="2"/>`;}return `<svg class="a" style="left:0;top:0" width="${W}" height="${H}">${s}</svg>`;};
// rotas pontilhadas pelo fundo
const rotas=()=>{let s='';const R=[[-100,300,950,80],[-80,900,930,520],[-120,1500,980,1100],[-60,1950,950,1700],[-100,650,950,1400],[-100,1200,950,1900],[-100,120,950,700]];for(const [x1,y1,x2,y2] of R){const mx=(x1+x2)/2,my=Math.min(y1,y2)-260;s+=`<path d="M${x1},${y1} Q${mx},${my} ${x2},${y2}" fill="none" stroke="${SKY}" stroke-opacity=".5" stroke-width="4" stroke-dasharray="2 14" stroke-linecap="round"/>`;}return `<svg class="a" style="left:0;top:0" width="${W}" height="${H}">${s}</svg>`;};
const V={
// 1 — padrão do símbolo, tom sobre tom
'1-padrao':`<style>${base}body{background:${N}}
.pt{left:-40px;top:-40px;right:-40px;bottom:-40px;background:url(${SYM}) 0 0/150px 196px repeat,url(${SYM}) 75px 98px/150px 196px repeat;filter:brightness(0) invert(1);opacity:.07}
.vg{left:0;top:0;right:0;bottom:0;background:radial-gradient(420px 520px at 50% 30%,${N} 30%,rgba(1,39,118,0) 100%)}</style>
<div class="a pt"></div><div class="a vg"></div>${logo()}${grain(.08)}`,
// 2 — símbolo gigante desfocado (luz lima/creme atrás)
'2-desfocado':`<style>${base}body{background:${N}}
.bl{left:-380px;top:880px;width:1600px;filter:blur(70px);opacity:.6}.bl svg{width:100%;height:auto}
.bl2{left:-500px;top:-260px;width:1300px;filter:blur(90px);opacity:.3;transform:rotate(180deg)}.bl2 svg{width:100%;height:auto}</style>
<div class="a bl">${A('simbolo-aviao-escuro-transparente.svg')}</div><div class="a bl2">${A('simbolo-aviao-escuro-transparente.svg')}</div>${logo()}${grain(.14)}`,
// 3 — ondas: os dois arcos do logo repetidos
'3-ondas':`<style>${base}body{background:radial-gradient(900px 1300px at 50% 35%,#0A3A9E,${N} 55%,${DK})}</style>
${ondas(425,700,SKY,.22)}${logo()}${grain(.08)}`,
// 4 — rotas de voo pontilhadas
'4-rotas':`<style>${base}body{background:radial-gradient(900px 1300px at 50% 30%,#0A3A9E,${N} 55%,${DK})}</style>
${rotas()}${logo()}${grain(.08)}`,
// 5 — meio-tom (pontos) a desvanecer
'5-pontos':`<style>${base}body{background:${N}}
.ht{left:0;top:0;right:0;bottom:0;background:radial-gradient(circle,${B3} 3.2px,transparent 3.6px) 0 0/22px 22px;-webkit-mask-image:linear-gradient(180deg,rgba(0,0,0,.95),rgba(0,0,0,0) 45%,rgba(0,0,0,0) 55%,rgba(0,0,0,.95))}
.gl{left:-200px;top:200px;width:1250px;height:1000px;background:radial-gradient(closest-side,rgba(236,250,77,.18),rgba(236,250,77,0))}</style>
<div class="a ht"></div><div class="a gl"></div>${logo()}`,
// 6 — creme com luzes desfocadas e grão
'6-creme':`<style>${base}body{background:${CR}}
.b1{left:-300px;top:-200px;width:900px;height:900px;border-radius:50%;background:${L};filter:blur(120px);opacity:.75}
.b2{right:-350px;top:900px;width:1000px;height:1000px;border-radius:50%;background:${SKY};filter:blur(140px);opacity:.55}
.b3{left:-250px;top:1450px;width:700px;height:700px;border-radius:50%;background:${B3};filter:blur(140px);opacity:.25}</style>
<div class="a b1"></div><div class="a b2"></div><div class="a b3"></div>${logo('sobre-claro')}${grain(.22)}`,
};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:SC});
for(const [k,h] of Object.entries(V)){await p.setContent(`<html><head><meta charset="utf-8"></head><body>${h}</body></html>`);
await p.waitForTimeout(300);await p.screenshot({path:`${out}/rollup-${k}.png`});}
await b.close();
if(SC===1)require('child_process').execSync(`python3 -c "
from PIL import Image,ImageDraw
fs=['1-padrao','2-desfocado','3-ondas','4-rotas','5-pontos','6-creme'];ims=[Image.open('${out}/rollup-'+f+'.png').convert('RGB').resize((340,800)) for f in fs]
s=Image.new('RGB',(6*340+7*30,800+90),'#e9e9ee');d=ImageDraw.Draw(s)
for i,im in enumerate(ims):
  x=30+i*370;s.paste(im,(x,30));d.text((x,845),fs[i],fill='#012776')
s.save('${out}/comparar.jpg',quality=90)"`);})();
