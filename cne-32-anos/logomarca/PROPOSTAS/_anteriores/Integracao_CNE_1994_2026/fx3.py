import re,json
D='/home/user/claude/cne-32-anos/logomarca/PROPOSTAS/Integracao_CNE_1994_2026/'
B='#154C8F';RD='#E20613'
vb=json.load(open('vb.json'))
def inner(s):return re.sub(r'^.*?<svg[^>]*>','',s,flags=re.S).rsplit('</svg>',1)[0]
def logo(p,lk='lema1',neg=''):
  k=f'{p}_{lk}{neg}';body=inner(open(D+f'CNE32_{p}_CNE_{lk}{neg}_transparente.svg').read())
  return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb[k]}" preserveAspectRatio="xMidYMid meet">{body}</svg>'
A=[('P1','01','A Urna','Linha do tempo','“CNE” sobre ANOS e as datas nas pontas da barra: 1994 em baixo, 2026 em cima.'),
   ('P2','02','A Ligação','Assinatura CNE','Por baixo do lema, uma linha dourada e “CNE 1994 – 2026”.'),
   ('P3','03','A Assinatura','Selo','O 32 dentro de um selo comemorativo com o nome da CNE e o período 1994 – 2026.'),
   ('P4','04','O Boletim','Faixa','Uma faixa azul na base com “CNE · 1994 – 2026”.')]
def foot(n):return f'<div class="foot"><span>CNE · 32 Anos</span><span>{n:02d}</span></div>'
pages=[f'''<section class="intro"><div class="il"><div class="k w">Comissão Nacional de Eleições</div><div class="t">CNE<br>1994 – 2026</div><div class="bar"></div>
<p>Quatro formas de integrar a sigla e o período no logótipo, uma em cada proposta.</p></div>
<div class="ir"><div class="k">Como ler</div><h1>Escolher o logótipo e a forma, em separado</h1>
<p>Cada proposta foi trabalhada com uma solução diferente, para mostrar mais variedade. As soluções podem ser trocadas entre as propostas: qualquer logótipo pode usar qualquer uma.</p>
<div class="lst">{''.join(f'<div><b>{n}</b><span>{f}</span><small>{d}</small></div>' for _,n,_,f,d in A)}</div></div>{foot(1)}</section>''']
pn=2
for p,n,name,form,desc in A:
  pages.append(f'''<section class="hero"><div class="hl"><div class="big">{logo(p)}</div>
<div class="row"><div class="sm">{logo(p,'lema2')}<span>Lema 2</span></div><div class="sm dk">{logo(p,'lema1','_negativo')}<span>Negativa</span></div></div></div>
<div class="hs"><div class="num">{n}</div><div class="k w">Proposta {n} · {name}</div><h2>{form}</h2><p class="idea">{desc}</p></div>{foot(pn)}</section>''');pn+=1
cards=''.join(f'<div class="card"><div class="cl">{logo(p)}</div><div class="cn">{n} · {f}</div></div>' for p,n,_,f,_ in A)
pages.append(f'''<section class="pg"><div class="k">Resumo</div><h1>As quatro soluções</h1><div class="cards">{cards}</div>
<p class="note">Exemplo: o logótipo da proposta 01 pode usar o selo da proposta 03, ou a faixa da proposta 04.</p>{foot(pn)}</section>''')
css=f'''@page{{size:297mm 210mm;margin:0}}*{{box-sizing:border-box;margin:0}}body{{font-family:M,sans-serif;color:#1d2a3a}}
@font-face{{font-family:M;src:url(file:///root/.fonts/Montserrat.ttf)}}
section{{width:297mm;height:210mm;position:relative;overflow:hidden;page-break-after:always}}svg{{display:block;width:100%;height:100%}}
.k{{color:{RD};font-size:8.5pt;letter-spacing:.24em;text-transform:uppercase;font-weight:700}}.k.w{{color:#fff;opacity:.75}}
h1{{color:{B};font-size:22pt;font-weight:700;margin:2.5mm 0 7mm}}p{{font-size:10.5pt;line-height:1.6}}
.foot{{position:absolute;left:20mm;right:20mm;bottom:8mm;display:flex;justify-content:space-between;font-size:7.5pt;color:#9aa5b4;letter-spacing:.12em;text-transform:uppercase}}
.intro{{display:grid;grid-template-columns:40% 60%}}.il{{background:{B};color:#fff;padding:22mm 16mm;display:flex;flex-direction:column;justify-content:center}}
.il .t{{font-size:34pt;font-weight:800;line-height:1.15;margin-top:5mm}}.bar{{width:22mm;height:4px;background:#D4A62A;margin:7mm 0}}.il p{{opacity:.9}}
.ir{{padding:22mm 18mm}}.lst{{margin-top:7mm;display:grid;gap:3mm}}.lst div{{display:grid;grid-template-columns:12mm 1fr;border-top:1px solid #dfe5ee;padding-top:3mm}}
.lst b{{color:{RD};font-size:10pt;grid-row:span 2}}.lst span{{color:{B};font-weight:700;font-size:11pt}}.lst small{{font-size:9pt;color:#556;line-height:1.5}}
.hero{{display:grid;grid-template-columns:66% 34%}}.hl{{padding:14mm 14mm 18mm;display:flex;flex-direction:column;gap:6mm}}
.big{{flex:1 1 0;min-height:0;position:relative}}.big svg{{position:absolute;inset:0}}.row{{height:48mm;display:grid;grid-template-columns:1fr 1fr;gap:6mm}}
.sm{{border:1px solid #e3e8f0;border-radius:2mm;padding:4mm;display:flex;flex-direction:column}}.sm{{position:relative}}.sm svg{{position:absolute;left:4mm;top:4mm;width:calc(100% - 8mm);height:calc(100% - 12mm)}}.sm span{{position:absolute;left:4mm;bottom:2.5mm}}.sm.dk{{background:{B}}}
.sm span{{font-size:7pt;letter-spacing:.16em;text-transform:uppercase;color:#7a8799;margin-top:1.5mm}}.sm.dk span{{color:#cfd8e6}}
.hs{{background:{B};color:#fff;padding:22mm 14mm;position:relative}}.num{{position:absolute;right:8mm;top:4mm;font-size:110pt;font-weight:800;color:rgba(255,255,255,.08);line-height:1}}
.hs h2{{font-size:26pt;font-weight:700;margin:3mm 0 8mm}}.idea{{font-size:12.5pt;font-weight:600;line-height:1.45;border-left:3px solid #D4A62A;padding-left:4mm}}
.hero .foot{{left:auto;right:14mm;width:calc(34% - 28mm);color:rgba(255,255,255,.55)}}
.pg{{padding:16mm 20mm}}.cards{{display:grid;grid-template-columns:1fr 1fr;gap:6mm}}.card{{border:1px solid #e1e6ee;border-radius:3mm;padding:5mm;height:58mm;display:flex;flex-direction:column}}
.cl{{flex:1;min-height:0}}.cn{{color:{B};font-weight:700;font-size:10pt;margin-top:2mm}}.note{{margin-top:6mm;color:#556;font-size:10pt}}
'''
open('fx3.html','w').write(f'<html><head><meta charset="utf-8"><style>{css}</style></head><body>{"".join(pages)}</body></html>')
