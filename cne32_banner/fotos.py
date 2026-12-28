# 32 preenchido com fotografias: o 3 com as mais antigas, o 2 com as mais recentes
import sys,numpy as np,cv2,base64
from build import svg,T,B
from cells import cells,D,SH,Y1
P4,P5,PH='../n/p4/','../n/p5/','../n/ph/'
# célula: (ficheiro, x e y do assunto na foto, ampliação)
F={0:('../cne32/im/arq1990w.jpg',.52,.30,1.0),1:(PH+'mesa.jpg',.62,.42,1.0),2:(P5+'mao5.jpg',.55,.52,1.15),3:(P5+'rua.jpg',.45,.5,1.0),4:(P4+'lei.jpg',.5,.17,1.25),5:(P5+'bo75.jpg',.55,.10,1.35),6:(PH+'povo.jpg',.4,.4,1.0),7:(P4+'p33.jpg',.45,.5,1.15),
8:(PH+'praca.jpg',.5,.55,1.0),9:(P4+'w010.jpg',.55,.5,1.0),10:(P5+'form17.jpg',.35,.45,1.05),
11:(P4+'w222.jpg',.5,.5,1.0),12:(P5+'w012g.jpg',.35,.35,1.05),13:(P5+'w225.jpg',.3,.55,1.0),14:(P4+'w300.jpg',.4,.5,1.0),15:(P4+'leg26_5X4A4940.jpg',.52,.42,1.15),16:(P4+'leg26_5X4A4971.jpg',.5,.5,1.0),17:(P4+'merc_5X4A7763.jpg',.35,.4,1.15),18:(P4+'igual.jpg',.7,.38,1.2),19:(P4+'cermi_5X4A5815.jpg',.72,.42,1.0),20:(P4+'univ_5X4A7931.jpg',.45,.42,1.0)}
def num(Q=4,G=1.6):
    m=np.zeros((600,600),np.uint8);cv2.fillPoly(m,[np.round(d*8).astype(np.int32) for d in D],1,shift=3);o=[];de=[]
    for i,(di,r,u,v,a,b,c) in enumerate(cells()):
        f,fx,fy,z=F[i];s=lambda y:-(y-Y1)*SH;p=np.array([[u+s(a)+G/2,a+G/2],[v+s(a)-G/2,a+G/2],[v+s(b)-G/2,b-G/2],[u+s(b)+G/2,b-G/2]])
        k=np.zeros_like(m);cv2.fillPoly(k,[np.round(p).astype(np.int32)],1);k&=m
        # só o algarismo desta célula
        yy,xx=np.where(k);cx,cy=xx.mean(),yy.mean();x0,x1,y0,y1=xx.min()-1,xx.max()+2,yy.min()-1,yy.max()+2
        I=cv2.imread(f);h,w=I.shape[:2];W,H=x1-x0,y1-y0;e=max(W/w,H/h)*z
        X=np.clip(cx-fx*w*e,x1-w*e,x0);Y=np.clip(cy-fy*h*e,y1-h*e,y0)
        M=np.float32([[e*Q,0,(X-x0)*Q],[0,e*Q,(Y-y0)*Q]]);S=int(np.ceil(1/(e*Q)));J=I
        if e*Q<1:J=cv2.resize(I,None,fx=e*Q,fy=e*Q,interpolation=cv2.INTER_AREA);M=np.float32([[1,0,(X-x0)*Q],[0,1,(Y-y0)*Q]])
        J=cv2.warpAffine(J,M,(int(W*Q),int(H*Q)),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
        lab=cv2.cvtColor(J,cv2.COLOR_BGR2LAB).astype(np.float32);l=lab[...,0];lo,hi=np.percentile(l,(1.5,98.5));lab[...,0]=np.clip((l-lo)/(hi-lo),0,1)*235+8;J=cv2.cvtColor(lab.astype(np.uint8),cv2.COLOR_LAB2BGR)
        if f.endswith('lei.jpg'):J=(J*np.array([.70,.86,.94])).astype(np.uint8)   # tom de papel antigo
        d='data:image/jpeg;base64,'+base64.b64encode(cv2.imencode('.jpg',J,[1,92])[1]).decode()
        de.append(f'<clipPath id="k{i}"><polygon points="{" ".join(f"{q[0]:.2f},{q[1]:.2f}" for q in p)}"/></clipPath>')
        o.append(f'<g clip-path="url(#k{i})"><image x="{x0}" y="{y0}" width="{W}" height="{H}" preserveAspectRatio="none" xlink:href="{d}"/></g>')
        if e*Q>1.6:print('pouca resolução',i,f,round(e*Q,2))
    return f'<defs>{"".join(de)}</defs><g clip-path="url(#c32)"><rect x="20" y="130" width="540" height="410" fill="#fff"/>{"".join(o)}<path d="{T["n32"]}" fill="none" stroke="{B}" stroke-width="9"/></g>'
if __name__=='__main__':open('fotos.svg','w').write(svg(num()))
