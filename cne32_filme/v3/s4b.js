const YR='1995 L,1996 A,1996 P,2000 A,2001 L,2001 P,2001 P,2004 A,2006 L,2006 P,2008 A,2011 L,2011 P,2011 P,2012 A,2016 L,2016 A,2016 P,2020 A,2021 L,2021 P,2024 A,2026 L,2026 P'.split(',');
const LC={L:'#1b5596',A:'#12305c',P:'#c8141f'},CR='#f6f3ea';let VV={},TEX;
window.SM=t=>(t>4.4&&t<7)||(t>10.4&&t<12.8)||(t>19.8&&t<20.6)||t>28.6?3:8;
async function init(){const M0=await(await fetch('p/m.json')).json();M={...M0};for(const q of'abcde')Object.assign(M,await(await fetch(`p/m_${q}.json`)).json());
 await fonts([['NN','../cy/newsreader-latin-300-normal.ttf'],['NI','../cy/newsreader-latin-300-italic.ttf'],['Mo','../st/f/montserrat-latin-wght-normal.woff2',{weight:'100 900'}]]);
 const K=['viva','base','voto','arm','d1','d9','d9b','d4','fL','fR','rv','anf','anr','bg','cv','kA','kL','kP','t3','t2','eb','er'];for(let i=1;i<25;i++)K.push('n'+i);for(const[q,m]of[['A',8],['L',7],['P',9]])for(let i=1;i<=m;i++)K.push('m'+q+i);
 await Promise.all(K.flatMap(k=>[load(k,`p/${k}.png`),load(k+0,`p/${k}_s0.png`),load(k+1,`p/${k}_s1.png`)]).concat([0,1,2,3].map(i=>load('g'+i,`p/g${i}.png`)),load('tex','p/tex.png'),load('logo','../cne32/im/s13205.png'),load('fa','../cne32/im/leg26_5X4A4885.jpg'),load('fb','../cne32/im/leg26_5X4A4839.jpg')));
 for(const[k,n]of[['c04',117],['c05',110],['c06',110],['c07',109]])await seq(k,'vid/'+k,n);
 let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647-.5,a=[];[[5,34],[17,20],[60,9],[190,4]].forEach(([n,h])=>{const v=Array.from({length:n+2},r);a.push(i=>{const u=i/200*n,j=u|0;return lp(v[j],v[j+1],u-j)*h*2})});
 // rasgão a 30 graus, o ângulo do cubo
 RP=Array.from({length:201},(_,i)=>{const x=-80+i*10.4,n=a.reduce((q,f)=>q+f(i),0);return[x+n*.5,1080-(x+80)*T3+n*.87]});RQ=RP.map(p=>[p[0]+4+r()*5,p[1]+12+r()*8]);
 JG=Array.from({length:80},()=>r());
 // fundo das torres, muito leve
 BGF=new OffscreenCanvas(1920,1080);const m=c;c=BGF.getContext('2d');c.filter='grayscale(1)';[[0,1,'fa'],[960,-1,'fb']].forEach(([x,s,k])=>{const d=960*T3;c.save();path(s>0?[[x,-300],[x+960,-300+d],[x+960,700+d],[x,700]]:[[x,-300+d],[x+960,-300],[x+960,700],[x,700+d]]);c.clip();cov(IMG[k],x,-60,960,1200);c.restore()});c=m}
