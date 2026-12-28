# monta o banner em SVG (1600×592) — versão igual e versão com fotografias
import json,sys,glob,io,re,base64,numpy as np,cv2
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
from trace import job
B='#01458e';RD='#d30722';T=json.load(open('tr.json'))
def leve(d,t=.012):
    o=''
    for c in re.findall(r'M[^M]+',d):
        P=np.array([[float(v) for v in p.split()] for p in c.strip('MZ').split('L')],np.float32);h=len(P)//2
        P=np.vstack([cv2.approxPolyDP(q[:,None],t,False)[:,0][:-1] for q in(P[:h+1],np.vstack([P[h:],P[:1]]))]);o+='M'+'L'.join(f'{p[0]:.2f} {p[1]:.2f}' for p in P)+'Z'
    return o
T={k:leve(v) for k,v in T.items()}
F={}
def font(p):
    if p not in F:
        t=TTFont(glob.glob('fz/**/'+p,recursive=True)[0]);t.flavor=None;F[p]=(t,t.getGlyphSet(),t.getBestCmap())
    return F[p]
def text(p,s,x,base,h,w,ref,hs=1):
    """texto em curvas: altura h da letra `ref`, largura total w (acerto só no espaço entre letras)"""
    t,gs,cm=font(p);bp=BoundsPen(gs);gs[cm[ord(ref)]].draw(bp);k=h/(bp.bounds[3]-bp.bounds[1]);N=[cm[ord(c)] for c in s]
    b0=BoundsPen(gs);gs[N[0]].draw(b0);b1=BoundsPen(gs);gs[N[-1]].draw(b1);adv=[gs[n].width for n in N];W=sum(adv[:-1])+b1.bounds[2]-b0.bounds[0]
    e=(w/k/hs-W)/(s.count(' ') if hs!=1 else len(N)-1);pen=SVGPathPen(gs,ntos=lambda v:f'{v:.2f}');X=-b0.bounds[0]
    for n,a,ch in zip(N,adv,s):gs[n].draw(TransformPen(pen,(k*hs,0,0,-k,x+X*k*hs,base)));X+=a+(e if hs==1 or ch==' ' else 0)
    return pen.getCommands(),e*k/h
# curva: limites medidos na imagem
f=cv2.imread('ref.jpg').astype(int);xs=[];top=[];bl=[]
for x in range(470,1600,6):
    c=f[384:572,x];r=np.where((c[:,2]>120)&(c[:,1]<120)&(c[:,0]<130))[0]
    if len(r):xs.append(x);top.append(384+r.min());bl.append(384+r.max()+1)
pt=np.polynomial.Polynomial.fit(xs,top,6);pb=np.polynomial.Polynomial.fit(xs,bl,6)
lx=[];ly=[]
for x in range(195,470,6):
    c=f[540:,x];q=np.where((c[:,2]<128)&(c[:,0]>90))[0]
    if len(q):lx.append(x);ly.append(540+q.min())
