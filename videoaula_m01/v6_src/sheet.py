import sys,glob
from PIL import Image, ImageDraw
ts=sys.argv[2:];cols=4;w,h=480,270
W=Image.new('RGB',(cols*w,((len(ts)+cols-1)//cols)*h))
for i,t in enumerate(ts):
    im=Image.open(f'ck/{float(t):.2f}.jpg').resize((w,h));ImageDraw.Draw(im).text((4,4),t,fill='yellow');W.paste(im,((i%cols)*w,(i//cols)*h))
W.save(sys.argv[1],quality=85)
