// v2 — vertical 1080x1920, sincronizado com a voz da Sandra (som/voz-montada.wav, 53 s)
const fs=require('fs'),path=require('path');
const R=p=>path.resolve(__dirname,'../../../',p);
const b64=p=>'data:image/'+(p.endsWith('png')?'png':'jpeg')+';base64,'+fs.readFileSync(R(p)).toString('base64');
const M=JSON.parse(fs.readFileSync(path.join(__dirname,'mapa.json')));
const symD=fs.readFileSync(R('materiais/00-logo/aviao/simbolo-aviao-escuro-transparente.svg'),'utf8').replace(/<svg[^>]*>|<\/svg>/g,'');
const symW=symD.replace(/fill="#[0-9A-Fa-f]+"/g,'fill="#6E98E8"');
const QR=b64('materiais/00-logo/qr-inscricao.png'),CMP=b64('design/embarque-ticket/img/cmp-real-sunset.jpg');
const D=M.dots.split(',').map(Number);let dp='';for(let i=0;i<D.length;i+=2)dp+=`M${D[i]} ${D[i+1]}h0`;
const DUR=53;
const html=`<!DOCTYPE html><html><head><meta charset="utf-8"><style>
*{margin:0;padding:0}html,body{width:1080px;height:1920px;overflow:hidden;background:#011A55}svg{position:absolute;left:0;top:0}
.ov{position:absolute;left:40px;right:40px;text-align:center;font-family:Anton;color:#FCF5E2;opacity:0;text-shadow:0 6px 30px rgba(0,10,50,.55)}
.k{font:800 24px Inter;letter-spacing:8px;color:#ECFA4D}
#vig{position:absolute;inset:0;background:radial-gradient(120% 80% at 50% 45%,transparent 55%,rgba(0,8,40,.55) 100%);pointer-events:none}
#grain{position:absolute;inset:0;pointer-events:none;mix-blend-mode:overlay;opacity:.45;background:url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='500' height='500'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(#n)' opacity='.16'/></svg>`)}")}
</style></head><body>
<svg id="S" width="1080" height="1920">
<defs><radialGradient id="bg" cx="60%" cy="25%" r="95%"><stop offset="0" stop-color="#0A3A9E"/><stop offset=".55" stop-color="#012776"/><stop offset="1" stop-color="#011748"/></radialGradient>
<filter id="duo" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".33 .33 .33 0 0 .33 .33 .33 0 0 .33 .33 .33 0 0 0 0 0 1 0"/><feComponentTransfer><feFuncR type="table" tableValues="0.004 0.118 0.43 0.988"/><feFuncG type="table" tableValues="0.153 0.337 0.6 0.961"/><feFuncB type="table" tableValues="0.463 0.784 0.91 0.886"/></feComponentTransfer></filter>
<clipPath id="port"><circle cx="0" cy="45" r="6.6"/></clipPath></defs>
<rect width="1080" height="1920" fill="url(#bg)"/>
<g id="wm" opacity="0"><g id="wmi">${symW}</g></g>
<g id="cam">
 <g id="map">
  <path d="${M.world}" fill="#0A2C86" fill-opacity=".5" stroke="#6E98E8" stroke-opacity=".18" class="ns" data-w="1"/>
  <path id="dots" d="${dp}" stroke="#6E98E8" stroke-linecap="round" fill="none"/>
  ${Object.entries(M.countries).map(([k,d])=>`<path id="c_${k}" d="${d}" fill="#1E56C8" fill-opacity="0" stroke="#ECFA4D" stroke-opacity="0" class="ns" data-w="2.2"/><path id="g_${k}" d="${d}" fill="none" stroke="#ECFA4D" stroke-opacity="0" class="ns" data-w="9"/>`).join('')}
 </g>
 <g id="ghost" fill="none"></g>
 <g id="world2">
  <g id="g_port" opacity="0"><image href="${CMP}" x="-6.8" y="38.2" width="13.6" height="13.6" preserveAspectRatio="xMidYMid slice" filter="url(#duo)" clip-path="url(#port)"/></g>
  <g id="g_sym" opacity="0" transform="translate(0,3.552) scale(0.044)">${symD}</g>
  <g id="g_tk1" opacity="0" font-family="Inter"><text x="-6.6" y="16.4" font-size=".46" font-weight="800" letter-spacing=".18" fill="#ECFA4D" data-max="13.2">BOARDING PASS · CONECTA DIÁSPORA 2027</text>
   <text x="-6.6" y="20.6" font-size="3.6" font-family="Anton" fill="#FCF5E2" data-max="13.2">PRAIA</text></g>
  <g id="g_tk2" opacity="0" font-family="Inter"><text x="-6.6" y="24.6" font-size="3.6" font-family="Anton" fill="#ECFA4D" data-max="13.2">04 JAN 2027</text>
   <text x="-6.6" y="27" font-size=".55" font-weight="800" letter-spacing=".22" fill="#6E98E8">DIA</text><text x="-6.6" y="28.2" font-size=".82" font-weight="800" fill="#FCF5E2" data-max="7.0">SEGUNDA-FEIRA</text></g>
  <g id="g_tk3" opacity="0" font-family="Inter"><text x="1.0" y="27" data-max="6.4" font-size=".55" font-weight="800" letter-spacing=".22" fill="#6E98E8">HORA</text><text x="1.0" y="28.2" font-size=".82" font-weight="800" fill="#FCF5E2" data-max="6.4">14H00 – 18H00</text>
   <text x="-6.6" y="32.9" font-size=".55" font-weight="800" letter-spacing=".22" fill="#6E98E8">PORTA</text><text x="-6.6" y="34.1" font-size=".9" font-weight="800" fill="#FCF5E2" data-max="13.2">SALÃO DO MUNÍCIPE</text></g>
  <g id="g_cmp" opacity="0" text-anchor="middle"><text x="0" y="55.4" font-size="1.7" font-family="Anton" fill="#FCF5E2" data-max="20">CÂMARA MUNICIPAL DA PRAIA</text>
   <text x="0" y="57" font-size=".58" font-family="Inter" font-weight="800" letter-spacing=".28" fill="#ECFA4D" data-max="18">PAÇOS DO CONCELHO · PLATEAU</text></g>
  <g id="g_d1" opacity="0" text-anchor="middle"><text x="-6" y="82.4" font-size=".6" font-family="Inter" font-weight="800" letter-spacing=".25" fill="#ECFA4D">PAINEL I</text>
   <text x="-6" y="84.4" font-size="1.5" font-family="Anton" fill="#FCF5E2" data-max="9">DA IDEIA</text><text x="-6" y="86.1" font-size="1.5" font-family="Anton" fill="#FCF5E2" data-max="9">À CONQUISTA</text></g>
  <g id="g_d2" opacity="0" text-anchor="middle"><text x="6" y="82.4" font-size=".6" font-family="Inter" font-weight="800" letter-spacing=".25" fill="#ECFA4D">PAINEL II</text>
   <text x="6" y="84.4" font-size="1.5" font-family="Anton" fill="#FCF5E2" data-max="9">DO PROJETO AO</text><text x="6" y="86.1" font-size="1.5" font-family="Anton" fill="#FCF5E2" data-max="9">INVESTIMENTO</text></g>
  <circle id="idea" cx="-6" cy="77.2" r=".38" fill="#ECFA4D" opacity="0"/>
  <path id="flag" d="M-3.4,65.4 L-1.5,66.1 L-3.4,66.8 Z" fill="#ECFA4D" opacity="0"/>
  <g id="bars">${[[7.2,2.2,'#6E98E8'],[8.5,3.4,'#FCF5E2'],[9.8,4.8,'#ECFA4D']].map(([x,h,c],i)=>`<rect id="bar${i}" x="${x}" y="77.4" width=".9" height="0" fill="${c}" data-h="${h}"/>`).join('')}</g>
  <g id="g_qr" opacity="0"><rect x="-4.6" y="92.4" width="9.2" height="9.2" rx=".6" fill="#FCF5E2"/><image href="${QR}" x="-4.2" y="92.8" width="8.4" height="8.4"/></g>
  <g id="g_qrt1" opacity="0" text-anchor="middle"><text x="0" y="105.0" font-size=".7" font-family="Inter" font-weight="800" letter-spacing=".3" fill="#ECFA4D" data-max="16">INSCRIÇÃO GRATUITA</text></g>
  <g id="g_qrt2" opacity="0" text-anchor="middle"><text x="0" y="107.6" font-size="2.2" font-family="Anton" fill="#FCF5E2" data-max="18">GARANTE O TEU LUGAR</text></g>
 </g>
 <g id="glow" fill="none" stroke-linecap="round" stroke-linejoin="round"></g>
 <g id="lines" fill="none" stroke-linecap="round" stroke-linejoin="round"></g>
