import numpy as np
from PIL import Image,ImageDraw
exec(open('base.py').read().split('pu=np.polyfit')[0])
U=U[U[:,0]<=350];L=L[L[:,0]<=350]
pu=np.polyfit(U[:,0],U[:,1],2);pl=np.polyfit(L[:,0],L[:,1],2)
def meet(p):
  for x in np.arange(340,560,0.25):
    y=np.polyval(p,x)
    if x>=bandL(y): return x,y
xu,yu=meet(pu);xl,yl=meet(pl)
print('upper meets',xu,yu,'lower meets',xl,yl,'coef',pu,pl)
K=4
E=[(345,398),(455,343),(532,383),(532,458),(470,502),(400,542),(338,532)]
def poly_mask(pts,shape):
  im=Image.new('L',(shape[1]*K,shape[0]*K),0);ImageDraw.Draw(im).polygon([(x*K,y*K) for x,y in pts],fill=255);return np.asarray(im)>0
big=np.asarray(Image.fromarray((bl*255).astype('uint8')).resize((W*K,H*K),Image.BICUBIC))>127
Em=poly_mask(E,bl.shape)
band=[(bandL(TOP),TOP),(bandR(TOP),TOP),(bandR(700),700),(bandL(700),700)]
xs=np.arange(330,xu,0.5);up=[(x,np.polyval(pu,x)) for x in xs]
xs2=np.arange(330,xl,0.5);lo=[(x,np.polyval(pl,x)) for x in xs2]
curve=up+[(xu,yu),(bandL(yu+30),yu+30),(xl,yl)]+lo[::-1]
Bm=poly_mask(band,bl.shape);Cm=poly_mask(curve,bl.shape)
clean=(big&~Em)|((Bm|Cm)&Em)
np.save('clean.npy',clean)
Image.fromarray((~clean*255).astype('uint8')).save('clean.png')
json=dict(xu=xu,yu=yu,xl=xl,yl=yl,pu=pu.tolist(),pl=pl.tolist())
import json as J;J.dump(json,open('geo.json','w'))