pl=np.polynomial.Polynomial.fit(lx+list(range(470,560,6)),ly+[pb(x) for x in range(470,560,6)],3)
low=lambda x:float(pl(x) if x<500 else pb(x) if x>545 else pl(x)*(545-x)/45+pb(x)*(x-500)/45)
X=np.r_[np.arange(186,1600,7),1602];blue='M'+'L'.join(f'{x:.1f} {low(x):.2f}' for x in X)+'L1602 594L186 594Z'
XR=np.r_[np.arange(445,1600,7),1602];th=lambda x:float(np.interp(x,[445,560,760,1050],[0,2.0,4.2,5.2]))
red='M'+'L'.join(f'{x:.1f} {low(x)-th(x):.2f}' for x in XR)+'L'+'L'.join(f'{x:.1f} {low(x)+.8:.2f}' for x in XR[::-1])+'Z'
lg=lambda n:'data:image/png;base64,'+base64.b64encode(open(n,'rb').read()).decode()
# logótipo oficial em curvas (a partir do ficheiro de alta resolução)
import potrace
def logo():
    """logótipo horizontal oficial (s13212.png), com as cores da marca"""
    A=cv2.imread('../cne32/im/s13212.png',-1)[...,3]>128;n,l,s,_=cv2.connectedComponentsWithStats(A.astype(np.uint8));yy,xx=np.where(A);k=268.5/(np.ptp(xx)+1);ox=xx.min();oy=yy.min();o=[]
    q=lambda p:f'{69+(p.x-ox)*k:.3f} {63.6+(p.y-oy)*k:.3f}'
    lid=[i for i in range(1,n) if s[i,0]<600 and 60<s[i,1]<200 and s[i,2]>350]
    for col,M in((B,A&~np.isin(l,lid)),(RD,np.isin(l,lid))):
        d=''
        for cv in potrace.Bitmap(~M).trace(turdsize=20,alphamax=1.0,opttolerance=.4):
            d+='M'+q(cv.start_point)+''.join(('L'+q(g.c)+'L'+q(g.end_point)) if g.is_corner else ('C'+q(g.c1)+' '+q(g.c2)+' '+q(g.end_point)) for g in cv.segments)+'Z'
        o.append(f'<path fill="{col}" fill-rule="evenodd" d="{d}"/>')
    print('tampa',len(lid),'altura',np.ptp(yy)*k);return ''.join(o)
W=lambda x,y:f'{1300+x/3:.1f} {75+y/3:.1f}'
wm=f'<g fill="none" stroke="#e9eaef" stroke-width="10.6" stroke-linecap="round" stroke-linejoin="round"><path d="M{W(286,222)}L{W(562,54)}L{W(562,416)}L{W(292,581)}Z"/><path d="M{W(369,274)}L{W(488,350)}M{W(487,214)}L{W(369,410)}"/><path d="M{W(230,342)}L{W(45,466)}L{W(45,512)}L{W(449,768)}L{W(930,478)}M{W(621,264)}L{W(930,444)}"/></g><path d="M{W(45,470)}V{75+905/3}M{W(449,768)}V{75+905/3}" stroke="url(#fd)" stroke-width="10.6" fill="none"/>'
def svg(num):
    g=[f'<rect width="1600" height="592" fill="#fff"/>',wm,logo()]
    g.append(num)
    for k in('data','anos','dos'):g.append(f'<path fill="{B}" fill-rule="evenodd" d="{T[k]}"/>')
    g.append(f'<rect x="592.6" y="191" width="121.4" height="8" fill="{RD}"/>')
    d,e=text('source-sans-3-latin-500-normal.woff2','como órgão permanente e independente',589,391.6,18.3,658.3,'n',1.025);print('como',round(e,3));g.append(f'<path fill="{B}" d="{d}"/>')
    g+= [f'<path fill="{B}" d="{blue}"/>',f'<path fill="{RD}" d="{red}"/>']
    d,e=text('gantari-latin-700-normal.woff2','A democracia constrói-se com a participação de todos.',880,515.0,18.3,695.5,'A');print('dem',round(e,3));g.append(f'<path fill="#fff" d="{d}"/>')
    g.append(f'<path fill="#fff" fill-rule="evenodd" d="{T["par"]}"/>')
    return f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1600 592" width="1600" height="592"><defs><linearGradient id="fd" gradientUnits="userSpaceOnUse" x1="0" y1="{75+770/3}" x2="0" y2="{75+905/3}"><stop offset="0" stop-color="#e9eaef"/><stop offset="1" stop-color="#e9eaef" stop-opacity="0"/></linearGradient><clipPath id="c32"><path clip-rule="evenodd" d="{T["n32"]}"/></clipPath></defs>'+''.join(g)+'</svg>'
if __name__=='__main__':
    open('igual.svg','w').write(svg(f'<path fill="{B}" fill-rule="evenodd" d="{T["n32"]}"/>'))