</g>
<g id="pins"></g>
<g id="rings"></g>
<g id="pen" opacity="0"><circle r="30" fill="#ECFA4D" opacity=".16"/><circle r="15" fill="#ECFA4D" opacity=".35"/><circle r="7.5" fill="#ECFA4D"/></g>
<g id="labels"></g>
</svg>
<div class="ov" id="o0" style="top:1380px"><div style="font-size:104px;line-height:.95">TUDO COMEÇA<br><span style="color:#ECFA4D">NUM PONTO.</span></div></div>
<div class="ov" id="o1" style="top:240px"><div class="k">ONDE QUER QUE ESTEJAS</div><div style="font-size:112px;line-height:.95;margin-top:18px">LEVAS CABO VERDE<br>CONTIGO.</div></div>
<div class="ov" id="o2" style="top:1470px"><div style="font-size:100px;line-height:.95">TODOS OS CAMINHOS<br><span style="color:#ECFA4D">VOLTAM A CASA.</span></div></div>
<div class="ov" id="o3" style="top:1390px"><div style="font-size:128px;line-height:.95">CONECTA<br>DIÁSPORA <span style="color:#ECFA4D">2027</span></div></div>
<div class="ov" id="o5" style="top:1620px"><div style="font-size:120px;line-height:1">EMBARCA <span style="color:#ECFA4D">CONNOSCO</span></div><div class="k" style="margin-top:22px">04 · 01 · 2027 · 14H00 · PRAIA</div></div>
<div id="vig"></div><div id="grain"></div>
<script>
const M=${JSON.stringify({cities:M.cities,extra:M.extra,santiago:M.santiago})};
const NS='http://www.w3.org/2000/svg',$=id=>document.getElementById(id);
const ease=x=>x<0?0:x>1?1:x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,seg=(t,a,b)=>ease((t-a)/(b-a)),lin=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a))),lerp=(a,b,k)=>a+(b-a)*k;
const C=M.cities,P=C.PRAIA,W=1080,H=1920;
const qd=(a,b,k)=>{const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,dx=b[0]-a[0],dy=b[1]-a[1];return 'M'+a[0]+','+a[1]+' Q'+(mx-dy*k)+','+(my+dx*k)+' '+b[0]+','+b[1]};
const s=0.044,cy0=80.74*s,r=100*s,cx=59*s;
const arcN=(x,y,rr,a0,dir,turns,first)=>{let d='';const n=Math.round(64*turns);for(let i=0;i<=n;i++){const a=a0+dir*i/n*turns*2*Math.PI;d+=(i||!first?' L':'M')+(x+rr*Math.cos(a)).toFixed(3)+','+(y+rr*Math.sin(a)).toFixed(3)}return d};
const aL=Math.atan2(-cy0,cx),aR=Math.atan2(-cy0,-cx);
const tkX=-8,tkY=13,tkW=16,tkH=22,rr=1.2,pf=31;
const ticket='M0,9.4 L0,11 Q0,13 -2,13 L'+(tkX+rr)+','+tkY+' A'+rr+','+rr+' 0 0 0 '+tkX+','+(tkY+rr)+' L'+tkX+','+(pf-.8)+' A.8,.8 0 0 1 '+tkX+','+(pf+.8)+' L'+tkX+','+(tkY+tkH-rr)+' A'+rr+','+rr+' 0 0 0 '+(tkX+rr)+','+(tkY+tkH)+' L'+(tkX+tkW-rr)+','+(tkY+tkH)+' A'+rr+','+rr+' 0 0 0 '+(tkX+tkW)+','+(tkY+tkH-rr)+' L'+(tkX+tkW)+','+(pf+.8)+' A.8,.8 0 0 1 '+(tkX+tkW)+','+(pf-.8)+' L'+(tkX+tkW)+','+(tkY+rr)+' A'+rr+','+rr+' 0 0 0 '+(tkX+tkW-rr)+','+tkY+' L2,13';
// [t0,t1,d,largura px,cor,glow]
const SEG=[
 [3.9,5.85,qd(P,C.BOSTON,-.22),6,'#ECFA4D',1],[5.85,6.6,qd(C.BOSTON,C.LISBOA,-.18),6,'#ECFA4D',1],[7.6,8.25,qd(C.LISBOA,C.PARIS,-.2),6,'#ECFA4D',1],[8.3,9.0,qd(C.PARIS,C['ROTERDÃO'],-.3),6,'#ECFA4D',1],[9.4,10.55,qd(C['ROTERDÃO'],C['SÃO TOMÉ'],-.15),6,'#ECFA4D',1],
 [17.7,19.2,qd(C['SÃO TOMÉ'],P,-.2),6,'#ECFA4D',1],
 [19.3,21.2,M.santiago,5,'#ECFA4D',0],
 [21.2,22.05,arcN(-cx,cy0,r,aL,-1,1,1),7,'#ECFA4D',0],[22.05,22.9,arcN(cx,cy0,r,aR,1,1,1),7,'#ECFA4D',0],
 [24.2,26.4,ticket,6,'#ECFA4D',0],
 [29.0,30.7,'M0,35 L0,38.4'+arcN(0,45,6.6,-Math.PI/2,1,1.75,0),6,'#ECFA4D',0],
 [32.6,34.3,'M-6.6,45 L-11,45 L-11,66 A5,5 0 0 1 -1,66 L-1,80',6,'#ECFA4D',0],[33.0,34.0,'M-11,66 L-11,80',6,'#ECFA4D',0],
 [35.5,36.8,'M-10.4,79.4 L-6.9,70.6 L-5.4,72.6 L-3.4,68.2 L-1.6,79.4',3.5,'#FCF5E2',0],
 [35.8,37.25,'M-6,77.2 L-7.2,75.9 L-5.2,74.4 L-6.5,72.6 L-4.5,70.8 L-3.4,68.2 L-3.4,65.4',4.5,'#ECFA4D',0],
 [37.6,38.8,'M-1,80 L1,80 L1,66 A5,5 0 0 1 11,66 L11,80',6,'#ECFA4D',0],
 [38.7,39.5,'M2.2,71 L4.4,71 L5.4,72 L5.4,75.4 L2.2,75.4 Z M4.4,71 L4.4,72 L5.4,72 M2.8,73 L4.6,73 M2.8,74 L4.6,74',3.5,'#FCF5E2',0],
 [39.4,39.8,'M5.9,73.2 L6.8,73.2 M6.4,72.8 L6.8,73.2 L6.4,73.6',3.5,'#FCF5E2',0],
 [38.9,39.6,'M2,77.4 L10.9,77.4',3,'#6E98E8',0],
 [40.9,41.7,'M7.2,74.6 L8.5,73.4 L9.8,71.9 L10.6,71.1 M10,71.1 L10.6,71.1 L10.6,71.7',4.5,'#ECFA4D',0],
 [42.2,43.9,'M11,80 L11.6,80 Q12.2,80 12.2,80.6 L12.2,90.8 Q12.2,91.4 11.6,91.4 L5.6,91.4 L-4.4,91.4 Q-5.6,91.4 -5.6,92.6 L-5.6,101.4 Q-5.6,102.6 -4.4,102.6 L4.4,102.6 Q5.6,102.6 5.6,101.4 L5.6,91.4',6,'#ECFA4D',0],
];
const lines=$('lines'),glow=$('glow'),EL=[];
for(const [t0,t1,d,w,c,g] of SEG){const p=document.createElementNS(NS,'path');p.setAttribute('d',d);p.setAttribute('stroke',c);lines.appendChild(p);const L=p.getTotalLength();p.style.strokeDasharray=L+' '+(L+1);p.style.strokeDashoffset=L;
 let gp=null;if(g){gp=document.createElementNS(NS,'path');gp.setAttribute('d',d);gp.setAttribute('stroke','#ECFA4D');gp.setAttribute('stroke-opacity','.22');glow.appendChild(gp);gp.style.strokeDasharray=L+' '+(L+1);gp.style.strokeDashoffset=L}
 EL.push({p,gp,t0,t1,w,L})}
