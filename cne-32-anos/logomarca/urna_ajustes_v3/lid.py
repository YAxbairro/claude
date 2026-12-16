import numpy as np,subprocess,math
from PIL import Image
exec(open('v.py').read().split("V={")[0])
def mk(name,a=26.3,sc=1.0,red=False,ctr=None,B=6,g=5,Tl=10,O=24,halo=4,cl=False):
  A=math.radians(a);uu=np.array([math.cos(A),-math.sin(A)]);vv=np.array([math.sin(A),math.cos(A)])
  Cc=np.array(ctr if ctr is not None else C0);hw_,hb_=BW*sc/2,BH*sc/2
  R=lambda s0,s1,t0,t1:pm([Cc+s0*uu+t0*vv,Cc+s1*uu+t0*vv,Cc+s1*uu+t1*vv,Cc+s0*uu+t1*vv])
  m=clean.copy()
  clear=R(-hw_-B-halo,hw_+B+halo,-hb_-B-halo,hb_+B)|R(-hw_-B-O-g,hw_+B+O+g,hb_+B,hb_+B+g+Tl+g)
  m&=~clear
  if cl:
    zone=nd.binary_dilation(clear,iterations=50)
    op=nd.binary_opening(m,structure=np.ones((3,3)),iterations=12);m=np.where(zone,op,m)
  m|=R(-hw_-B-O,hw_+B+O,hb_+B+g,hb_+B+g+Tl)          # lid bar
  m|=R(-hw_-B,hw_+B,-hb_-B,hb_+B)                      # ballot outer
  if not red: m&=~R(-hw_,hw_,-hb_,hb_)
  g_=trace(m,'L'+name)
  ex=''
  if red:
    P=lambda s,t:Cc+s*uu+t*vv
    ex+=f'<polygon points="{" ".join(f(P(s,t)) for s,t in [(-hw_-B,-hb_-B),(hw_+B,-hb_-B),(hw_+B,hb_+B),(-hw_-B,hb_+B)])}" fill="{RED}"/>'
    col='#FFFFFF'
  else: col=RED
  h=26*sc;p=lambda i,j:Cc+np.array([i*h,j*h])
  ex+=f'<path d="M{f(p(-1,-1))} L{f(p(1,1))} M{f(p(-1,1))} L{f(p(1,-1))}" stroke="{col}" stroke-width="{12*sc:.1f}" fill="none"/>'
  open(name+'.svg','w').write(svg(g_,ex))
  subprocess.run(['node','/tmp/claude-0/s/405783198065/scratchpad/tr/ren.js',name+'.svg',name+'.png','1480'],check=True)
import sys
mk('L1_branco')
mk('L2_vermelho',red=True)
mk('L3_direito',a=0,sc=0.9,ctr=(C0[0]+4,C0[1]+2))
mk('L4_branco_menor',sc=0.88,ctr=C0+np.array([0,4]))
