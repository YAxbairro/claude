// Roll-up 85 x 200 cm — v2 (mais rico). 4 conceitos. Uso: NODE_PATH=$(npm root -g) node rollup-v2.js [escala]
// 1 px = 1 mm (850x2000). Impressão: escala 5. Base (últimos 150 mm) e topo (50 mm) sem conteúdo importante.
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const N='#012776',L='#ECFA4D',CR='#FCF5E2',B3='#1E56C8',SKY='#6E98E8',DK='#011B57';
const A=f=>fs.readFileSync(path.resolve(__dirname,'../../materiais/00-logo/aviao',f),'utf8');
const b64=(f,m)=>`data:${m};base64,`+fs.readFileSync(f).toString('base64');
const SKYIMG=b64(path.resolve(__dirname,'../embarque-ticket/img/ceu-largo-sunset.jpg'),'image/jpeg');
const SC=Number(process.argv[2]||1),W=850,H=2000;
const out=path.join(__dirname,SC>1?'impressao-v2':'preview-v2');fs.mkdirSync(out,{recursive:true});
const base=`*{margin:0;box-sizing:border-box}body{width:${W}px;height:${H}px;position:relative;overflow:hidden;font-family:Inter;color:${CR}}
.a{position:absolute}svg{display:block}.k{font:800 15px Inter;letter-spacing:5px;text-transform:uppercase}`;
let bars='';{let x=0;const ws=[3,1,2,1,4,1,1,3,2,1,1,2,3,1,2,4,1,1,2,1,3,1,2,2,1,4,1,2,1,3,1,1,2,3,1,2,1,4,2,1];for(const [i,w] of ws.entries()){if(i%2==0)bars+=`<rect x="${x}" y="0" width="${w*4}" height="100" fill="${N}"/>`;x+=w*4+3;}}
const flap=(s,cls='')=>`<div class="flap ${cls}">${[...s].map(ch=>`<b>${ch===' '?'':`<s>${ch}</s>`}</b>`).join('')}</div>`;
const flapCSS=(w,h,f)=>`.flap{display:flex;gap:6px}.flap b{position:relative;display:flex;align-items:center;justify-content:center;width:${w}px;height:${h}px;border-radius:7px;background:linear-gradient(180deg,#15327F 0%,#0D2468 49.5%,#03123F 50%,#0A1F5C 100%);box-shadow:0 8px 16px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.09)}
.flap b s{text-decoration:none;font:400 ${f}px/1 Anton;color:${CR}}.flap b:after{content:'';position:absolute;left:0;right:0;top:50%;height:2px;margin-top:-1px;background:#010A2A}.flap.l b s{color:${L}}`;
const V={
// 1 — CARTÃO DE EMBARQUE GIGANTE: o roll-up é o próprio bilhete
'1-bilhete':`<style>${base}body{background:radial-gradient(1100px 1200px at 85% 0%,#0A3A9E,${N} 55%,${DK})}
.t{left:50px;right:50px;top:80px;bottom:200px;border-radius:36px;background:${CR};overflow:hidden;box-shadow:0 30px 60px rgba(0,8,40,.5);color:${N}}
.hd{left:50px;right:50px;top:50px;display:flex;justify-content:space-between;align-items:flex-start}.hd svg{height:64px;width:auto}
.hd .k{color:${B3};text-align:right;line-height:1.5}
.sy{left:50%;top:190px;width:560px;transform:translateX(-50%)}.sy svg{width:100%;height:auto}
.nm{left:0;right:0;top:600px;text-align:center;font:400 150px/.9 Anton}.nm em{font-style:normal;color:${B3}}
.rt{left:55px;right:55px;top:930px;display:flex;align-items:center;gap:18px;font:400 52px/1 Anton}.rt i{flex:1;border-top:4px dashed ${SKY}}.rt svg{height:34px;width:auto}
.gr{left:55px;right:55px;top:1030px;display:grid;grid-template-columns:1fr 1fr 1fr;row-gap:30px}.gr .k{color:${B3};font-size:13px}.gr b{display:block;margin-top:8px;font:800 28px Inter}
.pf{left:20px;right:20px;top:1236px;border-top:5px dashed rgba(1,39,118,.35)}
.n1,.n2{top:1210px;width:56px;height:56px;border-radius:50%;background:${N}}.n1{left:-28px}.n2{right:-28px}
.st{left:0;right:0;top:1266px;bottom:0;background:${L};padding:50px 55px}
.st .k{color:${N}}.st h2{margin-top:14px;font:400 92px/.95 Anton;color:${N}}
.bc{right:55px;bottom:50px}.bc svg{width:240px;height:110px}.no{left:55px;bottom:52px;font:400 40px Anton;color:${N}}</style>
<div class="a t"><div class="a hd">${A('logo-aviao-horizontal-sobre-claro.svg')}<div class="k">Cartão de embarque<br><span style="opacity:.7">Boarding pass</span></div></div>
<div class="a sy">${A('simbolo-aviao-claro-transparente.svg')}</div>
<div class="a nm">CONECTA<br><em>DIÁSPORA</em></div>
<div class="a rt"><span>DIÁSPORA</span><i></i>${A('simbolo-aviao-claro-transparente.svg')}<i></i><span>PRAIA</span></div>
<div class="a gr"><div><span class="k">Voo · Flight</span><b>CD 2027</b></div><div><span class="k">Data · Date</span><b>4 JAN 2027</b></div><div><span class="k">Destino</span><b>Cidade da Praia</b></div>
<div><span class="k">Porta · Gate</span><b>CV</b></div><div><span class="k">Lugar · Seat</span><b>O teu</b></div><div><span class="k">Classe</span><b>Diáspora</b></div></div>
<div class="a pf"></div><div class="a n1"></div><div class="a n2"></div>
<div class="a st"><div class="k">Embarque · Boarding</div><h2>BEM-VINDOS<br>A BORDO.</h2><div class="a no">Nº 2027</div><div class="a bc"><svg viewBox="0 0 230 100" preserveAspectRatio="none">${bars}</svg></div></div></div>`,

// 2 — PAINEL DE PARTIDAS: cidades da diáspora → Praia
'2-painel':`<style>${base}body{background:linear-gradient(180deg,#000B2E,${N} 70%,${DK})}${flapCSS(70,100,78)}
.lg{left:60px;top:90px}.lg svg{height:80px;width:auto}
.hk{left:60px;right:60px;top:240px;display:flex;justify-content:space-between;color:${SKY}}
.f1{left:60px;top:290px}.f2{left:60px;top:400px}
.f3{left:60px;top:520px}.f3 b{width:70px}
.tb{left:60px;right:60px;top:690px;border-top:2px solid rgba(110,152,232,.35)}
.th{left:60px;right:60px;top:715px;display:grid;grid-template-columns:150px 1fr 170px;color:${SKY}}
.rw{left:60px;right:60px;display:grid;grid-template-columns:150px 1fr 170px;align-items:center;height:78px;border-bottom:1px solid rgba(110,152,232,.18);font:400 40px/1 Anton;color:${CR}}
.rw .c{font:800 22px Inter;color:${SKY};letter-spacing:2px}.rw .s{font:800 18px Inter;letter-spacing:3px;color:${L};text-align:right}
.rw.on{background:${L};color:${N};border-radius:8px;padding:0 14px;margin:0 -14px}.rw.on .c,.rw.on .s{color:${N}}
.bt{left:60px;right:60px;top:1640px;text-align:center}.bt .k{color:${SKY}}.bt h2{margin-top:16px;font:400 64px/1 Anton;color:${CR}}.bt h2 em{font-style:normal;color:${L}}</style>
<div class="a lg">${A('logo-aviao-horizontal-sobre-escuro.svg')}</div>
<div class="a hk k"><span>Partidas · Departures</span><span>4 JAN 2027</span></div>
<div class="a f1">${flap('CONECTA')}</div><div class="a f2">${flap('DIÁSPORA','l')}</div><div class="a f3">${flap('2027')}</div>
<div class="a tb"></div><div class="a th k"><span>Voo</span><span>Origem → Praia</span><span style="text-align:right">Estado</span></div>
${[['CD 01','LISBOA','A HORAS'],['CD 02','PARIS','A HORAS'],['CD 03','BOSTON','A HORAS'],['CD 04','ROTERDÃO','A HORAS'],['CD 05','LUXEMBURGO','A HORAS'],['CD 06','DAKAR','A HORAS'],['CD 07','SÃO VICENTE','A HORAS'],['CD 2027','PRAIA','EMBARQUE']].map((r,i)=>`<div class="a rw${r[1]=='PRAIA'?' on':''}" style="top:${790+i*92}px"><span class="c">${r[0]}</span><span>${r[1]}</span><span class="s">${r[2]}</span></div>`).join('')}
<div class="a bt"><div class="k">Cidade da Praia · Cabo Verde</div><h2>TODOS OS VOOS<br>VÊM DAR <em>A CASA.</em></h2></div>`,

// 3 — ROTAS: a diáspora converge no símbolo (Praia)
'3-rotas':`<style>${base}body{background:radial-gradient(900px 900px at 50% 52%,#0A3A9E,${N} 60%,${DK})}
.gl{left:0;top:0}
.sy{left:50%;top:850px;width:300px;transform:translate(-50%,-50%)}.sy svg{width:100%;height:auto}
.ct{font:800 16px Inter;letter-spacing:4px;color:${SKY}}
.lg{left:50%;top:1120px;transform:translateX(-50%);text-align:center;font:400 150px/.88 Anton;color:${CR};white-space:nowrap}.lg em{font-style:normal;color:${L}}
.sub{left:0;right:0;top:1420px;text-align:center;color:${SKY}}
.dt{left:0;right:0;top:1500px;text-align:center;font:400 70px/1 Anton;color:${L}}</style>
<svg class="a gl" width="${W}" height="${H}">
${[300,440,580].map(r=>`<circle cx="425" cy="850" r="${r}" fill="none" stroke="${SKY}" stroke-opacity=".14" stroke-width="2"/>`).join('')}
${[[90,170,'LISBOA'],[700,140,'PARIS'],[60,520,'BOSTON'],[790,430,'ROTERDÃO'],[70,1010,'DAKAR'],[780,1040,'S. VICENTE'],[430,90,'LUXEMBURGO']].map(([x,y,n])=>{const cx=(x+425)/2+(x<425?-90:90),cy=(y+850)/2-60;return `<path d="M${x},${y} Q${cx},${cy} 425,850" fill="none" stroke="${L}" stroke-width="4" stroke-dasharray="2 14" stroke-linecap="round" opacity=".9"/><circle cx="${x}" cy="${y}" r="9" fill="${L}"/><text x="${x+(x<425?18:-18)}" y="${y+(y<850?-18:34)}" text-anchor="${x<425?'start':'end'}" class="ct" fill="${SKY}">${n}</text>`}).join('')}
<circle cx="425" cy="850" r="190" fill="${N}"/><circle cx="425" cy="850" r="190" fill="none" stroke="${L}" stroke-width="3"/></svg>
<div class="a sy">${A('simbolo-aviao-escuro-transparente.svg')}</div>
<div class="a lg">CONECTA<br><em>DIÁSPORA</em></div>
<div class="a sub k">De todo o mundo · para a Praia</div><div class="a dt">2027</div>`,

// 4 — CÉU: avião ao pôr do sol (mesma linha do carrossel), logo em baixo
'4-ceu':`<style>${base}body{background:${N}}
.ph{left:-40px;top:0;width:1560px;height:871px}
.gd{left:0;right:0;top:560px;height:320px;background:linear-gradient(180deg,rgba(1,39,118,0),${N} 92%)}
.tp{left:0;right:0;top:0;height:300px;background:linear-gradient(180deg,rgba(1,27,87,.55),rgba(1,27,87,0))}
.k1{left:60px;top:90px;color:${CR}}.k2{right:60px;top:90px;color:${CR};text-align:right}
.lg{left:50%;top:930px;transform:translateX(-50%);width:640px}.lg svg{width:100%;height:auto}
.rt{left:0;right:0;top:1830px;display:flex;justify-content:center;gap:16px;align-items:center;color:${L}}.rt i{width:180px;border-top:4px dotted ${L}}</style>
<img class="a ph" src="${SKYIMG}"><div class="a tp"></div><div class="a gd"></div>
<div class="a k k1">Voo CD 2027</div><div class="a k k2">Destino: Praia</div>
<div class="a lg">${A('logo-aviao-vertical-sobre-escuro.svg')}</div>
<div class="a rt k"><i></i><span>Bem-vindos a casa</span><i></i></div>`,
};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:SC});
for(const [k,h] of Object.entries(V)){await p.setContent(`<html><head><meta charset="utf-8"></head><body>${h}</body></html>`);
await p.evaluate(async()=>{await document.fonts.ready});await p.waitForTimeout(300);await p.screenshot({path:`${out}/rollup-${k}.png`});}
await b.close();
if(SC===1)require('child_process').execSync(`python3 -c "
from PIL import Image,ImageDraw
fs=['1-bilhete','2-painel','3-rotas','4-ceu'];ims=[Image.open('${out}/rollup-'+f+'.png').convert('RGB').resize((425,1000)) for f in fs]
s=Image.new('RGB',(4*425+5*40,1000+100),'#e9e9ee');d=ImageDraw.Draw(s)
for i,im in enumerate(ims):
  x=40+i*465;s.paste(im,(x,40));d.text((x,1055),fs[i],fill='#012776')
s.save('${out}/comparar.jpg',quality=90)"`);})();
