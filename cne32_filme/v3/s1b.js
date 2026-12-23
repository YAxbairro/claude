window.SM=t=>(t>1.9&&t<5.5)||(t>7.6&&t<10.3)||t>12.6?3:9;
let M;const LY=['praca','r2','c2','viva','base','voto','arm','an','r3','c3','d1','d9','d9b','d4','sw','c11','b11'];
async function init(){M=await(await fetch('p/m.json')).json();await fonts([['NN','../cy/newsreader-latin-300-normal.ttf'],['NI','../cy/newsreader-latin-300-italic.ttf']]);
 await Promise.all(LY.flatMap(k=>[load(k,`p/${k}.png`),load(k+0,`p/${k}_s0.png`),load(k+1,`p/${k}_s1.png`)]).concat([0,1,2,3].map(i=>load('g'+i,`p/g${i}.png`))));await seq('c04','vid/c04',117);
 // rasgão: linha irregular usada nas duas metades
 let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647-.5;const pts=[];for(let i=0;i<=150;i++)pts.push([0,i]);let a=[];[[4,60],[13,26],[40,11],[150,5]].forEach(([n,h])=>{const v=Array.from({length:n+2},r);a.push(i=>{const u=i/150*n,j=u|0;return lp(v[j],v[j+1],u-j)*h*2})});RIP=Array.from({length:151},(_,i)=>[1080-i*2.6+a.reduce((q,f)=>q+f(i),0),-60+i*8]);RIM=RIP.map((p,i)=>[p[0]+13+r()*9,p[1]])}
let RIP,RIM,cam;const INK='#1a1b22',R2='#b21620';
const lay=(k,{x=0,y=0,r=0,s=1,d=0,li=1,o=1,al=1,clip,ns}={})=>{const[w,h,X,Y,pd]=M[k],z=1+(cam.z-1)*(1+d),cx=960+(X-960)*z+x-cam.x*(.35+d),cy=540+(Y-540)*z+y-cam.y*(.35+d);
 c.save();c.globalAlpha=al;c.translate(cx,cy);c.rotate(r*Math.PI/180);c.scale(z*s,z*s);const W=w+2*pd,H=h+2*pd,a=-r*Math.PI/180;
 if(!ns){const sh=(im,off,op)=>{const dx=off*.62,dy=off*.8;c.globalAlpha=al*op;c.drawImage(im,-W/2+dx*Math.cos(a)-dy*Math.sin(a),-H/2+dx*Math.sin(a)+dy*Math.cos(a),W,H)};sh(IMG[k+1],16+26*li,.34*o);sh(IMG[k+0],4+7*li,.42*o/(1+Math.max(0,li-1)))}
 c.globalAlpha=al;if(clip)clip(w,h);c.drawImage(IMG[k],-w/2,-h/2,w,h);c.restore();return[cx,cy,z]};
