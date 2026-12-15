const cv=document.createElement('canvas').getContext('2d');
function M(t,fam,w,size,ls=0){cv.font=`${w} ${size}px ${fam}`;cv.letterSpacing=ls+'px';const m=cv.measureText(t);
 return {w:m.width,l:-m.actualBoundingBoxLeft,r:m.actualBoundingBoxRight,a:m.actualBoundingBoxAscent,d:m.actualBoundingBoxDescent};}
let B;function ext(x0,y0,x1,y1){B=B?[Math.min(B[0],x0),Math.min(B[1],y0),Math.max(B[2],x1),Math.max(B[3],y1)]:[x0,y0,x1,y1];}
function T(t,x,y,fam,w,size,fill,ls=0,anchor='start',extra=''){const m=M(t,fam,w,size,ls);
 let x0=anchor=='end'?x-m.w:x; ext(x0+m.l,y-m.a,x0+m.w,y+m.d);
 return `<text x="${x}" y="${y}" font-family="${fam}" font-weight="${w}" font-size="${size}" letter-spacing="${ls}" text-anchor="${anchor}" fill="${fill}" ${extra}>${t}</text>`;}
function lineAt(p0,p1,y){return p0[0]+(p1[0]-p0[0])*(y-p0[1])/(p1[1]-p0[1]);}
function far(p0,p1,k){const dx=p1[0]-p0[0],dy=p1[1]-p0[1];return [[p0[0]-dx*k,p0[1]-dy*k],[p1[0]+dx*k,p1[1]+dy*k]];}
function grad(id,c){return Array.isArray(c)?`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0.35"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient>`:'';}
function fill(id,c){return Array.isArray(c)?`url(#${id})`:c;}
const txt=s=>s.text||['ANOS','CNE · CABO VERDE'];

// REF 1: 2 tucked behind 3, diagonal cut on 2 with hairline, text in the cut
function r1(s){const S=400,base=0,f=s.font||'M',w=s.w||600,bg=s.bg;
 const m3=M('3',f,w,S),m2=M('2',f,w,S),cap=m3.a;
 const x2=m3.w*(s.tuck||0.80);
 const p0=[x2+m2.r-S*0.035,base-cap*0.62],p1=[x2+m2.l+m2.w*0.30,base+S*0.06];
 const [q0,q1]=far(p0,p1,3);
 const cut=`<mask id="k1"><rect x="-2000" y="-2000" width="5000" height="5000" fill="#fff"/><polygon points="${q0} ${q1} 3000,3000 3000,-3000" fill="#000"/></mask>`;
 const [h0,h1]=far(p0,p1,0.22);
 let o=`<defs>${grad('g3',s.c3)}${grad('g2',s.c2)}${cut}</defs>`;
 o+=`<g mask="url(#k1)">`+T('2',x2,base,f,w,S,fill('g2',s.c2))+`</g>`;
 o+=`<line x1="${h0[0]}" y1="${h0[1]}" x2="${h1[0]}" y2="${h1[1]}" stroke="${s.ch||fill('g2',s.c2)}" stroke-width="${S*0.006}"/>`;
 o+=T('3',0,base,f,w,S,fill('g3',s.c3),0,'start',`stroke="${bg}" stroke-width="${S*0.035}" paint-order="stroke" stroke-linejoin="round"`);
 const ts=S*(s.ts||0.072),L=txt(s),ty=base-cap*0.30;
 const tx=lineAt(p0,p1,ty-ts*0.9)+S*0.03;
 L.forEach((l,i)=>o+=T(l,tx,ty+i*ts*1.42,s.tf||'M',s.tw||600,ts,s.ct,ts*0.22));
 return o;}

// REF 2: tucked digits, grey offset shadow, swoosh blade, right-aligned text
function r2(s){const S=400,base=0,f='M',w=s.w||700,bg=s.bg;
 const m3=M('3',f,w,S),m2=M('2',f,w,S),cap=m3.a,x2=m3.w*0.84;
 const R=x2+m2.r;
 const A=[m3.w*0.02,base+S*0.20], Bt=[R+S*0.10,base-cap*0.36];
 const sw=`M${A} Q${m3.w*0.85},${base+S*0.04} ${Bt} Q${m3.w*0.80},${base-S*0.10} ${A[0]+S*0.05},${A[1]-S*0.03} Z`;
 const sh=s.sh??[-S*0.035,S*0.03],sc=s.sc||'#E3E7EE';
 let o=`<defs>${grad('g',s.c)}${grad('gs',s.cs)}</defs>`;
 const digits=(fl,dx,dy,stroke)=>{let g=`<g transform="translate(${dx},${dy})">`;
   g+=T('2',x2,base,f,w,S,fl);
   g+=T('3',0,base,f,w,S,fl,0,'start',stroke?`stroke="${bg}" stroke-width="${S*0.03}" paint-order="stroke"`:'');
   g+=`<path d="${sw}" fill="${dx||dy?sc:fill('gs',s.cs)}" ${stroke?`stroke="${bg}" stroke-width="${S*0.03}" paint-order="stroke"`:''}/></g>`;return g;};
 if(sh) o+=digits(sc,sh[0],sh[1],false).replace(/fill="[^"]*"/g,`fill="${sc}"`);
 o+=digits(fill('g',s.c),0,0,true);
 const ts=S*0.074,L=txt(s);
 L.forEach((l,i)=>o+=T(l,R,base+S*0.19+i*ts*1.3,'M',600,ts,s.ct||fill('g',s.c),ts*0.06,'end'));
 return o;}

