import re,json,math
S='/tmp/claude-0/s/405783198065/scratchpad/'
R='/home/user/claude/cne-32-anos/logomarca/PROPOSTAS/'
B='#154C8F';RD='#E20613'
def inner(s):return re.sub(r'^.*?<svg[^>]*>','',s,flags=re.S).rsplit('</svg>',1)[0]
v=json.load(open(S+'tr/v2layers.json'))['L']
def P2(C):
  return '<g transform="scale(0.3333333)">'+v['navy'].replace('#000000',C['blue'])+v['light'].replace('#000000',C['bg2'])+v['red'].replace('#000000',C['x2'])+'</g>'
p3=inner(open(R+'Proposta_3/CNE32_P3_transparente.svg').read())
def P3(C):
  return p3.replace('#154C8F',C['blue']).replace('#E20613',C['x2'])
g=open(S+'geo/positivo_transparente.svg').read()
md=re.search(r'<path d="([^"]+)"',g).group(1);ml=re.findall(r'<line [^>]+/>',g)
def P1(C):return f'<path d="{md}" fill="{C["blue"]}" fill-rule="evenodd"/>'+''.join(re.sub(r'stroke="[^"]+"',f'stroke="{C["x"]}"',l) for l in ml)
s43=open(S+'neg43/g43.svg').read()
gt=re.search(r'<g (transform="[^"]*")',s43).group(1);p43=''.join(re.findall(r'<path d="[^"]*"/>',s43,re.S))
def P4(C):
  o=f'<g {gt} fill="{C["blue"]}">{p43}</g>';C_=(1056.3,832.1)
  for a in (15,-68):
    t=math.radians(a);e=(math.cos(t),math.sin(t))
    o+=f'<line x1="{C_[0]-e[0]*114:.1f}" y1="{C_[1]-e[1]*114:.1f}" x2="{C_[0]+e[0]*114:.1f}" y2="{C_[1]+e[1]*114:.1f}" stroke="{C["x"]}" stroke-width="38"/>'
  return o
