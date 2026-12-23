// Roll-up 85 x 200 cm — v6: estrutura completa (cabeçalho-bilhete, frase, mapa de rotas, foto, 4 pilares).
// Uso: NODE_PATH=$(npm root -g) node rollup-v6.js [escala]   (1 px = 1 mm; impressão: escala 5)
// mapa-pontos.json: mapa do mundo em pontos (Natural Earth 1:50m via world-atlas, domínio público), gerado com shapely.
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const N='#012776',L='#ECFA4D',CR='#FCF5E2',B3='#1E56C8',SKY='#6E98E8',DK='#011B57',TX='#0B1B4D';
const A=f=>fs.readFileSync(path.resolve(__dirname,'../../materiais/00-logo/aviao',f),'utf8');
const inner=f=>A(f).replace(/^[\s\S]*?<svg[^>]*>/,'').replace(/<\/svg>\s*$/,'');
const b64=(f,m)=>`data:${m};base64,`+fs.readFileSync(f).toString('base64');
const IMG={cmp:b64(path.resolve(__dirname,'../embarque-ticket/img/cmp-real-sunset.jpg'),'image/jpeg'),ceu:b64(path.resolve(__dirname,'../embarque-ticket/img/ceu-largo-sunset.jpg'),'image/jpeg'),
  cva:b64(path.resolve(__dirname,'../embarque-ticket/img/cva-aviao-recorte.png'),'image/png')}; // avião Cabo Verde Airlines (foto enviada pelo cliente, recortada)
