exec(open('geo1.py').read())
import numpy as np
red_pts=np.array([[float(v) for v in p.split(',')] for p in red.split()])
u=red_pts[1]-red_pts[0];u/=np.linalg.norm(u)
def bar(ext_back=0):
  P=red_pts.copy();P[0]-=u*ext_back;P[3]-=u*ext_back
  return ' '.join(f'{x:.1f},{y:.1f}' for x,y in P)
def gap_poly(g=12):
  # thin white band perpendicular to the stroke at T1 (where the 3's bowl turns into the rising stroke)
  d=np.array(T2)-np.array(T1);d/=np.linalg.norm(d);n=np.array([-d[1],d[0]])
  c=np.array(T1)+d*20
  return ' '.join(f'{p[0]:.1f},{p[1]:.1f}' for p in [c-n*60-d*g/2,c+n*60-d*g/2,c+n*60+d*g/2,c-n*60+d*g/2])
def mk(bg,fg,ac,ext=0,gap=False):
  s=svg(bg,fg,ac).replace(f'<polygon points="{red}"',f'<polygon points="{bar(ext)}"')
  if gap:s=s.replace('</svg>',f'<polygon points="{gap_poly()}" fill="{bg}"/></svg>')
  return s
open('A0.svg','w').write(mk('#FFFFFF','#154C8F','#E20613'))
open('A1.svg','w').write(mk('#FFFFFF','#154C8F','#E20613',gap=True))
open('A2.svg','w').write(mk('#FFFFFF','#154C8F','#E20613',ext=59))
open('A3.svg','w').write(mk('#FFFFFF','#154C8F','#E20613',ext=59,gap=True))
