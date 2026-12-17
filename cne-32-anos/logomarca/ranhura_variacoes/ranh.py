exec(open('final.py').read().split('\nVB=(')[0])
from shapely.geometry import Polygon
from shapely import affinity
RED='441.5,267.0 456.6,321.5 397.2,383.1 382.1,328.6'
bp=[tuple(map(float,p.split(','))) for p in RED.split()]
def poly(pts,fill):return '<polygon points="'+' '.join(f'{x:.1f},{y:.1f}' for x,y in pts)+f'" fill="{fill}"/>'
def halo(pts,g,fill):
  P=Polygon(pts).buffer(g,join_style=2);return poly(list(P.exterior.coords),fill)
def moved(pts,dx,dy):return [(x+dx,y+dy) for x,y in pts]
base=finalmark()
redpoly=f'<polygon points="{RED}" fill="{RD}"/>'
assert redpoly in base
def variant(lidx=474,bpts=bp,mode='plain',g=8,slot=None):
  m=base.replace('M474,302 L521,302',f'M{lidx},302 L521,302')
  m=m.replace(redpoly,'')
  i=m.index('<line')   # insert before cut line
  add=''
  if mode=='plain':add=poly(bpts,RD)
  elif mode=='halo':add=halo(bpts,g,'#FFFFFF')+poly(bpts,RD)
  elif mode=='behind':  # ballot behind the lid: draw ballot under, then lid piece again on top with white outline
    lid=f'<path d="M{lidx},302 L521,302" fill="none" stroke="#FFFFFF" stroke-width="{56+2*g}" stroke-linecap="butt"/><path d="M{lidx},302 L521,302" fill="none" stroke="{BL}" stroke-width="56" stroke-linecap="butt"/>'
    add=poly(bpts,RD)+lid
  if slot:add=slot+add
  return m[:i]+add+m[i:]
# directions
import numpy as np
dv=np.array([333-521,499-302.]);dv/=np.linalg.norm(dv);nv=np.array([dv[1],-dv[0]])   # nv points down-right (towards diagonal)
if nv[0]<0:nv=-nv
V={}
V['R1']=variant()                                                    # actual
V['R2']=variant(bpts=moved(bp,*(nv*22)),mode='halo',g=7)             # ballot inserted into the diagonal's slot
V['R3']=variant(lidx=400,mode='halo',g=7)                            # longer lid, ballot passes through a slot in it
V['R4']=variant(lidx=400,mode='behind',g=7)                          # longer lid in front, ballot goes in behind it
# R5: longer lid with an explicit slot (white gap) and the ballot dropping into it from above
sl=moved(bp,0,-40)
slotp=halo([(x,y) for x,y in moved(bp,0,-40)],7,'#FFFFFF')
V['R5']=variant(lidx=400,bpts=sl,mode='halo',g=7)
VS=(-10,0,820,700)
for k,b in V.items():open(f'{k}.svg','w').write(svg(b,VS))
# --- refined set ---
from shapely.geometry import Polygon as SP
Aw=np.array([521,302.]);nup=-nv                      # nup: from diagonal towards the ballot (up-left)
edgeP=Aw+nup*28                                       # point on diagonal's upper-left edge
def dist_to_edge(p):return (np.array(p)-edgeP)@nup     # >0 outside diagonal
bpa=np.array(bp);perp=[dist_to_edge(p) for p in bp];print('ballot dist to edge min/max',min(perp),max(perp))
bwid=max(perp)-min(perp)
def half_keep(off,keep_out=True):
  P=edgeP+nup*off;n=nup if keep_out else -nup
  return ' '.join(f'{q[0]:.1f},{q[1]:.1f}' for q in [P+dv*3000,P-dv*3000,P-dv*3000+n*3000,P+dv*3000+n*3000])
def inserted(frac,slit=7,down=18):
  shift=nv*(min(perp)+frac*bwid)+dv*down          # move so 'frac' of its width is inside the diagonal
  pts=moved(bp,*shift)
  m=base.replace(redpoly,'');i=m.index('<line')
  P=SP(pts);ln=P.length
  # slot: white strip along the diagonal's edge, a bit longer than the ballot contact
  proj=[(np.array(p)-edgeP)@dv for p in pts];a0,a1=min(proj)-10,max(proj)+10
  s0=edgeP+dv*a0;s1=edgeP+dv*a1
  slot=f'<line x1="{s0[0]:.1f}" y1="{s0[1]:.1f}" x2="{s1[0]:.1f}" y2="{s1[1]:.1f}" stroke="#FFFFFF" stroke-width="{slit}"/>'
  clip=f'<defs><clipPath id="out"><polygon points="{half_keep(slit/2)}"/></clipPath></defs>'
  add=clip+slot+f'<g clip-path="url(#out)">'+poly(pts,RD)+'</g>'
  return m[:i]+add+m[i:]
def notch(depth=18,g=6,down=18):
  shift=nv*(min(perp)+depth)+dv*down;pts=moved(bp,*shift)
  m=base.replace(redpoly,'');i=m.index('<line')
  return m[:i]+halo(pts,g,'#FFFFFF')+poly(pts,RD)+m[i:]
V2={'R1':base,'R2':notch(),'R3':inserted(0.35),'R4':inserted(0.6),'R5':inserted(0.35,slit=12)}
for k,b in V2.items():open(f'{k}.svg','w').write(svg(b,VS))
def slotted(depth=16,slit=6,frac=0.6,down=18,halo_g=0):
  shift=nv*(min(perp)+frac*bwid)+dv*down;pts=moved(bp,*shift)
  m=base.replace(redpoly,'');i=m.index('<line')
  proj=[(np.array(p)-edgeP)@dv for p in pts];a0,a1=min(proj)-4,max(proj)+4
  c=edgeP-nup*(depth+slit/2)                      # slot centre line, inside the diagonal
  s0=c+dv*a0;s1=c+dv*a1
  slot=f'<line x1="{s0[0]:.1f}" y1="{s0[1]:.1f}" x2="{s1[0]:.1f}" y2="{s1[1]:.1f}" stroke="#FFFFFF" stroke-width="{slit}"/>'
  clip=f'<defs><clipPath id="out"><polygon points="{half_keep(-depth)}"/></clipPath></defs>'
  red_=poly(pts,RD)
  if halo_g:red_=halo(pts,halo_g,'#FFFFFF')+red_
  add=clip+f'<g clip-path="url(#out)">{red_}</g>'+slot
  return m[:i]+add+m[i:]
V3={'R1':base,'R2':notch(),'R3':slotted(16,6,0.55),'R4':slotted(22,7,0.75),'R5':slotted(16,6,0.55,halo_g=5)}
for k,b in V3.items():open(f'{k}.svg','w').write(svg(b,VS))
