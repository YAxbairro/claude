import re,json,itertools
R='/home/user/claude/cne-32-anos/logomarca/PROPOSTAS/'
B='#154C8F';RD='#E20613';GR='#2B2F36'
cnt=itertools.count()
def raw(p):return open(R+p).read()
def inner(s):return re.sub(r'^.*?<svg[^>]*>','',s,flags=re.S).rsplit('</svg>',1)[0]
v=json.load(open('v2layers.json'))['L']
P2sym='<g transform="scale(0.3333333)">'+v['navy'].replace('#000000',B)+v['light'].replace('#000000','#FFFFFF')+v['red'].replace('#000000',RD)+'</g>'
SRC={
 1:{'lock':(inner(raw('Proposta_1_aprovada/CNE32_P1_com_lema_transparente.svg')),'35 40 1130 640'),
    'sym':(inner(raw('Proposta_1_aprovada/CNE32_P1_simbolo_transparente.svg')),'75 60 675 590')},
 2:{'lock':(inner(raw('Proposta_2/CNE32_P2_com_lema_transparente.svg')),'190 460 1125 1340'),
    'sym':(P2sym,'235 500 1035 820')},
 3:{'lock':(inner(raw('Proposta_3/CNE32_P3_com_lema_transparente.svg')),'-30 60 4320 1700'),
    'sym':(inner(raw('Proposta_3/CNE32_P3_transparente.svg')),'50 120 2070 1570')},
}
def recolor(s,mode):
  if mode=='neg':
    s=re.sub('#154C8F','@@B',s,flags=re.I);s=re.sub('#FFFFFF','@@W',s,flags=re.I)
    s=re.sub('#2B2F36','#FFFFFF',s,flags=re.I);return s.replace('@@B','#FFFFFF').replace('@@W',B)
  if mode=='mono':
    s=re.sub('#E20613',B,s,flags=re.I);return re.sub('#2B2F36',B,s,flags=re.I)
  if mode=='white':
    s=re.sub('#154C8F','@@B',s,flags=re.I);s=re.sub('#FFFFFF','@@W',s,flags=re.I)
    s=re.sub('#2B2F36|#E20613','#FFFFFF',s,flags=re.I);return s.replace('@@B','#FFFFFF').replace('@@W',B)
  return s
def logo(p,kind='lock',mode='pos',style=''):
  body,vb=SRC[p][kind];body=recolor(body,mode);n=next(cnt)
  ids=set(re.findall(r'id="([^"]+)"',body))
  for i in ids: body=body.replace(f'id="{i}"',f'id="{i}_{n}"').replace(f'url(#{i})',f'url(#{i}_{n})')
  return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" preserveAspectRatio="xMidYMid meet" style="{style}">{body}</svg>'
