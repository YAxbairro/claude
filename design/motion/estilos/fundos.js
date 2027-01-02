// Variações de fundo para o estilo A (linha contínua), aplicadas ao mesmo quadro
const fs=require('fs'),path=require('path');
const G=require('./gerar.js');const {base,q,penG,cities,P0,Acss,Abg,symD,sv,noise,W,H,N,L,CR,B3,SKY}=G;
const content=()=>{let g='';for(const [n,p] of cities){g+=`<path d="${q(p,P0,n==='BOSTON'?.28:-.25)}" fill="none" stroke="${SKY}" stroke-width="2.5" stroke-dasharray="3 14" stroke-linecap="round" opacity=".7"/>
<circle cx="${p[0]}" cy="${p[1]}" r="7" fill="${CR}"/><text class="city" x="${p[0]+18}" y="${p[1]+7}">${n}</text>`}
return `<svg class="abs" width="${W}" height="${H}">${g}<path d="${q(cities[0][1],P0,.28)}" data-len="760" data-pen="pp" fill="none" stroke="${L}" stroke-width="7" stroke-linecap="round"/>${penG('pp')}
<circle cx="${P0[0]}" cy="${P0[1]}" r="16" fill="none" stroke="${L}" stroke-width="3" opacity=".6"/><circle cx="${P0[0]}" cy="${P0[1]}" r="9" fill="${L}"/>
<text x="${P0[0]+26}" y="${P0[1]+8}" style="font:800 22px Inter;letter-spacing:6px;fill:${L}">PRAIA</text></svg>
<div class="abs" style="left:120px;bottom:120px"><div class="k">01 · PARTIDA</div><div class="h" style="font-size:150px;margin-top:18px">DE ONDE<br>ESTIVERES.</div></div>`};
// ---- camadas de fundo ----
const svgL=inner=>`<svg class="abs" width="${W}" height="${H}" style="left:0;top:0">${inner}</svg>`;
const F={};
F['1 · Carta de navegação']=()=>{let g='';for(let x=0;x<=W;x+=120)g+=`<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="${SKY}" stroke-width="1" opacity=".16"/>`;for(let y=0;y<=H;y+=120)g+=`<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${SKY}" stroke-width="1" opacity=".16"/>`;
for(let x=0;x<=W;x+=24)g+=`<line x1="${x}" y1="0" x2="${x}" y2="${x%120?8:18}" stroke="${SKY}" stroke-width="1.5" opacity=".45"/><line x1="${x}" y1="${H}" x2="${x}" y2="${H-(x%120?8:18)}" stroke="${SKY}" stroke-width="1.5" opacity=".45"/>`;
for(let y=0;y<=H;y+=24)g+=`<line x1="0" y1="${y}" x2="${y%120?8:18}" y2="${y}" stroke="${SKY}" stroke-width="1.5" opacity=".45"/><line x1="${W}" y1="${y}" x2="${W-(y%120?8:18)}" y2="${y}" stroke="${SKY}" stroke-width="1.5" opacity=".45"/>`;
g+=`<text x="1780" y="1040" style="font:700 14px Inter;letter-spacing:3px;fill:${SKY};opacity:.6" text-anchor="end">14°55′N · 23°30′W</text>`;return svgL(g)};
F['2 · Guilloché de bilhete']=()=>{let g='';for(let i=0;i<26;i++){let p=[];for(let x=-20;x<=W+20;x+=12)p.push(`${x},${(120+i*34+26*Math.sin(x/140+i*.42)+10*Math.sin(x/37+i)).toFixed(1)}`);g+=`<polyline points="${p.join(' ')}" fill="none" stroke="${SKY}" stroke-width="1.4" opacity=".17"/>`}return svgL(g)};
F['3 · Rotas fantasma']=()=>{let g='',r=7;const rnd=()=>{r=(r*9301+49297)%233280;return r/233280};for(let i=0;i<34;i++){const a=[rnd()*W,rnd()*H],b=[rnd()*W,rnd()*H];g+=`<path d="${q(a,b,(rnd()-.5)*.8)}" fill="none" stroke="${SKY}" stroke-width="1.4" stroke-dasharray="2 10" stroke-linecap="round" opacity=".3"/>`;if(i%3==0)g+=`<circle cx="${b[0]}" cy="${b[1]}" r="3" fill="${SKY}" opacity=".4"/>`}return svgL(g)};
F['4 · Radar / anéis GPS']=()=>{let g='';for(let rr=90;rr<1500;rr+=90)g+=`<circle cx="${P0[0]}" cy="${P0[1]}" r="${rr}" fill="none" stroke="${SKY}" stroke-width="${rr%270?1:1.6}" opacity="${rr%270?.08:.14}"/>`;
for(let a=0;a<360;a+=15){const t=a*Math.PI/180;g+=`<line x1="${P0[0]+Math.cos(t)*90}" y1="${P0[1]+Math.sin(t)*90}" x2="${P0[0]+Math.cos(t)*1600}" y2="${P0[1]+Math.sin(t)*1600}" stroke="${SKY}" stroke-width="1" opacity="${a%45?.04:.09}"/>`}return svgL(g)};
F['5 · Símbolo gigante (marca-d’água)']=()=>`<div class="abs" style="right:-380px;top:-260px;width:1500px;opacity:.07">${sv(symD.replace(/fill="#[0-9A-Fa-f]+"/g,`fill="${SKY}"`),'','width:100%;height:auto')}</div>`;
F['6 · Tipografia de fundo']=()=>`<div class="abs" style="left:-30px;top:-40px;font:400 470px/0.86 Anton;color:transparent;-webkit-text-stroke:2px ${SKY};opacity:.16;white-space:nowrap;letter-spacing:6px">PRAIA<br>04·01·27</div>`;
F['7 · Pontos (meio-tom de luz)']=()=>{let g='';for(let y=20;y<H;y+=26)for(let x=20;x<W;x+=26){const d=Math.hypot(x-1350,y-250)/1300;const r=Math.max(0,2.6*(1-d));if(r>.3)g+=`<circle cx="${x}" cy="${y}" r="${r.toFixed(2)}" fill="${SKY}" opacity=".38"/>`}return svgL(g)};
F['8 · Detalhes de bilhete (HUD)']=()=>{let bars='';let x=0;const ws=[3,1,2,1,4,1,1,3,2,1,1,2,3,1,2,4,1,1,2,1,3,1,2,2,1,4,1,2,1,3];for(const [i,w] of ws.entries()){if(i%2==0)bars+=`<rect x="${x}" y="0" width="${w*2}" height="60" fill="${SKY}"/>`;x+=w*2+2}
return `<svg class="abs" style="right:120px;top:90px;opacity:.35" width="${x}" height="60">${bars}</svg>
<div class="abs" style="right:120px;top:166px;font:700 18px Inter;letter-spacing:4px;color:${SKY};opacity:.85;text-align:right">VR 601 · GATE 04 · SEAT 01A<br>CONECTA-DIASPORA-2027</div>
<div class="abs" style="left:120px;top:90px;font:700 18px Inter;letter-spacing:4px;color:${SKY};opacity:.85">14°55′N 23°30′W<br>PRAIA · RAI · 04.01.27</div>
<div class="abs" style="left:0;right:0;top:50%;border-top:2px dashed ${SKY};opacity:.12"></div>
<div class="abs" style="left:50%;top:0;bottom:0;border-left:2px dashed ${SKY};opacity:.12"></div>
<svg class="abs" width="${W}" height="${H}" style="opacity:.5">${[[90,70],[W-90,70],[90,H-70],[W-90,H-70]].map(([cx,cy])=>`<path d="M${cx-24},${cy} H${cx+24} M${cx},${cy-24} V${cy+24}" stroke="${SKY}" stroke-width="1.5"/>`).join('')}</svg>`};
F['9 · Combinação (1 + 3 + 8)']=()=>F['1 · Carta de navegação']()+F['3 · Rotas fantasma']()+F['8 · Detalhes de bilhete (HUD)']();
(async()=>{const {chromium}=require('playwright');const b=await chromium.launch();const p=await b.newPage({viewport:{width:W,height:H}});const out=[];
for(const [k,f] of Object.entries(F)){const html=base(f()+content(),Acss,Abg);const fn=path.join(__dirname,'fundo-tmp.html');fs.writeFileSync(fn,html);await p.goto('file://'+fn);await p.waitForTimeout(400);const o=path.join(__dirname,`fundo-${k.split(' ')[0]}.png`);await p.screenshot({path:o});out.push([k,o]);}
await b.close();fs.writeFileSync(path.join(__dirname,'fundos.json'),JSON.stringify(out));console.log('ok')})();
