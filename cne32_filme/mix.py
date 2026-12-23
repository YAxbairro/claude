import subprocess,numpy as np
from scipy.signal import butter,sosfilt,correlate
from scipy.io import wavfile
SR=48000;D=225.52;N=int(D*SR);rng=np.random.RandomState(3)
def ld(p):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2).copy();return x
# ── música: três troços unidos no compasso
m=ld('m/598.mp3')
def join(a_end,b_start,A,cf=.18):
    # afina o ponto de entrada por correlação e cruza com potência constante
    n=int(cf*SR);i=len(A)-n//2;ref=A[-n:].mean(1);b=int(b_start*SR)-n//2;s=int(.03*SR);seg=m[b-s:b+n+s].mean(1);k=correlate(seg,ref,'valid').argmax()-s;b+=k
    w=np.linspace(0,np.pi/2,n)[:,None];o=A[-n:]*np.cos(w)+m[b:b+n]*np.sin(w);return A[:-n],o,b+n
def cut(e):return int((e+.09)*SR)
A=m[:cut(58.49)];h,o,nx=join(58.49,70.96,A);A=np.vstack([h,o,m[nx:cut(217.75)]]);h,o,nx=join(217.75,211.52,A);A=np.vstack([h,o,m[nx:]])
A=A[:N];A=np.vstack([A,np.zeros((N-len(A),2),np.float32)]);t=np.arange(N)/SR
g=np.interp(t,[0,.4,7,14,24,60,163,172,186,205,212,219,D],[7,9,8,5.5,3,1,1.5,3.5,1.5,0,1.0,3,4]) # abre o início e o fim, sem tocar na subida
A*=(10**(g/20))[:,None]*np.clip(t/.25,0,1)[:,None];A*=np.clip((D-.05-t)/2.4,0,1)[:,None]**1.3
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
st={'s01':0,'s02':8.3,'s03':16.2,'s04':25.4,'s05':33.6,'s06':42.6,'s07':55.6,'s08':64.6,'s09':70.8,'s10':81.4,'s11':90.8,'s12':99.4,'s13':108,'s14':115,'s15':122.4,'s16':131,'s17':139.6,'s18':149.2,'s19':157,'s20':165,'s21':171.6,'s22':179.2,'s23':186.6,'s24':194,'s25':201.8,'s26':211.9}
ty=dict(s02='sh',s03='iso',s04='rip',s05='sh',s06='iso',s08='iso',s09='rip',s10='sh',s11='iso',s12='iso',s13='sh',s14='iso',s15='rip',s16='sh',s17='iso',s18='sh',s19='rip',s20='iso',s21='sh',s22='iso',s23='sh',s24='iso',s25='iso')
of={'s03','s08','s14','s20','s11','s17','s24'};oU={'s06','s12','s22','s25'}
E=lambda s,u:st[s]+u-(.45 if s in of else .4 if s in oU else 0)
WH=lambda at,db,pan=0,rate=1.35,hi=2600:put(163,at,db,pan,lo=120,hi=hi,rate=rate,peak=True,fi=.25,fo=.4)
PG=lambda at,db,pan=0,rate=1.,k=1105:put(k,at,db,pan,lo=180,hi=7000,rate=rate)
TP=lambda at,db,pan=0,rate=1.,hi=1500:put(386,at,db,pan,hi=hi,rate=rate,dur=.35,fo=.12)
LOW=lambda at,db:put(498,at,db,hi=170,fo=1.0)
PEN=lambda at,db=-33,pan=0,dur=.6:put(2369,at,db,pan,lo=350,hi=5200,dur=dur,fo=.12)
for s,k in ty.items():
    T=st[s]
    if k=='sh':WH(T+.62,-19,rate=1.5);PG(T+.28,-23);TP(T+1.2,-27)
    elif k=='iso':WH(T+.68,-22,rate=1.7,hi=1900)
    else:put(rip(),T+.02,-21.5);WH(T+.85,-24,rate=1.6)
