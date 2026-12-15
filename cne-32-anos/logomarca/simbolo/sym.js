// constructed monoline 32 skeleton
function P(cx,cy,r,d){return [cx+r*Math.cos(d*Math.PI/180),cy+r*Math.sin(d*Math.PI/180)].map(v=>+v.toFixed(2));}
function arc(cx,cy,r,a0,a1){const s=P(cx,cy,r,a0),e=P(cx,cy,r,a1),sw=a1-a0;return {s,d:`A${r},${r} 0 ${Math.abs(sw)>180?1:0},${sw>0?1:0} ${e}`};}
function sk(o={}){const H=o.H||400,W=o.W||74,ym=-H*(o.mid||0.535);
 const top=-H+W/2,bot=-W/2,r1=(ym-top)/2,r2=(bot-ym)/2,cx=0;
 const t=arc(cx,ym-r1,r1,o.t0||205,450),b=arc(cx,ym+r2,r2,-90,o.b1||160);
 const d3=`M${t.s} ${t.d} M${P(cx,ym+r2,r2,-90)} ${b.d}`;
 const R=o.r2b||r2,x2=o.x2??(r2+W/2+(o.gap??46)+R+W/2), yc=top+R;
 const a=arc(x2,yc,R,o.a0||195,o.a1||355),q=P(x2,yc,R,o.a1||355);
 const bl=[x2-R-W*0.05,bot],br=[x2+R+W/2,bot];
 const d2=`M${a.s} ${a.d} L${bl} L${br[0]+(o.ext||0)},${bot}`;
 return {d3,d2,W,H,x0:-r2-W/2,x1:br[0]+(o.ext||0),y0:-H,y1:0,x2,R,ym,r1,r2};}