// rotas fantasma: "o resto do mundo" (da Praia para vários destinos)
const gh=$('ghost'),GH=[];Object.entries(M.extra).forEach(([k,c],i)=>{const p=document.createElementNS(NS,'path');p.setAttribute('d',qd(P,c,(i%2?.22:-.22)));p.setAttribute('stroke','#6E98E8');p.setAttribute('stroke-linecap','round');gh.appendChild(p);GH.push({p,L:p.getTotalLength(),t0:11.0+i*.12,c})});
const ARR={BOSTON:5.85,LISBOA:6.6,PARIS:8.25,'ROTERDÃO':9.0,'SÃO TOMÉ':10.55};
const CTRY={usa:5.85,prt:6.6,fra:8.25,nld:9.0,stp:10.55};
const CAM=[[0,-15,-40,7.2],[2.8,-15,-40,6.0],[4.3,-300,-380,.55],[5.9,-1100,-820,.62],[6.45,-520,-900,.4],[7.55,-420,-950,.42],[8.3,480,-1120,.62],[9.1,820,-1350,.66],[10.7,620,-330,.5],[12.9,-380,-280,.29],[16.9,-380,-280,.29],[17.9,-120,-110,.62],[20.0,-2.5,-5.5,30],[21.6,0,3,40],[22.9,0,4.2,44],[24.3,0,4.2,44],[25.6,0,24,44],[28.8,0,24,44],[30.3,0,47.9,44],[32.3,0,47.9,44],[33.7,0,73.6,41],[42.0,0,73.6,41],[43.3,0,99.8,44],[46.3,0,99.8,44],[50.2,0,62,13.4],[53,0,62,13.0]];
function cam(t){let i=0;while(i<CAM.length-2&&t>CAM[i+1][0])i++;const a=CAM[i],b=CAM[i+1];const k=seg(t,a[0],b[0]);const z=Math.exp(lerp(Math.log(a[3]),Math.log(b[3]),k));
 let kk=(a[3]===b[3])?k:(1/a[3]-1/z)/(1/a[3]-1/b[3]);if(!isFinite(kk))kk=k;return [lerp(a[1],b[1],kk),lerp(a[2],b[2],kk),z]}
