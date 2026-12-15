const BL='#154C8F',RD='#E20613',DK='#2B2F36',NV='#0B1F4D',YL='#F7D116';
const GOLD=['#F1D38E','#B8873A'];
function cm(id,p0,p1,keepLeft){const [q0,q1]=far(p0,p1,4);
 const a=keepLeft?'#fff':'#000',b=keepLeft?'#000':'#fff';
 return `<mask id="${id}" maskUnits="userSpaceOnUse" x="-4000" y="-4000" width="8000" height="8000"><rect x="-4000" y="-4000" width="8000" height="8000" fill="${a}"/><polygon points="${q0} ${q1} 4000,4000 4000,-4000" fill="${b}"/></mask>`;}
function hl(p0,p1,k0,col,sw,k1){const [a]=far(p0,p1,k0),[,b]=far(p0,p1,k1??k0);ext(Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1]));
 return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${col}" stroke-width="${sw}"/>`;}
function g1(w=600){const S=400,m3=M('3','M',w,S),m2=M('2','M',w,S),cap=m3.a,x2=m3.w*0.80;
 return {S,m3,m2,cap,x2,p0:[x2+m2.r-S*0.035,-cap*0.62],p1:[x2+m2.l+m2.w*0.30,S*0.06]};}
const TXT=['ANOS','CNE · CABO VERDE'];
function lines(L,x,y,ts,col,w=600,ls=0.22,anchor='start',lh=1.42){return L.map((l,i)=>T(l,x,y+i*ts*lh,'M',w,ts,col,ts*ls,anchor)).join('');}
const K={};
// 1B fatia deslocada
K['1B']=s=>{const {S,m2,cap,x2,p0,p1}=g1();const dx=p1[0]-p0[0],dy=p1[1]-p0[1],L=Math.hypot(dx,dy),d=S*0.11,tx=dx/L*d,ty=dy/L*d;
 let o=`<defs>${cm('a',p0,p1,true)}${cm('b',p0,p1,false)}</defs>`;
 o+=`<g mask="url(#a)">${T('2',x2,0,'M',600,S,BL)}</g>`;
 o+=`<g transform="translate(${tx},${ty})"><g mask="url(#b)">${T('2',x2,0,'M',600,S,BL)}</g></g>`;ext(x2,0,x2+m2.r,ty+10);
 o+=hl(p0,p1,0.25,BL,S*0.005,0.45);
 o+=T('3',0,0,'M',600,S,BL,0,'start',`stroke="#fff" stroke-width="${S*0.035}" paint-order="stroke"`);
 o+=lines(TXT,x2+m2.r+S*0.06,-cap*0.30,S*0.07,DK);return o;};
// 1C faixa da bandeira
K['1C']=s=>{const {S,m2,cap,x2,p0,p1}=g1();const dx=p1[0]-p0[0],dy=p1[1]-p0[1],L=Math.hypot(dx,dy),gp=S*0.05,nx=dy/L,ny=-dx/L;
 let o=`<defs>${cm('a',p0,p1,true)}${cm('b',p0,p1,false)}</defs>`;
 o+=`<g mask="url(#a)">${T('2',x2,0,'M',600,S,BL)}</g>`;
 o+=`<g transform="translate(${nx*gp},${ny*gp})"><g mask="url(#b)">${T('2',x2,0,'M',600,S,BL)}</g></g>`;
 const c0=[p0[0]+nx*gp/2,p0[1]+ny*gp/2],c1=[p1[0]+nx*gp/2,p1[1]+ny*gp/2];o+=hl(c0,c1,0.35,RD,S*0.016);
 o+=T('3',0,0,'M',600,S,BL,0,'start',`stroke="#fff" stroke-width="${S*0.035}" paint-order="stroke"`);
 o+=lines(TXT,x2+m2.r+nx*gp+S*0.08,-cap*0.52,S*0.07,DK);return o;};
