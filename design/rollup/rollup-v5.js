// Roll-up 85 x 200 cm — v5: só nome + logo; fundo com grafismo de aviões e bilhetes desfocados (profundidade).
// Uso: NODE_PATH=$(npm root -g) node rollup-v5.js [escala]   (1 px = 1 mm; impressão: escala 5)
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const N='#012776',L='#ECFA4D',CR='#FCF5E2',B3='#1E56C8',SKY='#6E98E8',DK='#011B57';
const A=f=>fs.readFileSync(path.resolve(__dirname,'../../materiais/00-logo/aviao',f),'utf8');
const SC=Number(process.argv[2]||1),W=850,H=2000,CX=425,CY=900,EX=Number(process.env.EX||0); // EX = desfoque extra do fundo (px)
const out=path.join(__dirname,(SC>1?'impressao-v5':'preview-v5')+(EX?'-desfoque'+EX:''));fs.mkdirSync(out,{recursive:true});
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};
// avião estilizado visto de cima, a apontar para cima, caixa 100x100 centrada em (50,50)
const PLANE='M50 3C54.5 3 56.5 10 56.5 18V37L95 58V66L56.5 56V77L69 87V94L50 89L31 94V87L43.5 77V56L5 66V58L43.5 37V18C43.5 10 45.5 3 50 3Z';
const plane=(x,y,s,rot,col,op,blur)=>`<svg class="a" style="left:${x-s/2}px;top:${y-s/2}px;width:${s}px;height:${s}px;opacity:${op};filter:blur(${blur}px);transform:rotate(${rot}deg)" viewBox="0 0 100 100"><path d="${PLANE}" fill="${col}"/></svg>`;
// bilhete de embarque simplificado 300x130
let bc='';{let x=0;for(const w of [3,1,2,1,4,1,1,3,2,1,2,3,1,2,1,3]){bc+=`<rect x="${236+x}" y="34" width="${w*1.6}" height="62"/>`;x+=w*1.6+2.2;}}
const ticket=(x,y,s,rot,body,stub,ink,op,blur)=>`<svg class="a" style="left:${x-s/2}px;top:${y-s*130/600}px;width:${s}px;height:${s*130/300}px;opacity:${op};filter:blur(${blur}px);transform:rotate(${rot}deg)" viewBox="0 0 300 130">
<path d="M14 0H208A10 10 0 0 0 228 0H286A14 14 0 0 1 300 14V116A14 14 0 0 1 286 130H228A10 10 0 0 0 208 130H14A14 14 0 0 1 0 116V14A14 14 0 0 1 14 0Z" fill="${body}"/>
<path d="M228 0H286A14 14 0 0 1 300 14V116A14 14 0 0 1 286 130H228A10 10 0 0 0 228 130Z" fill="${stub}"/>
<rect x="22" y="26" width="70" height="9" rx="4" fill="${ink}" opacity=".5"/><rect x="22" y="48" width="150" height="20" rx="5" fill="${ink}"/>
<rect x="22" y="88" width="40" height="8" rx="4" fill="${ink}" opacity=".5"/><rect x="80" y="88" width="40" height="8" rx="4" fill="${ink}" opacity=".5"/><rect x="138" y="88" width="40" height="8" rx="4" fill="${ink}" opacity=".5"/>
<g fill="${ink}">${bc}</g><line x1="218" y1="12" x2="218" y2="118" stroke="${ink}" stroke-width="2" stroke-dasharray="4 5" opacity=".5"/></svg>`;
const base=`*{margin:0;box-sizing:border-box}body{width:${W}px;height:${H}px;position:relative;overflow:hidden}.a{position:absolute}svg{display:block;overflow:visible}
.lg{left:50%;transform:translateX(-50%);width:640px;z-index:5}.lg svg{width:100%;height:auto}`;
// logo vertical SEM a data (o "2027" é um <text> no SVG): retira-se e recorta-se a caixa
const semData=v=>A('logo-aviao-vertical-'+v+'.svg').replace(/<text[\s\S]*?<\/text>/,'').replace('height="922" viewBox="0 0 754 922"','height="775" viewBox="0 0 754 775"');
const logo=(top=562,v='sobre-escuro')=>`<div class="a lg" style="top:${top}px">${semData(v)}</div>`;
const halo=`<div class="a" style="z-index:3;left:${CX-420}px;top:${CY-520}px;width:840px;height:1040px;background:radial-gradient(closest-side,${N} 45%,rgba(1,39,118,0))"></div>`;
const grain=(op=.1)=>`<svg class="a" style="left:0;top:0;z-index:6;opacity:${op};mix-blend-mode:overlay" width="${W}" height="${H}"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="100%" height="100%" filter="url(#g)"/></svg>`;
const bg=`background:radial-gradient(900px 1300px at 50% 45%,#0A3A9E,${N} 55%,${DK})`;
const V={};
// 1 — CONVERGIR: muitos aviões de todas as direções a juntar-se no logo (os de longe desfocados)
{seed=11;let s='';let n=0;for(let i=0;i<400&&n<70;i++){const x=rnd()*(W+80)-40,y=rnd()*(H+80)-40,d=Math.hypot((x-CX)/0.8,(y-CY)/1.2);if(d<470)continue;n++;
const near=Math.max(0,1-(d-470)/1000),sz=36+near*70,rot=Math.atan2(CY-y,CX-x)*180/Math.PI+90,c=n%7==0?L:(n%3==0?CR:SKY);
s+=`<svg class="a" style="left:0;top:0;width:${W}px;height:${H}px;opacity:${.25+near*.3}"><line x1="${x}" y1="${y}" x2="${x-(CX-x)*.3}" y2="${y-(CY-y)*.3}" stroke="${c}" stroke-width="2" stroke-dasharray="2 10" stroke-linecap="round"/></svg>`+plane(x,y,sz,rot,c,.35+near*.6,(1-near)*6);}
V['1-convergir']=`<style>${base}body{${bg}}</style>${s}${halo}${logo()}${grain()}`;}
// 2 — BILHETES: cartões de embarque espalhados, desfocados em profundidade
{seed=5;let s='';const P=[[120,180,360,-14],[700,240,300,12],[60,1480,420,9],[760,1420,360,-10],[430,1880,460,-4],[-20,700,280,20],[880,820,320,-22],[300,40,220,6],[620,1700,240,16],[180,1150,200,-28],[740,1110,190,30]];
P.forEach(([x,y,sz,rot],i)=>{const near=(sz-180)/280,bl=(1-near)*9+1,b=i%4==0?L:CR,st=i%4==0?CR:L;s+=ticket(x,y,sz,rot,i%3==2?B3:b,st,N,.30+near*.5,bl);});
V['2-bilhetes']=`<style>${base}body{${bg}}</style><div class="a" style="left:0;top:0;width:${W}px;height:${H}px;filter:blur(${EX}px)">${s}</div>${halo}${logo()}${grain()}`;}
// 3 — FORMAÇÃO: padrão de pequenos aviões todos na mesma direção, a abrir no centro
{let s='';for(let r=0;r<22;r++)for(let c=0;c<9;c++){const x=c*110+(r%2?55:0)-20,y=r*100-20,d=Math.hypot((x-CX)/0.8,(y-CY)/1.25);if(d<520)continue;const f=Math.min(1,(d-520)/500);
s+=plane(x,y,54,35,(r*9+c)%17==0?L:SKY,.22+f*.4,(1-f)*3);}
V['3-formacao']=`<style>${base}body{${bg}}</style>${s}${logo()}${grain()}`;}
// 4 — CÉU CHEIO: aviões e bilhetes a flutuar em profundidade (bokeh)
{seed=23;let s='';for(let i=0;i<30;i++){const x=rnd()*W,y=rnd()*H,dz=rnd();if(Math.hypot((x-CX)/0.8,(y-CY)/1.3)<430)continue;const bl=dz*12,op=.85-dz*.5;
s+=i%3==0?ticket(x,y,140+(1-dz)*170,rnd()*60-30,i%2?CR:L,i%2?L:CR,N,op*.8,bl):plane(x,y,50+(1-dz)*110,rnd()*360,[CR,L,SKY][i%3],op,bl);}
for(let i=0;i<40;i++){const x=rnd()*W,y=rnd()*H;s+=`<div class="a" style="left:${x}px;top:${y}px;width:${10+rnd()*26}px;height:${10+rnd()*26}px;border-radius:50%;background:${i%5?SKY:L};opacity:${.15+rnd()*.25};filter:blur(${2+rnd()*5}px)"></div>`;}
V['4-ceu-cheio']=`<style>${base}body{${bg}}</style><div class="a" style="left:0;top:0;width:${W}px;height:${H}px;filter:blur(${EX}px)">${s}</div>${halo}${logo()}${grain()}`;}
// 5 — PLANTA: um avião enorme em desenho técnico (linha), desfocado atrás do logo
{const big=`<svg class="a" style="left:-475px;top:-160px;width:1800px;height:1800px;opacity:.5;filter:blur(1.5px)" viewBox="0 0 100 100"><path d="${PLANE}" fill="none" stroke="${SKY}" stroke-width=".18"/><path d="${PLANE}" fill="none" stroke="${SKY}" stroke-width=".06" transform="translate(50 50) scale(.93) translate(-50 -50)"/>
<line x1="50" y1="0" x2="50" y2="100" stroke="${SKY}" stroke-width=".06" stroke-dasharray=".6 .6"/><line x1="0" y1="62" x2="100" y2="62" stroke="${SKY}" stroke-width=".06" stroke-dasharray=".6 .6"/></svg>`;
const glow=`<svg class="a" style="left:-475px;top:-160px;width:1800px;height:1800px;opacity:.7;filter:blur(14px)" viewBox="0 0 100 100"><path d="${PLANE}" fill="none" stroke="${L}" stroke-width=".25"/></svg>`;
let grid='';for(let x=0;x<=W;x+=50)grid+=`<line x1="${x}" y1="0" x2="${x}" y2="${H}"/>`;for(let y=0;y<=H;y+=50)grid+=`<line x1="0" y1="${y}" x2="${W}" y2="${y}"/>`;
V['5-planta']=`<style>${base}body{${bg}}</style><svg class="a" style="left:0;top:0;opacity:.07" width="${W}" height="${H}" stroke="${SKY}" stroke-width="1">${grid}</svg>${glow}${big}${halo}${logo()}${grain()}`;}
// 6 — RADAR: anéis e aviões a aproximar-se do centro
{seed=3;let s=`<svg class="a" style="left:0;top:0" width="${W}" height="${H}">`;for(let r=480;r<1400;r+=150)s+=`<circle cx="${CX}" cy="${CY}" r="${r}" fill="none" stroke="${SKY}" stroke-opacity=".22" stroke-width="2"/>`;
s+=`<defs><linearGradient id="sw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${L}" stop-opacity="0"/><stop offset="1" stop-color="${L}" stop-opacity=".22"/></linearGradient></defs><path d="M${CX},${CY} L${CX+1400},${CY-200} A1400,1400 0 0 0 ${CX+900},${CY-1100}Z" fill="url(#sw)" style="filter:blur(8px)"/>`;
s+=`<line x1="${CX}" y1="0" x2="${CX}" y2="${H}" stroke="${SKY}" stroke-opacity=".12"/><line x1="0" y1="${CY}" x2="${W}" y2="${CY}" stroke="${SKY}" stroke-opacity=".12"/></svg>`;
for(let i=0;i<22;i++){const ang=i/22*Math.PI*2+rnd()*.25,r=540+rnd()*700,x=CX+Math.cos(ang)*r,y=CY+Math.sin(ang)*r;if(x<-40||x>W+40||y<-40||y>H+40)continue;const rot=Math.atan2(CY-y,CX-x)*180/Math.PI+90;
s+=`<svg class="a" style="left:0;top:0;width:${W}px;height:${H}px"><path d="M${x},${y} L${x-(CX-x)*.18},${y-(CY-y)*.18}" stroke="${i%4?SKY:L}" stroke-opacity=".5" stroke-width="3" stroke-dasharray="1 9" stroke-linecap="round"/></svg>`+plane(x,y,62,rot,i%4?CR:L,.8,i%3==0?4:0);}
V['6-radar']=`<style>${base}body{${bg}}</style>${s}${halo}${logo()}${grain()}`;}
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
