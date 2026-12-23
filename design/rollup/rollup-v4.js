// Roll-up 85 x 200 cm — v4: só nome + logo, com fundo forte (supergráfico, profundidade, desfoque, luz).
// Uso: NODE_PATH=$(npm root -g) node rollup-v4.js [escala]   (1 px = 1 mm; impressão: escala 5)
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const N='#012776',L='#ECFA4D',CR='#FCF5E2',B3='#1E56C8',SKY='#6E98E8',DK='#011B57';
const A=f=>fs.readFileSync(path.resolve(__dirname,'../../materiais/00-logo/aviao',f),'utf8');
const S=A('simbolo-aviao-escuro-transparente.svg');                       // creme + lima (para fundo escuro)
const inner=S.replace(/^[\s\S]*?<svg[^>]*>/,'').replace(/<\/svg>\s*$/,'');  // só os paths
const sym=(cls,style,body=inner)=>`<svg class="a ${cls}" style="${style}" viewBox="-200 -130 400 260">${body}</svg>`;
const mono=c=>inner.replace(/fill="#[0-9A-Fa-f]{6}"/g,`fill="${c}"`);
const line=(c,w)=>inner.replace(/fill="#[0-9A-Fa-f]{6}"/g,`fill="none" stroke="${c}" stroke-width="${w}" vector-effect="non-scaling-stroke"`);
const b64=(f,m)=>`data:${m};base64,`+fs.readFileSync(f).toString('base64');
const SKYIMG=b64(path.resolve(__dirname,'../embarque-ticket/img/ceu-largo-sunset.jpg'),'image/jpeg');
const CMPIMG=b64(path.resolve(__dirname,'../embarque-ticket/img/cmp-real-sunset.jpg'),'image/jpeg');
const SC=Number(process.argv[2]||1),W=850,H=2000;
const out=path.join(__dirname,SC>1?'impressao-v4':'preview-v4');fs.mkdirSync(out,{recursive:true});
const base=`*{margin:0;box-sizing:border-box}body{width:${W}px;height:${H}px;position:relative;overflow:hidden}.a{position:absolute}svg{display:block}
.lg{left:50%;transform:translateX(-50%);width:680px;z-index:5}.lg svg{width:100%;height:auto}`;
const logo=(top,v='sobre-escuro')=>`<div class="a lg" style="top:${top}px">${A('logo-aviao-vertical-'+v+'.svg')}</div>`;
const grain=(op=.12)=>`<svg class="a" style="left:0;top:0;z-index:4;opacity:${op};mix-blend-mode:overlay;pointer-events:none" width="${W}" height="${H}"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="100%" height="100%" filter="url(#g)"/></svg>`;
const V={
// 1 — SUPERGRÁFICO: o símbolo gigante a sair do roll-up, logo em baixo
'1-supergrafico':`<style>${base}body{background:${N}}</style>
${sym('', `left:-520px;top:-230px;width:1900px;height:1235px`)}
${logo(1100)}${grain(.08)}`,
// 2 — PROFUNDIDADE: símbolos em várias distâncias, os de trás desfocados
'2-profundidade':`<style>${base}body{background:radial-gradient(1000px 1400px at 50% 40%,#0A3A9E,${N} 55%,${DK})}</style>
${sym('',`left:-380px;top:-120px;width:1000px;height:650px;filter:blur(26px);opacity:.55;transform:rotate(-18deg)`)}
${sym('',`left:430px;top:1180px;width:900px;height:585px;filter:blur(18px);opacity:.6;transform:rotate(14deg)`)}
${sym('',`left:-260px;top:1500px;width:620px;height:403px;filter:blur(8px);opacity:.75;transform:rotate(-8deg)`)}
${sym('',`left:560px;top:150px;width:420px;height:273px;filter:blur(12px);opacity:.5;transform:rotate(22deg)`)}
${logo(560)}${grain(.1)}`,
// 3 — ARCOS: composição só com os arcos grossos do logo (pontas retas), lima/creme/azul
'3-arcos':`<style>${base}body{background:${N}}</style>
<svg class="a" style="left:0;top:0" width="${W}" height="${H}">
<path d="M-60,1820 A620,620 0 0 1 560,1200" fill="none" stroke="${L}" stroke-width="110"/>
<path d="M980,1380 A560,560 0 0 1 420,1940" fill="none" stroke="${CR}" stroke-width="110"/>
<path d="M240,2300 A700,700 0 0 1 940,1600" fill="none" stroke="${B3}" stroke-width="110"/>
<path d="M-120,320 A520,520 0 0 0 400,-200" fill="none" stroke="${B3}" stroke-width="80" opacity=".55"/>
</svg>
${logo(170)}${grain(.08)}`,
// 4 — CÉU DESFOCADO: foto do pôr do sol com o avião, muito desfocada, logo nítido por cima
'4-ceu-desfocado':`<style>${base}body{background:${N}}
.ph{left:-700px;top:-80px;width:2600px;height:1451px;filter:blur(22px) saturate(1.2);transform:scale(1.05)}
.ov{left:0;top:0;right:0;bottom:0;background:linear-gradient(180deg,rgba(1,39,118,.15),rgba(1,39,118,.35) 45%,${N} 85%)}</style>
<img class="a ph" src="${SKYIMG}"><div class="a ov"></div>
${logo(720)}${grain(.14)}`,
// 5 — RASTOS DE LUZ: linhas de luz curvas (como rastos de avião em longa exposição)
'5-rastos':`<style>${base}body{background:radial-gradient(900px 1200px at 50% 30%,#0A3A9E,${N} 50%,#000B2E)}
.gw{filter:blur(6px)}</style>
${(()=>{let s='';for(let i=0;i<26;i++){const y=1180+i*26,c=i%6==0?L:(i%3==0?CR:SKY),o=i%6==0?.95:.35+(i%4)*.08;s+=`<path d="M-80,${y+420} C250,${y-60} 600,${y-60+i*6} 940,${y-380+i*10}" fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="${i%6==0?5:2}"/>`;}
return `<svg class="a gw" style="left:0;top:0" width="${W}" height="${H}">${s}</svg><svg class="a" style="left:0;top:0" width="${W}" height="${H}">${s}</svg>`})()}
${logo(260)}${grain(.1)}`,
// 6 — LINHA: o símbolo gigante só em contorno, com brilho, sobre gradiente
'6-contorno':`<style>${base}body{background:radial-gradient(1000px 1300px at 50% 75%,#0A3A9E,${N} 55%,${DK})}</style>
${sym('',`left:-330px;top:980px;width:1510px;height:981px;filter:blur(10px);opacity:.8`,line(L,3))}
${sym('',`left:-330px;top:980px;width:1510px;height:981px`,line(L,3))}
${sym('',`left:-560px;top:860px;width:1970px;height:1280px;opacity:.35`,line(SKY,2))}
${sym('',`left:-800px;top:740px;width:2450px;height:1593px;opacity:.18`,line(SKY,2))}
${logo(230)}${grain(.1)}`,
};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:SC});
for(const [k,h] of Object.entries(V)){await p.setContent(`<html><head><meta charset="utf-8"></head><body>${h}</body></html>`);
await p.waitForTimeout(400);await p.screenshot({path:`${out}/rollup-${k}.png`});}
await b.close();
if(SC===1)require('child_process').execSync(`python3 -c "
from PIL import Image,ImageDraw
fs=sorted([f[7:-4] for f in __import__('os').listdir('${out}') if f.startswith('rollup-')])
ims=[Image.open('${out}/rollup-'+f+'.png').convert('RGB').resize((340,800)) for f in fs]
s=Image.new('RGB',(len(fs)*370+30,890),'#e9e9ee');d=ImageDraw.Draw(s)
for i,im in enumerate(ims):
  x=30+i*370;s.paste(im,(x,30));d.text((x,845),fs[i],fill='#012776')
s.save('${out}/comparar.jpg',quality=90)"`);})();
