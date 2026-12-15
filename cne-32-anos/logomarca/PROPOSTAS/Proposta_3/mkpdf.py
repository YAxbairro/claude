import re,subprocess
R='/home/user/claude/cne-32-anos/logomarca/PROPOSTAS/'
def load(p,vb):
  s=open(R+p).read()
  s=re.sub(r'viewBox="[^"]*"',f'viewBox="{vb}"',s,count=1)
  s=re.sub(r'(<svg[^>]*?) width="[\d.]+" height="[\d.]+"',r'\1',s,count=1)
  return s.replace('<svg ','<svg preserveAspectRatio="xMidYMid meet" ',1)
P1=load('Proposta_1_aprovada/CNE32_P1_com_lema_transparente.svg','35 40 1130 640')
P2=load('Proposta_2/CNE32_P2_com_lema_transparente.svg','190 460 1125 1340')
P3=load('Proposta_3/CNE32_P3_com_lema_transparente.svg','-30 60 4320 1700')
B='#154C8F';RD='#E20613'
LEMA='Compromisso com a integridade eleitoral e a democracia'
def foot(n):return f'<div class="foot"><span>CNE · 32 Anos · Propostas de logomarca</span><span>{n:02d}</span></div>'
def img(p):return f'<img src="file://{R}{p}">'
props=[
 ('01','O Boletim',P1,img('Proposta_1_aprovada/CNE32_P1_horizontal.png'),
  'O 3 e o 2 desenhados como um só traço geométrico. Um pedaço do próprio 3 destaca-se em vermelho e entra na ranhura da urna, aberta na diagonal do número.',
  'O voto que entra na urna: a participação de cada cidadão como parte da própria instituição.',
  [('Azul CNE','#154C8F'),('Vermelho CNE','#E20613')]),
 ('02','A Ligação',P2,img('Proposta_2/CNE32_P2.png'),
  'Um 32 sólido, com uma faixa vermelha que nasce no centro do 3 e atravessa o 2. Os reflexos num tom mais claro do azul CNE dão volume e movimento ao número.',
  'A continuidade: 32 anos de processos eleitorais ligados por um mesmo compromisso. Integra o lema na própria assinatura.',
  [('Azul CNE','#154C8F'),('Azul CNE claro','#5B82B1'),('Vermelho CNE','#E20613')]),
 ('03','O Gesto',P3,img('Proposta_3/CNE32_P3.png'),
  'Um 32 em traço caligráfico, como escrito à mão, com um losango vermelho entre os dois números.',
  'A proximidade: a mão do cidadão, o gesto humano por trás de cada voto. Uma leitura mais calorosa e celebrativa.',
  [('Azul CNE','#154C8F'),('Vermelho CNE','#E20613')]),
]
pages=[]
pages.append(f'''<section class="cover"><div class="cv-top">Comissão Nacional de Eleições · Cabo Verde</div>
<div class="cv-mid"><div class="cv-n">32</div><div class="cv-t">Anos</div><div class="cv-line"></div><div class="cv-s">Propostas de logomarca comemorativa</div></div>
<div class="cv-bot"><span>Documento para apreciação e aprovação</span><span>Dezembro 2026</span></div></section>''')
pages.append(f'''<section class="pg"><div class="kick">Enquadramento</div><h1>Três caminhos para celebrar 32 anos</h1>
<div class="cols"><div><p>A CNE assinala 32 anos ao serviço da democracia cabo-verdiana. Para marcar a data, propõe-se uma logomarca comemorativa a utilizar em todas as ações do aniversário: comunicação digital, eventos, materiais impressos e audiovisual.</p>
<p>Apresentam-se três propostas, cada uma com uma ideia própria. Todas partem do número 32 e respeitam as cores institucionais da CNE.</p></div>
<div><div class="lema-k">Lema</div><div class="lema">“{LEMA}”</div>
<div class="crit-k">Critérios seguidos</div><ul class="crit"><li>Leitura imediata do número 32</li><li>Cores institucionais: azul e vermelho</li><li>Simplicidade e minimalismo</li><li>Funciona em tamanhos pequenos e grandes</li></ul></div></div>{foot(2)}</section>''')
for i,(n,name,svg,_,desc,sig,cols) in enumerate(props):
  sw=''.join(f'<div class="sw"><div class="chip" style="background:{c}"></div><div><b>{l}</b><br>{c}</div></div>' for l,c in cols)
  sizes=''.join(f'<div class="sz" style="height:{h}px">{svg}</div>' for h in (90,48,26))
  pages.append(f'''<section class="pg prop"><div class="logo-area">{svg}</div>
<div class="info"><div class="kick">Proposta {n}</div><h1>{name}</h1><div class="lab">Conceito</div><p>{desc}</p><div class="lab">Significado</div><p>{sig}</p>
<div class="lab">Cores</div><div class="sws">{sw}</div><div class="lab">Redução</div><div class="sizes">{sizes}</div></div>{foot(3+i)}</section>''')
cards=''.join(f'<div class="card"><div class="cl">{p[2]}</div><div class="cn">Proposta {p[0]} · {p[1]}</div><div class="box">☐ Aprovar</div></div>' for p in props)
pages.append(f'''<section class="pg"><div class="kick">Comparação</div><h1>As três propostas lado a lado</h1><div class="cards">{cards}</div>
<div class="decide"><div>Proposta escolhida: ______________________</div><div>Observações: _____________________________________________</div><div>Data e assinatura: ______________________</div></div>{foot(6)}</section>''')
html=f'''<html><head><meta charset="utf-8"><style>
@font-face{{font-family:M;src:url(file:///root/.fonts/Montserrat.ttf)}}
@page{{size:297mm 210mm;margin:0}}
*{{box-sizing:border-box}}body{{margin:0;font-family:M,Inter,sans-serif;color:#1d2a3a}}
section{{width:297mm;height:210mm;position:relative;overflow:hidden;page-break-after:always}}
.cover{{background:{B};color:#fff;padding:22mm 24mm;display:flex;flex-direction:column;justify-content:space-between}}
.cv-top{{font-size:11pt;letter-spacing:.18em;text-transform:uppercase;font-weight:500;opacity:.9}}
.cv-n{{font-size:120pt;font-weight:800;line-height:.9}}.cv-t{{font-size:34pt;font-weight:300;letter-spacing:.3em;text-transform:uppercase;margin-top:4mm}}
.cv-line{{width:26mm;height:3px;background:{RD};margin:9mm 0 6mm}}.cv-s{{font-size:16pt;font-weight:500}}
.cv-bot{{display:flex;justify-content:space-between;font-size:10pt;opacity:.85;border-top:1px solid rgba(255,255,255,.3);padding-top:5mm}}
.pg{{padding:20mm 24mm}}.kick{{color:{RD};font-size:9pt;letter-spacing:.2em;text-transform:uppercase;font-weight:700}}
h1{{color:{B};font-size:26pt;font-weight:700;margin:3mm 0 10mm}}p{{font-size:11pt;line-height:1.6;margin:0 0 4mm}}
.cols{{display:grid;grid-template-columns:1fr 1fr;gap:18mm}}
.lema-k,.crit-k,.lab{{font-size:8pt;letter-spacing:.18em;text-transform:uppercase;color:#7a8799;font-weight:600;margin-bottom:2mm}}
.lema{{font-size:17pt;color:{B};font-weight:600;line-height:1.35;border-left:3px solid {RD};padding-left:6mm;margin-bottom:12mm}}
.crit{{margin:0;padding-left:5mm;font-size:11pt;line-height:1.9}}
.foot{{position:absolute;left:24mm;right:24mm;bottom:10mm;display:flex;justify-content:space-between;font-size:8pt;color:#9aa5b4;letter-spacing:.08em}}
.prop{{display:grid;grid-template-columns:1.25fr 1fr;gap:14mm;padding:0 24mm 0 0}}
.logo-area{{background:#f4f6f9;display:flex;align-items:center;justify-content:center;padding:22mm 18mm 26mm}}
.logo-area svg{{width:100%;height:100%;max-height:150mm}}
.info{{padding-top:20mm}}.info h1{{margin-bottom:7mm}}.info p{{font-size:10.5pt;margin-bottom:5mm}}
.sws{{display:flex;gap:6mm;margin-bottom:5mm}}.sw{{display:flex;gap:2.5mm;align-items:center;font-size:8pt;color:#556}}.chip{{width:9mm;height:9mm;border-radius:2px}}
.sizes{{display:flex;align-items:flex-end;gap:8mm}}.sz svg{{height:100%;width:auto}}
.prop .foot{{left:calc(1.25 / 2.25 * (297mm - 38mm) + 14mm)}}
.cards{{display:grid;grid-template-columns:repeat(3,1fr);gap:8mm}}
.card{{border:1px solid #e1e6ee;border-radius:3mm;padding:6mm;display:flex;flex-direction:column;align-items:center}}
.cl{{height:62mm;width:100%;display:flex;align-items:center;justify-content:center}}.cl svg{{max-width:100%;max-height:100%}}
.cn{{color:{B};font-weight:700;font-size:11pt;margin-top:5mm}}.box{{font-size:10pt;color:#556;margin-top:3mm}}
.decide{{margin-top:10mm;display:grid;grid-template-columns:1fr;gap:5mm;font-size:10pt;color:#556}}
</style></head><body>{''.join(pages)}</body></html>'''
open('prop.html','w').write(html)
