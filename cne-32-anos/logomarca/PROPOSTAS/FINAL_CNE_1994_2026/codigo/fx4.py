import re,json
D='out/';B='#154C8F';RD='#E20613';GO='#D4A62A';K='#111111'
vb=json.load(open('vb_P1_P2_P3_P4.json'))
def inner(s):return re.sub(r'^.*?<svg[^>]*>','',s,flags=re.S).rsplit('</svg>',1)[0]
def logo(p,k,vbo=None):
  body=inner(open(D+f'Proposta_0{p}/CNE32_P{p}_{k}_transparente.svg').read())
  return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vbo or vb[f"P{p}_{k}"]}" preserveAspectRatio="xMidYMid meet">{body}</svg>'
L1='de compromisso com a integridade eleitoral e a democracia';L2='de independência ao serviço da democracia'
A=[(1,'A Urna','O 3 e o 2 formam uma urna. O X vermelho é o voto que entra.','Linha do tempo','“CNE” sobre ANOS e as datas nas pontas da barra.'),
   (2,'A Ligação','Uma faixa vermelha liga o 3 ao 2 e forma o X do voto.','Selo','O 32 dentro de um selo com o nome da CNE e 1994 – 2026.'),
   (3,'A Assinatura','O 32 escrito à mão, como uma assinatura da CNE.','Faixa','Uma faixa na base com “CNE · 1994 – 2026”.'),
   (4,'O Boletim','O boletim é o espaço entre o 3 e o 2, com o X do voto.','Assinatura CNE','Linha dourada e “CNE 1994 – 2026” por baixo do lema.')]
