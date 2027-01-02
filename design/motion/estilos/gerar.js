// Motion graphic Conecta Diáspora 2027 — 3 estilos, 4 style frames cada (1920x1080)
const fs=require('fs'),path=require('path');
const R=p=>path.resolve(__dirname,'../../../',p);
const rd=p=>fs.readFileSync(R(p),'utf8');
const b64=p=>'data:image/'+(p.endsWith('png')?'png':'jpeg')+';base64,'+fs.readFileSync(R(p)).toString('base64');
const N='#012776',L='#ECFA4D',CR='#FCF5E2',B3='#1E56C8',SKY='#6E98E8',INK='#0A1440';
const symD=rd('materiais/00-logo/aviao/simbolo-aviao-escuro-transparente.svg');   // creme + lima (fundo escuro)
const symC=rd('materiais/00-logo/aviao/simbolo-aviao-claro-transparente.svg');    // navy + B3 (fundo claro)
const sv=(s,cls,st='')=>s.replace('<svg ',`<svg class="${cls}" style="${st}" `);
const QR=b64('materiais/00-logo/qr-inscricao.png');
const IMG=n=>b64('design/embarque-ticket/img/'+n);
const noise=(o,f)=>`url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='500' height='500'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${f}' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(#n)' opacity='${o}'/></svg>`)}")`;
const W=1920,H=1080;
const base=(body,css,bg)=>`<!DOCTYPE html><html><head><meta charset="utf-8"><style>
*{margin:0;padding:0;box-sizing:border-box}body{width:${W}px;height:${H}px;overflow:hidden;position:relative;background:${bg};font-family:Inter}
.grain{position:absolute;inset:0;background:${noise(.14,.9)};mix-blend-mode:overlay;pointer-events:none;z-index:50}
.abs{position:absolute}${css}</style></head><body>${body}<div class="grain"></div><script>document.querySelectorAll('path[data-len]').forEach(p=>{const L=+p.dataset.len,T=p.getTotalLength(),l=Math.min(L,T);p.style.strokeDasharray=l+' '+(T+10);const pt=p.getPointAtLength(l);const g=document.getElementById(p.dataset.pen);if(g)g.setAttribute('transform','translate('+pt.x+','+pt.y+')')});document.querySelectorAll('svg.fit').forEach(s=>{const b=s.getBBox();const m=b.width*.04;s.setAttribute('viewBox',(b.x-m)+' '+(b.y-m)+' '+(b.width+2*m)+' '+(b.height+2*m))});</script></body></html>`;
// ---------- util: curvas ----------
const q=(a,b,k=.35)=>{const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,dx=b[0]-a[0],dy=b[1]-a[1];return `M${a[0]},${a[1]} Q${mx-dy*k},${my+dx*k} ${b[0]},${b[1]}`};
const penG=(id,c=L)=>`<g id="${id}"><circle r="26" fill="${c}" opacity=".18"/><circle r="13" fill="${c}" opacity=".35"/><circle r="6.5" fill="${c}"/></g>`;
const pen=(x,y,c=L)=>`<circle cx="${x}" cy="${y}" r="26" fill="${c}" opacity=".18"/><circle cx="${x}" cy="${y}" r="13" fill="${c}" opacity=".35"/><circle cx="${x}" cy="${y}" r="6.5" fill="${c}"/>`;
// símbolo em linha (geometria do original: círculos r=100 em ±59) — para "desenhar" o logo
const symLine=(cx,cy,s,pct1,pct2,col1=CR,col2=L,w=34)=>{const r=100*s,C=2*Math.PI*r;return `
<circle cx="${cx-59*s}" cy="${cy}" r="${r}" fill="none" stroke="${col1}" stroke-width="${w*s}" stroke-dasharray="${C*pct1} ${C}" transform="rotate(-90 ${cx-59*s} ${cy})" stroke-linecap="butt"/>
<circle cx="${cx+59*s}" cy="${cy}" r="${r}" fill="none" stroke="${col2}" stroke-width="${w*s}" stroke-dasharray="${C*pct2} ${C}" transform="rotate(90 ${cx+59*s} ${cy})" stroke-linecap="butt"/>`};