# abertura: linha, voto, câmara
PEN(.2,-31,dur=.9);put(1530,1.35,-25,lo=250,hi=6500);TP(1.86,-20,rate=.85);LOW(1.88,-19);WH(2.65,-19,rate=1.2)
PG(3.3,-26,-.3);PG(4.0,-26,.4,1.1);put(1530,5.38,-25,lo=250,hi=6500);TP(5.85,-21,-.1,.8);PEN(5.6,-34,.5)
# favo de fotografias
for i in range(8):TP(E('s02',.35+i*.17+.42),-25-(i%2)*1.5,[-.1,-.4,.1,-.4,.2,.1,.6,.6][i],.95+.05*(i%4))
PEN(E('s02',2.9))
# 1994
b3=lambda v:E('s03',(v+.15)/.93)
PG(b3(.45),-24,.4)
for i in range(4):TP(b3(.8+i*.15+.22),-19,-.5+i*.2,.8+.05*i)
LOW(b3(1.47),-17);PEN(b3(3.65))
TP(E('s04',.95),-24,.3,.8);TP(E('s04',1.95),-24,-.1);PEN(E('s04',1.9))
for i in range(5):TP(E('s05',.35+i*.13+.5),-26,-.6+.3*i,.9+.04*i);PG(E('s05',1.25+i*.3+.1),-30,-.6+.3*i,1.15,2380)
# 24 cubos: toque de cartão, sobe muito ligeiramente
inv=lambda v:v+.1 if v<4.35 else v+1.7-.136+.1 if v<7.44 else v+2.2+1.7-.246+.1
for i in range(24):TP(E('s06',.75+i*.092+.2+.1),-24.5+(i==23)*3,-.1+.12*(i%6),.92+.013*i,2200)
LOW(E('s06',.75+23*.092+.32),-18);PEN(E('s06',2.2),-35,-.5)
q='LAPALPPALPALPPALAPALPALP';c={};ns=[]
for x in q:c[x]=c.get(x,-1)+1;ns.append(c[x])
for x,n in zip(q,ns):TP(E('s06',inv(4.6+n*.125+{'A':0,'L':.1,'P':.2}[x]+.68)),-25.5,{'A':-.6,'L':-.1,'P':.5}[x],.85+.035*n,2000)
WH(E('s06',inv(8.25)),-20,rate=1.5);TP(E('s06',inv(8.55)),-19,0,.75);LOW(E('s06',inv(8.55)),-18)
# ilhas e mar
for i in range(10):TP(E('s07',i*.055+.85),-27,-.6+.1*i,1+.03*i,2400)
PG(E('s07',1.2),-25,.6);PEN(E('s07',3.6))
put(1195,E('s07',.6),-27,.35,hi=3800,dur=9.2,fi=2.0,fo=2.0)
PG(E('s08',.7),-26,-.4);PG(E('s08',.95),-26,.4,1.1);PEN(E('s08',3.0),-34,.5)
for i,a in enumerate((.7,1.5,2.3)):TP(E('s09',a+.42),-20.5,[.2,-.1,.5][i],.8+.06*i);LOW(E('s09',a+.45),-23)
PEN(E('s09',3.5),-33,-.4);PG(E('s09',5.75),-27,-.3);PEN(E('s09',8.2),-34,-.4)
for i in range(4):PG(E('s10',.9+i*.22+.2),-29,-.6+.4*i,1+.05*i,2380)
PG(E('s11',.75),-26,-.3);PEN(E('s11',5.8),-34,.6)
# folheto
d0=1.15;PG(E('s12',d0+.35),-22,-.1,.9);TP(E('s12',d0+1.1),-22,0,.8)
for i in range(4):put(1530,E('s12',d0+.95+i*.75+.2),-28,-.6+.4*i,lo=300,hi=6000,rate=1+.04*i)
for i in range(3):PG(E('s13',.45+i*.2+.3),-27,.1+.25*i,1+.05*i)
PEN(E('s13',2.5),-34,-.5)
for i in range(4):
    for j in range(3):TP(E('s14',1.2+i*.22+j*.05+.18),-29,.2+.15*i,1.25+.05*j,2600)