LEMA='Compromisso com a integridade eleitoral e a democracia'
PROPS=[
 (1,'O Boletim','O 3 e o 2 desenhados como um só traço geométrico. Um pedaço do próprio 3 destaca-se em vermelho e entra na ranhura da urna, aberta na diagonal do número.','O voto que entra na urna: a participação de cada cidadão como parte da própria instituição.',[('Azul CNE',B),('Vermelho CNE',RD)]),
 (2,'A Ligação','Um 32 sólido, com uma faixa vermelha que nasce no centro do 3 e atravessa o 2. Os filetes brancos cortam o número e dão-lhe movimento.','A continuidade: 32 anos de processos eleitorais ligados por um mesmo compromisso.',[('Azul CNE',B),('Vermelho CNE',RD),('Branco','#FFFFFF')]),
 (3,'O Gesto','Um 32 em traço caligráfico, como escrito à mão, com um losango vermelho entre os dois números.','A proximidade: a mão do cidadão, o gesto humano por trás de cada voto. Uma leitura calorosa e celebrativa.',[('Azul CNE',B),('Vermelho CNE',RD)]),
]
def foot(n,dark=False):return f'<div class="foot {"dk" if dark else ""}"><span>CNE · 32 Anos · Logomarca comemorativa</span><span>{n:02d}</span></div>'
pages=[]
# cover
pages.append(f'''<section class="cover"><div class="ghost">32</div>
<div class="c-top"><span>Comissão Nacional de Eleições</span><span>Cabo Verde</span></div>
<div class="c-main"><div class="c-k">Logomarca comemorativa</div><div class="c-t">32 Anos</div><div class="c-bar"></div><div class="c-l">{LEMA}</div></div>
<div class="c-logos">{''.join(f'<div>{logo(p,"sym","neg")}</div>' for p in (1,2,3))}</div>
<div class="c-bot"><span>Três propostas para apreciação</span><span>Dezembro 2026</span></div></section>''')
# intro
pages.append(f'''<section class="intro"><div class="i-left"><div class="kick w">O lema</div><div class="i-lema">“{LEMA}”</div></div>
<div class="i-right"><div class="kick">Enquadramento</div><h1>Três caminhos para celebrar 32 anos</h1>
<p>A CNE assinala 32 anos ao serviço da democracia cabo-verdiana. A logomarca comemorativa acompanhará todas as ações do aniversário: comunicação digital, eventos, materiais impressos e audiovisual.</p>
<p>Apresentam-se três propostas, cada uma com uma ideia própria. Todas partem do número 32, usam a fonte institucional da CNE (Montserrat) e as suas cores oficiais.</p>
<div class="i-grid"><div><b>01</b>Leitura imediata do 32</div><div><b>02</b>Cores oficiais da CNE</div><div><b>03</b>Minimalismo e clareza</div><div><b>04</b>Versátil em todos os suportes</div></div>
<div class="i-cols"><div class="sw" style="background:{B}"><span>Azul CNE<br>{B}</span></div><div class="sw" style="background:{RD}"><span>Vermelho CNE<br>{RD}</span></div><div class="sw fnt"><span class="aa">Aa</span><span>Montserrat</span></div></div>
</div>{foot(2)}</section>''')
pn=3
for p,name,desc,sig,cols in PROPS:
  sw=''.join(f'<div class="chip"><i style="background:{c}"></i><b>{l}</b><small>{c}</small></div>' for l,c in cols)
  pages.append(f'''<section class="hero"><div class="h-logo">{logo(p)}</div>
<div class="h-side"><div class="h-num">0{p}</div><div class="kick w">Proposta 0{p}</div><h2>{name}</h2>
<div class="lab">Conceito</div><p>{desc}</p><div class="lab">Significado</div><p>{sig}</p><div class="lab">Cores</div><div class="chips">{sw}</div></div>{foot(pn,True)}</section>''');pn+=1
  var=f'''<div class="var"><div class="vt"><div class="vb" style="background:#fff">{logo(p)}</div><span>Positiva</span></div>
<div class="vt"><div class="vb" style="background:{B}">{logo(p,'lock','neg')}</div><span>Negativa</span></div>
<div class="vt"><div class="vb" style="background:#fff">{logo(p,'lock','mono')}</div><span>Monocromática</span></div>
<div class="vt"><div class="vb" style="background:#EEF2F8">{logo(p,'sym')}</div><span>Símbolo</span></div></div>'''
  apps=f'''<div class="apps">
<div class="at"><div class="post"><div class="post-l">{logo(p,'lock','neg')}</div></div><span>Publicação nas redes sociais</span></div>
<div class="at"><div class="badge-w"><div class="lan"></div><div class="badge"><div class="bd-l">{logo(p,'sym')}</div><div class="bd-n">Nome Apelido</div><div class="bd-r">Convidado</div></div></div><span>Credencial de evento</span></div>
<div class="at"><div class="roll"><div class="rl-t">{logo(p,'lock')}</div><div class="rl-b">{logo(p,'sym','white')}</div></div><div class="rl-f"></div><span>Roll-up</span></div>
<div class="at"><div class="scr"><div class="scr-in"><div class="scr-l">{logo(p,'lock','neg')}</div><div class="bug">{logo(p,'sym','neg')}</div></div></div><span>Ecrã / vídeo 16:9</span></div>
</div>'''
  pages.append(f'''<section class="pg"><div class="kick">Proposta 0{p} · {name}</div><h1>Variações e aplicações</h1>{var}{apps}{foot(pn)}</section>''');pn+=1
cards=''.join(f'<div class="card"><div class="cl">{logo(p)}</div><div class="cn">Proposta 0{p} · {n}</div><div class="box"><i></i>Aprovar</div></div>' for p,n,*_ in PROPS)
pages.append(f'''<section class="pg"><div class="kick">Decisão</div><h1>As três propostas lado a lado</h1><div class="cards">{cards}</div>
<div class="decide"><div><span>Proposta escolhida</span><i></i></div><div><span>Observações</span><i></i></div><div><span>Data e assinatura</span><i></i></div></div>{foot(pn)}</section>''')
css=open('fx.css').read().replace('$B',B).replace('$RD',RD)
open('fx.html','w').write(f'<html><head><meta charset="utf-8"><style>{css}</style></head><body>{"".join(pages)}</body></html>')