let RP,RQ,JG,BGF;
async function prep(t){if(t>21.3&&t<27.6)for(const k of['c05','c04','c06','c07'])VV[k]=await need(k,(t-22.5)*25)}
const bgp=()=>{cam={z:1,x:0,y:0};if(!window.NB)lay('bg',{ns:1})};
// ── A · o logótipo abre e a câmara entra no canto do cubo
const face3=(s,yc)=>{};
function scA(t){bgp();const z=io(P(t,1.75,1.75)),s=Math.exp(lp(Math.log(.232),Math.log(1.0+.0),z))*(1+.028*P(t,3.3,5)),yc=lp(-125,540,(Math.min(s,1)-.232)/.768);const Y=y=>540+(y-yc)*s;
 const k=P(t,.15,.9);// linha primeiro, papel depois
 const pf=io2(P(t,.75,.7));cam={z:1,x:0,y:0};
 const at=(n,al,dy=0,li=1)=>{const[,,X,YY]=M[n];lay(n,{x:(X-960)*s+960-X,y:Y(YY+dy)-YY,s,al,li:li*.8,o:al})};
 const out=oE(P(t,2.9,1.1));if(out>0){const[,,X,YY]=M.rv;lay('rv',{y:Y(YY)-YY-(1-out)*330,s:s*1.0,li:1})}
 if(pf>0){at('fL',pf);at('fR',pf);c.save();c.globalAlpha=.16*pf;const g=c.createLinearGradient(960,0,960+500*s,0);g.addColorStop(0,'#0a0c18');g.addColorStop(1,'#0a0c1800');c.fillStyle=g;path([[960,Y(-23)],[1960*s+960*(1-s),Y(-600)],[1960*s+960*(1-s),Y(350)],[960,Y(927)]]);c.fill();c.restore()}
 if(z<.9){const w=1000*s,X=960,T=Y(-1177),d=w*T3,h=950*s,sw=16*Math.min(2,s/.232);const TT=[[X-w,T+d],[X,T],[X+w,T+d],[X,T+2*d],[X-w,T+d]];
  if(pf>0){c.save();c.globalAlpha=pf;path(TT);c.closePath();c.fillStyle='#fbf9f4';c.fill();c.restore()}
  ln(TT,oE(cl(k*1.6)),R2,sw);const G=sw*.5,o=1-pf;if(o>0){c.save();c.globalAlpha=o;[-1,1].forEach(q=>ln([[X+q*w,T+d+G*2.6],[X+q*w,T+d+h],[X+q*G*.8,T+2*d+h],[X+q*G*.8,T+2*d+G*2.6],[X+q*w,T+d+G*2.6]],io2(cl(k*1.7-.5)),LC.L,sw));c.restore()}
  // o voto entra no cubo
  const f=P(t,1.0,.85),y=T+d+lp(-300,175,iE(f))*(s/.232),q=s/.232;c.save();ln([[X-84*q,T+d+48*q],[X+84*q,T+d-48*q]],P(t,.6,.35),'#1a1b22',11*q);
  if(f>0&&f<1){const sy=x=>T+d-(x-X)*T3;c.beginPath();c.moveTo(X-400,-600);c.lineTo(X+400,-600);c.lineTo(X+400,sy(X+400));c.lineTo(X-400,sy(X-400));c.closePath();c.clip();c.save();c.shadowColor='rgba(20,18,34,.35)';c.shadowBlur=22;c.shadowOffsetX=8;c.shadowOffsetY=12;path([[X-70,y+40-120],[X+70,y-40-120],[X+70,y-40+66],[X-70,y+40+66]]);c.closePath();c.fillStyle='#fff';c.fill();c.restore();ln([[X-30,y-34],[X+30,y-18]],1,LC.L,12);ln([[X+28,y-70],[X-28,y+18]],1,LC.L,12)}c.restore()}
 if(t<3)return;const u=t-3.0;cam={z:1.02+.04*u/5,x:-10+4*u,y:4-2*u};
 let e=oX(P(u,.75,1.0));if(u>.75)lay('viva',{x:(1-e)*760,y:(1-e)*-160+18,r:-2-14*(1-e)+.3*Math.sin(t*1.3),li:1.2+4*(1-e),d:.35});
 on(.25,()=>{wr('Há histórias',1392,836,66,'NN',P(u,1.2,.8));wr('que se escrevem',1392,914,66,'NN',P(u,1.5,.9));wr('com o tempo.',1392,992,66,'NI',P(u,1.9,.8));un(1394,1013,325,P(u,2.45,.6))});
 e=oE(P(u,0.05,1.2));const fx=(1-e)*-1250,fr=(1-e)*-3,F={d:.6,r:fr};lay('base',{...F,x:fx,li:1.5});
 const q=1165/1030,dn=io2(P(u,1.0,1.3)),up=io2(P(u,3.0,1.2)),br=Math.sin(u*2.1)*2,ax=lp(-34,62,dn)-26*up,ay=lp(-62,30,dn)-34*up+br*(1-dn*.7),fall=iE(P(u,2.35,.6)),vx=lp(-34,62,dn)*q+fall*8,vy=(lp(-62,30,dn)+br*(1-dn*.7)*(1-fall))*q+fall*230;
 if(fall<1)lay('voto',{...F,x:fx+vx,y:vy,ns:1,clip:(w,h)=>{const f=(X,Y)=>[(X-675)*q-vx,(Y-515)*q-vy];path([f(-400,-900),f(1800,-900),f(1800,176),f(996,385.5),f(884,412.5),f(-400,722)]);c.closePath();c.clip()}});
 lay('arm',{...F,x:fx+ax*q,y:ay*q,r:fr+lp(-1.2,.6,dn)-.9*up,li:.55+.5*(1-dn),o:.75})}
