import numpy as np,subprocess,re
from PIL import Image
from scipy import ndimage as nd
im=Image.open('/tmp/claude-0/-home-user-claude/2daf4f77-fccf-585f-8f21-c2a443327d33/images/33.png').convert('RGBA')
bg=Image.new('RGBA',im.size,'white');bg.alpha_composite(im);im=bg.convert('RGB')
P=6;a=np.pad(np.asarray(im).astype(float),((P,P),(P,P),(0,0)),constant_values=255)
H,W=a.shape[:2];r,g,b=a[...,0],a[...,1],a[...,2]
lum=0.299*r+0.587*g+0.114*b
red=np.clip((r-(g+b)/2-60)/80,0,1)
blue=np.clip((b-r-30)/60,0,1)
ink=np.clip((245-lum)/150,0,1)
K=12
def layer(mask,name,sig,grow=0):
  m=Image.fromarray((np.clip(mask,0,1)*255).astype('uint8')).resize((W*K,H*K),Image.BICUBIC)
  bb=np.asarray(m)>127
  dd=nd.distance_transform_edt(bb)-nd.distance_transform_edt(~bb);bb=nd.gaussian_filter(dd,sig)>-grow
  Image.fromarray(((~bb)*255).astype('uint8')).convert('1').save(name+'.pbm')
  subprocess.run(['potrace',name+'.pbm','-s','-o',name+'.svg','-a','1.2','-O','0.6','-t','40'],check=True)
  return re.search(r'(<g transform=.*?</g>)',open(name+'.svg').read(),re.S).group(1)
# sample colours
bm=blue>0.9;rm=red>0.9
print('blue',a[bm].mean(0).round(),'red',a[rm].mean(0).round())
Lb=layer(np.clip(ink*(1-nd.binary_dilation(red>0.3,iterations=1)),0,1),'p3_blue',20,9)
Lr=layer(red,'p3_red',10,4)
import json;json.dump({'W':W,'H':H,'K':K,'B':Lb,'R':Lr},open('p3layers.json','w'))
def build(bl='#184E90',rd='#E30D19',bg='#FFFFFF',tr=False):
  r='' if tr else f'<rect width="100%" height="100%" fill="{bg}"/>'
  return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W*K} {H*K}" width="{W*4}" height="{H*4}">{r}{Lb.replace("#000000",bl)}{Lr.replace("#000000",rd)}</svg>'
open('P3.svg','w').write(build())
open('P3_transparente.svg','w').write(build(tr=True))
