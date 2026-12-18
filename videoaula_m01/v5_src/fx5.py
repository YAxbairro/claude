import numpy as np, json, wave
from scipy.signal import butter, sosfilt
SR=48000;DUR=139.2;N=int(SR*DUR);rng=np.random.default_rng(3)
fx=np.zeros((N,2))
def lp(x,f,o=2): return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def T(d): return np.arange(int(d*SR))/SR
def put(t,x,g=1.0,pan=0.0):
    i=int(t*SR); x=x[:max(0,N-i)]
    fx[i:i+len(x),0]+=x*g*(1-pan)**.5; fx[i:i+len(x),1]+=x*g*(1+pan)**.5
def thump(d=.35):
    t=T(d); return np.sin(2*np.pi*(62*t+18*(1-np.exp(-t*30))/30))*np.exp(-t*11)*np.minimum(1,t/.004)
def tick(f=880):
    t=T(.25); return (np.sin(2*np.pi*f*t)*.8+np.sin(2*np.pi*f*1.5*t)*.2)*np.exp(-t*22)*np.minimum(1,t/.002)
E=json.load(open('v5/ev.json'))
last=-9
for ty,t0,d in E['a']:
    t0=float(t0)
    if ty=='slam': put(t0+.05,thump(),.32)
    elif ty=='stamp': put(t0+.08,thump(.4),.4)
    elif ty=='pop' and t0-last>.4: put(t0,tick(820+rng.integers(0,4)*110),.07,rng.uniform(-.3,.3)); last=t0
put(137.3,thump(.9),.3)
w=wave.open('fx5.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(fx,-1,1)*32767).astype(np.int16).tobytes());w.close();print('ok',np.abs(fx).max())
