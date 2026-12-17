exec(open('l3w.py').read().split("for W in (56,):")[0])
W=56
P0=(745,250.);P1=(575,650.)
xl=lambda y:P0[0]+(P1[0]-P0[0])*(y-P0[1])/(P1[1]-P0[1])
def cutmark(fg=BL,ac=RD,mid=True,bg='#FFFFFF'):
  m=mark1(W,fg,ac)
  if not mid:m=m.replace(f'<polygon points="{red}" fill="{ac}"/>','')
  # split: everything except the 2 stays; the 2 gets masked
  i=m.index(f'<path d="{p2}"');j=m.index('/>',i)+2;p2s=m[i:j];rest=m[:i]+m[j:]
  dx,dy=P1[0]-P0[0],P1[1]-P0[1];A=(P0[0]-dx*3,P0[1]-dy*3);B=(P1[0]+dx*3,P1[1]+dy*3)
  mk=f'<defs><mask id="c2" maskUnits="userSpaceOnUse" x="-2000" y="-2000" width="5000" height="5000"><rect x="-2000" y="-2000" width="5000" height="5000" fill="#fff"/><polygon points="{A[0]},{A[1]} {B[0]},{B[1]} 3000,3000 3000,-3000" fill="#000"/></mask></defs>'
  y0,y1=535-W/2,535+W/2;g=14
  bw=690-xl(535);piece=f'<polygon points="{xl(y0)+g},{y0} {xl(y0)+g+bw},{y0} {xl(y1)+g+bw},{y1} {xl(y1)+g},{y1}" fill="{ac}"/>'
  line=f'<line x1="{xl(265)}" y1="265" x2="{xl(640)}" y2="640" stroke="{fg}" stroke-width="3"/>'
  return mk+rest+f'<g mask="url(#c2)">{p2s}</g>'+piece+line
def T2(col):return txt(xl(400)+26,410,col)
VB=(30,30,1150,640)
for nm,mid in (('A',True),('B',False)):
  open(f'C{nm}.svg','w').write(svg(cutmark(mid=mid)+T2(DK),VB))
  open(f'C{nm}n.svg','w').write(svg(cutmark('#FFFFFF',mid=mid)+T2('#FFFFFF'),VB,BL))
