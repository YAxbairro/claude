src=open('sim.py').read().split("VS=(-10,0,820,700)")[0]
exec(src)
import re
def make(Wv,cap='butt',join='miter'):
  global W
  W=Wv
  g=globals();g['W']=Wv
  s=build(ey=372,k=55,P1x=318,Lp=0.25*Wv,depth=20*Wv/56,slit=7*Wv/56)
  s=s.replace('stroke-linecap="butt"',f'stroke-linecap="{cap}"').replace('stroke-linejoin="miter"',f'stroke-linejoin="{join}"')
  return s
VS=(-10,0,820,700)
V={'E0':(56,'butt','miter'),'E1':(40,'butt','miter'),'E2':(48,'butt','miter'),'E3':(66,'butt','miter'),
   'E4':(56,'round','round'),'E5':(40,'round','round'),'E6':(56,'butt','round')}
for k,(w,c,j) in V.items():open(k+'.svg','w').write(svg(make(w,c,j),VS))
