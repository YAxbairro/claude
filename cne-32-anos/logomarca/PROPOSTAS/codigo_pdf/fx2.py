import re,json,itertools
R='/home/user/claude/cne-32-anos/logomarca/PROPOSTAS/'
B='#154C8F';RD='#E20613';GO='#D4A62A'
cnt=itertools.count()
def raw(p):return open(R+p).read()
def inner(s):return re.sub(r'^.*?<svg[^>]*>','',s,flags=re.S).rsplit('</svg>',1)[0]
vbs=json.load(open('/tmp/claude-0/s/405783198065/scratchpad/lock/vbs.json'))
v=json.load(open('v2layers.json'))['L']
P2sym='<g transform="scale(0.3333333)">'+v['navy'].replace('#000000',B)+v['light'].replace('#000000','#FFFFFF')+v['red'].replace('#000000',RD)+'</g>'
SRC={
 1:{'l1':(inner(raw('Proposta_1_nova/CNE32_P1_lema1_transparente.svg')),vbs['P1_lema1']),
    'l2':(inner(raw('Proposta_1_nova/CNE32_P1_lema2_transparente.svg')),vbs['P1_lema2']),
    'sym':(inner(raw('Proposta_1_nova/CNE32_P1_simbolo_transparente.svg')),vbs['P1_sym'])},
 2:{'l1':(inner(raw('Proposta_2/CNE32_P2_lema1_transparente.svg')),'190 460 1125 1340'),
    'l2':(inner(raw('Proposta_2/CNE32_P2_lema2_transparente.svg')),'190 460 1125 1340'),
    'sym':(P2sym,'235 500 1035 820')},
 3:{'l1':(inner(raw('Proposta_3/CNE32_P3_lema1_transparente.svg')),'-30 60 4650 1700'),
    'l2':(inner(raw('Proposta_3/CNE32_P3_lema2_transparente.svg')),'-30 60 4320 1700'),
    'sym':(inner(raw('Proposta_3/CNE32_P3_transparente.svg')),'50 120 2070 1570')},
 4:{'l1':(inner(raw('Proposta_4/CNE32_P4_lema1_transparente.svg')),vbs['P4_lema1']),
    'l2':(inner(raw('Proposta_4/CNE32_P4_lema2_transparente.svg')),vbs['P4_lema2']),
    'sym':(inner(raw('Proposta_4/CNE32_P4_simbolo_transparente.svg')),vbs['P4_sym'])},
}
K='#111111'
def swap(s,m):
  for i,(a,b) in enumerate(m.items()): s=re.sub(a,f'@@{i}@@',s,flags=re.I)
  for i,(a,b) in enumerate(m.items()): s=s.replace(f'@@{i}@@',b)
  return s
def recolor(s,mode,p):
  if mode=='mono': return swap(s,{'#E20613':B,'#2B2F36':B,'#D4A62A':B})
  if mode=='black': return swap(s,{'#154C8F':K,'#E20613':K,'#2B2F36':K,'#D4A62A':K})
  if mode=='wob': return swap(s,{'#154C8F':'#FFFFFF','#E20613':'#FFFFFF','#2B2F36':'#FFFFFF','#D4A62A':'#FFFFFF','#FFFFFF':K})
  if mode=='neg':
    s=re.sub('#154C8F','@@B',s,flags=re.I);s=re.sub('#FFFFFF','@@W',s,flags=re.I)
    s=re.sub('#2B2F36','#FFFFFF',s,flags=re.I);s=s.replace('@@B','#FFFFFF').replace('@@W',B)
    if p in (1,4): s=re.sub('#E20613','#FFFFFF',s,flags=re.I)
  return s
def logo(p,kind='l1',mode='pos',style=''):
  body,vb=SRC[p][kind];body=recolor(body,mode,p);n=next(cnt)
  for i in set(re.findall(r'id="([^"]+)"',body)): body=body.replace(f'id="{i}"',f'id="{i}_{n}"').replace(f'url(#{i})',f'url(#{i}_{n})')
  return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" preserveAspectRatio="xMidYMid meet" style="{style}">{body}</svg>'
L1='32 anos de compromisso com a integridade eleitoral e a democracia'
L2='32 anos de independência ao serviço da democracia'
PROPS=[(1,'A Urna','O 3 e o 2 formam uma urna. O X vermelho é o voto que entra.'),
       (2,'A Ligação','Uma faixa vermelha liga o 3 ao 2 e forma o X do voto.'),
       (3,'A Assinatura','O 32 escrito à mão, como uma assinatura da CNE.'),
       (4,'O Boletim','O boletim é o espaço vazio entre o 3 e o 2, com o X do voto.')]