// ── B · 1994
const DX=[['d1',205],['d9',392],['d9b',606],['d4',812]];
function scB(t){bgp();cam={z:1.015+.035*t/6,x:8-4*t,y:-3+1.5*t};let k=oE(P(t,.1,1.0));lay('anr',{x:(1-k)*900,y:(1-k)*-220,li:1+(1-k),d:0});k=oE(P(t,.22,1.05));lay('anf',{x:(1-k)*900,y:(1-k)*-220,li:1+2*(1-k),d:.2});
 on(.25,()=>{wr('Lei n.º 112/IV/94',110,610,76,'NN',P(t,1.6,.9));wr('Assembleia Nacional',114,682,38,'NI',P(t,2.05,.8));wr('30 de dezembro de 1994',114,730,38,'NI',P(t,2.25,.8));wr('Órgão independente',110,888,58,'NN',P(t,2.8,.8));wr('e permanente.',110,960,58,'NI',P(t,3.15,.7));un(112,980,322,P(t,3.65,.6))});
 DX.forEach(([n,x],i)=>{const p=P(t,.8+i*.15,.55);if(p<=0)return;const e=oX(p),[,,X,Y]=M[n];lay(n,{x:x-X,y:305-Y-(1-e)*50,s:1.34-.34*e,r:[-5,4,-4,5][i]*(1-e)+[-1,.6,-.5,.8][i],li:1.1+7*(1-e),al:cl(p*5),d:.7})})}
// ── C · 24 cubos de cartão
const cnt={A:0,L:0,P:0},ST=YR.map(q=>cnt[q[5]]++),SX={A:250,L:850,P:1450},grid=i=>[812+(i%6)*186,105+(i/6|0)*246];
const C1=.75,S1=5.2,M1=13.3,GT={A:5.55,L:7.5,P:9.35};const born=i=>C1+i*.092;
const spr=(k,x,y,w,al=1,r=0,li=1,only)=>{const[W,H,,,pd]=M[k],s=w/150,d=w*T3,cy=y+d+w*.4;c.save();c.translate(x,cy);c.rotate(r*Math.PI/180);c.scale(s,s);
 if(only!='c'){c.globalAlpha=al*.30;const o=(12+22*li)/Math.max(.5,s*1.4);c.drawImage(IMG[k+1],-W/2-pd+o*.62,-H/2-pd+o*.8,W+2*pd,H+2*pd);c.globalAlpha=al*.36/(1+Math.max(0,li-1));c.drawImage(IMG[k+0],-W/2-pd+5,-H/2-pd+7,W+2*pd,H+2*pd)}
 if(only!='s'){c.globalAlpha=al;c.drawImage(IMG[k],-W/2,-H/2,W,H)}c.restore()};