const on=(d,f)=>{const z=1+(cam.z-1)*(1+d);c.save();c.translate(960-cam.x*(.35+d),540-cam.y*(.35+d));c.scale(z,z);c.translate(-960,-540);f();c.restore()};
const wr=(s,x,y,sz,f,k,col=INK)=>{if(k<=0||window.NW)return;c.save();c.font=`${sz}px ${f}`;c.letterSpacing='0px';const w=c.measureText(s).width+30,e=io2(k)*(w+160),g=c.createLinearGradient(x+e-160,0,x+e,0);g.addColorStop(0,col);g.addColorStop(1,col+'00');c.fillStyle=g;c.textAlign='left';c.textBaseline='alphabetic';c.fillText(s,x+(1-oE(k))*-14,y);c.restore()};
const un=(x,y,w,k)=>{if(k<=0||window.NW)return;c.save();c.strokeStyle=R2;c.lineCap='round';c.lineWidth=5.5;c.beginPath();for(let i=0;i<=60*io(k);i++){const u=i/60,Y=y-6*u+Math.sin(u*9)*1.6+Math.sin(u*23)*.8;i?c.lineTo(x+w*u,Y):c.moveTo(x,Y)}c.stroke();c.restore()};
function sc2(t){cam={z:1.02+.055*t/7,x:-14+5*t,y:6-2*t};lay('praca',{ns:1,s:1.05-.018*oE(P(t,0,3)),d:-.4});
 const dim=1-io2(P(t,0,1.1));
 let k=oE(P(t,.35,1.1));lay('r2',{y:(1-k)*620,r:(1-k)*3,s:1.04,li:1+2*(1-k),d:0});
 k=oE(P(t,.55,1.15));const cy=(1-k)*620;lay('c2',{y:cy,r:(1-k)*-2.4,s:1.04,li:1+2*(1-k),d:.25});
 k=oX(P(t,1.0,1.0));if(t>1)lay('viva',{x:(1-k)*760,y:(1-k)*-160,r:-2-14*(1-k)+.35*Math.sin(t*1.3),li:1.2+4*(1-k),d:.35});
 on(.25,()=>{wr('Há histórias',1345,800,70,'NN',P(t,2.0,.8));wr('que se escrevem',1345,884,70,'NN',P(t,2.35,.9));wr('com o tempo.',1345,968,70,'NI',P(t,2.8,.8));un(1347,990,345,P(t,3.4,.7))});
 k=oE(P(t,.75,1.25));const fx=(1-k)*-1250,fr=(1-k)*-3;const F={d:.6,r:fr};
 lay('base',{...F,x:fx,li:1.5});
 const q=1165/1030,dn=io2(P(t,1.75,1.35)),up=io2(P(t,3.95,1.2)),br=Math.sin(t*2.1)*2;const ax=lp(-34,62,dn)-26*up,ay=lp(-62,30,dn)-34*up+br*(1-dn*.7),fall=iE(P(t,3.2,.62));
 // o voto larga a mão e passa pela ranhura
 const vx=lp(-34,62,dn)*q+fall*8,vy=(lp(-62,30,dn)+br*(1-dn*.7)*(1-fall))*q+fall*230;
 if(fall<1)lay('voto',{...F,x:fx+vx,y:vy,ns:1,clip:(w,h)=>{const f=(X,Y)=>[(X-675)*q-vx,(Y-515)*q-vy];c.beginPath();c.moveTo(...f(-400,-900));c.lineTo(...f(1800,-900));c.lineTo(...f(1800,176));c.lineTo(...f(996,385.5));c.lineTo(...f(884,412.5));c.lineTo(...f(-400,722));c.closePath();c.clip()}});
 lay('arm',{...F,x:fx+ax*q,y:ay*q,r:fr+lp(-1.2,.6,dn)-.9*up,li:.55+.5*(1-dn),o:.75});
 if(dim>0){c.fillStyle=`rgba(12,12,16,${dim})`;c.fillRect(0,0,1920,1080)}}
const DG=[['d1',1150],['d9',1348],['d9b',1562],['d4',1768]];
function sc3(t){cam={z:1.02+.045*t/5,x:10-5*t,y:-4+2*t};lay('an',{ns:1,s:1.045,d:-.4});let k=oE(P(t,.15,1));lay('r3',{y:(1-k)*520,r:(1-k)*2.5,s:1.04,li:1+2*(1-k)});k=oE(P(t,.3,1.05));lay('c3',{y:(1-k)*520,r:(1-k)*-2,s:1.04,li:1+2*(1-k),d:.25});
 on(.25,()=>{wr('Lei n.º 112/IV/94',120,850,104,'NN',P(t,1.5,1));wr('Assembleia Nacional, 30 de dezembro de 1994',124,935,38,'NI',P(t,2.0,1));wr('órgão independente',1180,850,62,'NI',P(t,2.5,.8));wr('e permanente',1180,930,62,'NI',P(t,2.85,.7));un(1182,950,335,P(t,3.3,.6))});
 DG.forEach(([n,x],i)=>{const a=.75+i*.15,p=P(t,a,.55);if(p<=0)return;const e=oX(p);const[,,X,Y]=M[n];lay(n,{x:x-X-10,y:290-Y-(1-e)*50,s:1.32-.32*e+(0),r:[-5,4,-4,5][i]*(1-e)+[-1,.6,-.5,.8][i],li:1.1+7*(1-e),al:cl(p*5),d:.7})})}