// 1D contorno
K['1D']=s=>{const {S,m2,cap,x2,p0,p1}=g1(700);let o=`<defs>${cm('a',p0,p1,true)}</defs>`;
 o+=`<g mask="url(#a)">${T('2',x2,0,'M',700,S,'none',0,'start',`stroke="${BL}" stroke-width="${S*0.009}"`)}</g>`;
 o+=hl(p0,p1,0.22,RD,S*0.006);
 o+=T('3',0,0,'M',700,S,BL,0,'start',`stroke="#fff" stroke-width="${S*0.03}" paint-order="stroke"`);
 const ty=-cap*0.30;o+=lines(TXT,lineAt(p0,p1,ty-S*0.06)+S*0.03,ty,S*0.07,BL);return o;};
// 1E vertical
K['1E']=s=>{const {S,m3,m2,cap,x2,p0,p1}=g1();let o=`<defs>${cm('a',p0,p1,true)}</defs>`;
 o+=`<g mask="url(#a)">${T('2',x2,0,'M',600,S,BL)}</g>`+hl(p0,p1,0.22,RD,S*0.006);
 o+=T('3',0,0,'M',600,S,BL,0,'start',`stroke="#fff" stroke-width="${S*0.035}" paint-order="stroke"`);
 const cx=(x2+m2.r)/2;o+=T('ANOS',cx,S*0.25,'M',700,S*0.12,RD,S*0.12*0.55,'middle');
 o+=T('COMISSÃO NACIONAL DE ELEIÇÕES',cx,S*0.36,'M',600,S*0.045,DK,S*0.045*0.3,'middle');return o;};
// 2: variants via r2 + extras
K['2B']=s=>r2x({c:['#2E74C9','#0E3B75'],cs:['#F0333F','#B3000C'],second:true});
K['2C']=s=>r2x({c:BL,cs:['#F0333F','#B3000C'],extrude:true});
K['2D']=s=>r2x({c:BL,cs:['#F0333F','#B3000C'],outline:true});
K['2E']=s=>{let o=r2x({c:['#2E74C9','#0E3B75'],cs:['#F0333F','#B3000C'],sh:null,noText:true});const [x0,y0,x1,y1]=B;const cx=(x0+x1)/2,cy=(y0+y1)/2;
 const r=Math.hypot(x1-x0,y1-y0)/2*1.02,rt=r+40,ro=r+88;
 o+=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${BL}" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="${ro}" fill="none" stroke="${BL}" stroke-width="7"/>`;
 const t='COMISSÃO NACIONAL DE ELEIÇÕES  ★  ANOS  ★  CABO VERDE  ★  1994 – 2026  ★  ';
 o+=`<path id="cp" d="M${cx-rt},${cy} a${rt},${rt} 0 1,1 ${2*rt},0 a${rt},${rt} 0 1,1 ${-2*rt},0" fill="none"/>`;
 o+=`<text font-family="M" font-weight="700" font-size="30" fill="${BL}" dy="11"><textPath href="#cp" textLength="${2*Math.PI*rt-8}" lengthAdjust="spacing">${t}</textPath></text>`;
 ext(cx-ro-4,cy-ro-4,cx+ro+4,cy+ro+4);return o;};
