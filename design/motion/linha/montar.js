// Gera video.html (vertical 1080x1920) — linha contínua, câmara contínua, fundo contínuo
const fs=require('fs'),path=require('path');
const R=p=>path.resolve(__dirname,'../../../',p);
const b64=p=>'data:image/'+(p.endsWith('png')?'png':'jpeg')+';base64,'+fs.readFileSync(R(p)).toString('base64');
const M=JSON.parse(fs.readFileSync(path.join(__dirname,'mapa.json')));
const symD=fs.readFileSync(R('materiais/00-logo/aviao/simbolo-aviao-escuro-transparente.svg'),'utf8').replace(/<svg[^>]*>|<\/svg>/g,'');
const symW=symD.replace(/fill="#[0-9A-Fa-f]+"/g,'fill="#6E98E8"');
const QR=b64('materiais/00-logo/qr-inscricao.png');
const CMP=b64('design/embarque-ticket/img/cmp-real-sunset.jpg');
const FACES=['ariana','alzira','dilma','antonio'].map(n=>b64(`design/embarque-ticket/img/painel1/${n}.png`));
const html=`<!DOCTYPE html><html><head><meta charset="utf-8"><style>
*{margin:0;padding:0}html,body{width:1080px;height:1920px;overflow:hidden;background:#011A55}
svg{position:absolute;left:0;top:0}
.ov{position:absolute;left:0;right:0;text-align:center;font-family:Anton;color:#FCF5E2;opacity:0}
.k{font:800 24px Inter;letter-spacing:8px;color:#ECFA4D}
#grain{position:absolute;inset:0;pointer-events:none;mix-blend-mode:overlay;opacity:.5;background:url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='500' height='500'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(#n)' opacity='.16'/></svg>`)}")}
</style></head><body>
<svg id="S" width="1080" height="1920" viewBox="0 0 1080 1920">
<defs>
<radialGradient id="bg" cx="65%" cy="18%" r="95%"><stop offset="0" stop-color="#0A3A9E"/><stop offset=".55" stop-color="#012776"/><stop offset="1" stop-color="#011A55"/></radialGradient>
<filter id="duo" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".33 .33 .33 0 0 .33 .33 .33 0 0 .33 .33 .33 0 0 0 0 0 1 0"/>
<feComponentTransfer><feFuncR type="table" tableValues="0.004 0.118 0.43 0.988"/><feFuncG type="table" tableValues="0.153 0.337 0.6 0.961"/><feFuncB type="table" tableValues="0.463 0.784 0.91 0.886"/></feComponentTransfer></filter>
<filter id="glow"><feGaussianBlur stdDeviation="6"/></filter>
<clipPath id="port"><circle cx="0" cy="45" r="6.6"/></clipPath>
<clipPath id="door1"><path d="M-11,80 V66 A5,5 0 0 1 -1,66 V80 Z"/></clipPath>
</defs>
<rect width="1080" height="1920" fill="url(#bg)"/>
<g id="wm" opacity="0"><g id="wmi">${symW}</g></g>
<g id="cam">
  <g id="map" opacity="0">
    <path d="${M.world}" fill="#0B2F8C" fill-opacity=".55" stroke="#6E98E8" stroke-opacity=".35" class="ns" data-w="1.2"/>
    ${Object.entries(M.countries).map(([k,d])=>`<path id="c_${k}" d="${d}" fill="#1E56C8" fill-opacity="0" stroke="#ECFA4D" stroke-opacity="0" class="ns" data-w="2"/>`).join('')}
  </g>
  <g id="routesGhost" opacity="0">${/*rotas fantasma entre as cidades*/''}</g>
  <g id="world2">
    <!-- PORTA-JANELA (Câmara) -->
    <g id="g_port" opacity="0"><image href="${CMP}" x="-9" y="36" width="18" height="12" preserveAspectRatio="xMidYMid slice" filter="url(#duo)" clip-path="url(#port)"/></g>
    <!-- caras do painel I atrás da porta 1 -->
    <g id="g_faces" opacity="0" clip-path="url(#door1)">${FACES.map((f,i)=>`<image href="${f}" x="${-11.6+i*2.6}" y="${66+(i%2)*1.2}" width="4.6" height="5.6" filter="url(#duo)" opacity=".9"/>`).join('')}</g>
    <!-- símbolo final -->
    <g id="g_sym" opacity="0" transform="translate(0,3.552) scale(0.044)">${symD}</g>
    <g id="g_tk" opacity="0" font-family="Inter">
      <text x="-6.6" y="16.4" font-size=".46" font-weight="800" letter-spacing=".18" fill="#ECFA4D">BOARDING PASS · CONECTA DIÁSPORA 2027</text>
      <text x="-6.6" y="20.6" font-size="3.6" font-family="Anton" fill="#FCF5E2">PRAIA</text>
      <text x="-6.6" y="24.6" font-size="3.6" font-family="Anton" fill="#ECFA4D">04 JAN 2027</text>
      <text x="-6.6" y="27" font-size=".55" font-weight="800" letter-spacing=".22" fill="#6E98E8">DIA</text><text x="-6.6" y="28.2" font-size=".9" font-weight="800" fill="#FCF5E2">SEGUNDA-FEIRA</text>
      <text x="1.6" y="27" font-size=".55" font-weight="800" letter-spacing=".22" fill="#6E98E8">HORA</text><text x="1.6" y="28.2" font-size=".9" font-weight="800" fill="#FCF5E2">14H00 – 18H00</text>
      <text x="-6.6" y="32.9" font-size=".55" font-weight="800" letter-spacing=".22" fill="#6E98E8">PORTA</text><text x="-6.6" y="34.1" font-size="1" font-weight="800" fill="#FCF5E2">SALÃO DO MUNÍCIPE</text>
    </g>
    <g id="g_cmp" opacity="0" font-family="Anton" text-anchor="middle">
      <text x="0" y="55.4" font-size="1.75" fill="#FCF5E2">CÂMARA MUNICIPAL DA PRAIA</text>
      <text x="0" y="57" font-size=".6" font-family="Inter" font-weight="800" letter-spacing=".3" fill="#ECFA4D">PAÇOS DO CONCELHO · PLATEAU</text>
    </g>
    <g id="g_d1" opacity="0" font-family="Anton" text-anchor="middle">
      <text x="-6" y="82.4" font-size=".6" font-family="Inter" font-weight="800" letter-spacing=".25" fill="#ECFA4D">PAINEL I</text>
      <text x="-6" y="84.4" font-size="1.55" fill="#FCF5E2">DA IDEIA</text><text x="-6" y="86.1" font-size="1.55" fill="#FCF5E2">À CONQUISTA</text></g>
    <g id="g_d2" opacity="0" font-family="Anton" text-anchor="middle">
      <text x="6" y="82.4" font-size=".6" font-family="Inter" font-weight="800" letter-spacing=".25" fill="#ECFA4D">PAINEL II</text>
      <text x="6" y="84.4" font-size="1.55" fill="#FCF5E2">DO PROJETO AO</text><text x="6" y="86.1" font-size="1.55" fill="#FCF5E2">INVESTIMENTO</text></g>
    <g id="g_qr" opacity="0"><rect x="-4.6" y="92.4" width="9.2" height="9.2" rx=".6" fill="#FCF5E2"/><image href="${QR}" x="-4.2" y="92.8" width="8.4" height="8.4"/>
      <text x="0" y="105.2" font-size="2.6" font-family="Anton" text-anchor="middle" fill="#FCF5E2">EMBARCA CONNOSCO</text>
      <text x="0" y="106.9" font-size=".7" font-family="Inter" font-weight="800" letter-spacing=".3" text-anchor="middle" fill="#ECFA4D">INSCRIÇÃO GRATUITA</text></g>
  </g>
  <g id="lines" fill="none" stroke-linecap="round" stroke-linejoin="round"></g>
  <g id="dots"></g>
