import numpy as np,subprocess,re
from PIL import Image
from scipy import ndimage as nd
c=np.load('clean.npy')
dd=nd.distance_transform_edt(c)-nd.distance_transform_edt(~c);b=nd.gaussian_filter(dd,3.0)>0
Image.fromarray(((~b)*255).astype('uint8')).convert('1').save('cb.pbm')
subprocess.run(['potrace','cb.pbm','-s','-o','cb.svg','-a','1.0','-O','0.4','-t','30'],check=True)
g=re.search(r'(<g transform=.*?</g>)',open('cb.svg').read(),re.S).group(1)
H,W=b.shape
open('base_g.txt','w').write(g)
print(H,W)