function it(i,t){const q=YR[i][5],[gx,gy]=grid(i),p=P(t,born(i),.5),e0=oX(p);let x=gx,y=gy-(1-e0)*130,w=60*(1.7-.7*e0),r=(1-e0)*(i%2?9:-9)+[-.8,.6,1,-.5,.3][i%5],li=.8+6*(1-e0),al=cl(p*5);
 const n=ST[i],a=S1+n*.125+{A:0,L:.1,P:.2}[q],e=io(P(t,a,.8));if(e>0){const ty=905-(n+1)*73-2*92*T3;x=lp(x,SX[q],e);y=lp(y,ty,e)-Math.sin(e*Math.PI)*130;w=lp(60,92,e);r=lp(r,[-.7,.5,-.3,.8][n%4],e)+Math.sin(e*Math.PI)*(i%2?14:-14);li=.7+4*Math.sin(e*Math.PI);if(e>=1){const h=Math.sin(P(t,GT[q]-.08+n*.045,.42)*Math.PI);y-=h*24;li+=h*1.5}}
 const m=io(P(t,M1+(8-n)*.03,.75));if(m>0){x=lp(x,960,m);y=lp(y,330,m)-Math.sin(m*Math.PI)*70;w=lp(w,190,m);r*=1-m;li=.7+3*Math.sin(m*Math.PI)}
 return{i,q,n,x,y,w,r,li,al,e,m,p}}
function pn(k,x,y,s,r,li,al=1){const[W,H]=M[k];cam={z:1,x:0,y:0};lay(k,{x:x-M[k][2],y:y-M[k][3],s,r,li,al})}
function scC(t){bgp();const bg=io2(P(t,S1+.6,1.2))*(1-P(t,M1,.5));if(bg>0){c.save();c.globalAlpha=.13*bg;c.globalCompositeOperation='multiply';c.drawImage(BGF,0,-14*(t-S1));c.restore()}
 const go=1-io2(P(t,S1-.05,.45)),ft=FT-TB,n=YR.filter((_,i)=>ft>born(i)+.2).length;if(go>0&&n){const pt=t-born(n-1)-.2,b=n<24?.045*(1-cl(pt/.09)):.10*(1-oE(cl(pt/.5)));const W=M['n'+n][0];pn('n'+n,96+W/2-(1-go)*260,385,1+b,n%2?-.7:.6,1.1+b*30,go);
  c.save();c.globalAlpha=go;c.translate(-(1-go)*160,0);wr('processos',112,690,82,'NN',P(t,C1+.5,.7));wr('eleitorais',112,776,82,'NI',P(t,C1+.75,.7));un(114,798,300,P(t,C1+1.3,.6));[['autárquicas','A'],['legislativas','L'],['presidenciais','P']].forEach(([s,q],i)=>{const k=P(t,C1+1.3+i*.15,.5);if(k>0){spr('k'+q,132,882+i*50,17*bk(k),cl(k*4),0,.3);wr(s,166,908+i*50,34,'NN',k)}});c.restore()}
 YR.forEach((q,i)=>{const[gx,gy]=grid(i),k=P(t,born(i)+.2,.4),o=1-P(t,S1+ST[i]*.1-.1,.22);if(k>0&&o>0){c.save();c.globalAlpha=o*k;tx(q.slice(0,4),gx,gy+165,'600 29px Mo',LC[q[5]],'center');c.restore()}});
 const I=YR.map((_,i)=>it(i,t)).filter(o=>o.p>0);const O=I.slice().sort((a,b)=>(a.e>0)-(b.e>0)||(a.e>0?(a.n-b.n)||(b.y-a.y):a.i-b.i));if(t>M1+.35)O.sort((a,b)=>(a.q=='A')-(b.q=='A')||a.m-b.m);
 // o cubo final é um só
 const done=t>M1+1.0;if(done){spr('kA',960,330,190,1,0,.8);return}
 O.forEach(o=>spr('k'+o.q,o.x,o.y,o.w,o.al*(1-cl(o.m*1.1)),o.r,o.li,'s'));O.forEach(o=>spr('k'+o.q,o.x,o.y,o.w,o.al,o.r,o.li,'c'));if(t>M1+.55){const f=P(t,M1+.6,.3);spr('kA',960,330,190,f,0,.8,'c')}
 const out=1-io2(P(t,M1-.1,.35));if(out>0&&t>S1)[['A',372,'autárquicas'],['L',972,'legislativas'],['P',1572,'presidenciais']].forEach(([q,x,s])=>{if(t<GT[q])return;const n=YR.filter(r=>r[5]==q).length,pt=t-GT[q],b=.32*(1-oX(cl(pt/.5))),W=M['m'+q+n][0];pn('m'+q+n,x+W/2-6,690,1+b,n%2?-.8:.7,1+b*18,out*cl(pt*7));c.save();c.globalAlpha=out;wr(s,x+2,862,46,'NN',P(t,GT[q]+.3,.55));if(q=='P'){wr('incluindo duas',x+2,912,36,'NI',P(t,11.0,.6));wr('segundas voltas',x+2,954,36,'NI',P(t,11.5,.6))}c.restore()})}