function r2x(s){const S=400,f='M',w=700,bg='#fff';const m3=M('3',f,w,S),m2=M('2',f,w,S),cap=m3.a,x2=m3.w*0.84,R=x2+m2.r;
 const A=[m3.w*0.02,S*0.20],Bt=[R+S*0.10,-cap*0.36];
 const sw=`M${A} Q${m3.w*0.85},${S*0.04} ${Bt} Q${m3.w*0.80},${-S*0.10} ${A[0]+S*0.05},${A[1]-S*0.03} Z`;
 const A2=[m3.w*0.30,S*0.10],B2=[R+S*0.16,-cap*0.52];
 const sw2=`M${A2} Q${m3.w*1.0},${-S*0.02} ${B2} Q${m3.w*0.95},${-S*0.10} ${A2[0]+S*0.03},${A2[1]-S*0.02} Z`;
 let o=`<defs>${grad('g',s.c)}${grad('gs',s.cs)}</defs>`;const sc='#E3E7EE';
 const dig=(fl,stroke,extra='')=>T('2',x2,0,f,w,S,fl,0,'start',extra)+T('3',0,0,f,w,S,s.outline?bg:fl,0,'start',(stroke?`stroke="${bg}" stroke-width="${S*0.03}" paint-order="stroke"`:'')+(s.outline?'':'')).replace('paint-order="stroke"',s.outline?'':'paint-order="stroke"');
 if(s.extrude){for(let i=36;i>0;i-=2)o+=`<g transform="translate(${i*0.9},${i})">${T('2',x2,0,f,w,S,'#C9D8EC')+T('3',0,0,f,w,S,'#C9D8EC')}</g>`;}
 else if(s.sh!==null&&!s.outline){o+=`<g transform="translate(${-S*0.035},${S*0.03})">${T('2',x2,0,f,w,S,sc)+T('3',0,0,f,w,S,sc)}<path d="${sw}" fill="${sc}"/></g>`;}
 if(s.outline){const st=`stroke="${BL}" stroke-width="${S*0.009}"`;o+=T('2',x2,0,f,w,S,bg,0,'start',st)+T('3',0,0,f,w,S,bg,0,'start',st);}
 else o+=T('2',x2,0,f,w,S,fill('g',s.c))+T('3',0,0,f,w,S,fill('g',s.c),0,'start',s.extrude?'':`stroke="${bg}" stroke-width="${S*0.03}" paint-order="stroke"`);
 if(s.second)o+=`<path d="${sw2}" fill="url(#g)" stroke="${bg}" stroke-width="${S*0.025}" paint-order="stroke"/>`;
 o+=`<path d="${sw}" fill="${fill('gs',s.cs)}" stroke="${bg}" stroke-width="${S*0.03}" paint-order="stroke"/>`;ext(A[0],Bt[1],Bt[0],A[1]);
 if(!s.noText)o+=lines(TXT,R,S*0.19,S*0.074,BL,600,0.06,'end',1.3);
 return o;}
// 3B corte horizontal com texto
K['3B']=s=>{const S=400,w=600,m3=M('3','M',w,S),m2=M('2','M',w,S),cap=m3.a,x2=m3.w*0.97,R=x2+m2.r;
 const yb=-cap*0.47,h=S*0.085;
 let o=`<defs><mask id="hb" maskUnits="userSpaceOnUse" x="-4000" y="-4000" width="8000" height="8000"><rect x="-4000" y="-4000" width="8000" height="8000" fill="#fff"/><rect x="-4000" y="${yb-h/2}" width="8000" height="${h}" fill="#000"/></mask></defs>`;
 o+=`<g mask="url(#hb)">${T('3',0,0,'M',w,S,BL)+T('2',x2,0,'M',w,S,BL)}</g>`;
 const ts=S*0.042;o+=`<text x="${m3.l}" y="${yb+ts*0.36}" font-family="M" font-weight="700" font-size="${ts}" fill="${RD}" textLength="${R-m3.l}" lengthAdjust="spacing">ANOS · COMISSÃO NACIONAL DE ELEIÇÕES</text>`;return o;};
// 3C abertura: pedaço roda para fora
K['3C']=s=>{const S=400,w=600,m3=M('3','M',w,S),m2=M('2','M',w,S),cap=m3.a,x2=m3.w*0.97;
 const p0=[x2+m2.r-S*0.01,-cap*0.86],p1=[x2+m2.l+m2.w*0.52,S*0.03];
 let o=`<defs>${cm('a',p0,p1,true)}${cm('b',p0,p1,false)}</defs>`+T('3',0,0,'M',w,S,BL);
 o+=`<g mask="url(#a)">${T('2',x2,0,'M',w,S,BL)}</g>`;
 o+=`<g mask="url(#b)">${T('2',x2,0,'M',w,S,'none',0,'start',`stroke="${BL}" stroke-width="${S*0.005}" stroke-dasharray="${S*0.012} ${S*0.012}"`)}</g>`+hl(p0,p1,0.12,RD,S*0.006);
 o+=lines(TXT,x2+m2.r+S*0.08,-cap*0.50,S*0.07,DK);return o;};
