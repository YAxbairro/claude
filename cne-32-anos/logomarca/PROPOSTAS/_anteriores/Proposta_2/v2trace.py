import numpy as np,subprocess,re
from PIL import Image
from scipy import ndimage as nd
im=Image.open('/tmp/claude-0/-home-user-claude/2daf4f77-fccf-585f-8f21-c2a443327d33/images/29.jpg').convert('RGB')
a=np.asarray(im).astype(float);H,W=a.shape[:2];r,g,b=a[...,0],a[...,1],a[...,2]
lum=(0.299*r+0.587*g+0.114*b)
ink=np.clip((250-lum)/(250-40),0,1)                 # any non-white
red=np.clip((r-(g+b)/2-70)/90,0,1)
light=np.clip((b-r-75)/50,0,1)*np.clip((b-140)/30,0,1)
yy=np.arange(H)[:,None]*np.ones((1,W))
shape_zone=yy<1400
K=3
def layer(mask,name,sig):
  m=Image.fromarray((np.clip(mask,0,1)*255).astype('uint8')).resize((W*K,H*K),Image.BICUBIC)
  bb=np.asarray(m)>127
  if sig>0:
    dd=nd.distance_transform_edt(bb)-nd.distance_transform_edt(~bb);bb=nd.gaussian_filter(dd,sig)>0
  Image.fromarray(((~bb)*255).astype('uint8')).convert('1').save(name+'.pbm')
  subprocess.run(['potrace',name+'.pbm','-s','-o',name+'.svg','-a','1.0','-O','0.4','-t','20'],check=True)
  return re.search(r'(<g transform=.*?</g>)',open(name+'.svg').read(),re.S).group(1)
navy_mask=ink*shape_zone
L={'navy':layer(navy_mask,'v2_navy',2.5),'light':layer(light*shape_zone,'v2_light',2.0),'red':layer(red*shape_zone,'v2_red',2.0),'black':layer(ink*(~shape_zone),'v2_black',0.8)}
import json;json.dump({'W':W,'H':H,'K':K,'L':L},open('v2layers.json','w'))
def build(navy='#0C3661',light_c='#2E74AE',red_c='#E61B27',black='#111111',bg='#FFFFFF',text=True):
  body=L['navy'].replace('#000000',navy)+L['light'].replace('#000000',light_c)+L['red'].replace('#000000',red_c)
  if text:body+=L['black'].replace('#000000',black)
  return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W*K} {H*K}" width="{W}" height="{H}"><rect x="-50%" y="-50%" width="200%" height="200%" fill="{bg}"/>{body}</svg>'
open('V2orig.svg','w').write(build())
