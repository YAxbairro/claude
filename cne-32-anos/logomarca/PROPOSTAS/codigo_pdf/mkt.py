import json,re,subprocess
R='/home/user/claude/cne-32-anos/logomarca/PROPOSTAS/'
L1='Compromisso com a integridade eleitoral e a democracia'
la,lb='Compromisso com a integridade','eleitoral e a democracia'
GR='#2B2F36'
def inner(s):return re.sub(r'^.*?<svg[^>]*>','',s,flags=re.S).rsplit('</svg>',1)[0]
out={}
# P1: approved lockup untouched + lema centered below
s=open(R+'Proposta_1_aprovada/CNE32_P1_horizontal_transparente.svg').read()
b=inner(s)
out['P1']=('35 40 1130 640',f'{b}<text x="708" y="512" font-family="M" font-weight="400" font-size="25" fill="{GR}">{la}</text><text x="708" y="546" font-family="M" font-weight="400" font-size="25" fill="{GR}">{lb}</text>')
# P2: traced symbol identical + Montserrat text
v=json.load(open('v2layers.json'));Lv=v['L']
sym=Lv['navy'].replace('#000000','#154C8F')+Lv['light'].replace('#000000','#FFFFFF')+Lv['red'].replace('#000000','#E20613')
t=f'''<g transform="scale(0.3333333)">{sym}</g>
<text x="752" y="1555" text-anchor="middle" font-family="M" font-weight="700" font-size="150" fill="#154C8F">32 ANOS</text>
<text x="752" y="1655" text-anchor="middle" font-family="M" font-weight="400" font-size="60" fill="{GR}">{la}</text>
<text x="752" y="1735" text-anchor="middle" font-family="M" font-weight="400" font-size="60" fill="{GR}">{lb}</text>'''
out['P2']=('190 460 1125 1340',t)
# P3: calligraphic 32 + text block right
s=open(R+'Proposta_3/CNE32_P3_transparente.svg').read();b=inner(s)
X=2230
t=f'''{b}<line x1="{X}" y1="560" x2="{X}" y2="1600" stroke="#154C8F" stroke-width="8"/>
<text x="{X+110}" y="1060" font-family="M" font-weight="600" font-size="330" letter-spacing="40" fill="#154C8F">ANOS</text>
<text x="{X+116}" y="1300" font-family="M" font-weight="400" font-size="112" fill="{GR}">{la}</text>
<text x="{X+116}" y="1450" font-family="M" font-weight="400" font-size="112" fill="{GR}">{lb}</text>'''
out['P3']=('-30 60 4320 1700',t)
for k,(vb,body) in out.items():
  for nm,bg in (('',True),('_transparente',False)):
    rect=f'<rect x="-99999" y="-99999" width="299999" height="299999" fill="#FFFFFF"/>' if bg else ''
    w=float(vb.split()[2]);h=float(vb.split()[3])
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" width="{w:.0f}" height="{h:.0f}">{rect}{body}</svg>'
    open(f'T_{k}{nm}.svg','w').write(svg)
  subprocess.run(['node','ren.js',f'T_{k}.svg',f'T_{k}.png','1600'])
