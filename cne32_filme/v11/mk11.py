# v11: o cubo pousa exactamente na caixa do logótipo e transforma-se nela
import re
q=open('an/s4c.js').read()
i=q.index(" const L=IMG.logo,h=300");j=q.index("const TA=7.0,TB=12.75")
q=q[:i]+" LOGO(u-.9)}\n"+r'''
const LOGO=(()=>{
// geometria da caixa medida no ficheiro do logótipo (px do PNG)
const LS=300/2560,LX=1115,LY=105,lg=([x,y])=>[LX+x*LS,LY+y*LS];
const HX0=[[960,330],[770,439.7],[960,549.4],[1150,439.7],[770,591.7],[960,701.4],[1150,591.7]],
 HX1=[[967,118],[509,395],[967,655],[1425,395],[509,928],[967,1175],[1425,928]].map(lg),FC=[[1,0,3,2],[1,2,5,4],[2,3,6,5]],
 LN=[[[547,386],[964,130],[1387,381],[964,634]],[[536,456],[937,690],[930,1153],[521,917]],[[997,690],[1410,454],[1410,917],[1003,1153]]].map(f=>f.map(lg));
let LP;function logoP(){if(LP)return LP;const L=IMG.logo,W=L.width,H=L.height,mk=f=>{const v=cvs(W,H),x=v.getContext('2d');x.drawImage(L,0,0);const d=x.getImageData(0,0,W,H),a=d.data;for(let y=0;y<H;y++)for(let X=0;X<W;X++){const k=(y*W+X)*4,b=y<475&&X>795&&X<1082&&a[k]<=a[k+2]?1:y<1300?0:2;if(b!=f)a[k+3]=0}x.putImageData(d,0,0);return v};return LP=[0,1,2].map(mk)}
const poly=p=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath()};
function LOGO(v){const W=226.0547,H=300,[cx,vt,tx_]=logoP(),m=io(P(v,0,.70)),g=io2(P(v,.64,.34)),z=io2(P(v,.94,.12)),b=P(v,.82,.40),n=P(v,.76,.42);c.save();c.imageSmoothingQuality='high';
 // letras: sobem de baixo da caixa
 if(n>0){c.save();c.globalAlpha=io2(n);c.drawImage(tx_,LX,LY+(1-oE(n))*16,W,H);c.restore()}
 if(z<1){const Z0_=HX0.map(p=>[960+(p[0]-960)*1.03,480+(p[1]-480)*1.03]),hx=Z0_.map((p,i)=>[lp(p[0],HX1[i][0],m),lp(p[1],HX1[i][1],m)-Math.sin(m*Math.PI)*46]),s=lp(1,.28,m),out=[0,3,6,5,4,1].map(i=>hx[i]);c.save();c.globalAlpha=1-z;
  if(g<1){const r=1-g,ed=1-cl((m-.55)/.45);c.save();c.globalAlpha=(1-z)*r;
   const sh=1-cl(m/.35);if(sh>0){const w=(hx[3][0]-hx[1][0])/2,k=w/190;c.save();c.translate(hx[0][0],hx[0][1]);c.scale(k,k);c.translate(-960,-330);spr('kA',960,330,190,sh,0,.8,'s');c.restore()}
   c.save();c.globalAlpha*=1-sh;c.shadowColor='rgba(18,16,34,.42)';c.shadowBlur=34*s;c.shadowOffsetX=14*s;c.shadowOffsetY=18*s;poly(out);c.fillStyle='#143f7d';c.fill();c.restore();
   if(ed>0){poly(out);c.lineJoin='round';c.lineWidth=13*s*ed;c.strokeStyle='#fdfbf5';c.stroke()}
   poly(out);c.fillStyle='#143f7d';c.fill();c.restore()}
  const[w0,h0]=M.kA,I=IMG.kA,k0=190/150,sp=([x,y])=>[((x-960)/k0+w0/2)*I.width/w0,((y-515.7)/k0+h0/2)*I.height/h0];
  FC.forEach((f,i)=>{const d=f.map((a,j)=>[lp(hx[a][0],LN[i][j][0],g),lp(hx[a][1],LN[i][j][1],g)]);
   if(g<1){const[A,B,,D]=f.map(a=>sp(a==2?HX0[2]:[960+(HX0[a][0]-960)*.98,515.7+(HX0[a][1]-515.7)*.98])),[a,b_,,e]=d,ux=B[0]-A[0],uy=B[1]-A[1],vx=D[0]-A[0],vy=D[1]-A[1],dt=ux*vy-uy*vx,X=b_[0]-a[0],Y=b_[1]-a[1],Z=e[0]-a[0],Q=e[1]-a[1],
     m11=(X*vy-Z*uy)/dt,m21=(Z*ux-X*vx)/dt,m12=(Y*vy-Q*uy)/dt,m22=(Q*ux-Y*vx)/dt;c.save();c.globalAlpha=(1-z)*(1-g);poly(d);c.clip();c.transform(m11,m12,m21,m22,a[0]-m11*A[0]-m21*A[1],a[1]-m12*A[0]-m22*A[1]);c.imageSmoothingQuality='high';c.drawImage(I,0,0);c.restore()}
   if(g>0){c.save();c.globalAlpha=(1-z)*cl(g*2.2);poly(d);c.lineJoin='round';c.lineWidth=28*LS;c.strokeStyle=i?'#134a8e':'#e20613';c.stroke();c.restore()}});c.restore()}
 if(z>0){c.save();c.globalAlpha=z;c.drawImage(cx,LX,LY,W,H);c.restore();
  // a parte de trás da tampa abre-se quando entra o boletim
  const o=1-io2(cl((b-.35)/.5));if(o>0){c.save();c.globalAlpha=z*o;c.beginPath();c.moveTo(...lg([800,232]));c.lineTo(...lg([964,130]));c.lineTo(...lg([1046,176]));c.lineJoin='round';c.lineWidth=28*LS;c.strokeStyle='#e20613';c.stroke();c.restore()}}
 if(b>0){c.save();c.globalAlpha=io2(cl(b*2));c.drawImage(vt,LX,LY-(1-oE(b))*30,W,H);c.restore()}c.restore()}
return LOGO})();
'''+q[j:]
open('an/s4d.js','w').write(q)
c=open('an/cap10.js').read();c=c.replace('src=s4c.js','src=s4d.js');assert 's4d.js' in c;open('an/cap11.js','w').write(c)
