import subprocess,numpy as np
from scipy.signal import butter,sosfilt,correlate
from scipy.io import wavfile
SR=48000;D=8.6;N=int(D*SR);rng=np.random.RandomState(3)
def ld(p):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2).copy();return x
# ── efeitos
S={};fx=np.zeros((N,2),np.float32)
def flt(x,lo=None,hi=None):
    if lo:x=sosfilt(butter(2,lo,'hp',fs=SR,output='sos'),x,axis=0)
    if hi:x=sosfilt(butter(2,hi,'lp',fs=SR,output='sos'),x,axis=0)
    return x
def g_(k):
    if k not in S:
        x=ld(f's/{k}.mp3');e=np.abs(x).max(1);i=np.argmax(e>.03*e.max());x=x[max(0,i-200):];S[k]=x/np.abs(x).max()
    return S[k]
def put(k,at,db,pan=0,lo=None,hi=None,rate=1,dur=None,peak=False,fi=.004,fo=.05):
    x=g_(k) if isinstance(k,(int,str)) else k
    if rate!=1:q=np.arange(0,len(x)-1,rate);j=q.astype(int);f=(q-j)[:,None];x=x[j]*(1-f)+x[j+1]*f
    if dur:x=x[:int(dur*SR)]
    x=flt(x.copy(),lo,hi);x/=np.abs(x).max()+1e-9;a=int(fi*SR);b=int(fo*SR);x[:a]*=np.linspace(0,1,a)[:,None];x[-b:]*=np.linspace(1,0,b)[:,None]
    i=int(at*SR)-(int(np.abs(x).mean(1).argmax()) if peak else 0);x=x*10**(db/20)*np.array([1-max(0,pan)*.6,1+min(0,pan)*.6])
    if i<0:x=x[-i:];i=0
    x=x[:N-i];fx[i:i+len(x)]+=x
def rip(d=.95):
    n=int(d*SR);w=rng.randn(n,2);w=flt(w,900,7500);e=np.zeros(n);p=0
    while p<n:
        L=rng.randint(150,900);u=np.arange(min(L,n-p));e[p:p+len(u)]=np.maximum(e[p:p+len(u)],np.exp(-u/(L*.35))*rng.uniform(.35,1));p+=int(rng.randint(90,520)*(1.3-.6*p/n))
    env=np.sin(np.linspace(0,np.pi,n))**.45;return w*(e*env)[:,None]
WH=lambda at,db,pan=0,rate=1.35,hi=2600:put(163,at,db,pan,lo=120,hi=hi,rate=rate,peak=True,fi=.25,fo=.4)
PG=lambda at,db,pan=0,rate=1.,k=1105:put(k,at,db,pan,lo=180,hi=7000,rate=rate)
TP=lambda at,db,pan=0,rate=1.,hi=1500:put(386,at,db,pan,hi=hi,rate=rate,dur=.35,fo=.12)
LOW=lambda at,db:put(498,at,db,hi=170,fo=1.0)
PEN=lambda at,db=-33,pan=0,dur=.6:put(2369,at,db,pan,lo=350,hi=5200,dur=dur,fo=.12)

# 1 · o cubo sai do logótipo e pousa como urna
PG(.10,-30);WH(.72,-25,.2,rate=1.3);TP(1.06,-18,-.2,.62);LOW(1.07,-17)
# a folha rasga-se à volta da urna
put(rip(.62),1.02,-25)
PEN(1.5,-35,.3,.5);PEN(1.85,-35,.3,.5);PEN(2.25,-35,.3,.6)
# 2 · o voto cai na urna
put(1530,2.62,-27,-.2,lo=250,hi=6500);TP(3.0,-18,-.2,.72);LOW(3.02,-19)
# 3 · a urna passa a cubo azul
put(rip(.75),3.12,-24);WH(3.72,-20,rate=1.0);TP(4.27,-20,-.1,.6);LOW(4.28,-16)
# 4 · Participe!
put(1530,4.9,-26,-.1,lo=250,hi=6500);TP(5.22,-15,-.1,.66);LOW(5.24,-15);PEN(5.42,-32,-.1,.22);PEN(5.6,-32,-.1,.22);PEN(5.75,-33,.3,.5)
ir=rng.randn(int(.9*SR),2)*np.exp(-np.arange(int(.9*SR))/SR*7)[:,None];ir=flt(ir,300,5000);ir/=np.sqrt((ir**2).sum(0));L=1<<int(np.ceil(np.log2(N+len(ir))))
fx=fx+.2*np.stack([np.fft.irfft(np.fft.rfft(fx[:,k],L)*np.fft.rfft(ir[:,k],L))[:N] for k in(0,1)],1)
import soundfile as sf,pyloudnorm as pl
o,_=sf.read('fx12.wav') if False else sf.read('fx10.wav');M=pl.Meter(SR);pk=lambda x:np.sort(np.abs(x).max(1)[:len(x)//480*480].reshape(-1,480).max(1))
b=pk(o);print('efeitos do filme: pico %.3f p99 %.3f'%(b[-1],b[int(.99*len(b))]));fx*=b[int(.995*len(b))]*1.15/np.abs(fx).max()
a_,_=sf.read('mus12.wav');n,_=sf.read('../mu/bgL.wav');n*=10**((M.integrated_loudness(a_[:150*SR])-M.integrated_loudness(n[:150*SR]))/20)
sf.write('fim_fx.wav',fx,SR,subtype='PCM_24');sf.write('musL.wav',n,SR,subtype='PCM_24')
c,_=sf.read('sv12.wav');T=int(182.76*SR);f0=np.zeros((len(n),2));f0[:T]=o[:T];f0[T:T+N]+=fx[:len(n)-T];mx=n+f0;sf.write('svL.wav',mx,SR,subtype='PCM_24');print('pico %.2f música %.2f s fx pico %.3f'%(np.abs(mx).max(),len(n)/SR,np.abs(fx).max()))
