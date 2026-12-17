exec(open('l3cut.py').read().split("def T2")[0])
def finalmark(fg=BL,ac=RD):
  m=cutmark(fg,ac,mid=True)
  return re.sub(r'<polygon points="[^"]*" fill="'+ac+'"/>(<line)', r'\1', m)
import re
def T2(col):return txt(xl(400)+26,410,col)
VB=(-10,0,1210,700)
open('FIN.svg','w').write(svg(finalmark()+T2(DK),VB))
open('FINn.svg','w').write(svg(finalmark('#FFFFFF')+T2('#FFFFFF'),VB,BL))
VS=(-10,0,820,700)
open('FINs.svg','w').write(svg(finalmark(),VS))
open('FINsn.svg','w').write(svg(finalmark('#FFFFFF'),VS,BL))