const st=(d,c,w,extra='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="miter" stroke-miterlimit="10" ${extra}/>`;
function box(g,p=0){ext(g.x0-p,g.y0-p,g.x1+p,g.y1+p);}
const SY={};
// 1 ligadura
SY[1]=()=>{const g=sk({gap:-2});box(g);return st(g.d3,BL,g.W)+st(g.d2,BL,g.W);};
// 2 entrelaçado
SY[2]=()=>{const g=sk({gap:-70});box(g);const gw=g.W+26;
 let o=st(g.d3,BL,g.W)+st(g.d2,'#fff',gw)+st(g.d2,RD,g.W);
 o+=`<defs><clipPath id="wv"><rect x="-400" y="${g.ym}" width="${g.x2-g.R*0.2+400}" height="400"/></clipPath></defs>`;
 o+=`<g clip-path="url(#wv)">${st(g.d3,'#fff',gw)+st(g.d3,BL,g.W)}</g>`;return o;};
// 3 linha interior
SY[3]=()=>{const g=sk({W:84,gap:40});box(g);return st(g.d3,BL,g.W)+st(g.d2,BL,g.W)+st(g.d3,'#fff',8)+st(g.d2,'#fff',8)+st(g.d2,RD,8,`stroke-dasharray="0 ${9999}"`);};
// 4 quadrado entalhado
SY[4]=()=>{const g=sk({gap:30});const p=70,X0=g.x0-p,X1=g.x1+p,Y0=g.y0-p,Y1=0;const S=Math.max(X1-X0,Y1-Y0);
 const xs=X0,ys=Y1-S;ext(xs,ys,xs+S,Y1+0);const gg=sk({gap:30,ext:xs+S-g.x1});
 return `<rect x="${xs}" y="${ys}" width="${S}" height="${S+g.W/2}" fill="${BL}"/>`+st(gg.d3,'#fff',g.W)+st(gg.d2,'#fff',g.W)+`<rect x="${xs}" y="${Y1-g.W/2}" width="${S}" height="${g.W}" fill="#fff" opacity="0"/>`;};
// 5 positivo/negativo
SY[5]=()=>{const g=sk({gap:40});const p=90,mx=(g.x0+g.x1)/2+g.W*0.1;ext(g.x0-p,g.y0-p,g.x1+p,p*0.55);
 return `<rect x="${g.x0-p}" y="${g.y0-p}" width="${mx-g.x0+p}" height="${g.H+p*1.55}" fill="${BL}"/><defs><clipPath id="L"><rect x="-2000" y="-2000" width="${mx+2000}" height="4000"/></clipPath><clipPath id="Rr"><rect x="${mx}" y="-2000" width="4000" height="4000"/></clipPath></defs>`
 +`<g clip-path="url(#L)">${st(g.d3,'#fff',g.W)+st(g.d2,'#fff',g.W)}</g><g clip-path="url(#Rr)">${st(g.d3,BL,g.W)+st(g.d2,BL,g.W)}</g>`;};
// 6 stencil
SY[6]=()=>{const g=sk({gap:46,W:80});box(g);const c=(x,y,w,h,col='#fff')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${col}"/>`;
 let o=st(g.d3,BL,g.W)+st(g.d2,BL,g.W);o+=c(-g.r1*0.15-10,g.ym-60,20,120);o+=c(g.x2-g.R-g.W*0.6,-g.W-10,22,g.W+20);
 o+=c(g.x2-12,-g.H-10,24,g.W+20,'#fff');return o+st(g.d2,RD,g.W,`clip-path="url(#ccut)"`)+`<defs><clipPath id="ccut"><rect x="${g.x2-g.R-g.W*0.6+22}" y="-200" width="2000" height="400"/></clipPath></defs>`;};
// 7 linha contínua com ponto
SY[7]=()=>{const g=sk({W:40,gap:70});const dx=g.x1+70;ext(g.x0,g.y0,dx+30,0);
 return st(g.d3,BL,g.W,'stroke-linecap="round"')+st(g.d2,BL,g.W,'stroke-linecap="round" stroke-linejoin="round"')+`<circle cx="${dx}" cy="${-g.W/2}" r="${g.W*0.85}" fill="${RD}"/>`;};
// 8 corte diagonal azul/vermelho
SY[8]=()=>{const g=sk({gap:40});box(g);const k=0.62,x0=g.x0-50,x1=g.x1+50;const A=[x0,40],Bp=[x1,-g.H-30];
 const L=`<polygon points="-3000,-3000 ${Bp[0]+ (Bp[0]-A[0])*3},${Bp[1]+(Bp[1]-A[1])*3} ${A[0]-(Bp[0]-A[0])*3},${A[1]-(Bp[1]-A[1])*3}"/>`;
 const dg=c=>st(g.d3,c,g.W)+st(g.d2,c,g.W);
 return `<defs><clipPath id="up">${L}</clipPath><mask id="dn" maskUnits="userSpaceOnUse" x="-3000" y="-3000" width="6000" height="6000"><rect x="-3000" y="-3000" width="6000" height="6000" fill="#fff"/>${L.replace('<polygon','<polygon fill="#000"')}</mask></defs>`
 +`<g mask="url(#dn)">${dg(RD)}</g><g clip-path="url(#up)">${dg(BL)}</g><line x1="${A[0]}" y1="${A[1]}" x2="${Bp[0]}" y2="${Bp[1]}" stroke="#fff" stroke-width="14"/>`;};
for(let i=1;i<=8;i++)K['S'+i]=SY[i];
SY[2]=()=>{const g=sk({gap:-34,W:68});box(g);return st(g.d3,BL,g.W)+st(g.d2,'#fff',g.W+28)+st(g.d2,RD,g.W);};
SY[4]=()=>{const g=sk({gap:34,W:66});const p=62,X0=g.x0-p,X1=g.x1+p,S=X1-X0,Yc=-g.H/2,Y0=Yc-S/2;ext(X0,Y0,X1,Y0+S);
 return `<rect x="${X0}" y="${Y0}" width="${S}" height="${S}" fill="${BL}"/>`+st(g.d3,'#fff',g.W)+st(g.d2,'#fff',g.W)+`<rect x="${g.x1-g.W*1.1}" y="${-g.W}" width="${g.W*1.1}" height="${g.W}" fill="${RD}"/>`;};
SY[5]=()=>{const g=sk({gap:46,W:68});const p=80,mx=g.r2+g.W/2+23;ext(g.x0-p,g.y0-p,g.x1+p,p);
 return `<rect x="${g.x0-p}" y="${g.y0-p}" width="${mx-g.x0+p}" height="${g.H+2*p}" fill="${BL}"/>`+st(g.d3,'#fff',g.W)+st(g.d2,BL,g.W);};
SY[6]=()=>{const g=sk({gap:46,W:72});box(g);const yc=-g.H*0.36;
 return `<defs><clipPath id="lo"><rect x="-2000" y="${yc+9}" width="4000" height="2000"/></clipPath><clipPath id="hi"><rect x="-2000" y="-2000" width="4000" height="${2000+yc-9}"/></clipPath></defs>`
 +`<g clip-path="url(#hi)">${st(g.d3,BL,g.W)+st(g.d2,BL,g.W)}</g><g clip-path="url(#lo)">${st(g.d3,BL,g.W)+st(g.d2,RD,g.W)}</g>`;};
SY[9]=()=>{const g=sk({gap:34,W:62});const cx=(g.x0+g.x1)/2,cy=-g.H/2,r=Math.hypot(g.x1-g.x0,g.H)/2+40;ext(cx-r,cy-r,cx+r,cy+r);
 return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${BL}"/>`+st(g.d3,'#fff',g.W)+st(g.d2,'#fff',g.W)+`<circle cx="${g.x1+0}" cy="${-g.W/2}" r="0"/>`;};
SY[10]=()=>{const g=sk({gap:50,W:66});box(g);const t=arc(0,g.ym-g.r1,g.r1,205,430),b=arc(0,g.ym+g.r2,g.r2,-70,160);
 const d3=`M${t.s} ${t.d} M${P(0,g.ym+g.r2,g.r2,-70)} ${b.d}`;
 return st(d3,BL,g.W,'stroke-linecap="round"')+st(g.d2,BL,g.W,'stroke-linecap="round" stroke-linejoin="round"')+`<circle cx="${-g.r1*0.05}" cy="${g.ym}" r="${g.W*0.62}" fill="${RD}"/>`;};
for(let i=1;i<=10;i++)K['S'+i]=SY[i];