const M=JSON.parse(fs.readFileSync(path.join(__dirname,'mapa-pontos.json'),'utf8'));
const SC=Number(process.argv[2]||1),W=850,H=2000;
const out=path.join(__dirname,SC>1?'impressao-v6':'preview-v6');fs.mkdirSync(out,{recursive:true});
const pr=(lon,lat)=>[(lon-M.L0)/(M.L1-M.L0)*M.W,(M.B1-lat)/(M.B1-M.B0)*M.H];
const CV=pr(-23.51,14.93);
const HUBS=[['LISBOA',-9.14,38.72,14,6],['PARIS',2.35,48.86,14,22],['BOSTON',-71.06,42.36,0,-16],['ROTERDÃO',4.48,51.92,14,-8],['DAKAR',-17.44,14.69,14,22]]; // [nome, lon, lat, dx, dy do rótulo]
// mapa (svg) — pontos + rotas a convergir em Cabo Verde
const mapa=(dot,dotOp,route,lab,cvc=L)=>{let s=M.pts.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.6"/>`).join('');
let r='';for(const [n,lon,lat,dx,dy] of HUBS){const [x,y]=pr(lon,lat);const mx=(x+CV[0])/2,my=Math.min(y,CV[1])-60-Math.abs(x-CV[0])*.12;
r+=`<path d="M${x},${y} Q${mx},${my} ${CV[0]},${CV[1]}" fill="none" stroke="${route}" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="6" fill="${route}"/>`+
(`<text x="${x+dx}" y="${y+dy}" text-anchor="${dx<0?'end':(dx==0?'middle':'start')}" font-family="Inter" font-weight="800" font-size="13" letter-spacing="2.5" fill="${lab}">${n}</text>`);}
r+=`<circle cx="${CV[0]}" cy="${CV[1]}" r="30" fill="${L}" opacity=".18"/><circle cx="${CV[0]}" cy="${CV[1]}" r="17" fill="${L}" opacity=".35"/><circle cx="${CV[0]}" cy="${CV[1]}" r="9" fill="${L}"/>
<text x="${CV[0]-24}" y="${CV[1]+8}" text-anchor="end" font-family="Anton" font-size="30" letter-spacing="1" fill="${cvc}">CABO VERDE</text>`;
return `<svg width="${M.W}" height="${M.H}" viewBox="0 0 ${M.W} ${M.H}"><g fill="${dot}" opacity="${dotOp}">${s}</g>${r}</svg>`;};
// ícones de linha (traço uniforme)
const IC={
inv:`<path d="M12 54V42M26 54V34M40 54V26M54 54V16"/><path d="M8 34L24 20L34 26L54 8M44 8H54V18"/>`,
emp:`<path d="M32 7a17 17 0 0 0-10 30.5V45h20v-7.5A17 17 0 0 0 32 7z"/><path d="M24 52h16M27 58h10M32 45V31M26 27l6 4 6-4"/>`,
par:`<circle cx="24" cy="32" r="15"/><circle cx="40" cy="32" r="15"/>`,
reg:`<path d="M9 31L32 12L55 31"/><path d="M15 26V55H49V26"/><path d="M27 55V40H37V55"/>`};
const pil=(ic,t,col,txt)=>`<div class="pl"><svg viewBox="0 0 64 64" fill="none" stroke="${col}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">${IC[ic]}</svg><b style="color:${txt}">${t}</b></div>`;
const PIL=(col,txt)=>pil('inv','INVESTIR EM<br>CABO VERDE',col,txt)+pil('emp','EMPREENDER<br>E CRIAR',col,txt)+pil('par','PARCERIAS E<br>CONTACTOS',col,txt)+pil('reg','REGRESSAR<br>A CASA',col,txt);
const css=`*{margin:0;box-sizing:border-box}body{width:${W}px;height:${H}px;position:relative;overflow:hidden;font-family:Inter}.a{position:absolute}svg{display:block}
.pls{display:flex;justify-content:space-between}.pl{flex:1;display:flex;flex-direction:column;align-items:center;gap:16px;text-align:center;position:relative}
.pl+.pl:before{content:'';position:absolute;left:0;top:6px;bottom:6px;border-left:2px solid rgba(110,152,232,.35)}
.pl svg{width:72px;height:72px}.pl b{font:800 17px/1.3 Inter;letter-spacing:1.6px}
.k{font:800 15px Inter;letter-spacing:5px}`;
// cabeçalho em forma de bilhete (creme)
const card=(top=60)=>`<div class="a" style="left:45px;right:45px;top:${top}px;height:600px;border-radius:30px;background:${CR};box-shadow:0 24px 50px rgba(0,8,40,.45);overflow:hidden">
<div class="a k" style="left:44px;top:40px;color:${B3}">CARTÃO DE EMBARQUE</div><div class="a k" style="right:44px;top:40px;color:${B3};opacity:.75">BOARDING PASS</div>
<svg class="a" style="left:50%;top:78px;width:150px;margin-left:-75px" viewBox="-200 -130 400 260">${inner('simbolo-aviao-claro-transparente.svg')}</svg>
<div class="a" style="left:0;right:0;top:172px;text-align:center;font:400 124px/1.18 Anton;color:${N}">CONECTA<br><span style="color:${B3}">DIÁSPORA</span></div>
<div class="a" style="left:0;right:0;top:474px;text-align:center;font:800 27px Inter;color:${TX}">Encontro da diáspora cabo-verdiana</div>
<div class="a" style="left:60px;right:60px;top:514px;display:flex;align-items:center;gap:14px"><i style="flex:1;border-top:3px dashed ${SKY}"></i><svg style="width:40px" viewBox="-200 -130 400 260">${inner('simbolo-aviao-claro-transparente.svg')}</svg><i style="flex:1;border-top:3px dashed ${SKY}"></i></div>
<div class="a" style="left:0;right:0;top:546px;text-align:center;font:italic 600 24px Inter;color:${B3}">Transformar ligação em investimento.</div><div class="a" style="left:-22px;top:510px;width:44px;height:44px;border-radius:50%;background:${N}"></div><div class="a" style="right:-22px;top:510px;width:44px;height:44px;border-radius:50%;background:${N}"></div>
</div>
<div class="a" style="left:45px;right:45px;top:${top+640+0}px;height:0"></div>`;
const grain=`<svg class="a" style="left:0;top:0;z-index:9;opacity:.08;mix-blend-mode:overlay" width="${W}" height="${H}"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="100%" height="100%" filter="url(#g)"/></svg>`;
const foto=(img,top,h,pos)=>`<img class="a" src="${IMG[img]}" style="left:0;top:${top}px;width:${W}px;height:${h}px;object-fit:cover;object-position:${pos}">
<div class="a" style="left:0;right:0;top:${top-2}px;height:260px;background:linear-gradient(180deg,${N},rgba(1,39,118,0))"></div>
<div class="a" style="left:0;right:0;top:${top+h-200}px;height:202px;background:linear-gradient(180deg,rgba(1,27,87,0),${DK})"></div>`;
const V={
// A — navy, cabeçalho-bilhete creme, mapa, foto da Câmara (Plateau), pilares
'A-bilhete-camara':`<style>${css}body{background:${N}}</style>
${foto('cmp',1000,640,'50% 62%')}
<div class="a" style="left:0;top:700px">${mapa(CR,.22,L,'#D6DEF0')}</div>
${card()}
<div class="a" style="left:0;right:0;top:1640px;bottom:0;background:${DK}"></div>
<div class="a pls" style="left:30px;right:30px;top:1690px">${PIL(L,CR)}</div>${grain}`,
// B — mesmo, com a foto do avião ao pôr do sol
'B-bilhete-aviao':`<style>${css}body{background:${N}}</style>
<div class="a" style="left:0;top:1000px;width:${W}px;height:640px;overflow:hidden"><img class="a" src="${IMG.ceu}" style="left:-1180px;top:-260px;width:2050px;height:1144px"></div>
<div class="a" style="left:0;right:0;top:998px;height:260px;background:linear-gradient(180deg,${N},rgba(1,39,118,0))"></div>
<div class="a" style="left:0;right:0;top:1440px;height:202px;background:linear-gradient(180deg,rgba(1,27,87,0),${DK})"></div>
<img class="a" src="${IMG.cva}" style="left:30px;top:1170px;width:790px;transform:rotate(-7deg);filter:sepia(.18) saturate(1.05) brightness(.97) drop-shadow(0 18px 24px rgba(40,10,40,.25))">
<div class="a" style="left:0;top:700px">${mapa(CR,.22,L,'#D6DEF0')}</div>
${card()}
<div class="a" style="left:0;right:0;top:1640px;bottom:0;background:${DK}"></div>
<div class="a pls" style="left:30px;right:30px;top:1690px">${PIL(L,CR)}</div>${grain}`,
// C — claro: fundo creme, mapa azul, título direto (sem cartão), foto em faixa e pilares navy
'C-claro':`<style>${css}body{background:${CR}}</style>
<div class="a k" style="left:60px;top:70px;color:${B3}">DIÁSPORA → CABO VERDE</div>
<svg class="a" style="right:60px;top:52px;width:110px" viewBox="-200 -130 400 260">${inner('simbolo-aviao-claro-transparente.svg')}</svg>
<div class="a" style="left:60px;top:170px;font:400 150px/1.18 Anton;color:${N}">CONECTA<br><span style="color:${B3}">DIÁSPORA</span></div>
<div class="a" style="left:60px;top:525px;font:800 28px Inter;color:${TX}">Encontro da diáspora cabo-verdiana</div>
<div class="a" style="left:60px;top:570px;font:italic 600 25px Inter;color:${B3}">Transformar ligação em investimento.</div>
<div class="a" style="left:0;top:640px">${mapa(N,.16,B3,B3,N)}</div>
<img class="a" src="${IMG.cmp}" style="left:45px;right:45px;top:1040px;width:760px;height:560px;object-fit:cover;object-position:50% 62%;border-radius:28px">
<div class="a" style="left:0;right:0;top:1640px;bottom:0;background:${N}"></div>
<div class="a pls" style="left:30px;right:30px;top:1690px">${PIL(L,CR)}</div>${grain}`,
};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:SC});
for(const [k,h] of Object.entries(V)){await p.setContent(`<html><head><meta charset="utf-8"></head><body>${h}</body></html>`);
await p.evaluate(async()=>{await document.fonts.ready});await p.waitForTimeout(400);await p.screenshot({path:`${out}/rollup-${k}.png`});}
await b.close();
if(SC===1)require('child_process').execSync(`python3 -c "
from PIL import Image,ImageDraw
fs=sorted([f[7:-4] for f in __import__('os').listdir('${out}') if f.startswith('rollup-')])
ims=[Image.open('${out}/rollup-'+f+'.png').convert('RGB').resize((425,1000)) for f in fs]
s=Image.new('RGB',(len(fs)*465+40,1100),'#e9e9ee');d=ImageDraw.Draw(s)
for i,im in enumerate(ims):
  x=40+i*465;s.paste(im,(x,40));d.text((x,1055),fs[i],fill='#012776')
s.save('${out}/comparar.jpg',quality=90)"`);})();