function sc11(t,v){cam={z:1.02+.03*t/5,x:6-3*t,y:0};on(-.3,()=>{cov(v,-60,-40,1700,1160,.35,.5,1.0)});let k=oE(P(t,.75,1.1));lay('b11',{x:(1-k)*900,r:(1-k)*3,s:1.03,li:1+2*(1-k)});k=oE(P(t,.95,1.1));lay('c11',{x:(1-k)*900,r:(1-k)*-2,s:1.03,li:1+2*(1-k),d:.25});
 on(.25,()=>{const x=1395;wr('A democracia',x,420,76,'NN',P(t,1.75,.8));wr('constrói-se',x,512,76,'NN',P(t,2.1,.8));wr('todos os dias.',x,604,76,'NI',P(t,2.5,.8));un(x+2,626,385,P(t,3.1,.7))})}
let V;async function prep(t){if(t>9.8)V=await need('c04',(t-10.1)*24)}
const T1=5.55,T2=10.35;let H1,H2;
function draw(t){
 if(t<T1+1.05){const p=P(t,T1,1.0),e=io(p);// folha vermelha varre o ecrã e deixa a cena nova
  const edge=2300-2900*e; // posição da folha
  if(edge>-600){sc2(t)}
  if(p>0){c.save();c.beginPath();c.rect(edge+900,-10,3000,1200);c.clip();sc3(t-T1-.55);c.restore();cam={z:1,x:0,y:0};lay('sw',{x:edge-480,li:3,r:1.2,s:1.12})}
  return}
 if(t<T2){sc3(t-T1-.55);return}
 const p=P(t,T2,1.15);if(p>=1){sc11(t-T2,V);return}
 sc11(t-T2,V);
 H1??=new OffscreenCanvas(1920,1080);const m=c;c=H1.getContext('2d');c.setTransform(1,0,0,1,0,0);sc3(t-T1-.55);c=m;const cut=io2(P(t,T2,.42)),mv=iE(P(t,T2+.2,.95));
 const n=Math.round(150*cut);
 [[-1,-1],[1,1]].forEach(([s])=>{c.save();c.translate(s*mv*1500,mv*(s<0?90:-60));c.translate(s<0?500:1400,1300);c.rotate(s*mv*.16+s*cut*.006);c.translate(s<0?-500:-1400,-1300);
  const poly=(R,q)=>{c.beginPath();if(s<0){c.moveTo(-60,-60);R.slice(0,q).forEach(a=>c.lineTo(...a));c.lineTo(-60,1140)}else{c.moveTo(1980,-60);R.slice(0,q).forEach(a=>c.lineTo(...a));c.lineTo(1980,1140)}c.closePath()};
  if(cut<1&&s>0){ // o rasgão corre de cima para baixo antes de abrir
   poly(RIP,151);c.save();c.clip();c.drawImage(H1,0,0);c.restore();if(n>1){c.beginPath();RIP.slice(0,n).forEach(a=>c.lineTo(...a));RIM.slice(0,n).reverse().forEach(a=>c.lineTo(...a));c.closePath();c.fillStyle='#f6f3ea';c.fill()}c.restore();return}
  if(mv>0){c.save();c.shadowColor='rgba(15,12,25,.55)';c.shadowBlur=46;c.shadowOffsetX=14;c.shadowOffsetY=20;poly(s<0?RIM:RIP,151);c.fillStyle='#f6f3ea';c.fill();c.restore()}
  if(s<0&&mv>0){poly(RIM,151);c.fillStyle='#f6f3ea';c.fill()}poly(RIP,151);c.save();c.clip();c.drawImage(H1,0,0);c.restore();c.restore()})}
function post(o,t){let g=o.createLinearGradient(0,0,1920,1080);g.addColorStop(0,'rgba(255,240,214,.20)');g.addColorStop(.5,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(20,28,60,.20)');o.fillStyle=g;o.globalCompositeOperation='soft-light';o.fillRect(0,0,1920,1080);g=o.createRadialGradient(960,520,560,960,540,1230);g.addColorStop(0,'rgba(10,10,20,0)');g.addColorStop(1,'rgba(10,10,20,.30)');o.globalCompositeOperation='multiply';o.fillStyle=g;o.fillRect(0,0,1920,1080);o.globalCompositeOperation='overlay';o.globalAlpha=.22;o.drawImage(IMG['g'+(Math.round(t*25)>>1)%4],0,0);o.globalAlpha=1;o.globalCompositeOperation='source-over'}
