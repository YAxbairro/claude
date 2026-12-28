# tempo do filme aprovado (f) <-> tempo da voz original, sem cortes (u). A voz original entra em 1,00 s.
import json,numpy as np
OFF=1.0
T=[t for t in json.load(open('../voz/n7/T.json')) if t[1]>t[0] and t[2]<167]
K=[(t[2]+OFF,t[0],1.) for t in T]+[(t[3]+OFF,t[1],.5) for t in T]+[(168.3,187.45,2.),(173.8,193.05,1.),(0,0,8.)]
D=round((173.8+202-193.05)*25)/25
h=.1;g=np.arange(0,D+h,h);n=len(g);A=[];b=[]
def row(ix,v,r,w):
    q=np.zeros(n);q[ix]=v;A.append(q*w);b.append(r*w)
for u,f,w in K:i=min(n-2,int(u/h));a=u/h-i;row([i,i+1],[1-a,a],f,w)
for i in range(1,n-1):row([i-1,i,i+1],[1,-2,1],0,28.)
for i in range(int(174.5/h),n):row([i],[1],193.05+g[i]-173.8,3.)
F=np.linalg.lstsq(np.array(A),np.array(b),rcond=None)[0];F=np.maximum.accumulate(F);F[0]=0
f_of=lambda u:np.interp(u,g,F);u_of=lambda f:np.interp(f,F,g)
if __name__=='__main__':
    s=np.diff(F)/h;print('D',D,'ritmo min %.2f médio %.2f máx %.2f'%(s.min(),s.mean(),s.max()))
    d=[float(f_of(t[2]+OFF)-t[0]) for t in T];print('desvio frases médio %.2f máx %.2f'%(np.mean(np.abs(d)),np.max(np.abs(d))),[(round(x,2),t[4][:18]) for x,t in zip(d,T) if abs(x)>.45])
    json.dump([round(float(x),4) for x in f_of(np.arange(round(D*25))/25)],open('../n/warp.json','w'))
