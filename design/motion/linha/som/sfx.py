# Engenharia de som: efeitos sintetizados e sincronizados com a animação (video2.html) + mistura com a voz
import numpy as np, subprocess
from scipy.signal import butter, sosfilt, fftconvolve
SR=48000; DUR=53.0; N=int(DUR*SR); rng=np.random.default_rng(7)
bus=np.zeros((N,2),np.float32)   # efeitos secos
rev=np.zeros((N,2),np.float32)   # envio para reverb
def T(n):return np.arange(n)/SR
def bp(x,lo,hi,o=2):return sosfilt(butter(o,[lo,hi],'bandpass',fs=SR,output='sos'),x)
def lp(x,f,o=2):return sosfilt(butter(o,f,'lowpass',fs=SR,output='sos'),x)
def hp(x,f,o=2):return sosfilt(butter(o,f,'highpass',fs=SR,output='sos'),x)
def add(sig,t,gain=1.0,pan=0.0,send=0.25):
    i=int(t*SR);sig=np.asarray(sig,np.float32)
    if sig.ndim==1:
        L=np.cos((pan+1)*np.pi/4);R=np.sin((pan+1)*np.pi/4);sig=np.stack([sig*L,sig*R],1)*1.414
    n=min(len(sig),N-i)
    if n<=0:return
    bus[i:i+n]+=sig[:n]*gain;rev[i:i+n]+=sig[:n]*gain*send
def env(n,a,d,curve=5):
    e=np.ones(n);na=max(1,int(a*SR));e[:na]=np.linspace(0,1,na)**2;nd=n-na;e[na:]=np.exp(-curve*np.linspace(0,1,nd));return e
# ---------- sons ----------
def ping(f=1046.5,dur=1.3):
    n=int(dur*SR);t=T(n);s=np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*f*2.0*t)+.12*np.sin(2*np.pi*f*3.01*t)
    thump=np.sin(2*np.pi*(70-30*t)*t)*np.exp(-t*22)*1.4
    return (s*env(n,.004,dur,6)*.35+thump*.5)
def pop(f):
    n=int(.45*SR);t=T(n);s=(np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*2*f*t)+.2*np.sin(2*np.pi*3*f*t))*env(n,.002,.45,9)
    click=hp(rng.standard_normal(n),3000)*np.exp(-t*400)*.25
    return s*.32+click
def shimmer(dur=1.2,base=2200):
    n=int(dur*SR);t=T(n);s=np.zeros(n)
    for k in range(7):f=base*(1+k*.37)*(1+rng.uniform(-.01,.01));s+=np.sin(2*np.pi*f*t+rng.uniform(0,6.28))*rng.uniform(.5,1)
    e=np.minimum(1,t/.08)*np.exp(-t*3.2);return s*e*.05
def draw(dur,bright=1.0):
    n=int(dur*SR);t=T(n);x=rng.standard_normal(n)
    f=bp(x,2600,7500)*.55+bp(x,900,2200)*.25*bright
    am=1+.35*np.sin(2*np.pi*(7+3*rng.random())*t)+.2*lp(rng.standard_normal(n),12)*20
    e=np.minimum(1,t/.05)*np.minimum(1,(dur-t)/.08).clip(0,1)
    return f*am*e*.07
def whoosh(dur,lo=250,hi=2400,up=True,g=1.0):
    n=int(dur*SR);t=T(n);x=rng.standard_normal(n);out=np.zeros(n);steps=48
    for k in range(steps):
        a,b=k*n//steps,(k+1)*n//steps;p=k/(steps-1);p=p if up else 1-p
        fc=lo*(hi/lo)**p;seg=bp(x[max(0,a-2048):b],fc*.7,min(fc*1.4,20000))[-(b-a):];out[a:b]=seg
    e=np.sin(np.pi*np.clip(t/dur,0,1))**1.6;return out*e*.35*g
def riser(dur):
    n=int(dur*SR);t=T(n);f=180*(8**(t/dur));ph=2*np.pi*np.cumsum(f)/SR
    s=(np.sin(ph)+.3*np.sin(2*ph))*.12+whoosh(dur,300,6000,True,.7)
    return s*(t/dur)**2.2