def foot(n,dk=False):return f'<div class="foot{" dk" if dk else ""}"><span>CNE · 32 Anos · Logomarca comemorativa</span><span>{n:02d}</span></div>'
pg=[]
pg.append(f'''<section class="cover"><div class="ghost">32</div><div class="c-top"><span>Comissão Nacional de Eleições</span><span>Cabo Verde</span></div>
<div class="c-main"><div class="c-k">Logomarca comemorativa</div><div class="c-t">32 Anos</div><div class="c-bar"></div><div class="c-l">CNE · 1994 – 2026</div></div>
<div class="c-logos">{''.join(f'<div>{logo(p,"simbolo_negativo")}</div>' for p in (1,2,3,4))}</div>
<div class="c-bot"><span>Proposta para apreciação</span><span>Dezembro 2026</span></div></section>''')
pg.append(f'''<section class="base"><div class="bl"><div class="k w">O que leva o logótipo</div><h1 class="w">Logótipo + Lema + Sigla</h1>
<p>Cada proposta junta o símbolo do 32, um dos dois lemas e a sigla CNE com o período 1994 – 2026.</p></div>
<div class="br"><div class="it"><b>Lema 1</b><span>32 anos {L1}</span></div><div class="it"><b>Lema 2</b><span>32 anos {L2}</span></div>
<div class="it"><b>Sigla</b><span>CNE · 1994 – 2026</span></div>
<div class="tip"><b>Podem ser misturadas.</b> Cada proposta mostra uma forma diferente de integrar a sigla (linha do tempo, selo, faixa, assinatura). Qualquer logótipo pode usar qualquer uma.</div></div>{foot(2,True)}</section>''')
n=3
for p,name,idea,form,fd in A:
  t=[('lema2_positivo','#fff','Lema 2'),('lema1_negativo',B,'Negativa'),('lema1_mono_azul','#fff','Azul'),('lema1_preto','#fff','Preto'),('lema1_branco',K,'Branco')]
  tiles=''.join(f'<div class="tl"><div class="tb" style="background:{bg}">{logo(p,k)}</div><span>{lb}</span></div>' for k,bg,lb in t)
  pg.append(f'''<section class="hero"><div class="hl"><div class="big">{logo(p,'lema1_positivo')}</div><div class="tiles">{tiles}</div></div>
<div class="hs"><div class="num">0{p}</div><div class="k w">Proposta 0{p}</div><h2>{name}</h2><p class="idea">{idea}</p>
<div class="frm"><small>Sigla CNE</small><b>{form}</b><span>{fd}</span></div></div>{foot(n,True)}</section>''');n+=1
apps=''.join(f'''<div class="ap"><div class="post"><div class="post-l">{logo(p,'lema1_negativo','-1225 -1225 2450 2450' if p==2 else None)}</div></div>
<div class="badge-w"><div class="lan"></div><div class="badge"><div class="bd-l">{logo(p,'simbolo_positivo')}</div><div class="bd-n">Nome Apelido</div><div class="bd-r">Convidado</div><div class="bd-f">CNE · 1994 – 2026</div></div></div><span>0{p} · {name}</span></div>''' for p,name,*_ in A)
pg.append(f'''<section class="pg"><div class="k">Aplicações</div><h1>Redes sociais e credencial</h1><div class="aps">{apps}</div>{foot(n)}</section>''');n+=1
cards=''.join(f'<div class="card"><div class="cl">{logo(p,"lema1_positivo")}</div><div class="cn"><b>0{p} · {name}</b><span>Sigla: {form}</span></div></div>' for p,name,_,form,_ in A)
pg.append(f'''<section class="pg"><div class="k">Resumo</div><h1>As quatro propostas</h1><div class="cards">{cards}</div>
<p class="note">Escolher o logótipo e, se preferirem, a forma da sigla de outra proposta. Ex.: o logótipo 01 com o selo da 02.</p>{foot(n)}</section>''')
css=f'''@page{{size:297mm 210mm;margin:0}}*{{box-sizing:border-box;margin:0}}body{{font-family:M,sans-serif;color:#1d2a3a}}
@font-face{{font-family:M;src:url(file:///root/.fonts/Montserrat.ttf)}}
section{{width:297mm;height:210mm;position:relative;overflow:hidden;page-break-after:always}}svg{{display:block;width:100%;height:100%}}
.k{{color:{RD};font-size:8.5pt;letter-spacing:.24em;text-transform:uppercase;font-weight:700}}.k.w{{color:#fff;opacity:.75}}
h1{{color:{B};font-size:22pt;font-weight:700;margin:2.5mm 0 7mm}}h1.w{{color:#fff}}p{{font-size:10.5pt;line-height:1.6}}
.foot{{position:absolute;left:20mm;right:20mm;bottom:8mm;display:flex;justify-content:space-between;font-size:7.5pt;color:#9aa5b4;letter-spacing:.12em;text-transform:uppercase}}
.cover{{background:{B};color:#fff;padding:18mm 20mm}}.ghost{{position:absolute;right:-10mm;top:-30mm;font-size:330pt;font-weight:800;color:rgba(255,255,255,.05);line-height:1}}
.c-top,.c-bot{{display:flex;justify-content:space-between;font-size:8pt;letter-spacing:.2em;text-transform:uppercase;opacity:.7}}.c-bot{{position:absolute;left:20mm;right:20mm;bottom:14mm}}
.c-main{{margin-top:20mm}}.c-k{{font-size:10pt;letter-spacing:.3em;text-transform:uppercase;color:#E8C04A;font-weight:700}}.c-t{{font-size:58pt;font-weight:800;line-height:1.05;margin-top:3mm}}
.c-bar{{width:24mm;height:4px;background:{GO};margin:7mm 0}}.c-l{{font-size:15pt;font-weight:600;opacity:.9}}
.c-logos{{position:absolute;left:20mm;right:20mm;bottom:30mm;height:34mm;display:grid;grid-template-columns:repeat(4,1fr);gap:10mm}}
.base{{display:grid;grid-template-columns:42% 58%}}.bl{{background:{B};color:#fff;padding:26mm 16mm}}.bl p{{opacity:.9}}
.br{{padding:24mm 18mm;display:flex;flex-direction:column;gap:5mm}}.it{{border-top:1px solid #dfe5ee;padding-top:4mm;display:grid;grid-template-columns:22mm 1fr}}
.it b{{color:{RD};font-size:9pt;letter-spacing:.14em;text-transform:uppercase}}.it span{{color:{B};font-size:13pt;font-weight:600;line-height:1.4}}
.tip{{margin-top:4mm;background:#F3F6FA;border-left:3px solid {GO};padding:5mm 6mm;font-size:10pt;line-height:1.6}}.tip b{{color:{B}}}
.hero{{display:grid;grid-template-columns:70% 30%}}.hl{{padding:14mm 12mm 17mm 14mm;display:flex;flex-direction:column;gap:6mm}}
.big{{flex:1 1 0;min-height:0;position:relative}}.big svg{{position:absolute;inset:0}}
.tiles{{height:34mm;display:grid;grid-template-columns:repeat(5,1fr);gap:3mm}}.tl{{display:flex;flex-direction:column;min-height:0}}
.tb{{flex:1;min-height:0;border:1px solid #e3e8f0;border-radius:1.5mm;position:relative}}.tb svg{{position:absolute;left:2mm;top:2mm;width:calc(100% - 4mm);height:calc(100% - 4mm)}}
.tl span{{font-size:6.5pt;letter-spacing:.16em;text-transform:uppercase;color:#7a8799;margin-top:1.5mm}}
.hs{{background:{B};color:#fff;padding:22mm 12mm;position:relative}}.num{{position:absolute;right:6mm;top:4mm;font-size:100pt;font-weight:800;color:rgba(255,255,255,.08);line-height:1}}
.hs h2{{font-size:24pt;font-weight:700;margin:3mm 0 7mm}}.idea{{font-size:11pt;line-height:1.5;opacity:.92}}
.frm{{margin-top:9mm;border-left:3px solid {GO};padding-left:4mm;display:flex;flex-direction:column;gap:1mm}}.frm small{{font-size:7.5pt;letter-spacing:.2em;text-transform:uppercase;color:#E8C04A;font-weight:700}}
.frm b{{font-size:14pt}}.frm span{{font-size:9.5pt;line-height:1.5;opacity:.85}}
.hero .foot{{left:auto;right:12mm;width:calc(30% - 24mm);color:rgba(255,255,255,.55)}}.foot.dk span:first-child{{display:none}}
.pg{{padding:16mm 20mm}}.aps{{display:grid;grid-template-columns:repeat(4,1fr);gap:6mm}}.ap{{display:flex;flex-direction:column;align-items:center;gap:5mm}}
.ap>span{{font-size:7.5pt;letter-spacing:.14em;text-transform:uppercase;color:#7a8799}}
.post{{width:54mm;height:54mm;background:{B};border-radius:2mm;padding:6mm 5mm;box-shadow:0 2mm 5mm rgba(21,76,143,.25)}}.post-l{{height:100%}}
.badge-w{{display:flex;flex-direction:column;align-items:center}}.lan{{width:7mm;height:10mm;background:{B};border-radius:0 0 1mm 1mm}}
.badge{{width:40mm;height:56mm;background:#fff;border-radius:2.5mm;box-shadow:0 1.5mm 5mm rgba(0,0,0,.18);display:flex;flex-direction:column;align-items:center;overflow:hidden;padding-top:6mm}}
.bd-l{{width:28mm;height:20mm}}.bd-n{{margin-top:5mm;font-weight:700;color:{B};font-size:10pt}}.bd-r{{font-size:7pt;color:{RD};letter-spacing:.18em;text-transform:uppercase;margin-top:1mm}}
.bd-f{{margin-top:auto;width:100%;background:{B};color:#fff;text-align:center;font-size:6.5pt;font-weight:700;letter-spacing:.14em;padding:2.5mm 0}}
.cards{{display:grid;grid-template-columns:1fr 1fr;gap:6mm}}.card{{border:1px solid #e1e6ee;border-radius:3mm;padding:5mm;height:58mm;display:flex;flex-direction:column}}
.cl{{flex:1;min-height:0}}.cn{{display:flex;justify-content:space-between;margin-top:2mm;font-size:9.5pt}}.cn b{{color:{B}}}.cn span{{color:#7a8799}}.note{{margin-top:6mm;color:#556;font-size:10pt}}
'''
open('fx4.html','w').write(f'<html><head><meta charset="utf-8"><style>{css}</style></head><body>{"".join(pg)}</body></html>')
