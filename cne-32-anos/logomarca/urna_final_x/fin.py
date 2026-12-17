import re,math,subprocess,numpy as np
g=re.search(r'(<g transform=.*?</g>)',open('../ur/s9.svg').read(),re.S).group(1)
paths=re.findall(r'<path d="[^"]*"/>',g,re.S); tr=re.search(r'<g (transform="[^"]*")',g).group(1)
BL='#05539A';RED='#CA1C24'
f=lambda p:f'{p[0]:.2f},{p[1]:.2f}'
def X(c,th,L,w,col,cap='butt'):
  s=''
  for a in (th+45,th-45):
    A=math.radians(a);e=np.array([math.cos(A),math.sin(A)]);p=c-e*L/2;q=c+e*L/2
    s+=f'<line x1="{p[0]:.2f}" y1="{p[1]:.2f}" x2="{q[0]:.2f}" y2="{q[1]:.2f}" stroke="{col}" stroke-width="{w}" stroke-linecap="{cap}"/>'
  return s
def svg(name,c=(387,458),th=0,L=100,w=16,gap=4,clip=True,slot=True):
  c=np.array(c)
  shape=f'<g {tr} fill="{BL}">'+''.join(paths)+'</g>'
  T=tr.split('"')[1];clipdef='<clipPath id="k">'+''.join(p.replace('<path ',f'<path transform="scale(0.25) {T}" ') for p in paths)+'</clipPath>'
  cl='clip-path="url(#k)"' if clip else ''
  ex=f'<g {cl}>'+X(c,th,L+2*gap,w+2*gap,'#FFFFFF')+X(c,th,L,w,RED)+'</g>'
  if slot: ex+=f'<line x1="452" y1="460" x2="402" y2="521" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>'
  s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="40 140 740 600" width="1480" height="1200"><defs>{clipdef}</defs><rect x="-100" y="-100" width="2000" height="2000" fill="#FFFFFF"/><g transform="scale(0.25)">{shape}</g>{ex}</svg>'
  open(name+'.svg','w').write(s)
  subprocess.run(['node','/tmp/claude-0/s/405783198065/scratchpad/tr/ren.js',name+'.svg',name+'.png','1480'],check=True)
svg('F1')
svg('F2',clip=False,L=80)
svg('F3',slot=False)
svg('F4',w=13)
svg('F5',clip=False,L=72,c=(385,461))
svg('F6',clip=False,L=72,w=13,c=(385,461))
svg('F7',clip=False,L=72,c=(385,461),slot=False)