def impact(dur=3.0):
    n=int(dur*SR);t=T(n);f=55*np.exp(-t*1.2)+32;sub=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*1.6)
    burst=lp(rng.standard_normal(n),1800)*np.exp(-t*14)
    chord=sum(np.sin(2*np.pi*f0*t)*a for f0,a in [(523.25,.5),(659.25,.4),(783.99,.35),(1174.66,.25),(1567.98,.18)])*np.minimum(1,t/.02)*np.exp(-t*1.1)
    return sub*.9+burst*.45+chord*.13
def tick(f=3200):
    n=int(.06*SR);t=T(n);return (np.sin(2*np.pi*f*t)*np.exp(-t*140)+hp(rng.standard_normal(n),5000)*np.exp(-t*300)*.3)*.22
def ting():
    n=int(2.2*SR);t=T(n);return sum(np.sin(2*np.pi*f*t)*a*np.exp(-t*d) for f,a,d in [(2637,.5,2.2),(3951,.3,3.0),(5274,.18,4.0),(1318.5,.2,1.8)])*.16
def bloop(f0=380,f1=980,dur=.16):
    n=int(dur*SR);t=T(n);f=f0*(f1/f0)**(t/dur);return np.sin(2*np.pi*np.cumsum(f)/SR)*env(n,.003,dur,4)*.3
def flutter(dur=.5):
    n=int(dur*SR);t=T(n);return bp(rng.standard_normal(n),400,2500)*(.5+.5*np.sin(2*np.pi*22*t))*np.sin(np.pi*t/dur)*.12
def paper(dur=.35):
    n=int(dur*SR);t=T(n);x=hp(rng.standard_normal(n),1500);return x*(np.abs(lp(rng.standard_normal(n),30))*30).clip(0,1.5)*np.sin(np.pi*t/dur)*.12
def scan(dur=.6):
    n=int(dur*SR);t=T(n);f=700*(3.5**(t/dur));s=np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*.5+np.sin(2*np.pi*np.cumsum(f)/SR)*.5
    return lp(s,6000)*np.sin(np.pi*t/dur)*.07
def air(dur):
    n=int(dur*SR);x=lp(rng.standard_normal(n),900,1)*.012;return np.stack([x,np.roll(x,1234)],1)
# ---------- cue list (tempos = video2.html) ----------
add(air(DUR),0,1,0,0)
for t0 in [0.35,1.55,2.75,3.95]: add(ping(1046.5),t0,.32,-.05,.45)
for t0 in [15.35,16.55]: add(ping(1046.5,1.0),t0,.25,0,.5)
for t0 in [19.9,20.5]: add(ping(1174.7,1.0),t0,.25,0,.5)
add(shimmer(1.6,1800),.3,.6,0,.6)
# rotas: traço + whoosh com panorâmica a seguir a caneta
routes=[(3.9,5.85,-.7),(5.85,6.6,.3),(7.6,8.25,.5),(8.3,9.0,.6),(9.4,10.55,.4),(17.7,19.2,-.3)]
for a,b,p in routes:
    add(draw(b-a),a,1.0,p*.6,.1);add(whoosh(b-a+.25,300,2600,True,.55),a-.1,1,p,.3)
notes={'BOSTON':587.33,'LISBOA':659.25,'PARIS':783.99,'ROTERDÃO':880.0,'SÃO TOMÉ':1046.5}
for (k,ta),p in zip({'BOSTON':5.85,'LISBOA':6.6,'PARIS':8.25,'ROTERDÃO':9.0,'SÃO TOMÉ':10.55}.items(),[-.7,.2,.5,.6,.4]):
    add(pop(notes[k]),ta,1,p,.35);add(shimmer(1.0,2400+notes[k]),ta+.02,1,p,.5)
