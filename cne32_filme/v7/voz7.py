# narração v7 (voz nova): cada frase vai para a marca da sua imagem; ritmo um pouco mais lento, sem silêncios longos
import subprocess,numpy as np,json,re
from scipy.signal import butter,sosfilt
from scipy.ndimage import gaussian_filter1d
from scipy.optimize import linprog
from scipy.io import wavfile
SR=48000;D=202.0
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','../voz/n7/n.wav','-af','highpass=f=65,afftdn=nr=10:nf=-48','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(np.float64)
def env(x,ms):k=int(ms*48)|1;c=np.cumsum(np.pad(x**2,(k//2+1,k//2)));return np.sqrt(np.maximum(1e-12,(c[k:]-c[:-k])/k))[:len(x)]
e=env(x,400);x*=10**(-19/20)/np.sqrt((x[e>.02]**2).mean())
db=20*np.log10(env(x,25)[::480]+1e-7);q=db<-41
# pausas reais
S=[];i=0
while i<len(q):
    if q[i]:
        j=i
        while j<len(q) and q[j]:j+=1
        if j-i>=17:S.append((i/100,j/100))
        i=j
    else:i+=1
cut=[0]+[(a+b)/2 for a,b in S if a>.3 and b<len(x)/SR-.2]+[len(x)/SR]
sp=lambda a,b:[next((t for t in np.arange(a,b,.01) if db[min(len(db)-1,int(t*100))]>-41),a),next((t for t in np.arange(b-.01,a,-.01) if db[min(len(db)-1,int(t*100))]>-41),b)]
seg=[sp(a,b) for a,b in zip(cut,cut[1:])];seg=[s for s in seg if s[1]-s[0]>.12]
# palavras: tempo novo -> tempo do filme
W=[]
for f,a,z in(('p000',0,44.0),('p044',44.0,88.0),('p088',88.0,131.0),('p131',131.0,999)):W+=[w for w in json.load(open(f'../voz/n7/{f}.json')) if a<=w[0]<z]
T=[t for t in json.load(open('../voz/n7/T.json')) if t[2]<167]
T=[t for t in T if t[1]>t[0]]+[[187.5,193.0,167.3,172.8,'fim']]
def film(t):
    for o0,o1,n0,n1,_ in T:
        if n0-.02<=t<=n1+.02:return o0+(t-n0)/(n1-n0)*(o1-o0)
    X=sorted([(p[2],p[0]) for p in T]+[(p[3],p[1]) for p in T]);return float(np.interp(t,*zip(*X)))
# só se abre pausa onde há pontuação; a meio da frase fica a respiração original
def last(t):
    p=[w for w in W if (w[0]+w[1])/2<t+.05];return p[-1][2] if p else ''
M=[list(seg[0])]
for a,b in seg[1:]:
    w=last(M[-1][1])
    if w and (w[-1] in ',.;' or w=='todos'):M.append([a,b])
    else:M[-1][1]=b
seg=M
n=len(seg);L=np.array([b-a for a,b in seg]);C=np.array([(film(a)+film(b))/2 for a,b in seg]);A=np.array([film(a) for a,b in seg])
R=1.075;G0=np.array([seg[i+1][0]-seg[i][1] for i in range(n-1)])
# variáveis: início s, |desvio| d, folga acima de 0.85 s h
c=np.r_[np.zeros(n),np.ones(n),np.full(n-1,3.0)];Au=[];b=[]
LR=L*R
for i in range(n):
    r=np.zeros(3*n-1);r[i]=1;r[n+i]=-1;Au.append(r.copy());m=.6*A[i]+.4*(C[i]-LR[i]/2);b.append(m);r[i]=-1;Au.append(r);b.append(-m)
for i in range(n-1):
    r=np.zeros(3*n-1);r[i]=1;r[i+1]=-1;Au.append(r.copy());b.append(-LR[i]-min(G0[i],.45)*1.0);r[i]=-1;r[i+1]=1;r[2*n+i]=-1;Au.append(r);b.append(LR[i]+.85)
for i in range(n-1):
    r=np.zeros(3*n-1);r[i]=-1;r[i+1]=1;Au.append(r);b.append(LR[i]+1.05)
res=linprog(c,np.array(Au),b,bounds=[(.7,D)]*n+[(0,None)]*(2*n-1));s=res.x[:n];print(n,'blocos',res.message)
d=20*np.log10(env(x,18)+1e-7);y=x*10**(gaussian_filter1d(np.minimum(0,(-20-d)*.3),SR*.012)/20)*10**(2/20)
v=np.zeros(int(D*SR))
import os
for i,(a,b_) in enumerate(seg):
    p=.05;k=y[max(0,int((a-p)*SR)):int((b_+.09)*SR)].astype(np.float32)
    z=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',f'rubberband=tempo={1/R:.5f}:transients=smooth:formant=preserved:pitchq=quality','-f','f32le','-'],input=k.tobytes(),capture_output=True).stdout
    z=np.frombuffer(z,np.float32).astype(np.float64).copy();f=int(.02*SR);g=int(.05*SR);z[:f]*=np.linspace(0,1,f);z[-g:]*=np.linspace(1,0,g);o=max(0,int((s[i]-p*R)*SR));v[o:o+len(z)]+=z[:len(v)-o]
O=[]
for a,b_,w,_ in W:
    i=int(np.argmin([max(sa-a,a-sb,0) for sa,sb in seg]));f=lambda t:round(float(s[i]+np.clip(t-seg[i][0],0,L[i])*R),2);O.append([f(a),f(b_),w])
json.dump(O,open('w7.json','w'));wavfile.write('voz7.wav',SR,v.astype(np.float32))
e=env(v,20)[::SR//50];e/=e.max();json.dump([round(float(u),3) for u in e],open('../n/voz7.json','w'))
gap=s[1:]-s[:-1]-LR[:-1];print('pausa máx %.2f  média %.2f  fim %.2f'%(gap.max(),gap.mean(),s[-1]+LR[-1]))
for i in range(n):print('%6.2f filme %6.2f desvio %+.2f pausa %.2f %s'%(s[i],A[i],s[i]-A[i],gap[i] if i<n-1 else 0,' '.join(w for a,b_,w in O if s[i]-.01<=a<s[i]+LR[i])[:70]))