// 3D marca d'água recortada
K['3D']=s=>{const S=400,w=700;let o=`<g opacity="1">${T('3',-120,560,'M',w,1100,'#E8EEF6')+T('2',600,560,'M',w,1100,'#E8EEF6')}</g>`;
 const {m2,cap,x2,p0,p1}=g1();const sc=0.42,ox=360,oy=330;
 o+=`<defs>${cm('a',p0,p1,true)}</defs><g transform="translate(${ox},${oy}) scale(${sc})"><g mask="url(#a)">${T('2',x2,0,'M',600,S,BL)}</g>${hl(p0,p1,0.22,RD,4)}${T('3',0,0,'M',600,S,BL,0,'start','stroke="#fff" stroke-width="14" paint-order="stroke"')}${lines(TXT,lineAt(p0,p1,-cap*0.3-24)+12,-cap*0.30,28,DK)}</g>`;
 s.vb=[0,0,1200,800];return o;};
K['3E']=s=>r3({bg:'#fff',c3:BL,c2:BL,ct:BL,w:300,ch:RD});
// 4
K['4B']=s=>r4({bg:NV,c:GOLD,ca:'#D9B36A',ct:'#E9CD8E'});
K['4C']=s=>{const S=440,f='P',m3=M('3',f,400,S),m2=M('2',f,400,S),cap=m3.a,x2=m3.w*0.80,R=x2+m2.r;const ln='style="font-variant-numeric:lining-nums"';
 const st=`stroke="#fff" stroke-width="${S*0.004}" ${ln}`;let o=T('3',0,0,f,400,S,'none',0,'start',st)+T('2',x2,0,f,400,S,'none',0,'start',st);
 o+=`<path d="M${-S*0.15},${S*0.09} Q${m3.w*0.7},${S*0.06} ${R+S*0.05},${-S*0.01}" fill="none" stroke="${RD}" stroke-width="${S*0.006}" stroke-linecap="round"/>`;
 o+=T('ANOS',R+S*0.05,-cap*0.55,'M',500,S*0.075,'#fff',S*0.022);o+=T('COMISSÃO NACIONAL DE ELEIÇÕES',R/2+S*0.08,S*0.21,'M',500,S*0.042,'#fff',S*0.015,'middle');return o;};
K['4D']=s=>{const S=440,f='P',m3=M('3',f,400,S),m2=M('2',f,400,S),cap=m3.a,x2=m3.w*0.92,R=x2+m2.r,cx=R/2;const ln='style="font-variant-numeric:lining-nums"';
 let o=T('3',0,0,f,400,S,NV,0,'start',ln)+T('2',x2,0,f,400,S,NV,0,'start',ln);
 o+=T('ANOS',cx,S*0.14,'M',600,S*0.07,RD,S*0.07*0.6,'middle');
 o+=T('COMISSÃO NACIONAL DE ELEIÇÕES',cx,S*0.23,'M',500,S*0.04,NV,S*0.04*0.3,'middle');
 o+=T('1994',cx-S*0.30,S*0.33,'P',400,S*0.06,NV,0,'middle',ln)+T('2026',cx+S*0.30,S*0.33,'P',400,S*0.06,NV,0,'middle',ln);
 o+=`<line x1="${cx-S*0.18}" y1="${S*0.31}" x2="${cx+S*0.18}" y2="${S*0.31}" stroke="${RD}" stroke-width="2.5"/>`;return o;};
K['4E']=s=>{const S=440,f='PI',m=M('32',f,400,S),cap=M('3',f,400,S).a,R=m.r;const ln='style="font-variant-numeric:lining-nums"';
 let o=T('32',0,0,f,400,S,'#fff',0,'start',ln);
 o+=`<path d="M${R*0.55},${S*0.02} C${R*0.9},${S*0.10} ${R+S*0.4},${S*0.06} ${R+S*0.95},${-S*0.06}" fill="none" stroke="#D9B36A" stroke-width="${S*0.006}" stroke-linecap="round"/>`;ext(R,0,R+S*0.95,S*0.1);
 o+=T('ANOS',R+S*0.12,-S*0.16,'M',600,S*0.10,'#fff',S*0.10*0.35);o+=T('COMISSÃO NACIONAL DE ELEIÇÕES',R+S*0.12,-S*0.08,'M',500,S*0.036,'#E9CD8E',S*0.036*0.25);return o;};
