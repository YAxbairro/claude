import numpy as np,subprocess,re,math,json
from PIL import Image,ImageDraw
from scipy import ndimage as nd
BL='#05539A';RED='#CA1C24';K=4
clean=np.load('../ur/clean.npy');H,W=clean.shape
bandL=lambda y:383-0.95*(y-520)
th=math.radians(26.3);u=np.array([math.cos(th),-math.sin(th)]);v=np.array([math.sin(th),math.cos(th)])
C0=np.array([422.6,435.0]);C=C0;SH=12.4;BW,BH=105.8,96.4;B=5;G=6;O=34;T=11
def pm(pts):
  im=Image.new('L',(W,H),0);ImageDraw.Draw(im).polygon([(float(x)*K,float(y)*K) for x,y in pts],fill=255);return np.asarray(im)>0
def rect(s0,s1,t0,t1):  # along u from s0..s1, along v from t0..t1 (relative to C)
  return [C+s0*u+t0*v,C+s1*u+t0*v,C+s1*u+t1*v,C+s0*u+t1*v]
hw=BW/2;hb=BH/2
def build(lip=True,slot=True,sc=1.0):
  global C,hw,hb
  hw=BW*sc/2;hb=BH*sc/2
  C=C0+SH*u+(1-sc)*(BH/2)*v
  m=clean.copy()
  if lip:
    # lower lip outside band: below slot, thickness T, from slot left end to band (merge)
    m|=pm(rect(-hw-B-O,0,hb+G,hb+G+T))
  # slot opening (white) both sides of ballot
  outband=pm([(0,0),(0,800),(bandL(800),800),(bandL(0),0)])
  if slot: m&=~pm(rect(hw+B,hw+B+O,hb,hb+G))
  if lip: m&=~(pm(rect(-hw-B-O,-hw-B,hb,hb+G))&outband)
  if not lip:
    pass
  # ballot: outer blue, inner white (down to slot line hb)
  m|=pm(rect(-hw-B,hw+B,-hb-B,hb))
  m&=~pm(rect(-hw,hw,-hb,hb))
  return m
def trace(mask,name):
  dd=nd.distance_transform_edt(mask)-nd.distance_transform_edt(~mask);b=nd.gaussian_filter(dd,2.5)>0
  Image.fromarray(((~b)*255).astype('uint8')).convert('1').save(name+'.pbm')
  subprocess.run(['potrace',name+'.pbm','-s','-o',name+'_t.svg','-a','1.0','-O','0.4','-t','30'],check=True)
  return re.search(r'(<g transform=.*?</g>)',open(name+'_t.svg').read(),re.S).group(1).replace('#000000',BL)
f=lambda p:f'{p[0]:.2f},{p[1]:.2f}'
def X(aligned,span=52,st=12,sc=1.0):
  span*=sc;st*=sc
  h=span/2
  if aligned: a,b=u,v
  else: a,b=np.array([1.,0]),np.array([0,1.])
  p=lambda i,j:C+i*h*a+j*h*b
  return f'<path d="M{f(p(-1,-1))} L{f(p(1,1))} M{f(p(-1,1))} L{f(p(1,-1))}" stroke="{RED}" stroke-width="{st}" fill="none"/>'
def svg(g,extra,vb="40 140 740 600",w=1480,h=1200):
  return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" width="{w}" height="{h}"><rect x="-100" y="-100" width="2000" height="2000" fill="#FFFFFF"/><g transform="scale(0.25)">{g}</g>{extra}</svg>'
V={'1_com_ranhura':(True,1.0),'2_sem_ranhura':(False,1.0),'3_com_ranhura_boletim_90':(True,0.9)}
for k,(sl,sc) in V.items():
  g=trace(build(False,sl,sc),'m'+k)
  open(k+'.svg','w').write(svg(g,X(False,sc=sc)))
  subprocess.run(['node','/tmp/claude-0/s/405783198065/scratchpad/tr/ren.js',k+'.svg',k+'.png','1480'],check=True)