// ================= ESTILO A · LINHA CONTÍNUA =================
const Abg=`radial-gradient(1400px 900px at 70% 20%,#0A3A9E 0%,${N} 55%,#011A55 100%)`;
const Acss=`.h{font-family:Anton;color:${CR};letter-spacing:1px;line-height:.92}.s{font:600 26px/1.35 Inter;color:${CR};opacity:.8;letter-spacing:.5px}
.k{font:800 18px Inter;letter-spacing:6px;color:${L}}.city{font:800 20px Inter;letter-spacing:5px;fill:${CR}}`;
const P0=[1250,690];
const cities=[['BOSTON',[250,330]],['LISBOA',[1130,230]],['PARIS',[1400,140]],['ROTERDÃO',[1660,120]],['SÃO TOMÉ',[1720,900]]];
const A1=()=>{let g='';for(const [n,p] of cities){g+=`<path d="${q(p,P0,n==='BOSTON'?.28:-.25)}" fill="none" stroke="${SKY}" stroke-width="2.5" stroke-dasharray="3 14" stroke-linecap="round" opacity=".7"/>
<circle cx="${p[0]}" cy="${p[1]}" r="7" fill="${CR}"/><text class="city" x="${p[0]+18}" y="${p[1]+7}">${n}</text>`}
const d=q(cities[0][1],P0,.28);
return base(`<svg class="abs" width="${W}" height="${H}">
${g}<path d="${d}" data-len="760" data-pen="pA1" fill="none" stroke="${L}" stroke-width="7" stroke-linecap="round"/>${penG('pA1')}
<circle cx="${P0[0]}" cy="${P0[1]}" r="16" fill="none" stroke="${L}" stroke-width="3" opacity=".6"/><circle cx="${P0[0]}" cy="${P0[1]}" r="9" fill="${L}"/>
<text x="${P0[0]+26}" y="${P0[1]+8}" style="font:800 22px Inter;letter-spacing:6px;fill:${L}">PRAIA</text></svg>
<div class="abs" style="left:120px;bottom:120px"><div class="k">01 · PARTIDA</div><div class="h" style="font-size:150px;margin-top:18px">DE ONDE<br>ESTIVERES.</div></div>`,Acss,Abg)};
const A2=()=>{const cx=960,cy=470,s=1.75;let g='';
for(const [n,p] of cities){g+=`<path d="${q(p,[cx,cy-80.74*s],n==='BOSTON'?.22:-.2)}" fill="none" stroke="${SKY}" stroke-width="2" stroke-dasharray="3 14" stroke-linecap="round" opacity=".35"/>`}
const ang=305,sw=820,sh=sw*260/400,sx=cx-sw/2,sy=cy-sh/2-30;const rr=sw*0.29,a=(ang-90)*Math.PI/180;
return base(`<svg class="abs" width="${W}" height="${H}">${g}</svg>
<div class="abs" style="left:${sx}px;top:${sy}px;width:${sw}px;height:${sh}px;-webkit-mask-image:conic-gradient(from 0deg at 50% 50%,#000 0 ${ang}deg,transparent ${ang}deg);mask-image:conic-gradient(from 0deg at 50% 50%,#000 0 ${ang}deg,transparent ${ang}deg)">${sv(symD,'','width:100%;height:100%')}</div>
<svg class="abs" width="${W}" height="${H}"><line x1="${cx}" y1="${sy+sh/2}" x2="${cx+Math.cos(a)*rr*1.5}" y2="${sy+sh/2+Math.sin(a)*rr*1.5}" stroke="${L}" stroke-width="2" stroke-dasharray="2 10" opacity=".5"/>${pen(cx+Math.cos(a)*rr,sy+sh/2+Math.sin(a)*rr)}</svg>
<div class="abs" style="left:0;right:0;bottom:110px;text-align:center"><div class="k">02 · MATCH CUT: AS ROTAS JUNTAM-SE E DESENHAM O SÍMBOLO</div>
<div class="h" style="font-size:118px;margin-top:16px">CONECTA DIÁSPORA <span style="color:${L}">2027</span></div></div>`,Acss,Abg)};
const A3=()=>{const x=330,y=190,w=1260,h=560,r=34,px=x+900;
const outline=`M${x+r},${y} H${px-28} A28,28 0 0 0 ${px+28},${y} H${x+w-r} A${r},${r} 0 0 1 ${x+w},${y+r} V${y+h-r} A${r},${r} 0 0 1 ${x+w-r},${y+h} H${px+28} A28,28 0 0 0 ${px-28},${y+h} H${x+r} A${r},${r} 0 0 1 ${x},${y+h-r} V${y+r} A${r},${r} 0 0 1 ${x+r},${y}`;
return base(`<svg class="abs" width="${W}" height="${H}"><path d="${outline}" data-len="3250" data-pen="pA3" fill="none" stroke="${L}" stroke-width="6" stroke-linejoin="round"/>${penG('pA3')}<line x1="${px}" y1="${y+40}" x2="${px}" y2="${y+h-40}" stroke="${L}" stroke-width="4" stroke-dasharray="2 16" stroke-linecap="round"/>
<g transform="translate(${px+180},${y+150}) scale(.55)">${symD.replace(/<svg[^>]*>|<\/svg>/g,'')}</g></svg>
<div class="abs" style="left:${x+70}px;top:${y+60}px;width:780px">
<div class="k">BOARDING PASS · CONECTA DIÁSPORA 2027</div>
<div class="h" style="font-size:132px;margin-top:22px">PRAIA <span style="color:${L}">·</span> 04 JAN</div>
<div style="display:grid;grid-template-columns:270px 290px 330px;gap:22px 30px;margin-top:36px">
${[['HORA','14H00 – 18H00'],['DATA','SEG · 04.01.2027'],['SALA','SALÃO DO MUNÍCIPE']].map(([a,b])=>`<div><div class="k" style="color:${SKY};font-size:15px">${a}</div><div style="font:800 28px Inter;white-space:nowrap;color:${CR};margin-top:8px">${b}</div></div>`).join('')}</div>
<div class="s" style="margin-top:26px">Câmara Municipal da Praia · Paços do Concelho · Plateau</div></div>
<div class="abs" style="left:120px;bottom:90px"><div class="k">03 · O BILHETE DESENHA-SE</div></div>`,Acss,Abg)};
const A4=()=>{const door=(x,t1,t2,n)=>`<path d="M${x},860 V430 A230,230 0 0 1 ${x+460},430 V860" fill="none" stroke="${L}" stroke-width="6" stroke-linecap="round"/>
<path d="M${x+40},860 V440 A190,190 0 0 1 ${x+420},440 V860" fill="none" stroke="${SKY}" stroke-width="2" stroke-dasharray="3 12" stroke-linecap="round" opacity=".7"/>`;
return base(`<svg class="abs" width="${W}" height="${H}">${door(170)}${door(760)}<line x1="80" y1="860" x2="1840" y2="860" stroke="${CR}" stroke-width="3" opacity=".5"/>${pen(1220,430)}</svg>
${[[170,'PORTA 1 · PAINEL I','DA IDEIA À<br>CONQUISTA'],[760,'PORTA 2 · PAINEL II','DO PROJETO AO<br>INVESTIMENTO']].map(([x,a,b])=>`<div class="abs" style="left:${x}px;width:460px;top:470px;text-align:center"><div class="k" style="font-size:16px">${a}</div><div class="h" style="font-size:66px;margin-top:22px">${b}</div></div>`).join('')}
<div class="abs" style="left:1400px;top:300px;width:400px"><div class="k">INSCRIÇÃO GRATUITA</div><div class="h" style="font-size:88px;margin-top:16px">EMBARCA<br>CONNOSCO</div>
<div style="margin-top:30px;display:inline-block;padding:14px;border:4px solid ${L};border-radius:18px"><img src="${QR}" style="width:190px;display:block;border-radius:6px"></div></div>
<div class="abs" style="left:120px;bottom:90px"><div class="k">04 · AS PORTAS DE EMBARQUE</div></div>`,Acss,Abg)};