// ── D · o cubo abre como um folheto
const CL=['#12305c','#1b5596','#c8141f','#12305c'],KV=['c05','c04','c06','c07'],WD=['Informação','Educação','Diálogo','Participação'],FX=[.69,.74,.60,.42];
function leaf(e,e3,e4,t,rv,X0=770,Y0=330,wd=1){const w0=190,Y=lp(Y0,-70,e),h=lp(152,775,e),W=[lp(w0,480,e),lp(w0,480,e),lp(0,480,e3),lp(0,480,e4)];let x=lp(X0,0,e);const x0=x,sh=.62;
 const full=[];W.forEach((w,i)=>{if(w>=1){full.push([x,w,i]);}x+=w});const dd=w=>w*T3;
 const PG=(x,w,i,o=0)=>{const d=dd(w),s=i%2?-1:1;return s>0?[[x-o,Y+(i?0:0)-o],[x+w+o,Y+d-o],[x+w+o,Y+d+h+o],[x-o,Y+h+o]]:[[x-o,Y+d-o],[x+w+o,Y-o],[x+w+o,Y+h+o],[x-o,Y+d+h+o]]};
 // sombra do folheto inteiro
 c.save();c.shadowColor='rgba(18,16,34,.42)';c.shadowBlur=38;c.shadowOffsetX=16;c.shadowOffsetY=24;c.beginPath();full.forEach(([x,w,i])=>{PG(x,w,i,6).forEach((p,j)=>j?c.lineTo(...p):c.moveTo(...p));c.closePath()});c.fillStyle=CR;c.fill();c.restore();
 // tampa
 const tp=cl(1-e/.5);if(tp>0){const yy=Y-e*560,w=W[0];c.save();c.globalAlpha=tp;path([[x0+w,yy-dd(w)],[x0+2*w,yy],[x0+w,yy+dd(w)],[x0,yy]]);c.closePath();c.fillStyle=CR;c.lineWidth=13;c.strokeStyle=CR;c.lineJoin='round';c.stroke();c.fillStyle='#2a5590';c.fill();c.clip();c.globalCompositeOperation='multiply';c.drawImage(IMG.tex,0,0);c.restore()}
 full.forEach(([x,w,i])=>{const d=dd(w),p=PG(x,w,i,0);c.save();path(p);c.closePath();c.strokeStyle=CR;c.lineWidth=13;c.lineJoin='round';c.stroke();path(p);c.closePath();c.clip();c.fillStyle=CL[i];c.fillRect(x-2,Y-5,w+4,h+d+10);
  const r=rv(i);if(r>0){const H=h+d,s=i%2?-1:1,q=1-r,base=u=>(s>0?Y+d*u:Y+d*(1-u))+q*(H+d)-d-12,E=(o)=>Array.from({length:40},(_,j)=>{const u=j/39;return[x+w*u,base(u)+JG[(j+i*9)%80]*17+JG[(j*3+i)%80]*6+o]});
   if(r<1){path([...E(-15),[x+w,3000],[x,3000]]);c.closePath();c.fillStyle=CR;c.fill()}c.save();path([...E(0),[x+w,3000],[x,3000]]);c.closePath();if(r<1)c.clip();cov(VV[KV[i]],x-1,Y+(i?0:60),w+2,H,i==2?lp(.60,.73,P(window.PT??t,23.2,3.3)):FX[i],.5,1.06-.05*r);c.restore()}
  // papel dobrado: luz numa face, sombra na outra
  const g=c.createLinearGradient(x,0,x+w,0);if(i%2){g.addColorStop(0,'rgba(8,10,26,.34)');g.addColorStop(.35,'rgba(8,10,26,.10)');g.addColorStop(1,'rgba(8,10,26,0)')}else{g.addColorStop(0,'rgba(255,255,255,.0)');g.addColorStop(.8,'rgba(8,10,26,.03)');g.addColorStop(1,'rgba(8,10,26,.20)')}c.fillStyle=g;c.fillRect(x-2,Y-5,w+4,h+d+10);c.globalCompositeOperation='multiply';c.globalAlpha=.55;c.drawImage(IMG.tex,0,0);c.restore()})}
