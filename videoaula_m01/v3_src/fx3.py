import numpy as np, json, wave
from scipy.signal import butter, sosfilt
SR=48000;DUR=139.2;N=int(SR*DUR);rng=np.random.default_rng(7)
fx=np.zeros((N,2))
def bp(x,lo,hi,o=2): return sosfilt(butter(o,[lo,hi],'band',fs=SR,output='sos'),x)
def lp(x,f,o=2): return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def hp(x,f,o=2): return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def T(d): return np.arange(int(d*SR))/SR
def put(t,x,g=1.0,pan=0.0):
    i=int(t*SR)
    if i<0: x=x[-i:];i=0
    x=x[:max(0,N-i)]
    fx[i:i+len(x),0]+=x*g*(1-pan)**.5; fx[i:i+len(x),1]+=x*g*(1+pan)**.5
def whoosh(d=.7,lo=250,hi=5000):
    t=T(d);n=rng.standard_normal(len(t));out=np.zeros(len(t));seg=48
    for k in range(seg):
        a,b=k*len(t)//seg,(k+1)*len(t)//seg;u=k/seg;f=lo*(hi/lo)**(np.sin(np.pi*u)**1.5)
        out[a:b]=bp(n[max(0,a-2000):b],f*.7,min(f*1.6,20000))[-(b-a):]
    return out*np.exp(-((t-d*.55)/(d*.25))**2)
def thud(d=.5):
    t=T(d);return np.tanh(lp(rng.standard_normal(len(t)),300)*np.exp(-t*14)*3+np.sin(2*np.pi*70*t)*np.exp(-t*10))*.7
def boom(d=2.5,f0=55):
    t=T(d);s=np.sin(2*np.pi*(f0*t+40*(1-np.exp(-t*18))/18))*np.exp(-t*1.8)
    return np.tanh((s*1.3+lp(rng.standard_normal(len(t)),900)*np.exp(-t*9)*.9)*1.4)*.8
def click():
    t=T(.05);return (bp(rng.standard_normal(len(t)),1800,6000)*np.exp(-t*170)+lp(rng.standard_normal(len(t)),400)*np.exp(-t*80)*.5)*.5
def ping(f=1320):
    t=T(.9);return (np.sin(2*np.pi*f*t)+.3*np.sin(2*np.pi*f*2.01*t))*np.exp(-t*6)*.22
def scratch(d):
    t=T(d);n=bp(rng.standard_normal(len(t)),2500,7000)*(0.6+0.4*np.sin(2*np.pi*13*t));return n*np.minimum(1,t/.03)*np.minimum(1,(d-t)/.05)*.35
def slide(d=.5):
    t=T(d);return bp(rng.standard_normal(len(t)),500,3500)*np.sin(np.pi*t/d)**2*.5
E=json.load(open('build/ev.json'))
# camera moves -> whoosh by speed
c=np.array(E['c']);sp=np.hypot(np.diff(c[:,1]),np.diff(c[:,2]))*np.exp(c[1:,3])+np.abs(np.diff(c[:,3]))*900
i=1
while i<len(sp)-1:
    if sp[i]>18:
        j=i
        while j<len(sp) and sp[j]>10: j+=1
        t0,t1=c[i,0],c[j,0];d=max(.45,t1-t0+.35);pk=sp[i:j].max()
        put(t0-.12,whoosh(d),min(.9,.25+pk/250),rng.uniform(-.3,.3)); i=j+3
    else: i+=1
pops=0
for ty,t0,d in E['a']:
    t0=float(t0);d=float(d)
    if ty=='slam': put(t0+.04,thud(),.9); put(t0+.04,boom(2,60),.28)
    elif ty=='stamp': put(t0+.08,thud(.4),1.0)
    elif ty=='type':
        n=max(6,int(d*14))
        for k in range(n): put(t0+d*k/n+rng.uniform(-.008,.008),click(),.45,rng.uniform(-.2,.2))
    elif ty=='pop':
        if pops<40: put(t0,ping(1100+rng.integers(0,6)*90),.45,rng.uniform(-.4,.4)); pops+=1
    elif ty=='draw' and d>=.4: put(t0,scratch(d),.55)
    elif ty=='wipe': put(t0-.05,slide(.45),.8)
    elif ty=='drop': put(t0,slide(.5),.7); put(t0+d*.8,thud(.3),.4)
put(137.2,boom(3,45),.5)
fx=fx/ (np.abs(fx).max()+1e-9)*.7
w=wave.open('fx3.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(fx,-1,1)*32767).astype(np.int16).tobytes());w.close();print('ok')
