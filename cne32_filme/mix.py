import subprocess,numpy as np
from scipy.signal import butter,sosfilt,correlate
from scipy.io import wavfile
SR=48000;D=231.76;N=int(D*SR);rng=np.random.RandomState(3)
def ld(p):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2).copy();return x
# ── música: três troços unidos no compasso
m=ld('m/598.mp3')
def join(a_end,b_start,A,cf=.18):
    # afina o ponto de entrada por correlação e cruza com potência constante
    n=int(cf*SR);i=len(A)-n//2;ref=A[-n:].mean(1);b=int(b_start*SR)-n//2;s=int(.03*SR);seg=m[b-s:b+n+s].mean(1);k=correlate(seg,ref,'valid').argmax()-s;b+=k;print('uniao',a_end,'desvio ms',k/48,'corr',np.corrcoef(m[b:b+n].mean(1),ref)[0,1])
    w=np.linspace(0,np.pi/2,n)[:,None];o=A[-n:]*np.cos(w)+m[b:b+n]*np.sin(w);return A[:-n],o,b+n
def cut(e):return int((e+.09)*SR)
A=m[:cut(156.68)];h,o,nx=join(156.68,162.91,A);A=np.vstack([h,o,m[nx:cut(217.75)]]);h,o,nx=join(217.75,211.52,A);A=np.vstack([h,o,m[nx:]])
print('musica',len(A)/SR);A=A[:N];A=np.vstack([A,np.zeros((N-len(A),2),np.float32)]);t=np.arange(N)/SR
g=np.interp(t,[0,.4,7,14,24,60,169.2,178.2,192.2,211.2,218.2,225.2,D],[7,9,8,5.5,3,1,1.5,3.5,1.5,0,1.0,3,4]) # abre o início e o fim, sem tocar na subida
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
st={'s01': 0, 's02': 8.0, 's03': 15.6, 's04': 25.4, 's05': 36.8, 's06': 44.3, 's07': 58.4, 's08': 66.1, 's09': 71.9, 's10': 84.3, 's11': 94.1, 's12': 101.5, 's13': 109.4, 's14': 114.6, 's15': 119.4, 's16': 129.4, 's17': 139.2, 's18': 153.9, 's19': 162.1, 's20': 171.2, 's21': 177.8, 's22': 188.4, 's23': 194.4, 's24': 200.6, 's25': 208.0, 's26': 218.1}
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
PEN(E('s02',4.8))
# 1994
b3=lambda v:E('s03',(v+.15)/.93)
PG(b3(.45),-24,.4)
for i in range(4):TP(b3(1.75+i*.17+.22),-19,-.5+i*.2,.8+.05*i)
LOW(b3(2.48),-17);PEN(b3(5.3))
TP(E('s04',.95),-24,.3,.8);TP(E('s04',1.95),-24,-.1);PEN(E('s04',5.5));PEN(E('s04',7.3))
for i in range(5):TP(E('s05',.35+i*.13+.5),-26,-.6+.3*i,.9+.04*i);PG(E('s05',1.25+i*.3+.1),-30,-.6+.3*i,1.15,2380)
# 24 cubos: toque de cartão, sobe muito ligeiramente
inv=lambda v:v+.1
for i in range(24):TP(E('s06',.75+i*.092+.2+.1),-24.5+(i==23)*3,-.1+.12*(i%6),.92+.013*i,2200)
LOW(E('s06',.75+23*.092+.32),-18);PEN(E('s06',2.2),-35,-.5)
q='LAPALPPALPALPPALAPALPALP';c={};ns=[]
for x in q:c[x]=c.get(x,-1)+1;ns.append(c[x])
for x,n in zip(q,ns):TP(E('s06',inv(5.2+n*.125+{'A':0,'L':.1,'P':.2}[x]+.68)),-25.5,{'A':-.6,'L':-.1,'P':.5}[x],.85+.035*n,2000)
WH(E('s06',inv(13.8)),-20,rate=1.5);TP(E('s06',inv(14.1)),-19,0,.75);LOW(E('s06',inv(14.1)),-18)
for v,p in((5.55,-.5),(7.5,0),(9.35,.5)):TP(E('s06',inv(v+.12)),-19,p,.75);LOW(E('s06',inv(v+.12)),-22)
# ilhas e mar
for i in range(10):TP(E('s07',i*.055+.85),-27,-.6+.1*i,1+.03*i,2400)
PG(E('s07',1.2),-25,.6);PEN(E('s07',3.6))
put(1195,E('s07',.6),-27,.35,hi=3800,dur=9.2,fi=2.0,fo=2.0)
PG(E('s08',.7),-26,-.4);PG(E('s08',.95),-26,.4,1.1);PEN(E('s08',3.8),-34,.5)
for i,a in enumerate((.7,1.5,2.3)):TP(E('s09',a+.42),-20.5,[.2,-.1,.5][i],.8+.06*i);LOW(E('s09',a+.45),-23)
PEN(E('s09',6.8),-33,-.4);PG(E('s09',8.35),-27,-.3);PEN(E('s09',11.3),-34,-.4)
for i in range(4):PG(E('s10',.9+i*.22+.2),-29,-.6+.4*i,1+.05*i,2380)
PG(E('s11',.75),-26,-.3);PEN(E('s11',6.5),-34,.6)
# folheto
d0=1.15;PG(E('s12',d0+.35),-22,-.1,.9);TP(E('s12',d0+1.1),-22,0,.8)
for i in range(4):put(1530,E('s12',d0+.95+i*.88+.2),-28,-.6+.4*i,lo=300,hi=6000,rate=1+.04*i)
for i in range(3):PG(E('s13',.45+i*.2+.3),-27,.1+.25*i,1+.05*i)
PEN(E('s13',4.2),-34,-.5)
for i in range(4):
    for j in range(3):TP(E('s14',1.2+i*.22+j*.05+.18),-29,.2+.15*i,1.25+.05*j,2600)
