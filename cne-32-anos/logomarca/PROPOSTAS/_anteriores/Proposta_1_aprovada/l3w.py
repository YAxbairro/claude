import numpy as np
exec(open('fusao.py').read().split('# F7')[0].split("cut=((700")[0])
def mark1(W,fg=BL,ac=RD,join='miter'):
  st=f'fill="none" stroke="{fg}" stroke-width="{W}" stroke-linecap="butt" stroke-linejoin="{join}" stroke-miterlimit="10"'
  o=f'<defs><clipPath id="mc"><polygon points="{cp_for(W)}"/></clipPath></defs>'
  a=p3a.replace('L194,282 C192,285 200,286 222,286','L194,286 L222,286').replace('352,392','356,470').replace('356,430','357,451')
  hb='M474,302 L521,302 L334.01,497.94 A129.40,129.40 0 0,1 111,408.60'
  o+=f'<path d="{a}" {st} clip-path="url(#mc)"/><path d="{hb}" {st}/><path d="{p2}" {st}/>'
  o+=f'<polygon points="{red}" fill="{ac}"/>';return o
for W in (56,):
  open(f'L3W{W}.svg','w').write(svg(mark1(W),(30,30,760,600)))

open('L3W56n.svg','w').write(svg(mark1(56,'#FFFFFF'),(30,30,760,600),BL))
def txt2(x,y,col):return txt(x,y,col)
open('L3W56t.svg','w').write(svg(mark1(56)+f'<line x1="770" y1="300" x2="770" y2="545" stroke="{BL}" stroke-width="3"/>'+txt(800,420),(30,30,1300,600)))
open('L3W56tn.svg','w').write(svg(mark1(56,'#FFFFFF')+f'<line x1="770" y1="300" x2="770" y2="545" stroke="#FFFFFF" stroke-width="3"/>'+txt(800,420,'#FFFFFF'),(30,30,1300,600),BL))
