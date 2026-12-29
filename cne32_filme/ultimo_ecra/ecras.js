const {chromium}=require('playwright'),fs=require('fs');const P='../cne32/im/',N='../n/ph/';
const W=1920,H=1080;let sd=7;const rn=()=>(sd=sd*16807%2147483647)/2147483647-.5;
// rasgão: linha irregular entre dois pontos
const rip=(x0,y0,x1,y1,a=7)=>{const n=Math.hypot(x1-x0,y1-y0)/9|0,o=[];let v=0;for(let i=0;i<=n;i++){v=v*.8+rn()*a;const k=i/n;o.push([(x0+(x1-x0)*k+v*(y1-y0)/Math.hypot(x1-x0,y1-y0)).toFixed(1),(y0+(y1-y0)*k-v*(x1-x0)/Math.hypot(x1-x0,y1-y0)).toFixed(1)])}return o};
const S=a=>a.map(q=>q.join(',')).join(' ');
const im=(f,x,y,w,h,fx=.5,fy=.5,z=1,ex='')=>{const iw=1920,ih=1280,e=Math.max(w/iw,h/ih)*z,X=Math.min(x,Math.max(x+w-iw*e,x+w/2-fx*iw*e)),Y=Math.min(y,Math.max(y+h-ih*e,y+h/2-fy*ih*e));return`<image href="${f}" x="${X}" y="${Y}" width="${iw*e}" height="${ih*e}" preserveAspectRatio="xMidYMid slice" ${ex}/>`};
const un=(x,y,w)=>{let d='';for(let i=0;i<=60;i++){const u=i/60;d+=(i?'L':'M')+(x+w*u).toFixed(1)+' '+(y-6*u+Math.sin(u*9)*1.6+Math.sin(u*23)*.8).toFixed(1)}return`<path d="${d}" stroke="#c8141f" stroke-width="7" fill="none" stroke-linecap="round"/>`};
const t=(s,x,y,z,f='NN',c='#17171c',m='')=>`<text x="${x}" y="${y}" font-family="${f}" font-size="${z}" fill="${c}" ${m}>${s}</text>`;
const lg=(x,y,h)=>`<image href="../cne32/im/s13205.png" x="${x}" y="${y}" width="${h*1929/2560}" height="${h}"/>`;
const bg=`<image href="fundo.png" width="1920" height="1080"/>`,sh='filter="url(#so)"';
const D={};
{// A: o "!" gigante cheio de fotografias, como o 32
 const G=[['leg26_5X4A4874',.74,.50,1.75,0,0],['merc_5X4A7708',.46,.32,1.5,0,1],['leg26_5X4A4839',.57,.42,1.6,1,0],['cermi_5X4A5744',.79,.52,1.6,1,1],['merc_5X4A7788',.64,.40,1.5,2,0],['assoc_5X4A6119',.16,.50,1.4,2,1]];
 const X=1165,Y=70,cw=192,ch=188,k=.13;let g='',cl='';const sl=y=>(640-y)*k;
 G.forEach(([f,a,b,z,r,q],i)=>{const x0=X+q*cw,y0=Y+r*ch,x1=x0+cw-5,y1=y0+ch-5;cl+=`<clipPath id="a${i}"><polygon points="${(q?x0:x0-90)+sl(y0)},${y0} ${(q?x1+90:x1)+sl(y0)},${y0} ${(q?x1+90:x1)+sl(y1)},${y1} ${(q?x0:x0-90)+sl(y1)},${y1}"/></clipPath>`;g+=`<g clip-path="url(#a${i})">${im(P+f+'.jpg',x0+sl(y0)-26,y0,cw+52,ch,a,b,z)}</g>`});
 const c=X+cw-2,bar=`M${c-190+sl(70)} 82 Q${c-192+sl(70)} 70 ${c-178+sl(70)} 70 H${c+178+sl(70)} Q${c+192+sl(70)} 70 ${c+189+sl(70)} 84 L${c+118+sl(630)} 618 Q${c+116+sl(630)} 630 ${c+104+sl(630)} 630 H${c-104+sl(630)} Q${c-116+sl(630)} 630 ${c-117+sl(630)} 618 Z`,dot=`<circle cx="${c-22}" cy="795" r="128"/>`;
 const sp=(a)=>`<g ${a}><path d="${bar}"/>${dot}</g>`;
 D.A=`<defs>${cl}<clipPath id="ex"><path d="${bar}"/></clipPath><clipPath id="pt">${dot}</clipPath></defs>${bg}<g ${sh}>${sp('fill="#fbfaf5" stroke="#fbfaf5" stroke-width="16" stroke-linejoin="round"')}</g><g clip-path="url(#ex)">${g}</g><g clip-path="url(#pt)">${im(P+'leg26_5X4A4990.jpg',c-155,662,266,266,.31,.22,1.75)}</g>
 ${t('A democracia constrói-se',135,240,84)}${t('com a participação de todos.',135,338,84,'NI')}${t('Participe',122,610,258,'NI','#c8141f')}${lg(135,715,215)}`}
{// B
 const e=rip(1010,-20,860,1100,9),e2=e.map(([x,y],i)=>[+x+13+Math.sin(i*.7)*4+rn()*7,y]);
 D.B=`<defs><clipPath id="b"><polygon points="-20,-20 ${S(e)} -20,1100"/></clipPath></defs><image href="plate.png" width="1920" height="1080"/><polygon points="-20,-20 ${S(e2)} -20,1100" fill="#fbfaf5" ${sh}/><g clip-path="url(#b)">${im(P+'leg26_5X4A4990.jpg',0,0,1020,1080,.40,.5,1.02)}</g>${t('A democracia',1075,215,84)}${t('constrói-se com',1075,312,84)}${t('a participação',1075,409,84,'NI')}${t('de todos.',1075,506,84,'NI')}${t('Participe!',1068,668,150,'NI','#c8141f')}${un(1075,732,560)}${lg(1075,800,215)}`}
{// C
 const cx=1330,cy=300,w=250,h=w*.577,z=290,l='stroke="#fff" stroke-width="9" stroke-linejoin="round" stroke-linecap="round" fill="none"';
 const top=`${cx},${cy-h} ${cx+w},${cy} ${cx},${cy+h} ${cx-w},${cy}`;
 D.C=`<defs><radialGradient id="az" cx=".62" cy=".35" r=".95"><stop offset="0" stop-color="#2264ab"/><stop offset=".6" stop-color="#174b86"/><stop offset="1" stop-color="#0f335f"/></radialGradient><clipPath id="cc"><polygon points="${cx-400},-300 ${cx+400},-300 ${cx+400},${cy-24+.577*0-0} ${cx+74},${cy-40} ${cx-74},${cy+45} ${cx-400},${cy+45}"/></clipPath></defs><rect width="1920" height="1080" fill="url(#az)"/><image href="plate.png" width="1920" height="1080" opacity=".16" style="mix-blend-mode:multiply"/>
 <polygon points="${top}" fill="#c8141f"/><polygon points="${cx-w},${cy} ${cx},${cy+h} ${cx},${cy+h+z} ${cx-w},${cy+z}" fill="#fff" opacity=".10"/><polygon points="${cx+w},${cy} ${cx},${cy+h} ${cx},${cy+h+z} ${cx+w},${cy+z}" fill="#000" opacity=".12"/>
 <path d="M${cx-w} ${cy}L${cx} ${cy-h}L${cx+w} ${cy}L${cx} ${cy+h}ZM${cx-w} ${cy}V${cy+z}L${cx} ${cy+h+z}L${cx+w} ${cy+z}V${cy}M${cx} ${cy+h}V${cy+h+z}" ${l}/>
 <path d="M${cx-100} ${cy+58}L${cx+100} ${cy-58}" stroke="#4d060b" stroke-width="15" stroke-linecap="round"/>
 <g ${sh}><polygon points="${cx-82},${cy+47} ${cx-82},${cy-133} ${cx+82},${cy-228} ${cx+82},${cy-48}" fill="#fbfaf5"/></g><g stroke="#1b5596" stroke-width="11" stroke-linecap="round"><path d="M${cx-38} ${cy-108}L${cx+38} ${cy-72}M${cx+36} ${cy-150}L${cx-36} ${cy-28}"/></g>
 ${t('A democracia',135,300,92,'NN','#fff')}${t('constrói-se com',135,406,92,'NN','#fff')}${t('a participação de todos.',135,512,92,'NI','#fff')}${t('Participe!',128,730,190,'NI','#fff')}${un(140,800,700).replace('#c8141f','#f0424b')}<image href="lb.png" x="135" y="868" height="120" width="400" preserveAspectRatio="xMinYMid meet"/>`}
{// D
 const F=[['leg26_5X4A4839',.45,.42,1.35],['merc_5X4A7788',.60,.45,1.15],['leg26_5X4A4990',.30,.35,1.2],['cermi_5X4A5744',.84,.45,1.25],['assoc_5X4A6119',.20,.42,1.25]];
 const h=548,sk=h*.36,cw=424;let g='',c='';F.forEach((q,i)=>{const a=-200+i*(cw+0),b=a+cw-10;c+=`<clipPath id="d${i}"><polygon points="${i?a+sk:-50},-5 ${i==4?1970:b+sk},-5 ${i==4?1970:b},${h+60} ${i?a:-50},${h+60}"/></clipPath>`;g+=`<g clip-path="url(#d${i})">${im(P+q[0]+'.jpg',a,0,cw+sk,h+40,q[1],q[2],q[3])}</g>`});
 const e=rip(-20,h+22,1940,h-26,8),e2=e.map(([x,y],i)=>[x,+y+12+Math.sin(i*.6)*4+rn()*6]);
 D.D=`<defs>${c}<clipPath id="dd"><polygon points="-20,-20 1940,-20 ${S([...e].reverse())}"/></clipPath></defs>${bg}<polygon points="-20,-20 1940,-20 ${S([...e2].reverse())}" fill="#fbfaf5" ${sh}/><g clip-path="url(#dd)"><rect width="1920" height="700" fill="#fbfaf5"/>${g}</g>${t('A democracia constrói-se',135,682,62)}${t('com a participação de todos.',135,754,62,'NI')}${t('Participe!',128,884,140,'NI','#c8141f')}${un(135,937,520)}${lg(1240,655,255)}`}
(async()=>{const css=`@font-face{font-family:NN;src:url(../cy/newsreader-latin-300-normal.ttf)}@font-face{font-family:NI;src:url(../cy/newsreader-latin-300-italic.ttf)}@font-face{font-family:Mo;src:url(../st/f/montserrat-latin-wght-normal.woff2);font-weight:100 900}body{margin:0}`;
 const b=await chromium.launch(),L=process.argv[2]||'ABCD';await Promise.all([...L].map(async k=>{const f=`${__dirname}/t${k}.html`;fs.writeFileSync(f,`<meta charset=utf-8><style>${css}</style><svg width=1920 height=1080 viewBox="0 0 1920 1080" style="display:block"><defs><filter id="so" x="-10%" y="-10%" width="125%" height="130%"><feDropShadow dx="12" dy="16" stdDeviation="14" flood-color="#121022" flood-opacity=".34"/></filter></defs>${D[k]}</svg>`);const p=await b.newPage({viewport:{width:1920,height:1080}});p.on('requestfailed',r=>console.log('falta',r.url()));await p.goto('file://'+f);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);await p.screenshot({path:`${__dirname}/v${k}.png`})}));await b.close()})()
