# "Motivational Cinematic" (108 s, irregular) -> fundo contínuo de 182,76 s, cortado sempre no tempo forte
import numpy as np,soundfile as sf,pyloudnorm as pl,json
from scipy.signal import butter,sosfiltfilt,sosfilt
from scipy.ndimage import gaussian_filter1d,minimum_filter1d
y,sr=sf.read('m.wav');B=60/116*8;T0=.800;D=191.36;N=int(D*sr);LEAD=.80
A=lambda i:T0+i*B; C_=lambda i:T0+(12.5+i)*B            # C_: secção forte (depois da pausa de 4 tempos)
END=T0+25*B                                             # acorde final
# (nome, início na música, nº de blocos)
P=[('A',A(0),12),('D',C_(0),4),('B',A(4),8),('D',C_(0),8),('B',A(4),4),('C',A(10),2.5),('D',C_(2),6.5),('F',END,1)]
out=np.zeros((N+sr,2));lab=[];t=LEAD;x0,x1=.090,.030;J=[]
def add(sig,at,g=1):
    i=int(round(at*sr));a=max(0,-i);n=min(len(sig)-a,len(out)-i-a);out[i+a:i+a+n]+=sig[a:a+n]*g
seg=[]
for k,(nm,s,n) in enumerate(P):
    a=s-x0 if k else 0;L=n*B;b=s+L-x1 if k<len(P)-1 else len(y)/sr
    z=y[int(round(a*sr)):int(round(b*sr))].copy();f=int((x0-x1)*sr);w=np.linspace(0,np.pi/2,f)[:,None]
    seg.append([nm,k,s,t,L,z,f,w]);t+=L
print('acorde final em %.2f s'%(t-B))
# volume de cada parte: medido em sonoridade (LUFS) e levado para perto do mesmo alvo
M=pl.Meter(sr);ALVO={'A':-21.0,'B':-20.6,'C':-20.2,'D':-19.0,'F':-20.5}
LV={}
for nm,s,n in(('A',A(0),4),('B',A(4),4),('C',A(8),4),('D',C_(0),8)):LV[nm]=M.integrated_loudness(y[int(s*sr):int((s+n*B)*sr)])
print('original',{k:round(v,1) for k,v in LV.items()})
def ganho(nm,s,n):
    """ganho (dB) ao longo do tempo da própria música: por secção, com passagem no tempo forte"""
    return ALVO[nm]-LV[nm]
fim=y[int(END*sr):];LV['F']=LV['A']
for nm,k,s,at,L,z,f,w in seg:
    n=len(z);tt=(np.arange(n)/sr)+(s-x0 if k else 0)      # tempo na música original
    g=np.zeros(n);sec=[('A',-1,A(4)),('B',A(4),A(8)),('C',A(8),C_(0)),('D',C_(0),A(21.0)),('A',A(21.0),999)]
    for q,u,v in sec:
        m=(tt>=u-.03)&(tt<v-.03);g[m]=ALVO[q]-LV[q]
    if nm=='F':g[:]=ALVO['F']-LV['F']+1.0
    g=gaussian_filter1d(g,.012*sr)
    z=z*10**(g/20)[:,None]
    if k:z[:f]*=np.sin(w)
    if k<len(P)-1:z[-f:]*=np.cos(w)
    add(z,at-(x0 if k else T0))
    if k:J.append(at)
# caudas e subidas naturais da própria música por cima das junções
def layer(a,b,at,db,hp=None,fi=.05,fo=.3):
    z=y[int(a*sr):int(b*sr)].copy()
    if hp:z=sosfilt(butter(2,hp,'hp',fs=sr,output='sos'),z,axis=0)
    n=len(z);u=np.arange(n)/sr;z*=(np.clip(u/fi,0,1)*np.clip((n/sr-u)/fo,0,1))[:,None]*10**(db/20);add(z,at)
gD=ALVO['D']-LV['D'];gC=ALVO['C']-LV['C']
cl1=LEAD+12*B;fd1=LEAD+16*B;cl2=LEAD+24*B;fd2=LEAD+32*B
for q in(cl1,cl2):layer(A(12),C_(0)-.03,q-.5*B,gC-2,1400,.9,.03)            # subida antes da parte forte
layer(C_(8)-.03,C_(8)+.42*B,fd2-.03,gD-1,None,.04,1.2)      # cauda natural da parte forte
layer(C_(6)-.03,C_(6)+1.25*B,fd2-.03,gD-3.5,250,.05,1.2*B)  # e a parte forte desce ao longo de um bloco inteiro
layer(C_(4)-.09,C_(4)+1.25*B,fd1-.09,gD-2,180,.06,1.2*B)    # aqui desce a própria continuação da música
# as duas pausas da música ficam com um fundo suave, para não haver buracos
layer(A(11.5)-.03,A(12)+.06,LEAD+38*B-.03,gC-2.5,None,.12,.10)
layer(A(7.5)-.03,A(8)+.03,LEAD+44.5*B-.03,ALVO['B']-LV['B']-2.5,None,.25,.10)
o=out[:N]
# nivelador lento (3 s) + controlo suave dos picos
bk=lambda x:sosfilt(butter(2,100,'hp',fs=sr,output='sos'),x,axis=0)
h=480;e=(bk(o)**2).sum(1);r=np.sqrt(e[:len(e)//h*h].reshape(-1,h).mean(1)+1e-12);lv=10*np.log10(gaussian_filter1d(r**2,110)+1e-12);tq=np.arange(len(lv))*h/sr
md=np.median(lv[(tq>5)&(tq<183)]);env=np.interp(tq,[0,LEAD+12*B,LEAD+16*B,LEAD+24*B,LEAD+25*B,LEAD+32*B,LEAD+33*B,LEAD+38.5*B,LEAD+39*B,D],[-1.0,-.3,-.3,-.2,1.0,1.0,-.5,-.2,1.2,1.0])
c=np.clip((md+env-lv)*.6,-4,6);c=np.where(tq>186.7,np.interp(186.7,tq,c),c);c=gaussian_filter1d(c,45);o=o*10**(np.interp(np.arange(N)/sr,tq,c)/20)[:,None]
p=np.sqrt(np.maximum.reduceat((np.abs(o).max(1))**2,np.arange(0,N,48)));th=np.sqrt((o**2).mean())*10**(9.5/20);G=np.minimum(1,(th/np.maximum(p,1e-9))**.6);G=gaussian_filter1d(minimum_filter1d(G,9),6);o=o*np.interp(np.arange(N),np.arange(len(G))*48,G)[:,None]
u=np.arange(N)/sr;o*=np.clip(u/.25,0,1)[:,None]*np.clip((D-.02-u)/1.6,0,1)[:,None]
o*=10**((-20-M.integrated_loudness(o))/20)
sf.write('bgL.wav',o,sr,subtype='PCM_24');json.dump(dict(J=J+[LEAD+4*B,LEAD+8*B],B=B),open('jL.json','w'));print('junções',[round(j,2) for j in J],'pico %.2f'%np.abs(o).max())