// ================= ESTILO B · PAINEL DE PARTIDAS (tipografia cinética) =================
const Bbg=CR;
const Bcss=`.h{font-family:Anton;color:${N};line-height:.88}.k{font:800 18px Inter;letter-spacing:6px;color:${B3}}
.tile{display:inline-flex;align-items:center;justify-content:center;background:${N};color:${CR};font-family:Anton;border-radius:6px;position:relative;margin-right:6px;box-shadow:inset 0 -3px 0 rgba(0,0,0,.35)}
.tile:after{content:'';position:absolute;left:0;right:0;top:50%;height:2px;background:rgba(0,0,0,.55)}
.grid{position:absolute;inset:0;background-image:linear-gradient(${N}14 1px,transparent 1px),linear-gradient(90deg,${N}14 1px,transparent 1px);background-size:120px 120px}`;
const tiles=(t,w=52,h=74,fs=52,cls='')=>[...t].map(c=>c===' '?`<span style="display:inline-block;width:${w*0.55}px"></span>`:`<span class="tile ${cls}" style="width:${w}px;height:${h}px;font-size:${fs}px">${c}</span>`).join('');
const B1=()=>{const rows=[['LISBOA','VR 601','09:40','EMBARQUE'],['BOSTON','VR 612','10:15','EMBARQUE'],['PARIS','VR 648','11:05','A HORAS'],['ROTERDÃO','VR 655','11:50','A HORAS'],['SÃO TOMÉ','VR 671','12:30','A HORAS']];
return base(`<div class="grid"></div>
<div class="abs" style="left:120px;top:96px;display:flex;align-items:flex-end;gap:40px"><div class="h" style="font-size:120px">PARTIDAS</div><div class="k" style="margin-bottom:22px">DEPARTURES · DÉPARTS · DESTINO: PRAIA (RAI)</div></div>
<div class="abs" style="left:120px;top:300px;width:1680px">
<div style="display:grid;grid-template-columns:640px 300px 260px 1fr;font:800 16px Inter;letter-spacing:5px;color:${B3};padding-bottom:16px;border-bottom:3px solid ${N}"><span>ORIGEM</span><span>VOO</span><span>HORA</span><span>ESTADO</span></div>
${rows.map((r,i)=>`<div style="display:grid;grid-template-columns:640px 300px 260px 1fr;align-items:center;padding:16px 0;border-bottom:1.5px solid ${N}33">
<div>${tiles(r[0],46,64,44)}</div><div>${tiles(r[1],40,64,38)}</div><div>${tiles(r[2],40,64,38)}</div>
<div>${i<2?`<span style="display:inline-block;background:${L};color:${N};font:400 46px Anton;padding:6px 18px;border-radius:6px">${r[3]}</span>`:`<span style="font:400 40px Anton;color:${N};opacity:.35">${r[3]}</span>`}</div></div>`).join('')}</div>
<div class="abs" style="left:120px;bottom:60px" ><div class="k">01 · O PAINEL DE PARTIDAS VIRA LETRA A LETRA</div></div>`,Bcss,Bbg)};
const B2=()=>base(`<div class="grid"></div>
<div class="abs" style="left:0;right:0;top:170px;text-align:center"><div class="h" style="font-size:420px;letter-spacing:-4px">C${sv(symC,'o fit','display:inline-block;height:318px;width:auto;vertical-align:0px;margin:0 8px 0 14px')}NECTA</div></div>
<div class="abs" style="left:0;right:0;top:640px;text-align:center"><span style="display:inline-block;background:${L};padding:10px 34px;border-radius:8px" class="h"><span style="font-size:150px">DIÁSPORA 2027</span></span></div>
<div class="abs" style="left:120px;bottom:60px"><div class="k">02 · MATCH CUT: A PALETA “EMBARQUE” GIRA E O “O” VIRA O SÍMBOLO</div></div>`,Bcss,Bbg);
const B3f=()=>base(`<div class="grid"></div>
<div class="abs" style="left:120px;top:120px">${tiles('04',250,360,300)}<span style="display:inline-block;width:40px"></span>${tiles('01',250,360,300)}</div>
<div class="abs" style="left:1330px;top:130px;width:480px"><div class="k">SEGUNDA-FEIRA</div><div class="h" style="font-size:150px;margin-top:14px">JAN<br><span style="color:${B3}">2027</span></div></div>
<div class="abs" style="left:120px;top:560px;right:120px;display:grid;grid-template-columns:1fr 1fr 1fr;border-top:4px solid ${N}">
${[['HORA','14H00 – 18H00'],['LOCAL','CÂMARA MUNICIPAL DA PRAIA'],['SALA','SALÃO DO MUNÍCIPE']].map(([a,b],i)=>`<div style="padding:30px 30px 0 ${i?30:0}px;${i?`border-left:2px solid ${N}33`:''}"><div class="k">${a}</div><div class="h" style="font-size:64px;margin-top:16px;line-height:1">${b}</div></div>`).join('')}</div>
<div class="abs" style="left:120px;bottom:60px"><div class="k">03 · A DATA CAI EM PALETAS GIGANTES</div></div>`,Bcss,Bbg);
const B4=()=>base(`<div class="grid"></div>
<div class="abs" style="left:120px;top:110px;width:1060px">
${[['PORTA 1','PAINEL I','DA IDEIA À CONQUISTA'],['PORTA 2','PAINEL II','DO PROJETO AO INVESTIMENTO']].map(([g,p,t])=>`<div style="border-top:4px solid ${N};padding:26px 0 38px;display:grid;grid-template-columns:220px 1fr;gap:20px">
<div><div class="k">${g}</div><div style="margin-top:12px">${tiles(p.replace('PAINEL ',''),70,96,66)}</div></div>
<div><div class="k">${p}</div><div class="h" style="font-size:96px;margin-top:10px">${t}</div></div></div>`).join('')}</div>
<div class="abs" style="left:1290px;top:110px;width:510px;height:860px;background:${N};border-radius:18px;padding:50px;color:${CR}">
<div class="k" style="color:${L}">INSCRIÇÃO GRATUITA</div><div style="font-family:Anton;font-size:108px;line-height:.9;margin-top:18px">RESERVA<br>O TEU<br><span style="color:${L}">LUGAR</span></div>
<div style="margin-top:40px;background:${CR};padding:18px;border-radius:14px;display:inline-block"><img src="${QR}" style="width:230px;display:block"></div>
<div style="font:700 20px Inter;letter-spacing:3px;margin-top:26px;opacity:.8">04.01 · 14H00 · PRAIA</div></div>
<div class="abs" style="left:120px;bottom:60px"><div class="k">04 · EMBARQUE: PAINÉIS E INSCRIÇÃO</div></div>`,Bcss,Bbg);

