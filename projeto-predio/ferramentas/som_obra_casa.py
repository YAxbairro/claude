# Som do vídeo "Da obra à casa", sintetizado (sem samples, sem licenças, sem custos). 100 bpm, Lá maior.
import numpy as np,wave,os
R=48000;D=18.6;N=int(D*R);L=np.zeros((N,2));rng=np.random.default_rng(7)
def poe(x,t,g=1,pan=0):
    i=int(t*R);x=x[:max(0,N-i)]
    L[i:i+len(x),0]+=x*g*np.sqrt((1-pan)/2);L[i:i+len(x),1]+=x*g*np.sqrt((1+pan)/2)
T=lambda d:np.arange(int(d*R))/R
def banda(x,a,b):
    F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/R);F*=1/(1+(a/np.maximum(f,1))**4)/(1+(f/b)**4);return np.fft.irfft(F,len(x))
def baque(f=52,d=.55):
    t=T(d);c=np.sin(2*np.pi*(f*t+f*1.6*(1-np.exp(-t*28))/28))*np.exp(-t*8);return c+.35*banda(rng.normal(size=len(t)),180,1600)*np.exp(-t*38)
def marimba(f,d=1.3):
    t=T(d);return (np.sin(2*np.pi*f*t)*np.exp(-t*5)+.35*np.sin(2*np.pi*f*3.93*t)*np.exp(-t*17)+.12*np.sin(2*np.pi*f*9.2*t)*np.exp(-t*40))*np.minimum(1,t/.002)
def sopro(d,a=300,b=5000):
    x=banda(rng.normal(size=int(d*R)),a,b);k=np.linspace(0,1,len(x));return x*np.sin(np.pi*k**1.6)**2
def toque(b=6000,k=90): t=T(.09);return banda(rng.normal(size=len(t)),1500,b)*np.exp(-t*k)
def cama(fs,d,at=.5):
    t=T(d);x=sum(np.sin(2*np.pi*f*q*t+rng.uniform(0,6))*(1 if q<1.5 else .3) for f in fs for q in(.998,1.002,2.001));return x/len(fs)*np.minimum(1,t/at)*np.clip((d-t)/1.2,0,1)
n=lambda m:440*2**((m-69)/12)
# ambiente da obra
amb=banda(rng.normal(size=int(3.4*R)),90,700)*np.clip((3.4-T(3.4))/1,0,1)*np.minimum(1,T(3.4)/.3);poe(amb,0,.05)
for t,g in((.5,.16),(1.1,.12),(1.4,.14)):  # martelo ao longe
    q=T(.35);poe((np.sin(2*np.pi*1180*q)+.6*np.sin(2*np.pi*2730*q))*np.exp(-q*26),t,g*.45,.5)
for i in range(4): poe(baque(70,.3),.42+i*.09,.32,-.3+i*.2)
for i in range(9): poe(sopro(.32,1800,7000),1.75+i*.09,.05,-.6+i*.15)  # lápis
# pisos: um baque e uma nota que sobe
for i,m in enumerate((57,61,64,69,73)):
    a=3+i*.6;poe(sopro(.3,500,4000),a-.3,.09);poe(baque(50),a,.8);poe(marimba(n(m)),a,.42,-.2+i*.1);poe(marimba(n(m+12)),a,.12)
# jardim, luzes
poe(sopro(1.5,350,6000),5.7,.16);poe(cama([n(45),n(57),n(61),n(64),n(71)],3.6,.9),5.9,.20)
for i,m in enumerate((76,78,81,83,85)): poe(toque(),7.15+i*.13,.3,-.5+i*.25);poe(marimba(n(m),1.6),7.15+i*.13,.2,-.5+i*.25)
# pulso, a partir do 1.º piso
for k in range(int((14.4-3)/.3)):
    a=3+k*.3;poe(toque(9000,70),a,.07 if k%2 else .045,.35)
    if a>=7.8 and k%2==0: poe(baque(48,.35),a,.34)
AC=[(9.0,(42,57,61,66)),(10.8,(38,57,62,66)),(12.6,(40,56,59,64))]
for a,c in AC:
    poe(cama([n(x) for x in c],2.1,.05),a,.24);poe(baque(46),a,.6);poe(sopro(.42,600,8000),a+.38,.17,.0)
    for i,x in enumerate((c[1],c[2],c[3],c[2]+12,c[3]+12,c[2]+12)): poe(marimba(n(x+12)),a+i*.3,.17,(-1)**i*.35)
# fecho
poe(baque(44,.9),14.4,.8);poe(cama([n(x) for x in(33,45,57,61,64,69)],4.2,.05),14.4,.34);poe(sopro(.8,300,4000),14.6,.1);poe(baque(48),15.0,.45)
for i,m in enumerate((69,73,76,81,85)): poe(marimba(n(m),2),14.4+i*.15,.24,-.4+i*.2)
# eco curto de sala, limite e fecho
for d,g in((.031,.16),(.047,.13),(.083,.10),(.127,.07),(.21,.05)):
    k=int(d*R);L[k:]+=L[:-k,::-1]*g
t=np.arange(N)/R;L*=(np.minimum(1,t/.03)*np.clip((D-t)/.9,0,1))[:,None]
L=np.tanh(L/np.percentile(abs(L),99.7)*.8);L*=.84/abs(L).max()
o=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../campanha/videos/obra-casa/som.wav')
with wave.open(o,'wb') as w: w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((L*32767).astype('<i2').tobytes())
