import bpy,numpy as np,math,os,sys
from mathutils import Vector
from PIL import Image,ImageDraw,ImageFont,ImageOps
from scipy.ndimage import gaussian_filter,distance_transform_edt,zoom
import sc
R=1.5;W,H=2880,1620;IM='../cne32/im/';CT='../cne32/w3/cut/'
INK=(26,27,34);RED=(178,22,32);CRE=(238,230,212)
cream=(.925,.905,.865);white=(.965,.955,.93);blue=(.05,.19,.42);dark=(.045,.085,.17);red=(.74,.09,.12)
Y,X=np.mgrid[0:H,0:W].astype(np.float32)
_r=np.random.RandomState(2);_G=gaussian_filter(_r.randn(H,W),1.1)*1.6+gaussian_filter(_r.randn(H,W),(1,9))*2+zoom(gaussian_filter(_r.randn(H//12+2,W//12+2),4),12,order=1)[:H,:W]*1.2;_G=_G.astype(np.float32);_N=gaussian_filter(_r.randn(H,W),.9).astype(np.float32)
def fib(w,h,c,a=.05):
    o=np.random.randint(0,40);return np.clip(np.array(c,np.float32)[None,None]*(1+a*.5*np.roll(_G,o*31,1)[:h,:w,None]),0,1)
class Sc:
    def __init__(s,n):s.n=n;s.L=[];s.z=0;s.k=0;np.random.seed(n*7+1)
    def fr(s,n,amp=1,oct=((3,1),(9,.42),(30,.17),(110,.075),(400,.035))):
        x=np.linspace(0,1,n);y=0
        for k,a in oct:y=y+a*np.interp(x*k,np.arange(k+3),np.random.randn(k+3))
        return (y*amp*.62).astype(np.float32)
    def ph(s,f,crop,w,h,mode):
        a=Image.open(f if '/' in f else IM+f).convert('RGB')
        if crop:a=a.crop(tuple(round(v*(a.width if i%2==0 else a.height)) for i,v in enumerate(crop)))
        a=ImageOps.fit(a,(w,h),Image.LANCZOS);x=np.asarray(ImageOps.autocontrast(a,cutoff=.4,preserve_tone=True),np.float32)/255;return s.gr(x,mode)
    def gr(s,x,mode):
        x=np.clip(x,0,1)**.84;h,w=x.shape[:2];g=(x@np.array([.3,.59,.11],np.float32))[...,None]
        if mode=='bw':
            g=np.clip((g-.5)*1.1+.5,0,1)*.92+.03;x=np.concatenate([g*.995,g*.985,g*.955],-1)
        elif mode=='az':g=np.clip((g-.5)*1.1+.5,0,1);x=np.array([.03,.07,.17])*(1-g)+np.array([.80,.86,.92])*g
        else:x=np.clip(((g+(x-g)*.84)-.5)*1.06+.5,0,1)*np.array([1.01,1,.98])
        return np.clip(x+np.resize(_N,(max(h,1),max(w,1)))[...,None]*.012 if (h,w)!=(H,W) else x+_N[...,None]*.012,0,1)
    def add(s,rgb,al,cx,cy,rot=0,lift=.06,gap=.1,op=1):
        n=f'v8/t{s.n:02d}_{s.k}.png';Image.fromarray((np.dstack([np.clip(rgb,0,1),np.clip(al,0,1)])*255).astype(np.uint8),'RGBA').save(n,compress_level=1)
        s.L.append((n,rgb.shape[1],rgb.shape[0],cx*R,cy*R,s.z,rot,lift,op));s.z+=gap;s.k+=1
    def font(s,k,z):
        if k in'ni':return ImageFont.truetype('newsreader-latin-300-%s.ttf'%('normal' if k=='n' else 'italic'),round(z*R))
        f=ImageFont.truetype('montserrat-latin-wght-normal.ttf',round(z*R));f.set_variation_by_axes([int(k)]);return f
    def tx(s,A,T):
        if not T:return A
        h,w=A.shape[:2];M=[]
        for t in T:
            x,y,q,z,k,c=t[:6];f=s.font(k,z);m=Image.new('L',(w,h),0);ImageDraw.Draw(m).text((x*R,y*R),q,font=f,fill=255,anchor=t[7] if len(t)>7 else 'ls')
            m=np.asarray(m,np.float32)/255*np.clip(.97+_N[:h,:w]*.12,0,1);A=A*(1-m[...,None])+np.array(c,np.float32)/255*m[...,None]
            if len(t)>6 and t[6]:
                L=f.getlength(q)/R;m=Image.new('L',(w,h),0);d=ImageDraw.Draw(m);n=240;j=gaussian_filter(np.random.randn(n),26)*12
                for p,(yo,a,b) in enumerate(((z*.29,-2,L+4),)):
                    for i in range(n):
                        u=i/(n-1);px=(x+a+(b-a)*u)*R;py=(y+yo-7*u)*R+j[i]*(1-2*p);r=3.6+1.6*math.sin(u*3.1);d.ellipse((px-r,py-r,px+r,py+r),fill=255)
                m=np.asarray(m,np.float32)/255*np.clip(.95+_N[:h,:w]*.2,0,1);A=A*(1-m[...,None])+np.array(t[6] if isinstance(t[6],tuple) else RED)/255*m[...,None]
        return A
    def full(s,f,crop=None,mode='bw',c=None,T=None):s.add(s.tx(s.ph(f,crop,W,H,mode) if f else fib(W,H,c,.09),T),np.ones((H,W)),960,540,lift=0)
    # papel/foto rasgado: side b,t,l,r ; a,b = posição da linha no início e no fim (px 1920x1080)
    def torn(s,side,a,b,c=cream,f=None,crop=None,mode='bw',T=None,amp=26,rim=11,box=None,lift=.12,a2=None,b2=None):
        n=W if side in'bt' else H;e=(np.linspace(a,b,n)*R+s.fr(n,amp)).astype(np.float32);k=np.clip(rim*R+s.fr(n,rim*.8),3,60)
        P,e,k=(Y,e[None],k[None]) if side in'bt' else (X,e[:,None],k[:,None]);sg=1 if side in'br' else -1
        m=(P-e)*sg>0;i=(P-e)*sg>k
        if a2 is not None:
            e2=(np.linspace(a2,b2,n)*R+s.fr(n,amp)).astype(np.float32);k2=np.clip(rim*R+s.fr(n,rim*.8),3,60);e2,k2=(e2[None],k2[None]) if side in'bt' else (e2[:,None],k2[:,None]);m&=(P-e2)*sg<0;i&=(P-e2)*sg<-k2
        if f:
            q=box or (0,0,1920,1080);w,h=round((q[2]-q[0])*R),round((q[3]-q[1])*R);p=s.ph(f,crop,w,h,mode);A=np.zeros((H,W,3),np.float32);x0,y0=round(q[0]*R),round(q[1]*R);xs,ys=max(0,x0),max(0,y0);xe,ye=min(W,x0+w),min(H,y0+h);A[ys:ye,xs:xe]=p[ys-y0:ye-y0,xs-x0:xe-x0]
        else:A=fib(W,H,c,.05)
        A=s.tx(A,T);A=np.where(i[...,None],A,fib(W,H,white,.04));s.add(A,m,960,540,lift=lift,gap=.2)
    def prn(s,f,crop,cx,cy,w,h,rot=0,mode='bw',tape=True,T=None,c=None,clean=False):
        w,h=round(w*R),round(h*R);A=s.ph(f,crop,w,h,mode) if f else fib(w,h,c or cream,.05);A=s.tx(A,T);yy,xx=np.mgrid[0:h,0:w];q=2 if clean else 7
        o=[10+s.fr(w,q),h-12+s.fr(w,q),12+s.fr(h,q),w-12+s.fr(h,q)];m=(yy>o[0][None])&(yy<o[1][None])&(xx>o[2][:,None])&(xx<o[3][:,None]);g=14 if clean else 9;i=(yy>o[0][None]+g)&(yy<o[1][None]-g)&(xx>o[2][:,None]+g)&(xx<o[3][:,None]-g)
        s.add(np.where(i[...,None],A,fib(w,h,white,.04)),m,cx,cy,rot,.05)
        if 0:
            r=math.radians(-rot);s.add(np.ones((66,230,3))*np.array([.86,.79,.58]),np.ones((66,230)),cx+math.sin(-r)*0+(-math.sin(-r))*-(-h/R/2)*0+ -math.sin(r)*(-h/R/2),cy-math.cos(r)*h/R/2+4,rot+4,0,.06,.62)
    def cut(s,f,cx,bot,h,mode='cor',flip=False,crop=None,edge=8,gap=.16):
        a=Image.open(f if '/' in f else CT+f).convert('RGBA')
        if crop:a=a.crop(tuple(round(v*(a.width if i%2==0 else a.height)) for i,v in enumerate(crop)))
        a=ImageOps.mirror(a) if flip else a;hh=round(h*R);a=a.resize((round(a.width*hh/a.height),hh),Image.LANCZOS);p=24;b=Image.new('RGBA',(a.width+2*p,a.height+2*p));b.paste(a,(p,p));r=np.asarray(b,np.float32)/255
        al=gaussian_filter((r[...,3]>.5).astype(np.float32),1.6)>.5;d=distance_transform_edt(~al);ed=edge+gaussian_filter(np.random.randn(*al.shape),18)*60
        s.add(np.where(al[...,None],s.gr(r[...,:3],mode),np.array([.96,.94,.89])),d<np.clip(ed,4,14),cx,bot-h/2,lift=.05,gap=gap)
    def logo(s,f,cx,cy,h):
        a=Image.open(IM+f).convert('RGBA');hh=round(h*R);a=np.asarray(a.resize((round(a.width*hh/a.height),hh),Image.LANCZOS),np.float32)/255;s.add(a[...,:3],a[...,3],cx,cy,lift=0,gap=0,op=.999)
    def word(s,t,cx,cy,z,c=red,f=None,crop=None,mode='bw',k='900',rot=0):
        F=s.font(k,z);b=F.getbbox(t);p=30;w,h=b[2]-b[0]+2*p,b[3]-b[1]+2*p;m=Image.new('L',(w,h),0);ImageDraw.Draw(m).text((p-b[0],p-b[1]),t,font=F,fill=255);al=np.asarray(m)>127
        A=s.ph(f,crop,w,h,mode) if f else fib(w,h,c,.06);d=distance_transform_edt(~al);s.add(np.where(al[...,None],A,np.array([.95,.93,.88])),d<7,cx,cy,rot,.04)
    def render(s,q,spp,out):
        U=1/150*(1920/W)*1.5
        bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';c=S.cycles;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.max_bounces=5;c.transparent_max_bounces=32
        for z_,(n,w,h,cx,cy,z,rot,lift,op) in enumerate(s.L):
            q_=1-z/24.4;cx=W/2+(cx-W/2)*q_;cy=H/2+(cy-H/2)*q_;w,h=w*q_,h*q_
            if w>W*.9 and h>H*.9:w,h=w*1.012,h*1.012
            N=130;M=min(200,max(8,int(N*h/w)));u,v=np.meshgrid(np.linspace(0,1,N),np.linspace(0,1,M));al=np.asarray(Image.open(n).getchannel('A').resize((N,M)),np.float32)[::-1]/255;d=distance_transform_edt(al>.5)/N*w*U;r=np.random.RandomState(z_);wv=gaussian_filter(r.randn(M,N),N/9);wv/=np.abs(wv).max()+1e-6
            zz=z+lift*np.exp(-d/.55)*(.6+.8*np.clip(wv+.3,0,1))+.03*wv*(z_>0)
            co=np.stack([(u-.5)*w*U,(v-.5)*h*U,zz],-1).reshape(-1,3);i=np.arange(N*M).reshape(M,N);F=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4);me=bpy.data.meshes.new('p');me.from_pydata(co.tolist(),[],F.tolist());L=me.uv_layers.new();L.data.foreach_set('uv',np.stack([u,v],-1).reshape(-1,2)[F.ravel()].ravel().astype(np.float32));me.polygons.foreach_set('use_smooth',np.ones(len(F),bool))
            m=bpy.data.materials.new('m');m.use_nodes=True;k=m.node_tree.nodes;l=m.node_tree.links;b=k['Principled BSDF'];b.inputs['Roughness'].default_value=.62;b.inputs['Specular IOR Level'].default_value=.3;t=k.new('ShaderNodeTexImage');t.image=bpy.data.images.load(os.getcwd()+'/'+n);t.interpolation='Cubic';l.new(t.outputs[0],b.inputs['Base Color']);x=k.new('ShaderNodeMixShader');T=k.new('ShaderNodeBsdfTransparent');mm=k.new('ShaderNodeMath');mm.operation='MULTIPLY';mm.inputs[1].default_value=op;l.new(t.outputs['Alpha'],mm.inputs[0]);l.new(mm.outputs[0],x.inputs[0]);l.new(T.outputs[0],x.inputs[1]);l.new(b.outputs[0],x.inputs[2]);l.new(x.outputs[0],k['Material Output'].inputs[0])
            ns=k.new('ShaderNodeTexNoise');ns.inputs['Scale'].default_value=26;ns.inputs['Detail'].default_value=6;g=k.new('ShaderNodeNewGeometry');l.new(g.outputs['Position'],ns.inputs[0]);bp=k.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.09;bp.inputs['Distance'].default_value=.02;l.new(ns.outputs['Fac'],bp.inputs['Height']);l.new(bp.outputs[0],b.inputs['Normal'])
            me.materials.append(m);o=bpy.data.objects.new('p',me);o.location=((cx-W/2)*U,(H/2-cy)*U,0);o.rotation_euler=(0,0,math.radians(rot));o.visible_shadow=op!=.999;S.collection.objects.link(o)
        def A(p,t,e,z,c):
            L=bpy.data.lights.new('a','AREA');L.energy=e;L.size=z;L.color=c;o=bpy.data.objects.new('a',L);o.location=p;o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler();S.collection.objects.link(o)
        A((-13,9,10),(1.5,-.5,0),3400,1.7,(1,.93,.84));A((12,-6,14),(2,0,0),1000,9,(.84,.91,1))
        S.world=bpy.data.worlds.new('w');S.world.use_nodes=True;B=S.world.node_tree.nodes['Background'];B.inputs[0].default_value=(.5,.6,.8,1);B.inputs[1].default_value=.32
        C=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',C);S.collection.objects.link(o);S.camera=o;o.location=(0,-1.7,24.4);o.rotation_euler=(math.radians(3.9),0,math.radians(-.5));C.lens=47.1
        sc.rend(S,os.getcwd()+'/'+out,q,q*9//16,spp)
        for l_ in s.L:os.remove(l_[0])