# resto do mundo: cascata de pontos que acendem
for i in range(14): add(pop(1568+ (i%5)*220)*.35,12.0+i*.12,1,(i%7-3)/4,.5)
add(whoosh(2.2,1500,200,False,.9),10.9,1,0,.4)        # zoom-out para o mundo
add(whoosh(2.6,200,3000,True,1.0),17.6,1,0,.35)        # mergulho de volta a casa
add(draw(1.9,.8),19.3,1,0,.15)                          # contorno de Santiago
add(riser(1.5),21.2,.9,0,.3)
add(draw(.85,1.2),21.2,1,-.2,.15);add(draw(.85,1.2),22.05,1,.2,.15)
add(impact(3.2),22.7,.55,0,.5);add(shimmer(2.2,2600),22.72,1.0,0,.7)
add(whoosh(1.3,400,1800,True,.6),24.3,1,0,.3);add(draw(2.2),24.2,1,0,.12)
for t0 in [24.95,26.45,27.35]: add(tick(2800),t0,1,0,.3)
add(paper(.5),25.0,1,0,.2)
add(whoosh(1.4,500,2000,True,.6),28.9,1,0,.3);add(draw(1.7),29.0,1,0,.12);add(ting(),30.0,1,0,.5)
add(whoosh(1.3,450,1800,True,.6),32.4,1,-.2,.3);add(draw(1.7),32.6,1,-.3,.12);add(tick(2600),34.25,1,-.3,.3)
add(bloop(),35.0,1,-.3,.4);add(draw(1.3,.6),35.5,1,-.3,.12)
for i,f in enumerate([523.25,587.33,659.25,783.99,880.0,1046.5]): add(pop(f)*.55,35.85+i*.24,1,-.3,.35)
add(flutter(.5),37.2,1,-.3,.2);add(ting()*.6,37.3,1,-.3,.5)
add(draw(1.2),37.6,1,.3,.12);add(tick(2600),38.45,1,.3,.3);add(paper(.45),38.7,1,.3,.2);add(tick(3400),39.45,1,.3,.3)
for i in range(3): add(bloop(300+i*120,700+i*260,.22),39.6+i*.35,1,.3,.35)
add(whoosh(.8,600,4000,True,.5),40.9,1,.35,.3);add(shimmer(1.4,3000),41.7,1.2,.3,.6)
add(whoosh(1.3,450,1800,True,.6),42.0,1,0,.3);add(draw(1.7),42.2,1,0,.12);add(scan(),43.3,1,0,.25)
add(tick(2900),44.0,1,0,.3);add(tick(2500),45.4,1,0,.3)
add(whoosh(4.0,2500,180,False,1.1),46.3,1,0,.45)
add(impact(4.2),49.65,.5,0,.6);add(shimmer(3.0,2000),49.67,1.0,0,.8)
# ---------- reverb (sala grande, estéreo) ----------
nir=int(2.4*SR);tt=T(nir);ir=np.stack([lp(rng.standard_normal(nir),7000)*np.exp(-tt*2.6),lp(rng.standard_normal(nir),7000)*np.exp(-tt*2.6)],1);ir/=np.sqrt((ir**2).sum(0))
wet=np.stack([fftconvolve(rev[:,c],ir[:,c])[:N] for c in range(2)],1)*.55
sfx=(bus+wet).astype(np.float32)
pk=np.abs(sfx).max();sfx*=0.89/pk if pk>0.89 else 1
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','som/sfx.wav'],input=sfx.tobytes(),check=True)
# ---------- mistura: voz à frente, efeitos com ducking pela voz ----------
fc=('[0:a]aresample=48000,pan=stereo|c0=c0|c1=c0,highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=4:release=90:makeup=3,equalizer=f=3200:t=q:w=1.2:g=2,apad=whole_dur=53,asplit=2[v][sc];'
    '[1:a]volume=0.9[fx];[fx][sc]sidechaincompress=threshold=0.05:ratio=4:attack=8:release=260[fxd];'
    '[v][fxd]amix=inputs=2:normalize=0,atrim=0:53,loudnorm=I=-14:TP=-1.0:LRA=9[out]')
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','som/voz-montada.wav','-i','som/sfx.wav','-filter_complex',fc,'-map','[out]','-ar','48000','-ac','2','som/mistura.wav'],check=True)
print('ok')