// 5
K['5B']=s=>{let o=r5({c:'#fff',cs:'#fff',ct:'#fff',bg:BL,cs2:'#BFD3EE',noSlash:true});const S=300,R=M('32','DI',400,S,-S*0.02).r,cap=M('3','DI',400,S).a,sx=R+S*0.10;
 [[-S*0.028,'#fff',S*0.008],[0,RD,S*0.018],[S*0.028,'#fff',S*0.008]].forEach(([d,c,w])=>o+=`<line x1="${sx+S*0.10+d}" y1="${-cap*1.02}" x2="${sx-S*0.06+d}" y2="${S*0.03}" stroke="${c}" stroke-width="${w}"/>`);return o;};
K['5C']=s=>{const S=360,f='DI',m=M('32',f,400,S,-S*0.02),cx=(m.l+m.r)/2;let o=T('32',m.l<0?0:0,0,f,400,S,BL,-S*0.02);
 o+=`<line x1="${cx-S*0.5}" y1="${S*0.11}" x2="${cx+S*0.5}" y2="${S*0.11}" stroke="${RD}" stroke-width="3"/>`;
 o+=T('ANOS DA COMISSÃO NACIONAL',cx,S*0.25,'M',800,S*0.075,BL,0,'middle')+T('DE ELEIÇÕES',cx,S*0.335,'M',800,S*0.075,BL,0,'middle');
 o+=T('CABO VERDE · 1994 – 2026',cx,S*0.40,'M',600,S*0.032,DK,S*0.032*0.35,'middle');return o;};
function star(cx,cy,r,c){let p=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*0.42:r;p.push((cx+rr*Math.cos(a)).toFixed(1)+','+(cy+rr*Math.sin(a)).toFixed(1));}return `<polygon points="${p.join(' ')}" fill="${c}"/>`;}
K['5D']=s=>{let o=r5({c:'#fff',cs:RD,ct:'#fff',bg:BL,cs2:'#BFD3EE'});const S=300,m=M('32','DI',400,S,-S*0.02),cap=M('3','DI',400,S).a;
 const cx=(m.l+m.r)/2-8,cy=-cap/2,r=Math.max(m.r-m.l,cap)*0.78;for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5;o+=star(cx+r*Math.cos(a),cy+r*Math.sin(a),S*0.045,YL);}
 ext(cx-r-20,cy-r-20,cx+r+20,cy+r+20);return o;};
K['5E']=s=>{const S=300,f='DI',m=M('32',f,400,S,-S*0.02),cap=M('3',f,400,S).a,R=m.r;const bx=R*0.55,by=-cap*0.78,bw=S*2.55,bh=cap*0.78;
 let o=`<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="${BL}"/>`;ext(bx,by,bx+bw,by+bh);
 o+=T('32',0,0,f,400,S,RD,-S*0.02,'start',`stroke="#fff" stroke-width="${S*0.025}" paint-order="stroke"`);
 const tx=R+S*0.14,ts=S*0.13;o+=T('ANOS DA COMISSÃO',tx,by+bh*0.40,'M',800,ts,'#fff')+T('NACIONAL DE ELEIÇÕES',tx,by+bh*0.40+ts*1.12,'M',800,ts,'#fff');
 o+=T('CABO VERDE · 1994 – 2026',tx,by+bh*0.40+ts*1.12+ts*0.75,'M',600,ts*0.40,'#BFD3EE',ts*0.4*0.35);return o;};
