import sys
p=open('paper.py').read();i=p.index("O={};s=Sc(2)");exec(p[:i])
Q=sys.argv[1];O={};T3=math.tan(math.pi/6);navy=(.055,.17,.35);bl=(.085,.30,.57);rd=(.80,.075,.11);paper=(.985,.98,.968)
def fb(w,h,c,a=.05):
    g=np.tile(_G,(h//H+1,w//W+1))[:h,:w];return np.clip(np.array(c,np.float32)[None,None]*(1+a*.5*g[...,None]),0,1)
from lib8 import _G,_N
def iso(s,pts,w,h,amps,rim=9,c=None,f=None,crop=None,mode='bw',r=1.5):
    # polígono convexo (sentido horário) com bordas rasgadas
    ww,hh=round(w*r),round(h*r);y,x=np.mgrid[0:hh,0:ww].astype(np.float32);D=np.full((hh,ww),1e4,np.float32);n=len(pts);J=[]
    for i in range(n):
        (ax,ay),(bx,by)=[(q[0]*r,q[1]*r) for q in(pts[i],pts[(i+1)%n])];L=math.hypot(bx-ax,by-ay);tx_,ty=(bx-ax)/L,(by-ay)/L;d=-(x-ax)*ty*-1*-1+(y-ay)*tx_ if 0 else (y-ay)*tx_-(x-ax)*ty
        u=np.clip((x-ax)*tx_+(y-ay)*ty,0,L-1);e=s.fr(int(L)+1,amps[i]*r) if amps[i] else np.zeros(int(L)+1,np.float32);D=np.minimum(D,d-np.interp(u.ravel(),np.arange(int(L)+1),e).reshape(u.shape).astype(np.float32))
    k=np.clip(rim*r*(1+.35*np.resize(gaussian_filter(np.random.randn(hh//8+1,ww//8+1),3).repeat(8,0).repeat(8,1)[:hh,:ww],(hh,ww))*6),3,40) if rim else 0
    A=s.ph(f,crop,ww,hh,mode) if f else fb(ww,hh,c);A=np.where((D>k)[...,None],A,fb(ww,hh,white,.04)) if rim else A
    s.add(A,np.clip(D+.5,0,1),w/2/R*r,h/2/R*r,lift=.05);s.L[-1]=s.L[-1][:1]+(ww,hh)+s.L[-1][3:]
def go(s,names,r=1.5):
    o=bake(s,names)
    for k in names:
        if r!=1.5:v=o[k];o[k]=[v[0]*1.5/r,v[1]*1.5/r,0,0,v[4]*1.5/r]
        O[k]=o[k]
if Q=='a':
    s=Sc(41);w,h=1010,1540;t=1000*T3;v=1050
    P_=Image.open('../cne32/im/praca.jpg').convert('RGB');k=v/P_.height;P_=P_.resize((round(P_.width*k*1.5),round(v*1.5)),Image.LANCZOS);n=round(1010*1.5);x0=(P_.width-2*n)//2
    for nm,x in(('l',x0),('r',x0+n)):
        q=P_.crop((x,0,x+n,P_.height)) if x0>=0 else ImageOps.fit(P_.crop((0,0,P_.width//2,P_.height) if nm=='l' else (P_.width//2,0,P_.width,P_.height)),(n,P_.height),Image.LANCZOS);g=Image.new('RGB',(n,round(h*1.5)));g.paste(ImageOps.flip(q),(0,round((h-2*v)*1.5)));g.paste(q,(0,round((h-v)*1.5)));g.save(f'{AN}/p/_{nm}.png')
    iso(s,[(5,5),(1005,5+t),(1005,5+t+950),(5,955)],w,h,[3,2,12,3],9,f=AN+'/p/_l.png')
    iso(s,[(5,5+t),(1005,5),(1005,955),(5,5+t+950)],w,h,[3,3,12,2],9,f=AN+'/p/_r.png')
    go(s,['fL','fR']);O['fL'][2:4]=[460,-23-t+h/2-5];O['fR'][2:4]=[1460,-23-t+h/2-5]
elif Q=='b':
    s=Sc(42);w=2060;t=1020*T3;h=1150+t+20
    # V vermelho (dois lados) por baixo das fotos
    W2,H2=round(w*1.5),round(760*1.5);y,x=np.mgrid[0:H2,0:W2].astype(np.float32);c=np.abs(x-W2/2)*T3;e=np.interp(x[0],np.arange(W2+1),s.fr(W2+1,15));e2=np.interp(x[0],np.arange(W2+1),s.fr(W2+1,6));D=np.minimum(H2-30-c+e-y,y-(H2-30-c-300));A=np.where((D>13+e2)[...,None],fb(W2,H2,rd),fb(W2,H2,white));s.add(A,np.clip(D+.5,0,1),0,0);s.L[-1]=s.L[-1][:1]+(W2,H2)+s.L[-1][3:]
    go(s,['rv']);O['rv'][2:4]=[960,927+84-760/2]
    s=Sc(43);w,h=1240,1180;iso(s,[(10,330),(570,330-560*T3),(1230,330-560*T3-10),(1230,1170),(10,1170)],w,h,[11,0,0,0,9],10,f='an.jpg',crop=(.10,.02,.93,1))
    iso(s,[(10,330),(570,330-560*T3),(1230,330-560*T3-10),(1230,1170),(10,1170)],w,h,[13,0,0,0,11],9,c=rd);go(s,['anf','anr']);O['anf'][2:4]=[770+w/2,-20+h/2];O['anr'][2:4]=[770+w/2-34,-20+h/2-26]
    s=Sc(44);iso(s,[(5,5),(2055,5),(2055,1115),(5,1115)],2060,1120,[0]*4,0,c=paper);go(s,['bg']);O['bg'][2:4]=[960,540]
elif Q=='c':
    # folha vermelha em forma de canto de cubo, sobe pelo ecrã
    s=Sc(45);r=1.0;W2,H2=2060,2360;y,x=np.mgrid[0:H2,0:W2].astype(np.float32);c=np.abs(x-W2/2)*T3;e=s.fr(W2,16);e2=s.fr(W2,16);D=np.minimum(y-10-c-e[None],10+c+1720+e2[None]-y);A=np.where((D>11)[...,None],fb(W2,H2,rd),fb(W2,H2,white));A=A*np.where(x<W2/2,.90,1.0)[...,None];s.add(A,np.clip(D+.5,0,1),0,0);s.L[-1]=s.L[-1][:1]+(W2,H2)+s.L[-1][3:];go(s,['cv'],1.0)
    # cubos de cartão
    s=Sc(46);nm=[]
    for q,F in(('A',((.05,.155,.33),(.085,.235,.45),(.155,.33,.57))),('L',((.08,.29,.55),(.14,.38,.67),(.28,.51,.78))),('P',((.68,.03,.07),(.86,.05,.10),(.96,.25,.28)))):
        w=150;hh=w*.8;d=w*T3;p=14;W_=round((2*w+2*p)*1.5);H_=round((2*d+hh+2*p)*1.5);y,x=np.mgrid[0:H_,0:W_].astype(np.float32);y=y/1.5-p;x=x/1.5-p-w;ax=np.abs(x)*T3
        D=np.minimum.reduce([(y-ax)*.866,(2*d+hh-ax-y)*.866,w-np.abs(x)]);top=y<2*d-ax;A=np.where(top[...,None],fb(W_,H_,F[2],.07),np.where((x<0)[...,None],fb(W_,H_,F[0],.07),fb(W_,H_,F[1],.07)))
        # vincos claros do cartão
        ed=np.minimum(np.where(~top,np.abs(x),9),np.abs(y-(2*d-ax))*.866);A=A+(np.exp(-(ed/1.5)**2)*.22)[...,None];A*=(1-.10*np.clip((y-2*d)/hh,0,1)*(~top))[...,None]
        n=gaussian_filter(np.random.randn(H_,W_),9)*18;al=np.clip((D+6+n*.35)*1.5+.5,0,1);A=np.where((D>0)[...,None],A,fb(W_,H_,white,.04));s.add(A,al,0,0);nm.append('k'+q)
    go(s,nm)
elif Q=='d':
    s=Sc(47);nm=[]
    for i in range(1,25):s.word(str(i),0,0,430,navy);nm.append(f'n{i}')
    go(s,nm)
else:
    s=Sc(48);nm=[]
    for q,c,m in(('A',navy,8),('L',bl,7),('P',rd,9)):
        for i in range(1,m+1):s.word(str(i),0,0,250,c);nm.append(f'm{q}{i}')
    s.word('3',0,0,760,f='praca.jpg',crop=(0,.1,.5,.9));s.word('2',0,0,760,f='praca.jpg',crop=(.45,.1,1,.9));nm+=['t3','t2'];s.torn('b',985,960,bl,amp=14);s.torn('b',1018,998,rd,amp=10);nm+=['eb','er'];go(s,nm)
    g=gaussian_filter(np.random.RandomState(4).randn(1080,1920),(1,3))*.9+gaussian_filter(np.random.RandomState(5).randn(1080,1920),1)*.7;Image.fromarray(np.clip(238+g*14,190,255).astype(np.uint8)).save(AN+'/p/tex.png')
json.dump(O,open(f'{AN}/p/m_{Q}.json','w'));print(Q,'ok')