PEN(E('s14',2.5),-34,.4)
PG(E('s15',1.4),-27,.3);PEN(E('s15',3.5),-34,-.6)
for i,a in enumerate((.95,1.15,1.45)):PG(E('s16',a+.25),-28,[.6,0,.3][i],1.0+.07*i,2380)
PEN(E('s16',4.1),-34,-.5);PG(E('s17',.8),-26,-.4);PG(E('s17',1.0),-26,.4,1.1)
PG(E('s18',.8),-26,.4);PEN(E('s18',1.9),-33,-.6);PG(E('s19',1.4),-27,.4);PEN(E('s19',3.5),-34,-.5)
PG(E('s20',.75),-28);PEN(E('s20',2.4),-35,-.5);PEN(E('s20',3.5),-35,.5)
for i in range(4):TP(E('s21',1.3+i*.42+.3),-21,-.6+.4*i,.82+.05*i);LOW(E('s21',1.3+i*.42+.32),-25)
put(2538,E('s22',.9),-32,-.4,lo=300,hi=5000,dur=6.0,fi=.8,fo=1.5);PG(E('s22',.8),-27);PEN(E('s22',2.9),-34,.6)
for i,a in enumerate((1.35,1.75)):TP(E('s23',a+.28),-19,[-.6,.6][i],.78);LOW(E('s23',a+.3),-20)
PEN(E('s23',3.1),-34)
TP(E('s24',.95),-22,0,.8);put(1530,E('s24',3.05),-25,lo=250,hi=6500);TP(E('s24',3.52),-18,0,.8);LOW(E('s24',3.54),-19)
for n in range(27):TP(E('s25',.3+((n*7)%27)*.05+.5),-28,[-.1,.5,.2][n//9],.9+.012*((n*7)%27),2300)
for a in(4.2,6.9):
    for n in range(0,27,2):put(2384,E('s25',a+((n*5)%27)*.045+.2),-35,-.2+.1*(n%7),lo=400,hi=6000,rate=.9+.02*(n%5))
WH(211.6,-17,rate=1.25);PG(211.5,-25)
for i in range(2):TP(st['s26']+.04+i*.17+.22,-15,-.5+.35*i,.7)
LOW(212.4,-12);PG(st['s26']+.5,-27);PEN(st['s26']+2.05,-34,.4)
# espaço comum: eco curto e suave para colar os efeitos à música
ir=rng.randn(int(.9*SR),2)*np.exp(-np.arange(int(.9*SR))/SR*7)[:,None];ir=flt(ir,300,5000);ir/=np.sqrt((ir**2).sum(0));L=1<<int(np.ceil(np.log2(N+len(ir))));wet=np.stack([np.fft.irfft(np.fft.rfft(fx[:,k],L)*np.fft.rfft(ir[:,k],L))[:N] for k in(0,1)],1);fx=fx+wet*.16
# efeitos seguem o volume da música: discretos nas pausas, audíveis nas partes cheias
k=int(.8*SR);cs=np.cumsum(np.pad((A.mean(1).astype(float)*.7)**2,(k//2+1,k//2)));e=np.sqrt(np.maximum(0,(cs[k:]-cs[:-k])/k)[:N][::480]+1e-9);gd=np.interp(20*np.log10(e),[-34,-24,-14],[1.35,1.9,2.9]);fx*=np.interp(np.arange(N),np.arange(len(gd))*480,gd)[:,None];A*=.84
wavfile.write('mus.wav',SR,(A*.7).astype(np.float32));wavfile.write('fx.wav',SR,fx.astype(np.float32))
X=A*.7+fx;print('pico',np.abs(X).max(),'fx',np.abs(fx).max());wavfile.write('mix_raw.wav',SR,X.astype(np.float32))