// minimal replacements
K['2B']=s=>r2x({c:BL,cs:RD,second:true,sh:null});
K['2C']=s=>{const S=400,f='M',w=700,m3=M('3',f,w,S),m2=M('2',f,w,S),cap=m3.a,x2=m3.w*0.84,R=x2+m2.r;
 const A=[m3.w*0.02,S*0.20],Bt=[R+S*0.10,-cap*0.36];
 const sw=`M${A} Q${m3.w*0.85},${S*0.04} ${Bt} Q${m3.w*0.80},${-S*0.10} ${A[0]+S*0.05},${A[1]-S*0.03} Z`;
 let o=T('2',x2,0,f,w,S,BL)+T('3',0,0,f,w,S,BL,0,'start',`stroke="#fff" stroke-width="${S*0.03}" paint-order="stroke"`);
 o+=`<path d="${sw}" fill="#fff"/>`;o+=lines(TXT,R,S*0.10,S*0.074,BL,600,0.06,'end',1.3);return o;};
K['2E']=s=>{const S=400,f='M',w=700,m3=M('3',f,w,S),m2=M('2',f,w,S),cap=m3.a,x2=m3.w*0.84,R=x2+m2.r;
 let o=T('2',x2,0,f,w,S,BL)+T('3',0,0,f,w,S,BL,0,'start',`stroke="#fff" stroke-width="${S*0.03}" paint-order="stroke"`);
 o+=`<path d="M${m3.w*0.05},${S*0.16} Q${m3.w*0.9},${S*0.06} ${R+S*0.12},${-cap*0.38}" fill="none" stroke="${RD}" stroke-width="${S*0.008}" stroke-linecap="round"/>`;ext(0,-cap,R+S*0.12,S*0.16);
 o+=lines(TXT,R,S*0.20,S*0.074,BL,600,0.06,'end',1.3);return o;};
K['3D']=s=>{const S=400,w=600,m3=M('3','M',w,S),m2=M('2','M',w,S),cap=m3.a,x2=m3.w*0.97;
 const p0=[x2+m2.r-S*0.01,-cap*0.86],p1=[x2+m2.l+m2.w*0.52,S*0.03];const st=`stroke="${BL}" stroke-width="${S*0.008}"`;
 let o=`<defs>${cm('a',p0,p1,true)}</defs>`+T('3',0,0,'M',w,S,'none',0,'start',st)+`<g mask="url(#a)">${T('2',x2,0,'M',w,S,'none',0,'start',st)}</g>`;
 o+=hl(p0,p1,0.12,RD,S*0.006);o+=lines(TXT,lineAt(p0,p1,-cap*0.5-S*0.07)+S*0.025,-cap*0.50,S*0.07,DK);return o;};
K['4B']=s=>r4({bg:'#fff',c:NV,ca:RD,ct:NV});
K['4D']=(f=>s=>f(s))(K['4D']);
K['4E']=s=>{const S=440,f='PI',m=M('32',f,400,S),R=m.r;const ln='style="font-variant-numeric:lining-nums"';
 let o=T('32',0,0,f,400,S,'#fff',0,'start',ln);
 o+=`<path d="M${R*0.55},${S*0.02} C${R*0.9},${S*0.10} ${R+S*0.4},${S*0.06} ${R+S*0.95},${-S*0.06}" fill="none" stroke="${RD}" stroke-width="${S*0.006}" stroke-linecap="round"/>`;ext(R,0,R+S*0.95,S*0.1);
 o+=T('ANOS',R+S*0.20,-S*0.24,'M',600,S*0.10,'#fff',S*0.10*0.35);o+=T('COMISSÃO NACIONAL DE ELEIÇÕES',R+S*0.20,-S*0.15,'M',500,S*0.042,'#fff',S*0.036*0.25);return o;};
K['5D']=s=>{const S=340,f='DI',m=M('32',f,400,S,-S*0.02),cap=M('3',f,400,S).a,R=m.r;let o=T('32',0,0,f,400,S,BL,-S*0.02);
 const sx=R+S*0.10;o+=`<line x1="${sx+S*0.10}" y1="${-cap*1.02}" x2="${sx-S*0.06}" y2="${S*0.03}" stroke="${RD}" stroke-width="${S*0.010}"/>`;
 o+=T('ANOS',sx+S*0.14,-cap*0.05,'M',600,S*0.09,BL,S*0.09*0.45);return o;};
