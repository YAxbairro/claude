# Som do vídeo "O recibo", sintetizado (sem samples, sem licenças, sem custos). Os tempos seguem AV/TM em recibo.html.
import numpy as np,wave,os
R=48000;D=16.2;N=int(D*R);L=np.zeros((N,2));rng=np.random.default_rng(3)
def poe(x,t,g=1,pan=0):
    i=int(t*R);x=x[:max(0,N-i)]
    L[i:i+len(x),0]+=x*g*np.sqrt((1-pan)/2);L[i:i+len(x),1]+=x*g*np.sqrt((1+pan)/2)
T=lambda d:np.arange(int(d*R))/R
n=lambda m:440*2**((m-69)/12)
def banda(x,a,b):
    F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/R);F*=1/(1+(a/np.maximum(f,1))**4)/(1+(f/b)**4);return np.fft.irfft(F,len(x))
def imprime(d,f=74):  # cabeça da impressora: impulsos rápidos + motor
    t=T(d);x=banda(rng.normal(size=len(t)),1300,6500)*np.exp(-((t*f)%1)*5)+.5*banda(np.sign(np.sin(2*np.pi*f*3*t)),250,1800)
    return x*np.minimum(1,t/.004)*np.minimum(1,(d-t)/.012)
def clique(): t=T(.05);return banda(rng.normal(size=len(t)),1800,9000)*np.exp(-t*120)
def baque(f=50,d=.6):
    t=T(d);return np.sin(2*np.pi*(f*t+f*1.8*(1-np.exp(-t*26))/26))*np.exp(-t*7)+.3*banda(rng.normal(size=len(t)),180,1500)*np.exp(-t*36)
def marimba(f,d=1.4):
    t=T(d);return (np.sin(2*np.pi*f*t)*np.exp(-t*5)+.35*np.sin(2*np.pi*f*3.93*t)*np.exp(-t*17))*np.minimum(1,t/.002)
def cama(fs,d,at):
    t=T(d);return sum(np.sin(2*np.pi*f*q*t+rng.uniform(0,6))*(1 if q<1.5 else .3) for f in fs for q in(.998,1.002,2.001))/len(fs)*np.minimum(1,t/at)*np.clip((d-t)/1.2,0,1)
def sobe(d,a=250,b=7000):
    x=banda(rng.normal(size=int(d*R)),a,b);return x*np.linspace(0,1,len(x))**2.6
TM=[1.2+i*.6 if i<3 else 3+(i-3)*.3 for i in range(12)]
poe(imprime(.4),.45,.30)
for i,a in enumerate(TM):  # cada renda: impressora, moeda a cair no grave
    poe(imprime(.3 if i<3 else .2),a,.32);poe(clique(),a+(.3 if i<3 else .2),.30,.2)
    poe(marimba(n(57-(i%2)*3),.7),a,.20);poe(baque(46,.3),a,.22)
poe(imprime(.3),5.9,.32);poe(clique(),6.2,.35)
poe(imprime(.9,46),6.8,.34)                       # a linha que custa a sair
poe(baque(40,1.1),7.7,1.0);poe(cama([n(33),n(40)],1.5,.01),7.7,.16)  # o zero
poe(imprime(.5),8.4,.22);poe(clique(),8.9,.3)
poe(sobe(1.45),9.65,.34);poe(cama([n(45),n(52)],1.6,1.2),9.6,.2)      # mergulho
B=11.1
poe(baque(46,.9),B,.85);poe(cama([n(x) for x in(33,45,57,61,64,69)],5.1,.05),B,.36)
for i,m in enumerate((57,61,64,69,73)): poe(marimba(n(m+12),1.8),B+.1+i*.15,.26,-.4+i*.2)
poe(imprime(.9),B+.9,.15);poe(clique(),B+1.8,.25)
poe(baque(50,.5),B+2.35,.6)
for i,m in enumerate((73,76,81)): poe(marimba(n(m+12),2),B+2.35+i*.1,.24,.3-i*.2)
for d,g in((.031,.13),(.047,.11),(.083,.08),(.127,.06),(.21,.04)):
    k=int(d*R);L[k:]+=L[:-k,::-1]*g
t=np.arange(N)/R;L*=(np.minimum(1,t/.03)*np.clip((D-t)/.9,0,1))[:,None]
L=np.tanh(L/np.percentile(abs(L),99.7)*.8);L*=.84/abs(L).max()
o=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../campanha/videos/recibo/som.wav')
with wave.open(o,'wb') as w: w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((L*32767).astype('<i2').tobytes())
