// Roll-up 85 x 200 cm (nome + logo do evento). 3 conceitos. Uso: NODE_PATH=$(npm root -g) node rollup.js [escala]
// Pré-visualização a 850x2000 (1 px = 1 mm). Impressão: escala 5 → 4250x10000 px (~127 dpi, padrão para roll-up).
// Zonas: 50 mm em cima podem ficar presos na barra; 150 mm em baixo entram na base → nada importante aí.
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const N='#012776',L='#ECFA4D',CR='#FCF5E2',B3='#1E56C8';
const A=f=>fs.readFileSync(path.resolve(__dirname,'../../materiais/00-logo/aviao',f),'utf8');
const SC=Number(process.argv[2]||1),W=850,H=2000;
const out=path.join(__dirname,SC>1?'impressao':'preview');fs.mkdirSync(out,{recursive:true});
const base=`*{margin:0;box-sizing:border-box}body{width:${W}px;height:${H}px;position:relative;overflow:hidden;font-family:Inter}
.abs{position:absolute}svg{display:block}`;
const V={
// A — navy, logo grande ao alto (altura dos olhos), rota pontilhada lima a descer até à base
'A-navy':`<style>${base}body{background:${N}}
.lg{left:50%;top:230px;transform:translateX(-50%);width:700px}.lg svg{width:100%;height:auto}
.rt{left:50%;top:1150px;width:0;height:700px;border-left:6px dotted ${L};opacity:.85}
.dt{left:50%;top:1830px;width:28px;height:28px;margin-left:-11px;border-radius:50%;background:${L}}</style>
<div class="abs lg">${A('logo-aviao-vertical-sobre-escuro.svg')}</div><div class="abs rt"></div><div class="abs dt"></div>`,
// B — creme, logo navy ao alto, símbolo gigante tom-sobre-tom a sangrar em baixo
'B-creme':`<style>${base}body{background:${CR}}
.big{left:-300px;top:1080px;width:1450px;opacity:.08}.big svg{width:100%;height:auto}
.lg{left:50%;top:200px;transform:translateX(-50%);width:700px}.lg svg{width:100%;height:auto}</style>
<div class="abs big">${A('simbolo-aviao-claro-transparente.svg')}</div><div class="abs lg">${A('logo-aviao-vertical-sobre-claro.svg')}</div>`,
// C — navy com talão lima em baixo (bilhete de embarque)
'C-talao':`<style>${base}body{background:${N}}
.lg{left:50%;top:230px;transform:translateX(-50%);width:700px}.lg svg{width:100%;height:auto}
.stub{left:0;right:0;top:1420px;bottom:0;background:${L}}
.perf{left:0;right:0;top:1408px;height:24px;background:radial-gradient(circle at 12px 12px,${N} 9px,transparent 10px) 0 0/34px 24px repeat-x}</style>
<div class="abs lg">${A('logo-aviao-vertical-sobre-escuro.svg')}</div><div class="abs stub"></div><div class="abs perf"></div>`,
};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:SC});
for(const [k,h] of Object.entries(V)){await p.setContent(`<html><head><meta charset="utf-8"></head><body>${h}</body></html>`);
await p.evaluate(async()=>{await document.fonts.ready});await p.waitForTimeout(200);await p.screenshot({path:`${out}/rollup-${k}.png`});}
await b.close();
if(SC===1)require('child_process').execSync(`python3 -c "
from PIL import Image,ImageDraw
fs=['A-navy','B-creme','C-talao'];ims=[Image.open('${out}/rollup-'+f+'.png').convert('RGB').resize((425,1000)) for f in fs]
s=Image.new('RGB',(3*425+4*50,1000+110),'#e9e9ee');d=ImageDraw.Draw(s)
for i,im in enumerate(ims):
  x=50+i*475;s.paste(im,(x,50));d.text((x,1065),fs[i][0],fill='#012776')
s.save('${out}/comparar.jpg',quality=90)"`);})();