const D0=21.55;
function scD(t){bgp();const e=io(P(t,D0,1.15));leaf(e,oE(P(t,D0+.35,1.0)),oE(P(t,D0+.55,1.0)),t,i=>io(P(t,D0+.95+i*.45,.85)));WD.forEach((s,i)=>wr(s,i*480+40,1048,56,i%2?'NI':'NN',P(t,D0+1.2+i*.45,.6),i%2?R2:INK))}
// ── E · fecha, volta a ser logótipo, e fica o 32
const E0=26.0;let ET=[4.2,8.4];
function scE(t){const u=t-E0;bgp();cam={z:1,x:0,y:0};let k=oE(P(u,1.0,1.0));lay('eb',{y:(1-k)*170,r:(1-k)*1.2,s:1.03});k=oE(P(u,1.12,1.0));lay('er',{y:(1-k)*170,r:(1-k)*-1.2,s:1.03});
 [['t3',385],['t2',835]].forEach(([n,x],i)=>{if(window.N32)return;const p=P(u,1.0+i*.17,.6);if(p<=0)return;const e=oX(p),[,,X,Y]=M[n];lay(n,{x:x-X,y:480-Y-(1-e)*70,s:1.30-.30*e,r:[-6,6][i]*(1-e)+[-.8,.7][i],li:1.3+8*(1-e),al:cl(p*5)})});
 wr('anos',1205,560,170,'NI',P(u,1.75,.8));wr('1994 – 2026',1213,650,64,'NN',P(u,ET[0],.8),R2);wr('de compromisso com',1213,752,46,'NN',P(u,ET[1],.7));wr('a integridade eleitoral',1213,810,46,'NN',P(u,ET[1]+1.1,.7));wr('e a democracia.',1213,868,46,'NI',P(u,ET[1]+2.4,.7));un(1215,886,285,P(u,ET[1]+3.0,.5));
 const L=IMG.logo,h=300,w=L.width*h/L.height,f=io2(P(u,1.55,.45)),lx=1215,ly=105;if(f>0){c.save();c.globalAlpha=f;c.drawImage(L,lx,ly,w,h);c.restore()}
 // folheto fecha em cubo e voa para o lugar do logótipo
 if(f<1){const e=1-io(P(u,0,.95)),m=io(P(u,.85,.8));c.save();c.globalAlpha=1-f;if(m>0){const s=lp(1,.335,m),cx=lx+w/2,cy=ly+h*.27;c.translate(lp(960,cx,m),lp(406,cy,m)-Math.sin(m*Math.PI)*40);c.scale(s,s);c.translate(-960,-406)}
  if(e<=.002)spr('kA',960,330,190,1,0,.8+2*Math.sin(m*Math.PI));else leaf(e,1-oX(1-oE(e))*(1) ,cl(e*1.0),t,i=>io2(cl((e-.25)/.55)));c.restore();if(e>.5){c.save();c.globalAlpha=cl((e-.7)/.3);WD.forEach((s,i)=>wr(s,i*480+40,1048,56,i%2?'NI':'NN',1,i%2?R2:INK));c.restore()}}}
