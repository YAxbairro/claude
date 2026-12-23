const NV='#0d2c5a',BL='#154c8f',RD='#e20613',IK='#102c5c',PA='#f7f5ef',T3=Math.tan(Math.PI/6);
const IMG={};let c;const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lp=(a,b,k)=>a+(b-a)*k;
const P=(t,a,d)=>cl((t-a)/d);
const oE=x=>1-Math.pow(1-x,4),oX=x=>x>=1?1:1-Math.pow(2,-10*x)*(1-x),io=x=>x<.5?8*x**4:1-(-2*x+2)**4/2,io2=x=>x*x*(3-2*x),iE=x=>x*x*x;
const bk=(x,s=1.2)=>1+(s+1)*(x-1)**3+s*(x-1)**2;
const load=(k,s)=>new Promise((r,j)=>{const i=new Image();i.onload=()=>{IMG[k]=i;r()};i.onerror=()=>j(s);i.src=s});
const seq=async(k,dir,n)=>{IMG[k]=Array.from({length:n},(_,i)=>`${dir}/${String(i).padStart(3,'0')}.jpg`);IMG[k].lazy={}};
const need=async(k,i)=>{const L=IMG[k];i=cl(i|0,0,L.length-1);if(!L.lazy[i]){const o=Object.keys(L.lazy);if(o.length>6)delete L.lazy[o[0]];const m=new Image();m.src=L[i];await m.decode();L.lazy[i]=m}return L.lazy[i]};
const cov=(im,x,y,w,h,fx=.5,fy=.5,z=1)=>{const W=im.width,H=im.height,s=Math.max(w/W,h/H)*z,sw=w/s,sh=h/s;c.drawImage(im,(W-sw)*fx,(H-sh)*fy,sw,sh,x,y,w,h)};
const path=p=>{c.beginPath();p.forEach((a,i)=>i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]))};
// linha que se desenha
const ln=(p,k,col,w)=>{if(k<=0)return;let L=0,d=[];for(let i=1;i<p.length;i++){const q=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);d.push(q);L+=q}let r=L*k;c.beginPath();c.moveTo(...p[0]);for(let i=1;i<p.length&&r>0;i++){const f=Math.min(1,r/d[i-1]);c.lineTo(lp(p[i-1][0],p[i][0],f),lp(p[i-1][1],p[i][1],f));r-=d[i-1]}if(k>=1&&p[0][0]==p.at(-1)[0]&&p[0][1]==p.at(-1)[1])c.closePath();c.strokeStyle=col;c.lineWidth=w;c.lineJoin=c.lineCap='round';c.stroke()};
const tx=(s,x,y,f,col,al='left',ls='0px')=>{c.font=f;c.fillStyle=col;c.textAlign=al;c.letterSpacing=ls;c.textBaseline='alphabetic';c.fillText(s,x,y)};
// texto que sobe de trás de uma linha invisível
const rise=(s,x,y,sz,f,col,k,al='left',ls='0px')=>{if(k<=0)return;c.save();c.beginPath();c.rect(-100,y-sz*1.05,2200,sz*1.36);c.clip();c.globalAlpha*=cl(k*3);tx(s,x,y+(1-oE(k))*sz*1.25,f,col,al,ls);c.restore()};
let A,B;
let FT=0;async function shot(t){FT=t;const m=t;if(!A){A=new OffscreenCanvas(1920,1080);B=document.getElementById('c');B.width=1920;B.height=1080;}
 const o=B.getContext('2d'),N=(window.SM||(()=>10))(t);c=A.getContext('2d');c.imageSmoothingQuality='high';await prep(t);
 for(let i=0;i<N;i++){c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.filter='none';draw(t+((i+.5)/N-.5)*.02);o.globalAlpha=1/(i+1);o.drawImage(A,0,0)}
 o.globalAlpha=1;if(window.post)post(o,t);return B.toDataURL('image/jpeg',.95)}
const fonts=async L=>{for(const[n,u,d]of L){const f=new FontFace(n,`url(${u})`,d||{});await f.load();document.fonts.add(f)}};
