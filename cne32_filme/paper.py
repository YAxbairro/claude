import os,sys,json
sys.path.insert(0,'../cy');sys.path.insert(0,'../cy/v');AN=os.getcwd();os.chdir('../cy')
from lib8 import *
import glob
def bake(s,names):
    o={}
    for (n,w,h,cx,cy,z,rot,lift,op),nm in zip(s.L,names):
        a=np.asarray(Image.open(n),np.float32)/255;os.remove(n);rgb,al=a[...,:3],a[...,3];full=al.min()>.5
        r=np.random.RandomState(len(nm));f=gaussian_filter(r.randn(h//4+1,w//4+1),3);f=zoom(f/f.std(),4,order=1)[:h,:w];f=np.pad(f,((0,h-f.shape[0]),(0,w-f.shape[1])),mode='edge')
        L=np.ones((h,w),np.float32)
        if not full and nm not in('voto',):
            q=np.asarray(Image.fromarray((al*255).astype(np.uint8)).resize((w//4,h//4)))>127;d=zoom(distance_transform_edt(np.pad(q,1))[1:-1,1:-1],(h/(h//4),w/(w//4)),order=1)[:h,:w]*4;d=np.pad(d,((0,h-d.shape[0]),(0,w-d.shape[1])),mode='edge')
            wv=zoom(gaussian_filter(r.randn(h//24+2,w//24+2),2.2),24,order=1)[:h,:w];wv/=wv.std();H_=np.exp(-d/34)*(1+.55*np.clip(wv,-1.5,1.5))*13+wv*1.2;H_=gaussian_filter(H_,5);gy,gx=np.gradient(H_);L+=np.clip((gx*.75+gy*.65)*(.55 if nm not in('base','arm') else .28),-.16,.13)
            gy,gx=np.gradient(gaussian_filter(al,1.1));L+=np.clip(-(gx+gy)*-.5,-.3,.18)
        else:L+=f*.0
        rgb=np.clip(rgb*L[...,None],0,1);Image.fromarray((np.dstack([rgb,al])*255).astype(np.uint8)).save(f'{AN}/p/{nm}.png',compress_level=1)
        P=80;sh=np.pad(al,P*2 if 0 else P);k=Image.fromarray((sh*255).astype(np.uint8)).resize((sh.shape[1]//4,sh.shape[0]//4),Image.BOX);k=np.asarray(k,np.float32)/255
        for j,b in enumerate((2.2,8)):
            m=gaussian_filter(k,b);x=np.zeros((*m.shape,4),np.uint8);x[...,:3]=(18,16,30);x[...,3]=m*255;Image.fromarray(x).save(f'{AN}/p/{nm}_s{j}.png')
        o[nm]=[w/R,h/R,cx/R,cy/R,P/R]
    return o
O={};s=Sc(2)
s.full('praca.jpg',(0,0,1,.8),'bw');s.torn('b',650,500,red,amp=22);s.torn('b',735,585,cream,amp=26);s.prn('arq1990w.jpg',(.01,.02,.59,.45),1560,215,640,270,0,'bw')
s.cut(AN+'/base.png',560,1130,1165,'cor',edge=7);s.cut(AN+'/voto.png',560,1130,1165,'cor',edge=1);s.cut(AN+'/arm.png',560,1130,1165,'cor',edge=5)
O.update(bake(s,['praca','r2','c2','viva','base','voto','arm']))
s=Sc(3);s.full('an.jpg',(0,.02,1,.72),'bw');s.torn('b',650,520,red,a2=720+400,b2=600+400,amp=20);s.torn('b',700,585,cream)
for c in'1994'[:3]+'4':s.word(c,0,0,330,red)
O.update(bake(s,['an','r3','c3','d1','d9','d9b','d4']))
s=Sc(11);s.torn('l',1690,1770,red,a2=140,b2=200,amp=22);s.torn('r',1240,1330,cream,amp=24);s.torn('r',1200,1300,blue,amp=20)
O.update(bake(s,['sw','c11','b11']))
json.dump(O,open(AN+'/p/m.json','w'));np.random.seed(3)
for i in range(4):
    g=gaussian_filter(np.random.randn(540,960),.55);g=np.clip(128+g/g.std()*26,0,255);Image.fromarray(g.astype(np.uint8)).resize((1920,1080),Image.BICUBIC).save(f'{AN}/p/g{i}.png')
print('papel ok')