// REF 3: digits side by side, steep cut opens the 2, text sits inside the opening
function r3(s){const S=400,base=0,f=s.font||'M',w=s.w||600,bg=s.bg;
 const m3=M('3',f,w,S),m2=M('2',f,w,S),cap=m3.a,x2=m3.w*0.97;
 const p0=[x2+m2.r-S*0.01,base-cap*0.86],p1=[x2+m2.l+m2.w*0.52,base+S*0.03];
 const [q0,q1]=far(p0,p1,3),[h0,h1]=far(p0,p1,0.12);
 let o=`<defs>${grad('g3',s.c3)}${grad('g2',s.c2)}<mask id="k3"><rect x="-2000" y="-2000" width="5000" height="5000" fill="#fff"/><polygon points="${q0} ${q1} 3000,3000 3000,-3000" fill="#000"/></mask></defs>`;
 o+=T('3',0,base,f,w,S,fill('g3',s.c3));
 o+=`<g mask="url(#k3)">`+T('2',x2,base,f,w,S,fill('g2',s.c2))+`</g>`;
 o+=`<line x1="${h0[0]}" y1="${h0[1]}" x2="${h1[0]}" y2="${h1[1]}" stroke="${s.ch||fill('g2',s.c2)}" stroke-width="${S*0.006}"/>`;
 const ts=S*(s.ts||0.072),L=txt(s),ty=base-cap*0.50;
 const tx=lineAt(p0,p1,ty-ts)+S*0.025;
 L.forEach((l,i)=>o+=T(l,tx,ty+i*ts*1.42,'M',600,ts,s.ct,ts*0.22));
 return o;}

// REF 4: thin didone numerals, ANOS small in the space, hairline swash, legend below
function r4(s){const S=440,base=0,f=s.font||'P',w=s.w||400;
 const m3=M('3',f,w,S),m2=M('2',f,w,S),cap=m3.a,x2=m3.w*0.92,R=x2+m2.r;
 let o=`<defs>${grad('g',s.c)}${grad('g3',s.c3||s.c)}</defs>`;
 const ln='style="font-variant-numeric:lining-nums"';o+=T('3',0,base,f,w,S,fill('g3',s.c3||s.c),0,'start',ln);o+=T('2',x2,base,f,w,S,fill('g',s.c),0,'start',ln);
 // swash: from left under the 3, rising into the base of the 2
 o+=`<path d="M${-S*0.18},${base+S*0.10} Q${m3.w*0.7},${base+S*0.075} ${x2+m2.w*0.55},${base+S*0.02}" fill="none" stroke="${s.ca||fill('g',s.c)}" stroke-width="${S*0.005}" stroke-linecap="round"/>`;
 ext(-S*0.2,base,0,base+S*0.08);
 o+=T('ANOS',R+S*0.05,base-cap*0.55,'M',500,S*0.075,s.ct,S*0.07*0.3);
 const L=s.text||['COMISSÃO NACIONAL DE ELEIÇÕES'];const cx=(R-S*0.2)/2+0;
 L.forEach((l,i)=>o+=T(l,(R+S*0.05+M('ANOS','M',500,S*0.07,S*0.021).w-S*0.2)/2 ,base+S*0.21+i*S*0.07,'M',500,S*0.042,s.ct,S*0.042*0.35,'middle'));
 return o;}

// REF 5: italic serif numerals, thin slash, bold caps block
function r5(s){const S=300,base=0,f=s.font||'DI',w=400;
 const m=M('32',f,w,S,-S*0.02),cap=M('3',f,w,S).a,R=m.r;
 let o=T('32',0,base,f,w,S,s.c,-S*0.02);
 const sx=R+S*0.10;if(!s.noSlash)o+=`<line x1="${sx+S*0.10}" y1="${base-cap*1.02}" x2="${sx-S*0.06}" y2="${base+S*0.03}" stroke="${s.cs}" stroke-width="${S*0.012}"/>`;
 const tx=sx+S*0.16,ts=S*0.165,L=s.text||['ANOS DA COMISSÃO','NACIONAL DE ELEIÇÕES'];
 L.forEach((l,i)=>o+=T(l,tx,base-cap+ts*1.05+i*ts*1.12,'M',800,ts,s.ct,-ts*0.01));
 o+=T(s.sub||'CABO VERDE · 1994 – 2026',tx,base-cap+ts*1.05+L.length*ts*1.12+ts*0.15,'M',600,ts*0.42,s.cs2||s.ct,ts*0.42*0.32);
 return o;}

const R={1:r1,2:r2,3:r3,4:r4,5:r5};
function render(s){B=null;const body=(s.k&&K[s.k])?K[s.k](s):R[s.r](s);
 const pad=s.pad||0.32;let [x0,y0,x1,y1]=B;let w=x1-x0,h=y1-y0;const cx=(x0+x1)/2,cy=(y0+y1)/2;
 let W=w*(1+pad*2),H=h*(1+pad*2);if(W/H<1.5)W=H*1.5;else H=W/1.5;
 let vx=cx-W/2,vy=cy-H/2;if(s.vb){[vx,vy,W,H]=s.vb;}
 document.getElementById('h').innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600" viewBox="${vx} ${vy} ${W} ${H}"><rect x="${vx}" y="${vy}" width="${W}" height="${H}" fill="${s.bg}"/>${body}</svg>`;}
