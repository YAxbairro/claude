# divide cada algarismo em faixas e cada faixa em células que seguem os traços do 32
import json,numpy as np,cv2,re
T=json.load(open('tr.json'));SH=.25;Y0,Y1=147,524
D=[np.array([[float(v) for v in p.split()] for p in c.strip('MZ').split('L')]) for c in re.findall(r'M[^M]+',T['n32'])]
D.sort(key=lambda d:d[:,0].min())
def cells(rows=((147,236),(236,330),(330,428),(428,524)),tw=(79,100,86,84)):
    O=[]
    for di,d in enumerate(D):
        q=d.copy();q[:,0]+=(q[:,1]-Y1)*SH      # endireita a inclinação
        m=np.zeros((600,700),np.uint8);cv2.fillPoly(m,[np.round((q+[60,0])*8).astype(np.int32)],1,shift=3)
        for r,(a,b) in enumerate(rows):
            c=np.where(m[a:b].sum(0)>2)[0]-60;S=np.split(c,np.where(np.diff(c)>10)[0]+1)
            for s in S:
                if len(s)<8:continue
                n=max(1,round(len(s)/tw[r]));e=np.linspace(s[0]-2,s[-1]+3,n+1)
                for u,v in zip(e,e[1:]):
                    cov=m[a:b,int(u)+60:int(v)+60].mean();O.append((di,r,float(u),float(v),a,b,round(float(cov),2)))
    return O
if __name__=='__main__':
    C=cells();print(len(C))
    for i,c in enumerate(C):print(i,c)
