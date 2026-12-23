// Carrossel panorâmico do local (3240x1350 → 3 slides). Slides 1–2: só céu com o avião (sem chão inventado).
// Slide 3: foto real da CMP no Plateau (A Nação), limpa com IA; céu e foto unidos numa só imagem com IA (sem corte). Uso: NODE_PATH=$(npm root -g) node 10-panorama-local.js
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const N='#012776',L='#ECFA4D',CR='#FCF5E2',DK='#011B57';
const LG=f=>fs.readFileSync(path.resolve(__dirname,'../../materiais/00-logo/aviao',f),'utf8');
const b64=(f,m)=>`data:${m};base64,`+fs.readFileSync(f).toString('base64');
const QR=b64(path.resolve(__dirname,'../../materiais/00-logo/qr-inscricao.png'),'image/png');
const PAN=b64(path.join(__dirname,'img','panorama-local-sunset-sem-aviao.jpg'),'image/jpeg'); // 6336x2688, céu + foto real (avião genérico apagado)
const CVA=b64(path.join(__dirname,'img','cva-aviao-recorte.png'),'image/png'); // avião Cabo Verde Airlines (foto do cliente, recortada)
const W=3240,H=1350;
const PW=3320,PH=PW*2688/6336,PX=-60,PY=H-PH;
const out=path.join(__dirname,'10-panorama-local');fs.mkdirSync(out,{recursive:true});
const route=`<svg width="${W}" height="${H}" style="position:absolute;left:0;top:0;z-index:3"><path d="M1025,615 C1500,640 2050,780 2505,760" fill="none" stroke="${L}" stroke-width="5" stroke-dasharray="3 18" stroke-linecap="round" opacity=".95"/><circle cx="2505" cy="760" r="28" fill="${L}" opacity=".35"/><circle cx="2505" cy="760" r="12" fill="${L}"/></svg>`;
const html=`<html><head><meta charset="utf-8"><style>*{margin:0;box-sizing:border-box}
body{width:${W}px;height:${H}px;position:relative;overflow:hidden;font-family:Inter;background:${N}}
.pan{position:absolute;left:${PX}px;top:${PY}px;width:${PW}px;height:${PH}px}
.sh{position:absolute;inset:0;z-index:2;background:
 radial-gradient(560px 300px at 0px 80px,rgba(1,27,87,.75),rgba(1,27,87,0)),
 radial-gradient(820px 420px at 0px 900px,rgba(1,27,87,.75),rgba(1,27,87,0)),
 radial-gradient(800px 420px at 1080px 320px,rgba(1,27,87,.62),rgba(1,27,87,0)),
 radial-gradient(760px 420px at 3240px 300px,rgba(1,27,87,.62),rgba(1,27,87,0)),
 linear-gradient(180deg,rgba(1,27,87,0) 1000px,rgba(1,27,87,.88) 1160px,${DK} 1350px)}
.z{position:absolute;z-index:5}
.lg{left:60px;top:52px}.lg svg{height:86px;width:auto}
.ct{top:60px;font:800 22px Inter;letter-spacing:4px;color:${CR};background:rgba(1,27,87,.55);padding:8px 14px;border-radius:20px}
.hd small{font:800 21px Inter;letter-spacing:7px;color:${L}}
.hd h1{margin-top:20px;font:400 112px/.96 Anton;color:${CR};text-shadow:0 4px 24px rgba(1,20,70,.35)}.hd h1 em{font-style:normal;color:${L}}
.ft{bottom:50px;font:800 22px Inter;letter-spacing:5px;color:${L}}
.rw{left:${2160+60}px;right:60px;bottom:44px;display:flex;justify-content:space-between;align-items:flex-end}
.rw h2{font:400 44px/1.05 Anton;color:${CR}}.rw p{margin-top:8px;font:600 22px/1.35 Inter;color:#D6DEF0}.rw p b{color:${L}}
.rw img{width:120px;height:120px;background:#fff;padding:8px;border-radius:12px}
.cr{right:14px;top:50%;transform:rotate(90deg) translateX(50%);transform-origin:right top;font:600 12px Inter;color:rgba(255,255,255,.85);text-shadow:0 1px 3px rgba(1,20,70,.7)}
</style></head><body><img class="pan" src="${PAN}"><img src="${CVA}" style="position:absolute;z-index:2;left:20px;top:370px;width:1000px;transform:rotate(5deg);filter:sepia(.22) saturate(1.05) brightness(.96) drop-shadow(0 16px 22px rgba(60,20,50,.22))"><div class="sh"></div>${route}
<div class="z lg">${LG('logo-aviao-horizontal-sobre-escuro.svg')}</div>
<div class="z ct" style="left:${1080-60-82}px">1 / 3</div><div class="z ct" style="left:${2160-60-82}px">2 / 3</div><div class="z ct" style="left:${3240-60-82}px">3 / 3</div>
<div class="z hd" style="left:60px;top:720px"><small>INÍCIO DA DESCIDA</small><h1>APERTEM<br>OS <em>CINTOS.</em></h1></div>
<div class="z hd" style="left:${1080+60}px;top:190px"><small>VOO CD 2027 · PRAIA</small><h1>ATERRAGEM<br><em>CONFIRMADA.</em></h1></div>
<div class="z hd" style="right:60px;top:170px;text-align:right"><small>PRÓXIMA PARAGEM: PRAIA</small><h1>BEM-VINDOS<br><em>A CASA.</em></h1></div>
<div class="z ft" style="left:60px">CONECTA DIÁSPORA 2027 · 4 JAN</div><div class="z ft" style="left:${1080+60}px">SEGUNDA · 14H00 · DESLIZA →</div>
<div class="z rw"><div><h2>CÂMARA MUNICIPAL DA PRAIA</h2><p>Salão Nobre · Plateau<br><b>Segunda, 4 JAN 2027 · 14H00</b> · entrada gratuita</p></div><img src="${QR}"></div>
<div class="z cr">Foto: A Nação · editada com IA</div></body></html>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:W,height:H}});
await p.setContent(html);await p.evaluate(async()=>{await document.fonts.ready});await p.waitForTimeout(400);
await p.screenshot({path:`${out}/panorama-completo.png`});await b.close();
require('child_process').execSync(`python3 -c "
from PIL import Image
im=Image.open('${out}/panorama-completo.png')
for i in range(3): im.crop((i*1080,0,(i+1)*1080,1350)).save('${out}/panorama-'+str(i+1)+'.png')
im.convert('RGB').resize((1620,675)).save('${out}/preview.jpg',quality=88)"`);})();
