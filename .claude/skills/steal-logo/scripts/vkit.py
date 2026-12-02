"""vkit: kit vetorial (shapely) para redesenhar logos com rigor e exportar SVG limpo (so <path>).
Uso: from vkit import *   (pip install shapely)"""
import math
from shapely.geometry import Polygon, Point, LineString, box
from shapely.ops import unary_union
from shapely import affinity as af

def pt(c,r,a): return (c[0]+r*math.cos(math.radians(a)), c[1]+r*math.sin(math.radians(a)))
def circle(c,r): return Point(*c).buffer(r,resolution=128)
def arcpts(c,r,a0,a1,n=400): return [pt(c,r,a0+(a1-a0)*i/n) for i in range(n+1)]
def ring(c,r,w,a0,a1,n=400):
    """arco com espessura constante w, pontas retas (radiais). Angulos em graus, sentido do ecra (y para baixo)."""
    o=arcpts(c,r+w/2,a0,a1,n); i=arcpts(c,r-w/2,a0,a1,n)
    return Polygon(o+i[::-1]).buffer(0)
def ribbon(pts,wf):
    """faixa ao longo de uma linha central qualquer; wf(s,T)->largura (s=distancia percorrida, T=total). Pontas perpendiculares."""
    n=len(pts); cum=[0]
    for k in range(1,n): cum.append(cum[-1]+math.dist(pts[k],pts[k-1]))
    T=cum[-1]; o=[]; i=[]
    for k,p in enumerate(pts):
        a=pts[max(k-1,0)]; b=pts[min(k+1,n-1)]; dx,dy=b[0]-a[0],b[1]-a[1]; l=math.hypot(dx,dy) or 1
        nx,ny=-dy/l,dx/l; w=max(wf(cum[k],T),0.2)/2
        o.append((p[0]+nx*w,p[1]+ny*w)); i.append((p[0]-nx*w,p[1]-ny*w))
    return Polygon(o+i[::-1]).buffer(0)
def taper(w0,power=1.0,start=0.0):
    """largura constante w0 ate 'start' (fracao) e depois afila ate 0"""
    return lambda s,T: w0 if s/T<=start else w0*(1-(s/T-start)/(1-start))**power
def lens(h,w,c=(0,0)):
    """lente/vesica vertical (altura h, largura w)"""
    a=w/2; b=h/2; R=(b*b+a*a)/(2*a); d=R-a
    return circle((c[0]-d,c[1]),R).intersection(circle((c[0]+d,c[1]),R))
def bezier(p0,p1,p2,p3,n=160):
    return [((1-t)**3*p0[0]+3*(1-t)**2*t*p1[0]+3*(1-t)*t*t*p2[0]+t**3*p3[0],(1-t)**3*p0[1]+3*(1-t)**2*t*p1[1]+3*(1-t)*t*t*p2[1]+t**3*p3[1]) for t in [k/n for k in range(n+1)]]
def halfplane(p,ang,keep):
    """semiplano limitado pela reta por p com angulo ang (graus), do lado do ponto keep"""
    d=(math.cos(math.radians(ang)),math.sin(math.radians(ang))); n=(-d[1],d[0]); B=2000
    s=1 if (keep[0]-p[0])*n[0]+(keep[1]-p[1])*n[1]>0 else -1
    a=(p[0]-d[0]*B,p[1]-d[1]*B); b=(p[0]+d[0]*B,p[1]+d[1]*B)
    return Polygon([a,b,(b[0]+n[0]*B*s,b[1]+n[1]*B*s),(a[0]+n[0]*B*s,a[1]+n[1]*B*s)])
def slot(p0,ang,length,w0,w1=None):
    """corte/rasgo: faixa a partir de p0 no angulo ang, largura w0 -> w1 (cunha)"""
    w1=w0 if w1 is None else w1; d=(math.cos(math.radians(ang)),math.sin(math.radians(ang))); n=(-d[1],d[0])
    e=(p0[0]+d[0]*length,p0[1]+d[1]*length)
    return Polygon([(p0[0]+n[0]*w0/2,p0[1]+n[1]*w0/2),(e[0]+n[0]*w1/2,e[1]+n[1]*w1/2),(e[0]-n[0]*w1/2,e[1]-n[1]*w1/2),(p0[0]-n[0]*w0/2,p0[1]-n[1]*w0/2)])
def mirror(g,axis_x=0): return af.scale(g,-1,1,origin=(axis_x,0))
def interlace(top,bottom,where,gap=10,radius=60):
    """entrelace: 'top' passa por cima de 'bottom' na zona 'where' (ponto), com folga gap"""
    return bottom.difference(top.buffer(gap,join_style=2).intersection(circle(where,radius)))
def round_corners(g,r): return g.buffer(-r,join_style=1).buffer(r,join_style=1)
def fit(layers,size=200):
    allg=unary_union([g for g,_ in layers]); x0,y0,x1,y1=allg.bounds
    k=size/max(x1-x0,y1-y0); cx,cy=(x0+x1)/2,(y0+y1)/2
    return [(af.scale(af.translate(g,-cx,-cy),k,k,origin=(0,0)),c) for g,c in layers]
def path(g):
    polys=g.geoms if hasattr(g,'geoms') else [g]; d=[]
    for p in polys:
        if p.geom_type!='Polygon' or p.area<1: continue
        for r in [p.exterior,*p.interiors]:
            d.append('M'+' L'.join(f'{x:.2f},{y:.2f}' for x,y in list(r.coords)[:-1])+'Z')
    return ' '.join(d)
def to_svg(layers,palette,bg=None,vb=(-120,-120,240,240)):
    """layers: [(geometria,'papel')]; palette: {'papel':'#hex'}; bg: cor de fundo ou None (transparente)"""
    s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb[0]} {vb[1]} {vb[2]} {vb[3]}">'
    if bg: s+=f'<rect x="{vb[0]}" y="{vb[1]}" width="{vb[2]}" height="{vb[3]}" fill="{bg}"/>'
    for g,role in layers: s+=f'<path fill-rule="evenodd" fill="{palette.get(role,role)}" d="{path(g)}"/>'
    return s+'</svg>'
