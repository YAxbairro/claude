const pt=(cx,cy,r,d)=>[cx+r*Math.cos(d*Math.PI/180),cy+r*Math.sin(d*Math.PI/180)];
// N1 monolinha contínua
K['N1']=s=>{const r1=95,r2=115,sw=34;const ym=-2*r2,c1=ym-r1,c2=ym+r2;
 const a=pt(0,c1,r1,200),b=[0,ym],c=pt(0,c2,r2,160);
 let d=`M${a} A${r1},${r1} 0 1,1 ${b} A${r2},${r2} 0 1,1 ${c}`;
 const x2=300,c3=-420+115,e=pt(x2,c3,115,200),f=pt(x2,c3,115,22);
 d+=` M${e} A115,115 0 0,1 ${f} L${x2-118},0 L${x2+100},0`;
 let o=`<path d="${d}" fill="none" stroke="${BL}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
 o+=`<circle cx="${x2+175}" cy="0" r="${sw*0.62}" fill="${RD}"/>`;ext(-130,-440,x2+200,20);
 o+=lines(['ANOS','CNE · CABO VERDE'],x2+250,-70,38,DK,600,0.25,'start',1.45);return o;};
// N2 linha do tempo
K['N2']=s=>{const S=400,m=M('32','M',700,S),cx=m.w/2;let o=T('32',0,0,'M',700,S,BL,-S*0.02);
 const y=S*0.13,x0=cx-S*0.75,x1=cx+S*0.75;o+=`<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="${BL}" stroke-width="3"/>`;
 o+=`<circle cx="${x0}" cy="${y}" r="9" fill="${BL}"/><circle cx="${x1}" cy="${y}" r="9" fill="${RD}"/>`;
 o+=T('1994',x0,y+50,'M',600,30,BL,4,'middle')+T('2026',x1,y+50,'M',600,30,RD,4,'middle');
 o+=T('ANOS',cx,y+50,'M',700,30,BL,12,'middle');o+=T('COMISSÃO NACIONAL DE ELEIÇÕES',cx,y+100,'M',500,24,DK,7,'middle');return o;};
// N3 CNE elevado a 32
K['N3']=s=>{const S=360,m=M('CNE','M',800,S,-S*0.01);let o=T('CNE',0,0,'M',800,S,BL,-S*0.01);
 const cap=M('C','M',800,S).a;o+=T('32',m.w+S*0.03,-cap+S*0.16,'M',700,S*0.42,RD,-S*0.01);
 o+=`<line x1="0" y1="${S*0.13}" x2="${m.w+S*0.30}" y2="${S*0.13}" stroke="${BL}" stroke-width="2"/>`;
 o+=T('32 ANOS · COMISSÃO NACIONAL DE ELEIÇÕES',0,S*0.25,'M',600,S*0.058,DK,S*0.058*0.18,'start',`textLength="${m.w+S*0.30}" lengthAdjust="spacing"`);return o;};
// N4 32 pontos
K['N4']=s=>{const r=17,g=52;let o='';for(let i=0;i<32;i++){const c=i%8,rw=Math.floor(i/8);o+=`<circle cx="${c*g}" cy="${rw*g-3*g}" r="${r}" fill="${i==31?RD:BL}"/>`;}
 ext(-r,-3*g-r,7*g+r,r);const x=7*g+r+70;o+=`<line x1="${x-35}" y1="${-3*g-r}" x2="${x-35}" y2="${r}" stroke="${BL}" stroke-width="2"/>`;
 o+=T('32',x,-g*0.95,'M',700,150,BL,-3)+T('ANOS',x+M('32','M',700,150,-3).w+16,-g*0.95,'M',700,52,RD,8);
 o+=T('COMISSÃO NACIONAL',x,-g*0.95+56,'M',600,28,DK,5)+T('DE ELEIÇÕES',x,-g*0.95+92,'M',600,28,DK,5);return o;};
// N5 riscas horizontais
K['N5']=s=>{const S=440,m3=M('3','M',800,S),cap=m3.a,x2=m3.w*0.95,m2=M('2','M',800,S),R=x2+m2.r;
 let o=`<defs><clipPath id="cl">${T('3',0,0,'M',800,S,'#000')+T('2',x2,0,'M',800,S,'#000')}</clipPath></defs><g clip-path="url(#cl)">`;
 const n=7,h=cap/n;for(let i=0;i<n;i++){const y=-cap+i*h;o+=`<rect x="-50" y="${y}" width="${R+100}" height="${h*0.74}" fill="${i==4?RD:BL}"/>`;}
 o+=`</g>`;o+=lines(['ANOS','CNE · CABO VERDE'],R+40,-cap*0.12,30,DK,600,0.25,'start',1.45);return o;};
// N6 bloco quadrado
K['N6']=s=>{const Q=520;let o=`<rect x="0" y="0" width="${Q}" height="${Q}" fill="${BL}"/>`;ext(0,0,Q,Q);
 o+=T('32',34,330,'M',700,330,'#fff',-8);o+=`<line x1="40" y1="388" x2="120" y2="388" stroke="${RD}" stroke-width="6"/>`;
 o+=T('ANOS',40,440,'M',700,34,'#fff',10)+T('COMISSÃO NACIONAL DE ELEIÇÕES',40,480,'M',500,19,'#CFDCEE',3.5);return o;};
// N7 contraste de peso
K['N7']=s=>{const S=440,m3=M('3','M',200,S),cap=m3.a,x2=m3.w*0.98,m2=M('2','M',800,S),R=x2+m2.r;
 let o=T('3',0,0,'M',200,S,BL)+T('2',x2,0,'M',800,S,BL);
 o+=T('ANOS',R+30,-cap+40,'M',700,40,RD,14);o+=T('COMISSÃO NACIONAL DE ELEIÇÕES',0,S*0.17,'M',500,24,DK,R/30*0.42,'start',`textLength="${R}" lengthAdjust="spacing"`);return o;};
// N8 faixa com inversão
K['N8']=s=>{const S=440,m3=M('3','M',700,S),cap=m3.a,x2=m3.w*0.95,m2=M('2','M',700,S),R=x2+m2.r;
 const y0=-cap*0.42,x0=-S*0.18,x1=R+S*1.32,y1=S*0.20;
 const dig=c=>T('3',0,0,'M',700,S,c)+T('2',x2,0,'M',700,S,c);
 let o=dig(BL)+`<rect x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}" fill="${BL}"/><defs><clipPath id="cb"><rect x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}"/></clipPath></defs><g clip-path="url(#cb)">${dig('#fff')}</g>`;
 ext(x0,y0,x1,y1);o+=`<line x1="${R+S*0.08}" y1="${y0+40}" x2="${R+S*0.08}" y2="${y1-40}" stroke="${RD}" stroke-width="5"/>`;
 o+=lines(['ANOS','COMISSÃO NACIONAL','DE ELEIÇÕES'],R+S*0.14,y0+78,27,'#fff',600,0.2,'start',1.5);return o;};
// N9 empilhado 3 sobre 2
K['N9']=s=>{const S=380,m3=M('3','M',700,S),cap=m3.a;let o=T('3',0,-cap-S*0.06,'M',700,S,BL)+T('2',0,0,'M',700,S,BL);
 const x=m3.w+S*0.10;o+=`<line x1="${x}" y1="${-2*cap-S*0.06}" x2="${x}" y2="0" stroke="${RD}" stroke-width="4"/>`;
 o+=T('ANOS',x+40,-2*cap-S*0.06+56,'M',700,56,BL,16);o+=lines(['COMISSÃO','NACIONAL','DE ELEIÇÕES'],x+40,-90,30,DK,600,0.2,'start',1.45);return o;};
// N10 assinatura institucional
K['N10']=s=>{let o=lines(['COMISSÃO','NACIONAL DE','ELEIÇÕES'],0,-170,52,BL,800,0.02,'start',1.18);
 const w=M('NACIONAL DE','M',800,52,1).w,x=w+50;o+=`<line x1="${x}" y1="${-232}" x2="${x}" y2="${10}" stroke="${RD}" stroke-width="5"/>`;
 o+=T('32',x+45,0,'M',700,300,BL,-6);const w2=M('32','M',700,300,-6).w;o+=T('ANOS',x+45+w2+18,0,'M',700,48,BL,12);return o;};