</g>
<g id="rings"><circle id="r1" fill="none" stroke="#ECFA4D"/><circle id="r2" fill="none" stroke="#ECFA4D"/></g><g id="pen" opacity="0"><circle r="30" fill="#ECFA4D" opacity=".16"/><circle r="15" fill="#ECFA4D" opacity=".35"/><circle r="7.5" fill="#ECFA4D"/></g>
<g id="labels" font-family="Inter" font-weight="800" letter-spacing="6" font-size="24" fill="#FCF5E2"></g>
</svg>
<div class="ov" id="o0" style="top:1420px"><div style="font-size:96px;line-height:.95">TUDO COMEÇA<br><span style="color:#ECFA4D">NUM PONTO.</span></div></div>
<div class="ov" id="o1" style="top:230px"><div class="k">ONDE QUER QUE ESTEJAS</div><div style="font-size:118px;line-height:.95;margin-top:18px">LEVAS CABO VERDE<br>CONTIGO.</div></div>
<div class="ov" id="o2" style="top:1480px"><div style="font-size:108px;line-height:.95">TODOS OS CAMINHOS<br><span style="color:#ECFA4D">VOLTAM A CASA.</span></div></div>
<div class="ov" id="o3" style="top:1380px"><div style="font-size:132px;line-height:.95">CONECTA<br>DIÁSPORA <span style="color:#ECFA4D">2027</span></div></div>
<div class="ov" id="o4" style="top:110px"><div class="k">04 · 01 · 2027 · 14H00 · PRAIA</div></div>
<div id="grain"></div>
<script>
const M=${JSON.stringify({cities:M.cities,santiago:M.santiago})};
const NS='http://www.w3.org/2000/svg';
const $=id=>document.getElementById(id);
const ease=x=>x<0?0:x>1?1:x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const seg=(t,a,b)=>ease((t-a)/(b-a));
const lerp=(a,b,k)=>a+(b-a)*k;
const C=M.cities,P=C.PRAIA;
const qd=(a,b,k)=>{const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,dx=b[0]-a[0],dy=b[1]-a[1];return 'M'+a[0]+','+a[1]+' Q'+(mx-dy*k)+','+(my+dx*k)+' '+b[0]+','+b[1]};
// ---- segmentos da linha: [t0,t1,d,largura(px)] ----
const s=0.044, cy0=80.74*s, r=100*s, cx=59*s;
const circ=(x,y,rr,start,dir)=>{const a0=start;const p=i=>[x+rr*Math.cos(a0+dir*i),y+rr*Math.sin(a0+dir*i)];let d='';for(let i=0;i<=64;i++){const q=p(i/64*2*Math.PI);d+=(i?' L':'M')+q[0].toFixed(3)+','+q[1].toFixed(3)}return d};
const arcN=(x,y,rr,a0,dir,turns)=>{let d='';const n=Math.round(64*turns);for(let i=0;i<=n;i++){const a=a0+dir*i/n*turns*2*Math.PI;d+=' L'+(x+rr*Math.cos(a)).toFixed(3)+','+(y+rr*Math.sin(a)).toFixed(3)}return d};
const aL=Math.atan2(0-cy0,0+cx), aR=Math.atan2(0-cy0,0-cx);
const tkX=-8,tkY=13,tkW=16,tkH=22,rr=1.2,pf=31;
const ticket='M0,9.4 L0,11 Q0,13 -2,13 L'+(tkX+rr)+','+tkY+' A'+rr+','+rr+' 0 0 0 '+tkX+','+(tkY+rr)+' L'+tkX+','+(pf-.8)+' A.8,.8 0 0 1 '+tkX+','+(pf+.8)+' L'+tkX+','+(tkY+tkH-rr)+' A'+rr+','+rr+' 0 0 0 '+(tkX+rr)+','+(tkY+tkH)+' L'+(tkX+tkW-rr)+','+(tkY+tkH)+' A'+rr+','+rr+' 0 0 0 '+(tkX+tkW)+','+(tkY+tkH-rr)+' L'+(tkX+tkW)+','+(pf+.8)+' A.8,.8 0 0 1 '+(tkX+tkW)+','+(pf-.8)+' L'+(tkX+tkW)+','+(tkY+rr)+' A'+rr+','+rr+' 0 0 0 '+(tkX+tkW-rr)+','+tkY+' L2,13';
const SEG=[
 [5.0,7.4,qd(P,C.BOSTON,-.22),6],[7.4,9.3,qd(C.BOSTON,C.LISBOA,-.18),6],[9.3,10.5,qd(C.LISBOA,C.PARIS,-.2),6],[10.5,11.4,qd(C.PARIS,C['ROTERDÃO'],-.3),6],[11.4,13.6,qd(C['ROTERDÃO'],C['SÃO TOMÉ'],-.15),6],
 [17.0,19.6,qd(C['SÃO TOMÉ'],P,-.2),6],
 [19.8,22.0,M.santiago,5],
 [22.2,23.3,circ(-cx,cy0,r,aL,-1),7],[23.3,24.4,circ(cx,cy0,r,aR,1),7],
 [26.6,29.8,ticket,6],
 [33.8,36.2,'M0,35 L0,38.4 '+arcN(0,45,6.6,-Math.PI/2,1,1.75),6],
 [39.2,41.6,'M-6.6,45 L-11,45 L-11,66 A5,5 0 0 1 -1,66 L-1,80',6],[39.6,41.2,'M-11,66 L-11,80',6],
 [41.6,44.0,'M-1,80 L1,80 L1,66 A5,5 0 0 1 11,66 L11,80',6],
 [48.8,51.4,'M11,80 L12.2,80 Q13,80 13,80.8 L13,90.6 Q13,91.4 12.2,91.4 L5.6,91.4 L-4.4,91.4 Q-5.6,91.4 -5.6,92.6 L-5.6,101.4 Q-5.6,102.6 -4.4,102.6 L4.4,102.6 Q5.6,102.6 5.6,101.4 L5.6,91.4',6],
];
const lines=$('lines'),EL=[];
for(const [t0,t1,d,w] of SEG){const p=document.createElementNS(NS,'path');p.setAttribute('d',d);p.setAttribute('stroke','#ECFA4D');lines.appendChild(p);const L=p.getTotalLength();p.style.strokeDasharray=L+' '+(L+1);p.style.strokeDashoffset=L;EL.push({p,t0,t1,w,L})}
// rotas fantasma (fundo vivo) entre cidades
const gh=$('routesGhost');const cn=Object.values(C);for(let i=0;i<cn.length;i++)for(let j=i+1;j<cn.length;j++){const p=document.createElementNS(NS,'path');p.setAttribute('d',qd(cn[i],cn[j],.25*(i%2?1:-1)));p.setAttribute('fill','none');p.setAttribute('stroke','#6E98E8');p.setAttribute('stroke-dasharray','0.001 14');p.setAttribute('stroke-linecap','round');p.classList.add('gh');gh.appendChild(p)}
// pontos das cidades
const dots=$('dots'),DOT={};for(const [k,c] of Object.entries(C)){const g=document.createElementNS(NS,'circle');g.setAttribute('cx',c[0]);g.setAttribute('cy',c[1]);g.setAttribute('fill',k==='PRAIA'?'#ECFA4D':'#FCF5E2');g.setAttribute('opacity',0);dots.appendChild(g);DOT[k]=g}
const ARR={BOSTON:7.4,LISBOA:9.3,PARIS:10.5,'ROTERDÃO':11.4,'SÃO TOMÉ':13.6,PRAIA:0.2};
const CTRY={usa:7.4,prt:9.3,fra:10.5,nld:11.4,stp:13.6,cpv:19.6};
// ---- câmara (cx,cy,zoom) ----
const CAM=[[0,0,0,14],[3.5,0,0,9],[5.2,-300,-380,.55],[7.4,-1100,-820,.62],[9.3,-100,-900,.62],[11.2,650,-1250,.62],[13.6,600,-320,.5],[16.6,-300,-450,.33],[19.4,0,0,2.6],[21.6,-2.5,-5.5,30],[24.2,0,4.2,44],[26.4,0,4.2,44],[28.8,0,24,42],[33.6,0,24,42],[35.8,0,47,42],[39,0,47,42],[41.4,0,72,42],[48.6,0,72,42],[51,0,98,42],[54.6,0,98,42],[58.4,0,49,14.8],[60,0,49,14.4]];
function cam(t){let i=0;while(i<CAM.length-2&&t>CAM[i+1][0])i++;const a=CAM[i],b=CAM[i+1];const k=seg(t,a[0],b[0]);
 const z=Math.exp(lerp(Math.log(a[3]),Math.log(b[3]),k));
 // centro interpolado em espaço de ecrã (evita derrapagens no zoom forte)
 const w=(Math.pow(a[3]/z,1)); const kk=(a[3]===b[3])?k:(1/a[3]-1/z)/(1/a[3]-1/b[3]);
 return [lerp(a[1],b[1],isFinite(kk)?kk:k),lerp(a[2],b[2],isFinite(kk)?kk:k),z]}