PEN(E('s14',2.5),-34,.4)
PG(E('s15',1.4),-27,.3);PEN(E('s15',7.9),-34,-.6)
for i,a in enumerate((.95,1.15,1.45)):PG(E('s16',a+.25),-28,[.6,0,.3][i],1.0+.07*i,2380)
PEN(E('s16',7.4),-34,-.5);WH(E('s17',8.95),-23,-.3,rate=1.6);PG(E('s17',8.65),-25,-.4);PG(E('s17',8.95),-25,.4,1.1);PG(E('s17',.8),-26,-.4);PG(E('s17',1.0),-26,.4,1.1)
PG(E('s18',.8),-26,.4);PEN(E('s18',6.2),-33,-.6);PG(E('s19',1.4),-27,.4);PEN(E('s19',5.6),-34,-.5)
PG(E('s20',.75),-28);PEN(E('s20',3.4),-35,-.5);PEN(E('s20',4.3),-35,.5)
for i in range(4):TP(E('s21',1.3+i*.42+.3),-21,-.6+.4*i,.82+.05*i);LOW(E('s21',1.3+i*.42+.32),-25)
put(2538,E('s22',.9),-32,-.4,lo=300,hi=5000,dur=6.0,fi=.8,fo=1.5);PG(E('s22',.8),-27);PEN(E('s22',4.4),-34,.6)
for i,a in enumerate((1.35,1.75)):TP(E('s23',a+.28),-19,[-.6,.6][i],.78);LOW(E('s23',a+.3),-20)
PEN(E('s23',3.1),-34)
TP(E('s24',.95),-22,0,.8);put(1530,E('s24',3.05),-25,lo=250,hi=6500);TP(E('s24',3.52),-18,0,.8);LOW(E('s24',3.54),-19)
for n in range(27):TP(E('s25',.3+((n*7)%27)*.05+.5),-28,[-.1,.5,.2][n//9],.9+.012*((n*7)%27),2300)
for a in(4.2,6.9):
    for n in range(0,27,2):put(2384,E('s25',a+((n*5)%27)*.045+.2),-35,-.2+.1*(n%7),lo=400,hi=6000,rate=.9+.02*(n%5))
WH(st['s26']-.3,-17,rate=1.25);PG(st['s26']-.4,-25)
for i in range(2):TP(st['s26']+.04+i*.17+.22,-15,-.5+.35*i,.7)
LOW(st['s26']+.5,-12);PG(st['s26']+.5,-27);PEN(st['s26']+11.4,-34,.4)
# espaço comum: eco curto e suave para colar os efeitos à música
ir=rng.randn(int(.9*SR),2)*np.exp(-np.arange(int(.9*SR))/SR*7)[:,None];ir=flt(ir,300,5000);ir/=np.sqrt((ir**2).sum(0));L=1<<int(np.ceil(np.log2(N+len(ir))));wet=np.stack([np.fft.irfft(np.fft.rfft(fx[:,k],L)*np.fft.rfft(ir[:,k],L))[:N] for k in(0,1)],1);fx=fx+wet*.16
# efeitos seguem o volume da música: discretos nas pausas, audíveis nas partes cheias
k=int(.8*SR);cs=np.cumsum(np.pad((A.mean(1).astype(float)*.7)**2,(k//2+1,k//2)));e=np.sqrt(np.maximum(0,(cs[k:]-cs[:-k])/k)[:N][::480]+1e-9);gd=np.interp(20*np.log10(e),[-34,-24,-14],[1.35,1.9,2.9]);fx*=np.interp(np.arange(N),np.arange(len(gd))*480,gd)[:,None];A*=.84

# ── voz: cada frase entra na sua cena (bloco, início, fim, cena, tempo dentro da cena)
V=[(1,0,2.45,'s01',4.15),(1,2.5,6.62,'s02',.95),(1,6.7,16.02,'s03',.45),(1,16.02,26.78,'s04',.5),(1,26.8,29.23,'s05',.6),(1,29.23,32.72,'s06',.7),(1,32.72,41.0,'s06',4.7),(1,41.0,44.14,'s07',.9),(1,44.14,46.45,'s08',1.0),(1,46.45,57.69,'s09',.53),(1,57.69,59.65,'s10',1.2),(1,59.65,61.65,'s10',3.65),(1,61.65,65.41,'s10',5.9),
(2,0,3.6,'s11',.9),(2,3.65,5.7,'s11',4.65),(2,5.7,11.0,'s12',1.3),(2,11.0,15.27,'s13',.7),(2,15.27,22.85,'s14',1.2),(2,22.87,26.59,'s15',4.5),
(3,0,8.7,'s16',.7),(3,8.7,22.6,'s17',.6),(3,22.6,28.65,'s18',.9),(3,28.65,36.45,'s19',.45),(3,36.45,39.37,'s20',1.35),(3,39.37,48.75,'s21',.7),(3,48.75,52.03,'s22',1.0),(3,52.03,54.85,'s23',1.1),(3,54.85,59.4,'s24',.85),
(4,0,2.5,'s25',1.0),(4,2.5,4.5,'s25',3.6),(4,4.5,6.45,'s25',6.12),(4,6.45,8.54,'s26',.8),(4,8.54,11.83,'s26',3.2),(4,11.83,16.43,'s26',7.0)]
from scipy.ndimage import maximum_filter1d,gaussian_filter1d
def env(x,ms):k=int(ms*48)|1;c=np.cumsum(np.pad(x.astype(np.float64)**2,(k//2+1,k//2)));return np.sqrt(np.maximum(1e-12,(c[k:]-c[:-k])/k))[:len(x)]
B={}
for b in(1,2,3,4):
    x=ld(f'../voz/b{b}.mp3').mean(1).astype(np.float64);x=sosfilt(butter(2,75,'hp',fs=SR,output='sos'),x)
    e=env(x,400);x*=10**(-19/20)/np.sqrt((x[e>.02]**2).mean())           # mesma presença nos 4 blocos
    d=20*np.log10(env(x,18)+1e-7);gr=np.minimum(0,(-20-d)*.5);x*=10**(gaussian_filter1d(gr,SR*.012)/20)*10**(3.5/20)  # compressão suave
    h=sosfilt(butter(2,[5200,10500],'bp',fs=SR,output='sos'),x);eh=20*np.log10(env(h,8)+1e-7);x-=h*(1-10**(gaussian_filter1d(np.minimum(0,(-31-eh)*.6),SR*.004)/20)) # esses
    B[b]=x
vo=np.zeros(N);act=np.zeros(N);last=0
for b,a,z,sc,u in V:
    x=B[b][int(a*SR):int(z*SR)].copy();n=int(.012*SR);x[:n]*=np.linspace(0,1,n);x[-n:]*=np.linspace(1,0,n);t0=st[sc]+u;i=int(t0*SR);w=np.where(env(x,30)>.008)[0];print(sc,'%.2f fala %.2f-%.2f'%(t0,t0+w[0]/SR,t0+w[-1]/SR),'folga %.2f'%(t0+w[0]/SR-last));last=t0+w[-1]/SR
    vo[i:i+len(x)]+=x[:N-i];act[i+w[0]:i+w[-1]]=1
# a música desce sob a voz, com antecipação, e volta a respirar nas pausas
dk=gaussian_filter1d(maximum_filter1d(act[::480],size=60),16);dk=np.interp(np.arange(N),np.arange(len(dk))*480,dk)
mus=A*.7;me=gaussian_filter1d(20*np.log10(env(mus.mean(1),1500)[::480]+1e-6),60);tg=np.clip(-31-me,-17,-3)
tg=np.interp(np.arange(N),np.arange(len(tg))*480,tg);mus=mus*(10**(dk*tg/20))[:,None];fx=fx*(10**(-6*dk/20))[:,None]
X=mus+fx+vo[:,None]*.95
rm=lambda x:20*np.log10(np.sqrt((x[act>0]**2).mean()))
print('voz %.1f musica sob voz %.1f efeitos %.1f dB'%(rm(vo),rm(mus.mean(1)),rm(fx.mean(1))),'pico',np.abs(X).max())
for k,x in(('mus',mus),('fx',fx),('voz',np.repeat(vo[:,None],2,1)),('mix2_raw',X)):wavfile.write(k+'2.wav' if k!='mix2_raw' else 'mix2_raw.wav',SR,x.astype(np.float32))