// ================= ESTILO C · COLAGEM DE PAPEL =================
const Cbg=`${N}`;
const torn=(seed,n=60,amp=1.4)=>{let p=[],r=seed;const rnd=()=>{r=(r*9301+49297)%233280;return r/233280};
for(let i=0;i<=n;i++)p.push(`${(i/n*100).toFixed(2)}% ${(rnd()*amp).toFixed(2)}%`);for(let i=n;i>=0;i--)p.push(`${(i/n*100).toFixed(2)}% ${(100-rnd()*amp).toFixed(2)}%`);return `polygon(${p.join(',')})`};
const Ccss=`.h{font-family:Anton;line-height:.9}.k{font:800 18px Inter;letter-spacing:6px}
.paper{position:absolute;background:${CR};box-shadow:0 18px 40px rgba(0,5,30,.45),0 3px 8px rgba(0,5,30,.35)}
.paper:before{content:'';position:absolute;inset:0;background:${noise(.22,.7)};mix-blend-mode:multiply;opacity:.9}
.duo{filter:url(#duo)}.duoL{filter:url(#duoL)}`;
const defs=`<svg width="0" height="0" style="position:absolute"><filter id="duo" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".33 .33 .33 0 0 .33 .33 .33 0 0 .33 .33 .33 0 0 0 0 0 1 0"/>
<feComponentTransfer><feFuncR type="table" tableValues="0.004 0.118 0.988"/><feFuncG type="table" tableValues="0.153 0.337 0.961"/><feFuncB type="table" tableValues="0.463 0.784 0.886"/></feComponentTransfer></filter>
<filter id="duoL" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".33 .33 .33 0 0 .33 .33 .33 0 0 .33 .33 .33 0 0 0 0 0 1 0"/>
<feComponentTransfer><feFuncR type="table" tableValues="0.004 0.925"/><feFuncG type="table" tableValues="0.153 0.98"/><feFuncB type="table" tableValues="0.463 0.302"/></feComponentTransfer></filter></svg>`;
const stampC=(x,y,rot,big,mid,ring,c=B3,sz=250)=>`<svg class="abs" style="left:${x}px;top:${y}px;transform:rotate(${rot}deg);mix-blend-mode:multiply;opacity:1" width="${sz}" height="${sz}" viewBox="-125 -125 250 250"><defs><path id="p${x}" d="M0,-92 A92,92 0 1 1 -0.1,-92"/>
<filter id="ink${x}"><feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="2" result="t"/><feColorMatrix in="t" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1.6 1.45" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter></defs>
<g filter="url(#ink${x})" fill="none" stroke="${c}"><circle r="118" stroke-width="8"/><circle r="70" stroke-width="4"/>
<text font-family="Inter" font-weight="800" font-size="19" letter-spacing="5" fill="${c}" stroke="none"><textPath href="#p${x}">${ring}</textPath></text>
<text y="-4" text-anchor="middle" font-family="Anton" font-size="40" fill="${c}" stroke="none">${big}</text>
<text y="30" text-anchor="middle" font-family="Inter" font-weight="800" font-size="18" letter-spacing="3" fill="${c}" stroke="none">${mid}</text></g></svg>`;
const C1=()=>base(`${defs}
<div class="paper" style="left:230px;top:110px;width:1460px;height:860px;border-radius:22px;transform:rotate(-2deg);background:#F6EDD6">
<div class="abs" style="left:50%;top:0;bottom:0;width:3px;background:${N}22"></div>
<div class="abs" style="left:60px;top:50px"><span class="k" style="color:${B3}">PASSAPORTE · VISTOS · VISAS</span></div></div>
${stampC(360,220,-12,'LISBOA','12·2026','SAÍDA · DEPARTURE · LIS ·')}${stampC(660,420,8,'BOSTON','11·2026','SAÍDA · DEPARTURE · BOS ·',N)}${stampC(420,600,4,'PARIS','10·2026','SAÍDA · DÉPART · CDG ·')}
${stampC(1050,240,-6,'ROTERDÃO','09·2026','SAÍDA · VERTREK · RTM ·',N)}${stampC(1290,520,14,'PRAIA','04·01·27','ENTRADA · ARRIVAL · RAI ·',B3,300)}
<div class="paper" style="left:120px;top:830px;width:1040px;height:150px;background:${L};clip-path:${torn(7)};transform:rotate(-1.5deg)"></div>
<div class="abs h" style="left:170px;top:852px;font-size:104px;color:${N};transform:rotate(-1.5deg)">TODOS OS CARIMBOS</div>
<div class="abs k" style="right:120px;bottom:50px;color:${CR}">01 · O PASSAPORTE DA DIÁSPORA</div>`,Ccss,Cbg);
const C2=()=>base(`${defs}
<div class="paper" style="left:560px;top:90px;width:800px;height:800px;border-radius:50%;background:${CR}"></div>
<div class="abs" style="left:610px;top:140px;width:700px;height:700px;border-radius:50%;overflow:hidden;box-shadow:inset 0 0 0 18px ${B3},inset 0 10px 40px rgba(0,0,0,.5)">
<img class="duo" src="${IMG('cmp-real-sunset.jpg')}" style="width:100%;height:100%;object-fit:cover;object-position:50% 60%"></div>
${stampC(1180,80,12,'PRAIA','04·01·27','ENTRADA · ARRIVAL · RAI ·',L,280).replace('mix-blend-mode:multiply','mix-blend-mode:normal')}
<div class="paper" style="left:140px;top:760px;width:760px;height:190px;background:${L};clip-path:${torn(11)};transform:rotate(2deg)"></div>
<div class="abs h" style="left:190px;top:786px;font-size:130px;color:${N};transform:rotate(2deg)">BEM-VINDO</div>
<div class="paper" style="left:1120px;top:820px;width:640px;height:120px;clip-path:${torn(3)};transform:rotate(-2deg)"></div>
<div class="abs k" style="left:1160px;top:860px;color:${N};font-size:22px;transform:rotate(-2deg)">PAÇOS DO CONCELHO · PLATEAU</div>
<div class="abs k" style="left:120px;top:60px;color:${CR}">02 · MATCH CUT: O CARIMBO “PRAIA” ABRE-SE NUMA JANELA DO AVIÃO</div>`,Ccss,Cbg);
const C3=()=>base(`${defs}
<div class="paper" style="left:250px;top:150px;width:1420px;height:720px;border-radius:30px;transform:rotate(-3deg);overflow:hidden">
<div class="abs" style="right:0;top:0;bottom:0;width:430px;background:${L}"></div>
<div class="abs" style="right:430px;top:0;bottom:0;border-left:5px dashed ${N}55"></div>
<div class="abs" style="left:70px;top:60px">${sv(symC,'s','width:190px;height:auto')}</div>
<div class="abs" style="left:70px;top:240px"><div class="k" style="color:${B3}">CARTÃO DE EMBARQUE · CONECTA DIÁSPORA 2027</div>
<div class="h" style="font-size:150px;color:${N};margin-top:18px">PRAIA · 04 JAN</div>
<div style="display:flex;gap:60px;margin-top:30px">${[['HORA','14H00'],['PORTA','SALÃO DO MUNÍCIPE'],['LOCAL','CÂMARA MUNICIPAL']].map(([a,b])=>`<div><div class="k" style="color:${B3};font-size:15px">${a}</div><div style="font:800 32px Inter;color:${N};margin-top:8px">${b}</div></div>`).join('')}</div></div>
<div class="abs" style="right:70px;top:90px;width:290px;text-align:center"><div class="h" style="font-size:70px;color:${N}">ADMITIDO</div><img src="${QR}" style="width:230px;margin-top:30px;background:#fff;padding:12px;border-radius:12px"></div></div>
${stampC(1170,640,-16,'PRAIA','04·01·27','CHECK-IN · CONECTA DIÁSPORA ·',B3,250)}
<div class="abs k" style="left:120px;bottom:50px;color:${CR}">03 · O BILHETE CHEGA RECORTADO, COM CARIMBO</div>`,Ccss,Cbg);
const C4=()=>{const ppl=[['painel1/ariana.png','ARIANA'],['painel1/alzira.png','ALZIRA'],['painel1/dilma.png','DILMA'],['painel1/antonio.png','ANTÓNIO']];
return base(`${defs}
${ppl.map(([f,n],i)=>{const x=150+i*330,rot=[-4,3,-2,4][i];return `<div class="paper" style="left:${x}px;top:270px;width:300px;height:360px;border-radius:14px;transform:rotate(${rot}deg);overflow:hidden;background:${[SKY,L,SKY,L][i]}">
<img class="duo" src="${IMG(f)}" style="position:absolute;left:-14%;top:-4%;width:128%;height:auto"></div>
<div class="paper" style="left:${x+30}px;top:600px;width:240px;height:64px;clip-path:${torn(i*5+2,30,6)};transform:rotate(${-rot}deg)"></div><div class="abs k" style="left:${x+30}px;width:240px;text-align:center;top:622px;color:${N};transform:rotate(${-rot}deg)">${n}</div>`}).join('')}
<div class="abs" style="left:150px;top:80px"><div class="k" style="color:${L}">PAINEL I</div><div class="h" style="font-size:96px;color:${CR};margin-top:10px">DA IDEIA À CONQUISTA</div><div class="k" style="color:${SKY};margin-top:14px;font-size:16px">MODERAÇÃO · ANA MILEIDA LEAL</div></div>
<div class="paper" style="left:1530px;top:240px;width:260px;height:330px;border-radius:16px;transform:rotate(5deg);padding:24px;text-align:center"><img src="${QR}" style="width:210px;position:relative"><div class="k" style="color:${N};margin-top:16px;position:relative">INSCREVE-TE</div></div>
<div class="paper" style="left:150px;top:730px;width:1240px;height:190px;background:${L};clip-path:${torn(19)};transform:rotate(-1deg)"></div>
<div class="abs" style="left:200px;top:752px;transform:rotate(-1deg)"><div class="k" style="color:${B3}">PAINEL II</div><div class="h" style="font-size:78px;color:${N};margin-top:8px">DO PROJETO AO INVESTIMENTO</div></div>
<div class="abs k" style="right:120px;bottom:50px;color:${CR}">04 · OS ORADORES EM RECORTE</div>`,Ccss,Cbg)};

// ---------- render ----------
module.exports={base,q,penG,pen,cities,P0,Acss,Abg,symD,symC,sv,QR,noise,W,H,N,L,CR,B3,SKY};
if(require.main===module)(async()=>{const {chromium}=require('playwright');const b=await chromium.launch();const p=await b.newPage({viewport:{width:W,height:H}});
const out={A:[A1,A2,A3,A4],B:[B1,B2,B3f,B4],C:[C1,C2,C3,C4]};
for(const [k,fs_] of Object.entries(out)){for(let i=0;i<4;i++){const f=path.join(__dirname,`${k}${i+1}.html`);fs.writeFileSync(f,fs_[i]());await p.goto('file://'+f);await p.waitForTimeout(500);await p.screenshot({path:path.join(__dirname,`${k}${i+1}.png`)});}}
await b.close();console.log('ok')})();
