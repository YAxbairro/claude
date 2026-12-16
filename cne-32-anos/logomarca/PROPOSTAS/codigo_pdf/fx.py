import re,json,itertools
R='/home/user/claude/cne-32-anos/logomarca/PROPOSTAS/'
B='#154C8F';RD='#E20613';GR='#2B2F36'
cnt=itertools.count()
def raw(p):return open(R+p).read()
def inner(s):return re.sub(r'^.*?<svg[^>]*>','',s,flags=re.S).rsplit('</svg>',1)[0]
v=json.load(open('v2layers.json'))['L']
P2sym='<g transform="scale(0.3333333)">'+v['navy'].replace('#000000',B)+v['light'].replace('#000000','#FFFFFF')+v['red'].replace('#000000',RD)+'</g>'
SRC={
 1:{'lock':(inner(raw('Proposta_1_nova/CNE32_P1_lema1_transparente.svg')),'-41 -399 4020 2045'),
    'lock2':(inner(raw('Proposta_1_nova/CNE32_P1_lema2_transparente.svg')),'-41 -399 4020 2045'),
    'sym':(inner(raw('Proposta_1_nova/CNE32_P1_simbolo_transparente.svg')),'2 -10 2023 1613')},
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
  if p==1 and mode in ('neg','white'): body=re.sub('#E20613','#FFFFFF',body,flags=re.I)
  ids=set(re.findall(r'id="([^"]+)"',body))
  for i in ids: body=body.replace(f'id="{i}"',f'id="{i}_{n}"').replace(f'url(#{i})',f'url(#{i}_{n})')
  return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" preserveAspectRatio="xMidYMid meet" style="{style}">{body}</svg>'
LEMA='Compromisso com a integridade eleitoral e a democracia'
PROPS=[
 (1,'A Urna',[('O 3 e o 2','descem e formam as duas paredes de uma urna. O espaço entre eles é o boletim.'),('X vermelho','é o voto, marcado dentro da urna.'),('Linha fina na diagonal','é a ranhura por onde o voto entra.'),('Dez estrelas','as estrelas da bandeira de Cabo Verde coroam os 32 anos.')],'O 32 é a própria urna: 32 anos a receber e a proteger o voto dos cabo-verdianos.',[('Azul CNE',B),('Vermelho CNE',RD),('Dourado','#D4A62A')]),
 (2,'A Ligação',[('Faixa vermelha','nasce no centro do 3 e atravessa o 2: liga os dois números num só.'),('Cruzamento vermelho e azul','forma um X, a marca que o eleitor faz no boletim. É o mesmo X do logótipo da CNE.'),('Filetes brancos','acompanham as curvas e dão volume e movimento ao número.')],'No centro do 32 está o voto: o X que cada eleitor marca no boletim.',[('Azul CNE',B),('Vermelho CNE',RD),('Branco','#FFFFFF')]),
 (3,'A Assinatura',[('Traço caligráfico','o 32 é escrito à mão, como uma assinatura: um traço pessoal, próximo e de celebração.'),('Losango vermelho','fica entre o 3 e o 2 e marca, a vermelho, o ponto do voto.'),('Azul e vermelho CNE','mantêm a ligação direta à identidade da instituição.')],'Um aniversário celebrado com proximidade: a CNE assina os seus 32 anos.',[('Azul CNE',B),('Vermelho CNE',RD)]),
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
<p>A Comissão Nacional de Eleições assinala 32 anos ao serviço da democracia cabo-verdiana. Para marcar a data, propõe-se uma logomarca comemorativa que acompanhe todas as ações do aniversário: comunicação digital, eventos, materiais impressos e produção audiovisual.</p>
<p>Apresentam-se três propostas, cada uma com uma ideia própria. Todas partem do número 32 e respeitam a identidade da instituição: as cores oficiais e a fonte Montserrat, usada no logótipo da CNE.</p>
<div class="i-grid"><div><b>01</b>Leitura imediata do 32</div><div><b>02</b>Cores oficiais da CNE</div><div><b>03</b>Minimalismo e clareza</div><div><b>04</b>Versátil em todos os suportes</div></div>
<div class="i-cols"><div class="sw" style="background:{B}"><span>Azul CNE<br>{B}</span></div><div class="sw" style="background:{RD}"><span>Vermelho CNE<br>{RD}</span></div><div class="sw fnt"><span class="aa">Aa</span><span>Montserrat</span></div></div>
</div>{foot(2)}</section>''')
pn=3
for p,name,desc,sig,cols in PROPS:
  sw=''.join(f'<div class="chip"><i style="background:{c}"></i><b>{l}</b><small>{c}</small></div>' for l,c in cols)
  pages.append(f'''<section class="hero"><div class="h-logo">{logo(p)}</div>
<div class="h-side"><div class="h-num">0{p}</div><div class="kick w">Proposta 0{p}</div><h2>{name}</h2>
<div class="lab">O que se vê</div><ul class="els">{''.join(f'<li><b>{e}</b>{t}</li>' for e,t in desc)}</ul><div class="lab">A ideia</div><p class="idea">{sig}</p><div class="lab">Cores</div><div class="chips">{sw}</div></div>{foot(pn,True)}</section>''');pn+=1
  var=f'''<div class="var"><div class="vt"><div class="vb" style="background:#fff">{logo(p)}</div><span>Positiva</span></div>
<div class="vt"><div class="vb" style="background:{B}">{logo(p,'lock','neg')}</div><span>Negativa</span></div>
{f'<div class="vt"><div class="vb" style="background:#fff">{logo(p,"lock2")}</div><span>Lema 2</span></div>' if p==1 else f'<div class="vt"><div class="vb" style="background:#fff">{logo(p,"lock","mono")}</div><span>Monocromática</span></div>'}
<div class="vt"><div class="vb" style="background:#EEF2F8">{logo(p,'sym')}</div><span>Símbolo</span></div></div>'''
  apps=f'''<div class="apps">
<div class="at"><div class="post"><div class="post-l">{logo(p,'lock','neg')}</div></div><span>Publicação nas redes sociais</span></div>
<div class="at"><div class="badge-w"><div class="lan"></div><div class="badge"><div class="bd-l">{logo(p,'sym')}</div><div class="bd-n">Nome Apelido</div><div class="bd-r">Convidado</div></div></div><span>Credencial de evento</span></div>
<div class="at"><div class="roll"><div class="rl-t">{logo(p,'lock')}</div><div class="rl-b">{logo(p,'sym','white')}</div></div><div class="rl-f"></div><span>Roll-up</span></div>
<div class="at"><div class="scr"><div class="scr-in"><div class="scr-l">{logo(p,'lock','neg')}</div><div class="bug">{logo(p,'sym','neg')}</div></div></div><span>Ecrã / vídeo 16:9</span></div>
</div>'''
  pages.append(f'''<section class="pg"><div class="kick">Proposta 0{p} · {name}</div><h1>Variações e aplicações</h1>{var}{apps}{foot(pn)}</section>''');pn+=1
cards=''.join(f'<div class="card"><div class="cl">{logo(p)}</div><div class="cn">Proposta 0{p} · {n}</div></div>' for p,n,*_ in PROPS)
pages.append(f'''<section class="pg"><div class="kick">Comparação</div><h1>As três propostas lado a lado</h1><div class="cards">{cards}</div>{foot(pn)}</section>''')
css=open('fx.css').read().replace('$B',B).replace('$RD',RD)
open('fx.html','w').write(f'<html><head><meta charset="utf-8"><style>{css}</style></head><body>{"".join(pages)}</body></html>')