const TA=7.0,TB=12.75;let HB;
function draw(t){
 if(t<TA+1.3){const p=P(t,TA,1.25);if(p<=0){scA(t);return}const e=io2(p),y=lp(1120,-2420,e),up=x=>y+10+Math.abs(x-960)*T3*1.0+1720;// canto de cubo vermelho sobe e muda a página
  if(y>-650)scA(t);if(y+1720<1090){c.save();path([[0,up(0)-14],[960,up(960)-14],[1920,up(1920)-14],[1920,3000],[0,3000]]);c.closePath();c.clip();scB(t-TA-.45);c.restore()}
  cam={z:1,x:0,y:0};const[W,H,X,Y]=M.cv;lay('cv',{x:960-X,y:y+H/2-Y,li:2.6});return}
 if(t<TB){scB(t-TA-.45);return}
 const p=P(t,TB,1.2);if(p<1){scC(t-TB-.0);const cut=io2(P(t,TB,.45)),mv=iE(P(t,TB+.22,.98)),n=Math.round(200*cut);HB??=new OffscreenCanvas(1920,1080);const m=c;c=HB.getContext('2d');c.setTransform(1,0,0,1,0,0);scB(t-TA-.45);c=m;
  if(mv<=0){c.drawImage(HB,0,0);if(n>1){path([...RP.slice(0,n),...RQ.slice(0,n).reverse()]);c.closePath();c.fillStyle=CR;c.fill()}return}
  [-1,1].forEach(s=>{c.save();c.translate(s*mv*760,s*mv*1500*.86);c.rotate(s*mv*.07);const poly=R=>{path(R);if(s<0){c.lineTo(1990,-700);c.lineTo(-80,-700)}else{c.lineTo(1990,1700);c.lineTo(-80,1700)}c.closePath()};c.save();c.shadowColor='rgba(15,12,25,.5)';c.shadowBlur=44;c.shadowOffsetX=14;c.shadowOffsetY=20;poly(s<0?RQ:RP);c.fillStyle=CR;c.fill();c.restore();poly(RP);c.clip();c.drawImage(HB,0,0);c.restore()});return}
 if(t<D0){scC(t-TB);return}if(t<E0){scD(t);return}scE(t)}
post=function(o,t){let g=o.createLinearGradient(0,0,1920,1080);g.addColorStop(0,'rgba(255,244,224,.20)');g.addColorStop(.5,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(20,28,60,.08)');o.fillStyle=g;o.globalCompositeOperation='soft-light';o.fillRect(0,0,1920,1080);g=o.createRadialGradient(960,520,640,960,540,1300);g.addColorStop(0,'rgba(30,30,50,0)');g.addColorStop(1,'rgba(30,30,50,.11)');o.globalCompositeOperation='multiply';o.fillStyle=g;o.fillRect(0,0,1920,1080);o.globalCompositeOperation='overlay';o.globalAlpha=.13;o.drawImage(IMG['g'+(Math.round(t*25)>>1)%4],0,0);o.globalAlpha=1;o.globalCompositeOperation='source-over'}