const W=1080,H=1920;
const OV=[['o0',1.0,4.8],['o1',13.8,17.0],['o2',19.8,22.6],['o3',24.6,27.8],['o4',56.6,60.5]];
function frame(t){
 const [cX,cY,Z]=cam(t);
 $('cam').setAttribute('transform','translate('+W/2+','+H/2+') scale('+Z+') translate('+(-cX)+','+(-cY)+')');
 const px=1/Z;
 // mapa e rotas fantasma
 $('map').setAttribute('opacity',Math.min(1,seg(t,1.5,5))*(1-seg(t,23,27))+0.35*seg(t,23,27)*(1-seg(t,27,33)));
 document.querySelectorAll('.ns').forEach(e=>e.setAttribute('stroke-width',(+e.dataset.w)*px));
 gh.setAttribute('opacity',.35*seg(t,4,8)*(1-seg(t,18,22)));gh.querySelectorAll('.gh').forEach(e=>{e.setAttribute('stroke-width',2*px);e.setAttribute('stroke-dasharray',(0.001*px)+' '+(14*px))});
 for(const [k,ta] of Object.entries(CTRY)){const e=$('c_'+k);if(!e)continue;const a=seg(t,ta,ta+.5),f=1-seg(t,ta+.6,ta+2.2);e.setAttribute('fill-opacity',.55*a*(1-.35*seg(t,ta+1,ta+3)));e.setAttribute('stroke-opacity',a*(.35+.65*f))}
 // linhas
 let penP=null;for(const e of EL){const k=seg(t,e.t0,e.t1);e.p.style.strokeDashoffset=e.L*(1-k);e.p.setAttribute('stroke-width',e.w*px);
   // as rotas do mapa ficam finas e a tracejado depois de desenhadas
   if(k>0&&k<1)penP=e.p.getPointAtLength(e.L*k)}
 // símbolo: linhas lima dão lugar ao símbolo real
 const sf=seg(t,24.2,25.4);$('g_sym').setAttribute('opacity',sf);EL[7].p.setAttribute('opacity',1-sf);EL[8].p.setAttribute('opacity',1-sf);
 EL[6].p.setAttribute('opacity',1-.7*seg(t,23,25));for(let i=0;i<6;i++)EL[i].p.setAttribute('opacity',1-seg(t,21.5,24));
 // pontos das cidades
 for(const [k,g] of Object.entries(DOT)){g.setAttribute('r',(k==='PRAIA'?9:7)*px*(k==='PRAIA'?(1+.25*Math.sin(t*4)*(t<5?1:0)):1));g.setAttribute('opacity',seg(t,ARR[k],ARR[k]+.3)*(k==='PRAIA'?1-seg(t,22.2,23):1))}
 // anéis
 for(const [id,off] of [['r1',0],['r2',.6]]){const ph=((t+off)%1.2)/1.2;const e=$(id);const sx=(P[0]-cX)*Z+W/2,sy=(P[1]-cY)*Z+H/2;e.setAttribute('cx',sx);e.setAttribute('cy',sy);e.setAttribute('r',12+ph*70);e.setAttribute('stroke-width',3*(1-ph));e.setAttribute('opacity',(1-ph)*(1-seg(t,4.2,5.2)))}
 // caneta
 const pen=$('pen');if(penP){const sx=(penP.x-cX)*Z+W/2,sy=(penP.y-cY)*Z+H/2;pen.setAttribute('transform','translate('+sx+','+sy+')');pen.setAttribute('opacity',1)}else pen.setAttribute('opacity',0);
 // etiquetas das cidades (tamanho fixo no ecrã)
 const lab=$('labels');lab.innerHTML='';if(t<18.5)for(const [k,c] of Object.entries(C)){if(k==='PRAIA'&&t>17)continue;const o=seg(t,ARR[k]+.1,ARR[k]+.6)*(1-seg(t,16.8,18.2));if(o<=0)continue;const sx=(c[0]-cX)*Z+W/2,sy=(c[1]-cY)*Z+H/2;const tx=document.createElementNS(NS,'text');tx.setAttribute('x',sx+(k==='ROTERDÃO'||k==='PARIS'?-20:20));tx.setAttribute('y',sy+9);tx.setAttribute('opacity',o);if(k==='ROTERDÃO'||k==='PARIS')tx.setAttribute('text-anchor','end');if(k==='PRAIA')tx.setAttribute('fill','#ECFA4D');tx.textContent=k;lab.appendChild(tx)}
 // elementos das cenas
 $('g_tk').setAttribute('opacity',seg(t,28.4,30.6));
 $('g_port').setAttribute('opacity',seg(t,35.2,36.8));$('g_cmp').setAttribute('opacity',seg(t,35.8,37.2));
 $('g_faces').setAttribute('opacity',.55*seg(t,40.4,42.2));$('g_d1').setAttribute('opacity',seg(t,41,42.4));$('g_d2').setAttribute('opacity',seg(t,43.2,44.6));
 $('g_qr').setAttribute('opacity',seg(t,50.6,51.8));
 // marca-d'água (fundo 5): símbolo gigante, contínuo, com paralaxe e rotação lenta
 const wmO=.08*seg(t,21,25);$('wm').setAttribute('opacity',wmO);
 $('wmi').setAttribute('transform','translate('+(W*.62-(cX)*1.2)+','+(H*.42-(cY-24)*5)+') rotate('+(-8+t*.35)+') scale(5.2)');
 // textos em sobreposição
 for(const [id,a,b] of OV){const o=seg(t,a,a+.6)*(1-seg(t,b-.5,b));const e=$(id);e.style.opacity=o;e.style.transform='translateY('+(18*(1-seg(t,a,a+.8)))+'px)'}
}
window.frame=frame;frame(0);window.PRONTO=true;
</script></body></html>`;
fs.writeFileSync(path.join(__dirname,'video.html'),html);console.log('ok',(html.length/1e6).toFixed(2)+'MB');