const OV=[['o0',1.1,3.7],['o1',13.5,17.0],['o2',17.8,21.1],['o3',22.2,24.7],['o5',48.3,53.5]];
const lab=$('labels'),pins=$('pins'),rings=$('rings');
function sc(p,cX,cY,Z){return [(p[0]-cX)*Z+W/2,(p[1]-cY)*Z+H/2]}
function label(x,y,txt,o,lime){if(o<=0)return;if(x<20||x>W-20||y<20||y>H-20)return;const fs=24,tw=txt.length*fs*.72+36;let ax=x+22,anchorRight=false;if(ax+tw>W-30){ax=x-22-tw;anchorRight=true}ax=Math.min(Math.max(30,ax),W-34-tw);const ay=Math.min(H-60,Math.max(50,y-24));
 lab.insertAdjacentHTML('beforeend',\`<g opacity="\${o}"><line x1="\${x}" y1="\${y}" x2="\${anchorRight?ax+tw:ax}" y2="\${ay+24}" stroke="#ECFA4D" stroke-width="2"/><rect x="\${ax}" y="\${ay}" width="\${tw}" height="48" rx="8" fill="#011A55" fill-opacity=".82" stroke="\${lime?'#ECFA4D':'#6E98E8'}" stroke-opacity=".8" stroke-width="1.5"/><rect x="\${ax}" y="\${ay}" width="6" height="48" rx="3" fill="#ECFA4D"/><text x="\${ax+20}" y="\${ay+33}" font-family="Inter" font-weight="800" font-size="\${fs}" letter-spacing="5" fill="\${lime?'#ECFA4D':'#FCF5E2'}">\${txt}</text></g>\`)}
function frame(t){
 const [cX,cY,Z]=cam(t),px=1/Z;
 $('cam').setAttribute('transform','translate('+W/2+','+H/2+') scale('+Z+') translate('+(-cX)+','+(-cY)+')');
 const mapO=1-seg(t,23.5,28)*0.7;$('map').setAttribute('opacity',mapO);
 document.querySelectorAll('.ns').forEach(e=>e.setAttribute('stroke-width',(+e.dataset.w)*px));
 $('dots').setAttribute('stroke-width',4.2*px);$('dots').setAttribute('stroke-opacity',(.55*(1-seg(Z,2,6))).toFixed(3));
 // Cabo Verde em destaque desde o início; restantes países acendem quando a linha chega
 const cv=$('c_cpv'),cvg=$('g_cpv');const pulse=.5+.5*Math.sin(t*5);
 cv.setAttribute('fill-opacity',(.75*seg(t,.2,1.2)).toFixed(3));cv.setAttribute('stroke-opacity',seg(t,.2,1.2));cvg.setAttribute('stroke-opacity',(.18*seg(t,.2,1.2)*(t<4?(.6+.4*pulse):1)+.25*seg(t,15.2,15.6)*(1-seg(t,16,17.2))).toFixed(3));
 for(const [k,ta] of Object.entries(CTRY)){const e=$('c_'+k),g=$('g_'+k);const a=seg(t,ta,ta+.35),f=1-seg(t,ta+.4,ta+1.8);e.setAttribute('fill-opacity',(.6*a*(1-.4*seg(t,ta+1,ta+3))).toFixed(3));e.setAttribute('stroke-opacity',(a*(.4+.6*f)).toFixed(3));g.setAttribute('stroke-opacity',(.3*a*f).toFixed(3))}
 // linhas
 let penP=null;EL.forEach((e,i)=>{const k=seg(t,e.t0,e.t1);e.p.style.strokeDashoffset=e.L*(1-k);e.p.setAttribute('stroke-width',e.w*px);if(e.gp){e.gp.style.strokeDashoffset=e.L*(1-k);e.gp.setAttribute('stroke-width',e.w*3.2*px)}
   if(k>0&&k<1)penP=e.p.getPointAtLength(e.L*k)});
 for(let i=0;i<6;i++){const o=1-seg(t,21.4,23.6);EL[i].p.setAttribute('opacity',o);if(EL[i].gp)EL[i].gp.setAttribute('opacity',o)}
 EL[6].p.setAttribute('opacity',1-.75*seg(t,22.6,24.2));
 const sf=seg(t,22.7,23.5);$('g_sym').setAttribute('opacity',sf);EL[7].p.setAttribute('opacity',1-sf);EL[8].p.setAttribute('opacity',1-sf);
 // rotas fantasma: nascem (resto do mundo) e depois fluem de volta para a Praia
 GH.forEach(g=>{const k=seg(t,g.t0,g.t0+1.3);const back=lin(t,17.7,20);g.p.setAttribute('stroke-width',2.2*px);g.p.setAttribute('opacity',(.55*k*(1-seg(t,19.6,21))).toFixed(3));
   if(t<17.7){g.p.style.strokeDasharray=(g.L*k)+' '+(g.L+1);g.p.style.strokeDashoffset=0}else{const dash=10*px,gap=18*px;g.p.style.strokeDasharray=dash+' '+gap;g.p.style.strokeDashoffset=(-back*g.L*1.0+ g.L).toFixed(3)}});
 // caneta
 const pen=$('pen');if(penP){const [sx,sy]=sc([penP.x,penP.y],cX,cY,Z);pen.setAttribute('transform','translate('+sx+','+sy+')');pen.setAttribute('opacity',1)}else pen.setAttribute('opacity',0);
 // pinos, anéis e etiquetas (tamanho fixo no ecrã)
 lab.innerHTML='';pins.innerHTML='';rings.innerHTML='';
 if(t<23){const [px0,py0]=sc(P,cX,cY,Z);const po=seg(t,.3,.8)*(1-seg(t,21.2,22));
  pins.insertAdjacentHTML('beforeend','<circle cx="'+px0+'" cy="'+py0+'" r="9" fill="#ECFA4D" opacity="'+po+'"/>');
  for(const off of [0,.6]){const ph=((t+off)%1.2)/1.2;const ro=(1-ph)*po*(t<4.2||(t>15&&t<16.8)||(t>19&&t<21.5)?1:.35);rings.insertAdjacentHTML('beforeend','<circle cx="'+px0+'" cy="'+py0+'" r="'+(12+ph*80)+'" fill="none" stroke="#ECFA4D" stroke-width="'+(3.5*(1-ph))+'" opacity="'+ro+'"/>')}
  if(t<17.5)label(px0,py0,'PRAIA',seg(t,.6,1.2)*(1-seg(t,16.6,17.4)),1);
  for(const [k,ta] of Object.entries(ARR)){const [x,y]=sc(C[k],cX,cY,Z);const o=seg(t,ta,ta+.3)*(1-seg(t,16.6,17.6));if(o<=0)continue;
   pins.insertAdjacentHTML('beforeend','<circle cx="'+x+'" cy="'+y+'" r="7" fill="#FCF5E2" opacity="'+o+'"/>');const ph=lin(t,ta,ta+.9);if(ph<1)rings.insertAdjacentHTML('beforeend','<circle cx="'+x+'" cy="'+y+'" r="'+(8+ph*55)+'" fill="none" stroke="#FCF5E2" stroke-width="'+(3*(1-ph))+'" opacity="'+(1-ph)+'"/>');
   label(x,y,k,o*(t>12.6?1-seg(t,12.6,13.3):1),0)}
  for(const g of GH){const k=seg(t,g.t0+1.0,g.t0+1.4)*(1-seg(t,17.7,19.5));if(k<=0)continue;const [x,y]=sc(g.c,cX,cY,Z);pins.insertAdjacentHTML('beforeend','<circle cx="'+x+'" cy="'+y+'" r="4.5" fill="#6E98E8" opacity="'+k+'"/>')}}
 // cenas em foco
 const outro=seg(t,48.7,50.1);const win=(a,b)=>Math.max(outro,.13+.87*Math.min(seg(t,a-.6,a),1-seg(t,b,b+.6)));
 const DS={sym:win(20.5,25.0),tk:win(24.6,29.4),port:win(29.4,33.2),doors:win(33.0,42.6),qr:win(42.4,99)};
 const setO=(el,base,k)=>el.setAttribute('opacity',(base*DS[k]).toFixed(3));
 EL.forEach((e,i)=>{const k=i<=8&&i>=7?'sym':i==9?'tk':i==10?'port':i>=11&&i<=19?'doors':i==20?'qr':null;if(k&&i!==7&&i!==8)setO(e.p,1,k)});
 setO(EL[7].p,1-sf,'sym');setO(EL[8].p,1-sf,'sym');setO($('g_sym'),sf,'sym');
 // cenas
 setO($('g_tk1'),seg(t,24.9,25.6),'tk');setO($('g_tk2'),seg(t,26.4,27.0),'tk');setO($('g_tk3'),seg(t,27.3,28.0),'tk');
 setO($('g_port'),seg(t,29.8,31.0),'port');setO($('g_cmp'),seg(t,30.3,31.0),'port');
 setO($('g_d1'),seg(t,34.2,34.9),'doors');setO($('g_d2'),seg(t,38.4,39.0),'doors');
 const ip=seg(t,35.0,35.3);setO($('idea'),ip,'doors');$('idea').setAttribute('r',.38*(1+.6*Math.max(0,1-lin(t,35,35.6))));setO($('flag'),seg(t,37.2,37.6),'doors');$('bars').setAttribute('opacity',DS.doors);
 [0,1,2].forEach(i=>{const b=$('bar'+i);const h=+b.dataset.h*seg(t,39.6+i*.35,40.3+i*.35);b.setAttribute('y',77.4-h);b.setAttribute('height',h)});
 setO($('g_qr'),seg(t,43.3,43.9),'qr');setO($('g_qrt1'),seg(t,44.0,44.5),'qr');setO($('g_qrt2'),seg(t,45.4,46.0),'qr');
 // fundo 5: símbolo gigante, contínuo, paralaxe
 $('wm').setAttribute('opacity',.085*seg(t,21,24.5));$('wmi').setAttribute('transform','translate('+(W*.62-cX*1.2)+','+(H*.42-(cY-24)*5)+') rotate('+(-8+t*.35)+') scale(5.2)');
 for(const [id,a,b] of OV){const o=seg(t,a,a+.5)*(1-seg(t,b-.5,b));const e=$(id);e.style.opacity=o;e.style.transform='translateY('+(18*(1-seg(t,a,a+.7)))+'px)'}
}
function fit(){document.querySelectorAll('text[data-max]').forEach(e=>{const mx=+e.dataset.max;let fs=+e.getAttribute('font-size');for(let k=0;k<6;k++){const w=e.getBBox().width;if(w<=mx)break;fs*=mx/w*0.98;e.setAttribute('font-size',fs.toFixed(3))}})}
window.frame=frame;window.DUR=${DUR};document.fonts.ready.then(()=>{fit();frame(0);window.PRONTO=true});
</script></body></html>`;
fs.writeFileSync(path.join(__dirname,'video2.html'),html);console.log('ok',(html.length/1e6).toFixed(2)+'MB');
