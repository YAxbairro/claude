// Carrossel do local (3 slides): a "câmara" desce com o avião até à Câmara Municipal da Praia.
// Foto: A Nação, editada com IA (img/cmp-nacao-aviao-sunset.png). Uso: NODE_PATH=$(npm root -g) node 09-carrossel-local.js
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const N='#012776',L='#ECFA4D',CR='#FCF5E2',DK='#011B57';
const LG=f=>fs.readFileSync(path.resolve(__dirname,'../../materiais/00-logo/aviao',f),'utf8');
const b64=(f,m)=>`data:${m};base64,`+fs.readFileSync(f).toString('base64');
const QR=b64(path.resolve(__dirname,'../../materiais/00-logo/qr-inscricao.png'),'image/png');
const FOTO=b64(path.join(__dirname,'img','cmp-nacao-cva-sunset.jpg'),'image/jpeg'); // avião Cabo Verde Airlines (foto do cliente) sobre o céu limpo
const out=path.join(__dirname,'09-carrossel-local');fs.mkdirSync(out,{recursive:true});
// zoom = escala da foto; ox/oy = ponto da foto (0–1) que fica no centro do slide
const S=[
 {n:1,zoom:1.9,ox:.70,oy:.17,hdTop:560,lbl:'INÍCIO DA DESCIDA',h1:'APERTEM<br>OS <em>CINTOS.</em>',
  foot:`<div><h2>CONECTA DIÁSPORA 2027</h2><p><b>4 JAN 2027</b> · Cidade da Praia</p></div><span class="nx">DESLIZA →</span>`},
 {n:2,zoom:1.35,ox:.58,oy:.38,hdTop:430,lbl:'VOO CD 2027 · PRAIA',h1:'ATERRAGEM<br><em>CONFIRMADA.</em>',
  foot:`<div><h2>SEGUNDA, 4 JAN 2027</h2><p><b>14H00</b> · o local está a chegar</p></div><span class="nx">DESLIZA →</span>`},
 {n:3,zoom:1,ox:.5,oy:.5,lbl:'PRÓXIMA PARAGEM: PRAIA',h1:'BEM-VINDOS<br><em>A CASA.</em>',
  foot:`<div><h2>CÂMARA MUNICIPAL DA PRAIA</h2><p>Salão Nobre · Plateau<br><b>Segunda, 4 JAN 2027 · 14H00</b> · entrada gratuita</p></div><img class="qr" src="${QR}">`},
];
const html=s=>{const W=1080,H=1350,pw=W*s.zoom,ph=W*(2304/1856)*s.zoom;
let l=W/2-s.ox*pw,t=H/2-s.oy*ph;l=Math.min(0,Math.max(W-pw,l));t=Math.min(0,Math.max(H-ph,t));
return `<html><head><meta charset="utf-8"><style>*{margin:0;box-sizing:border-box}
body{width:${W}px;height:${H}px;position:relative;overflow:hidden;font-family:Inter;background:${N}}
.ph{position:absolute;left:${l}px;top:${t}px;width:${pw}px;height:${ph}px}
.tp{position:absolute;left:0;top:0;width:1080px;height:1350px;background:radial-gradient(560px 300px at 0% 80px,rgba(1,27,87,.8) 0%,rgba(1,27,87,0) 100%),radial-gradient(820px 460px at 0% ${(s.hdTop||190)+170}px,rgba(1,27,87,.78) 0%,rgba(1,27,87,.45) 50%,rgba(1,27,87,0) 100%)}
.bt{position:absolute;left:0;right:0;bottom:0;height:300px;background:linear-gradient(180deg,rgba(1,27,87,0) 0%,rgba(1,27,87,.88) 45%,${DK} 75%)}
.top{position:absolute;left:60px;right:60px;top:52px;display:flex;justify-content:space-between;align-items:center}.top svg{height:86px;width:auto}
.top b{font:800 22px Inter;letter-spacing:4px;color:${CR};background:rgba(1,27,87,.55);padding:8px 14px;border-radius:20px}
.hd{position:absolute;left:60px;top:190px}.hd small{font:800 21px Inter;letter-spacing:7px;color:${L}}
.hd h1{margin-top:22px;font:400 112px/.96 Anton;color:${CR};text-shadow:0 4px 24px rgba(1,20,70,.35)}.hd h1 em{font-style:normal;color:${L}}
.rw{position:absolute;left:60px;right:60px;bottom:44px;display:flex;justify-content:space-between;align-items:flex-end}
.rw h2{font:400 46px/1.05 Anton;color:${CR}}.rw p{margin-top:8px;font:600 23px/1.35 Inter;color:#D6DEF0}.rw p b{color:${L}}
.rw .qr{width:124px;height:124px;background:#fff;padding:8px;border-radius:12px}
.nx{font:800 22px Inter;letter-spacing:5px;color:${L};padding-bottom:6px}
.cr{position:absolute;right:14px;top:50%;transform:rotate(90deg) translateX(50%);transform-origin:right top;font:600 12px Inter;color:rgba(255,255,255,.85);text-shadow:0 1px 3px rgba(1,20,70,.7)}
</style></head><body><img class="ph" src="${FOTO}"><div class="tp"></div><div class="bt"></div>
<div class="top">${LG('logo-aviao-horizontal-sobre-escuro.svg')}<b>${s.n} / 3</b></div>
<div class="hd" style="top:${s.hdTop||190}px"><small>${s.lbl}</small><h1>${s.h1}</h1></div>
<div class="rw">${s.foot}</div><div class="cr">Foto: A Nação · editada com IA</div></body></html>`};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350}});
for(const s of S){await p.setContent(html(s));await p.evaluate(async()=>{await document.fonts.ready});await p.waitForTimeout(300);await p.screenshot({path:`${out}/carrossel-local-${s.n}.png`});}
await b.close();
require('child_process').execSync(`python3 -c "
from PIL import Image
ims=[Image.open('${out}/carrossel-local-'+str(n)+'.png').convert('RGB').resize((540,675)) for n in (1,2,3)]
s=Image.new('RGB',(1660,675),'white')
for i,im in enumerate(ims): s.paste(im,(i*560,0))
s.save('${out}/comparar.jpg',quality=88)"`);})();