def foot(n,dark=False):return f'<div class="foot {"dk" if dark else ""}"><span>CNE · 32 Anos · Logomarca comemorativa</span><span>{n:02d}</span></div>'
pages=[]
pages.append(f'''<section class="cover"><div class="ghost">32</div>
<div class="c-top"><span>Comissão Nacional de Eleições</span><span>Cabo Verde</span></div>
<div class="c-main"><div class="c-k">Logomarca comemorativa</div><div class="c-t">32 Anos</div><div class="c-bar"></div><div class="c-l">Quatro propostas · dois lemas</div></div>
<div class="c-logos c4">{''.join(f'<div>{logo(p,"sym","neg")}</div>' for p in (1,2,3,4))}</div>
<div class="c-bot"><span>Para apreciação</span><span>Dezembro 2026</span></div></section>''')
pages.append(f'''<section class="lemas"><div class="lm"><div class="kick w">Lema 1</div><div class="lm-t">“{L1}”</div></div>
<div class="lm lm2"><div class="kick">Lema 2</div><div class="lm-t b">“{L2}”</div></div>{foot(2)}</section>''')
pn=3
for p,name,idea in PROPS:
  pages.append(f'''<section class="hero"><div class="h-two"><div class="h-l">{logo(p,'l1')}<span>Lema 1</span></div><div class="h-l">{logo(p,'l2')}<span>Lema 2</span></div></div>
<div class="h-side"><div class="h-num">0{p}</div><div class="kick w">Proposta 0{p}</div><h2>{name}</h2><p class="idea">{idea}</p>
<div class="mini"><div class="mn">{logo(p,'l1','neg')}</div></div></div>{foot(pn,True)}</section>''');pn+=1
for p,n,_ in PROPS:
  tiles=[('l1','pos','#FFFFFF','Positiva'),('l1','neg',B,'Negativa'),('l1','mono','#FFFFFF','Monocromática azul'),('l1','black','#FFFFFF','Preto'),('l1','wob',K,'Branco sobre preto'),('sym','pos','#EEF2F8','Símbolo')]
  g=''.join(f'<div class="ng"><div class="ngb" style="background:{bg}">{logo(p,k,m)}</div><span>{t}</span></div>' for k,m,bg,t in tiles)
  pages.append(f'''<section class="pg"><div class="kick">Proposta 0{p} · {n}</div><h1>Versões</h1><div class="negs">{g}</div>{foot(pn)}</section>''');pn+=1
apps=''
for p,n,_ in PROPS:
  apps+=f'''<div class="ap"><div class="post"><div class="post-l">{logo(p,'l1','neg')}</div></div>
<div class="badge-w"><div class="lan"></div><div class="badge"><div class="bd-l">{logo(p,'sym')}</div><div class="bd-n">Nome Apelido</div><div class="bd-r">Convidado</div></div></div><span>0{p} · {n}</span></div>'''
pages.append(f'''<section class="pg"><div class="kick">Aplicações</div><h1>Redes sociais e credencial</h1><div class="aps">{apps}</div>{foot(pn)}</section>''');pn+=1
cards=''.join(f'<div class="card"><div class="cl">{logo(p,"sym")}</div><div class="cn">0{p} · {n}</div></div>' for p,n,_ in PROPS)
pages.append(f'''<section class="pg"><div class="kick">Comparação</div><h1>As quatro propostas</h1><div class="cards c4">{cards}</div>{foot(pn)}</section>''')
css=open('fx.css').read().replace('$B',B).replace('$RD',RD)+f'''
.c-logos.c4{{grid-template-columns:repeat(4,1fr)}}
.lemas{{display:grid;grid-template-columns:1fr 1fr}}
.lm{{background:{B};color:#fff;padding:30mm 18mm;display:flex;flex-direction:column;justify-content:center}}
.lm2{{background:#fff;color:{B}}}
.lm-t{{font-size:24pt;font-weight:700;line-height:1.3;margin-top:6mm}}
.h-two{{padding:14mm 14mm 20mm;display:flex;flex-direction:column;gap:6mm;justify-content:center}}
.h-l{{height:68mm;display:flex;flex-direction:column}}.h-l svg{{flex:1;min-height:0}}
.h-l span{{font-size:7.5pt;letter-spacing:.2em;text-transform:uppercase;color:#7a8799;margin-top:2mm}}
.h-side .idea{{margin-top:4mm}}
.mini{{position:absolute;left:14mm;right:14mm;bottom:26mm;height:42mm;border:1px solid rgba(255,255,255,.25);border-radius:2mm;padding:5mm}}.mn{{height:100%}}
.cards.c4{{grid-template-columns:repeat(4,1fr);gap:6mm;margin-top:10mm}}
.cards.c4 .cl{{height:80mm}}
.negs{{display:grid;grid-template-columns:repeat(3,1fr);gap:5mm 6mm}}.ngb{{height:62mm;border-radius:2mm;padding:6mm 7mm;border:1px solid #e3e8f0}}
.ng span,.ap>span{{display:block;font-size:7.5pt;letter-spacing:.14em;text-transform:uppercase;color:#7a8799;margin-top:2mm}}
.aps{{display:grid;grid-template-columns:repeat(4,1fr);gap:6mm}}.ap{{display:flex;flex-direction:column;align-items:center;gap:4mm}}
.ap .post{{width:52mm;height:52mm;padding:7mm 5mm}}.ap .post-l{{height:100%}}.ap .badge-w{{height:58mm}}
'''
open('fx2.html','w').write(f'<html><head><meta charset="utf-8"><style>{css}</style></head><body>{"".join(pages)}</body></html>')
# export every variant as files
import os
names={1:'Proposta_1_nova',2:'Proposta_2',3:'Proposta_3',4:'Proposta_4'}
for p,n,_ in PROPS:
  d=R+names[p]+'/versoes/';os.makedirs(d,exist_ok=True)
  for k,kn in (('l1','lema1'),('l2','lema2'),('sym','simbolo')):
    for m,mn,bg in (('pos','positivo','#FFFFFF'),('neg','negativo',B),('mono','mono_azul','#FFFFFF'),('black','preto','#FFFFFF'),('wob','branco',K)):
      body,vb=SRC[p][k];body=recolor(body,m,p)
      x,y,w,h=map(float,vb.split())
      for suf,b in (('',bg),('_transparente',None)):
        rect=f'<rect x="{x-50}" y="{y-50}" width="{w+100}" height="{h+100}" fill="{b}"/>' if b else ''
        open(f'{d}CNE32_P{p}_{kn}_{mn}{suf}.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" width="{w:.0f}" height="{h:.0f}">{rect}{body}</svg>')
