import re,math,subprocess,json
S='/tmp/claude-0/s/405783198065/scratchpad/'
exec(open(S+'lock/lock.py').read().split("src=open(")[0])   # fonts, tpath, twidth
exec(open('marks.py').read())
GO='#D4A62A'
def star(cx,cy,R):
  r=R*0.40;pts=[]
  for i in range(10):
    a=math.radians(-90+i*36);rad=R if i%2==0 else r;pts.append(f'{cx+rad*math.cos(a):.1f},{cy+rad*math.sin(a):.1f}')
  return 'M'+' L'.join(pts)+'Z'
def stars_arc(X0,Y0,MW,H,col):
  cxs=X0+MW*0.47;W_arc=MW*0.80;SP=34;Rr=W_arc/2/math.sin(math.radians(SP));top=Y0-0.20*H;cyc=top+Rr;sd=''
  for i in range(10):
    a=math.radians(-90-SP+i*2*SP/9);sd+=star(cxs+Rr*math.cos(a),cyc+Rr*math.sin(a),0.034*H)
  return f'<path d="{sd}" fill="{col}"/>',top
def P(d,col):return f'<path d="{d}" fill="{col}"/>'
def text(s,w,size,x,y,col,track=0,anchor='start'):
  wd=twidth(s,w,size,track)
  if anchor=='middle':x-=wd/2
  d,_=tpath(s,w,size,x,y,track);return P(d,col),wd
def arc_text(s,w,size,c,r,center_deg,col,bottom=False,track=0):
  f=fonts[w];cmap=f.getBestCmap();hm=f['hmtx'];sc=size/f['head'].unitsPerEm
  advs=[(hm[cmap[ord(ch)]][0]*sc if ord(ch) in cmap else size*0.3)+track for ch in s];tot=sum(advs)-track
  span=tot/r;out='';acc=0
  for ch,ad in zip(s,advs):
    mid=acc+(ad-track)/2;acc+=ad
    if bottom: a=math.radians(center_deg)+span/2-mid/r;rot=math.degrees(a)-90
    else: a=math.radians(center_deg)-span/2+mid/r;rot=math.degrees(a)+90
    if ch==' ':continue
    d,_=tpath(ch,w,size,0,0);px,py=c[0]+r*math.cos(a),c[1]+r*math.sin(a)
    out+=f'<path transform="translate({px:.1f},{py:.1f}) rotate({rot:.2f}) translate({-(ad-track)/2:.1f},0)" d="{d}" fill="{col}"/>'
  return out
def save(name,parts,box,bg):
  l,t,r_,b=box;vbx=f'{l:.0f} {t:.0f} {r_-l:.0f} {b-t:.0f}';W=2400;H=int(W*(b-t)/(r_-l))
  for nm,bb in ((name+'_transparente',None),(name,bg)):
    body=(f'<rect x="{l-500:.0f}" y="{t-500:.0f}" width="{r_-l+1000:.0f}" height="{b-t+1000:.0f}" fill="{bb}"/>' if bb else '')+''.join(parts)
    open(nm+'.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vbx}" width="{W}" height="{H}">{body}</svg>')
  subprocess.run(['node',S+'tr/ren.js',name+'.svg',name+'.png',str(W)],check=True)
  return vbx
L={'lema1':['de compromisso com a integridade','eleitoral e a democracia'],'lema2':['de independência','ao serviço da democracia']}
# ---------- P1: kicker CNE + linha do tempo na barra
def lay_P1(lines,C):
  X0,Y0,MW,MH=23,10,1981,1570;H=MH;parts=[P1(C)]
  st,top=stars_arc(X0,Y0,MW,H,C['gold']);parts.append(st)
  bx,tx_=1846.0,2125.0;by=Y0+MH*0.985;ty=Y0+0.06*H
  parts.append(f'<line x1="{bx}" y1="{by:.1f}" x2="{tx_}" y2="{ty:.1f}" stroke="{C["blue"]}" stroke-width="{0.014*H:.1f}"/>')
  x=tx_+0.03*H;capA=0.235*H;sizeA=capA/0.70;_,wA=tpath('ANOS',800,sizeA,0,0,track=sizeA*0.02)
  longest=max(lines,key=lambda s:twidth(s,500,100));sz=100*wA*1.05/twidth(longest,500,100)
  # years at the ends of the slash (timeline)
  ysz=0.075*H
  t2,_=text('2026',700,ysz,tx_+0.03*H,ty+ysz*0.72,C['gold']);parts.append(t2)
  t1,_=text('1994',700,ysz,bx+0.035*H,by,C['gold']);parts.append(t1)
  # kicker CNE above ANOS
  ksz=0.11*H;blockh=ksz*0.72+0.05*H+capA+0.07*H+sz*0.8+sz*1.22*(len(lines)-1)
  y0=Y0+MH*0.57-blockh/2
  k,_=text('CNE',800,ksz,x+0.01*H,y0+ksz*0.72,C['blue'],track=ksz*0.18);parts.append(k)
  yA=y0+ksz*0.72+0.05*H+capA
  a,_=text('ANOS',800,sizeA,x,yA,C['blue'],track=sizeA*0.02);parts.append(a)
  y=yA+0.07*H+sz*0.8
  for ln in lines:
    t,_=text(ln,500,sz,x+sz*0.04,y,C['text']);parts.append(t);y+=sz*1.22
  right=x+max(wA,twidth(longest,500,sz))+0.04*H
  return parts,(X0-0.04*H,top-0.06*H,right,Y0+MH+0.05*H)
# ---------- P2: vertical, linha CNE 1994-2026
def lay_P2(lines,C):
  X0,Y0,MW,MH=251,516,1003,788;H=MH;cx=X0+MW/2;parts=[P2(C)]
  s1=0.25*H;y=Y0+MH+0.10*H+s1*0.72
  t,w32=text('32 ANOS',800,s1,cx,y,C['blue'],anchor='middle');parts.append(t)
  sz=0.085*H;y+=0.06*H+sz*0.8;ws=[]
  for ln in lines:
    t,wl=text(ln,500,sz,cx,y,C['text'],anchor='middle');parts.append(t);ws.append(wl);y+=sz*1.22
  ry=y-sz*0.55+0.03*H;parts.append(f'<rect x="{cx-0.16*H:.1f}" y="{ry:.1f}" width="{0.32*H:.1f}" height="{0.012*H:.1f}" fill="{C["gold"]}"/>')
  szC=0.13*H;yC=ry+0.012*H+0.06*H+szC*0.72
  wc=twidth('CNE',800,szC,szC*0.02);wy=twidth('1994 – 2026',500,szC*0.62);gap=szC*0.35;x0=cx-(wc+gap+wy)/2
  t,_=text('CNE',800,szC,x0,yC,C['blue'],track=szC*0.02);parts.append(t)
  t,_=text('1994 – 2026',500,szC*0.62,x0+wc+gap,yC,C['text']);parts.append(t)
  half=max([MW/2,w32/2]+[w/2 for w in ws])+0.06*H
  return parts,(cx-half,Y0-0.06*H,cx+half,yC+0.07*H)
# ---------- P3: selo
def lay_P3(lines,C):
  Rr=1150.0;c=(0.0,0.0);parts=[]
  parts.append(f'<circle cx="0" cy="0" r="{Rr:.0f}" fill="none" stroke="{C["blue"]}" stroke-width="{0.035*Rr:.1f}"/>')
  Ri=Rr*0.78
  parts.append(f'<circle cx="0" cy="0" r="{Ri:.0f}" fill="none" stroke="{C["blue"]}" stroke-width="{0.012*Rr:.1f}"/>')
  band=(Rr+Ri)/2;ts=0.085*Rr
  parts.append(arc_text('COMISSÃO NACIONAL DE ELEIÇÕES',700,ts,c,band-ts*0.36,-90,C['blue'],track=ts*0.12))
  parts.append(arc_text('CNE · 1994 – 2026',700,ts,c,band+ts*0.36,90,C['blue'],bottom=True,track=ts*0.12))
  parts.append(f'<path d="{star(-band,0,0.045*Rr)}{star(band,0,0.045*Rr)}" fill="{C["gold"]}"/>')
  # symbol inside
  X0,Y0,MW,MH=64,136,2037,1539;w=1.30*Ri;s=w/MW;h=MH*s;cy=-0.13*Ri
  parts.append(f'<g transform="translate({-w/2:.1f},{cy-h/2:.1f}) scale({s:.5f}) translate({-X0},{-Y0})">{P3(C)}</g>')
  sa=0.21*Ri/0.70;t,_=text('ANOS',700,sa,0,cy+h/2+0.08*Ri+sa*0.70,C['blue'],track=sa*0.22,anchor='middle');parts.append(t)
  # lema to the right
  xl=Rr+0.16*Rr;parts.append(f'<line x1="{xl:.0f}" y1="{-0.42*Rr:.0f}" x2="{xl:.0f}" y2="{0.42*Rr:.0f}" stroke="{C["blue"]}" stroke-width="{0.012*Rr:.1f}"/>')
  sz=0.16*Rr;n=len(lines);y=-(sz*1.25*(n-1))/2+sz*0.36;wm=0
  for ln in lines:
    t,wl=text(ln,500,sz,xl+0.12*Rr,y,C['text']);parts.append(t);y+=sz*1.25;wm=max(wm,wl)
  return parts,(-Rr-0.06*Rr,-Rr-0.06*Rr,xl+0.12*Rr+wm+0.06*Rr,Rr+0.06*Rr)
# ---------- P4: faixa CNE 1994-2026
def lay_P4(lines,C):
  X0,Y0,MW,MH=24,33,1944,1547;H=MH;parts=[P4(C)]
  st,top=stars_arc(X0,Y0,MW,H,C['gold']);parts.append(st)
  bx,tx_=1800.0,2090.0;by=Y0+MH*0.985;ty=Y0+0.06*H
  parts.append(f'<line x1="{bx}" y1="{by:.1f}" x2="{tx_}" y2="{ty:.1f}" stroke="{C["blue"]}" stroke-width="{0.014*H:.1f}"/>')
  x=tx_+0.03*H;capA=0.235*H;sizeA=capA/0.70;_,wA=tpath('ANOS',800,sizeA,0,0,track=sizeA*0.02)
  longest=max(lines,key=lambda s:twidth(s,500,100));sz=100*wA*1.05/twidth(longest,500,100)
  blockh=capA+0.07*H+sz*0.8+sz*1.22*(len(lines)-1);yA=Y0+MH*0.47-blockh/2+capA
  a,_=text('ANOS',800,sizeA,x,yA,C['blue'],track=sizeA*0.02);parts.append(a);y=yA+0.07*H+sz*0.8
  for ln in lines:
    t,_=text(ln,500,sz,x+sz*0.04,y,C['text']);parts.append(t);y+=sz*1.22
  right=x+max(wA,twidth(longest,500,sz));left=X0
  fy=Y0+MH+0.09*H;fh=0.19*H
  parts.append(f'<rect x="{left:.1f}" y="{fy:.1f}" width="{right-left:.1f}" height="{fh:.1f}" rx="{fh*0.12:.1f}" fill="{C["band"]}"/>')
  szC=fh*0.52;cx=(left+right)/2;yC=fy+fh/2+szC*0.36
  wc=twidth('CNE',800,szC,szC*0.04);wy=twidth('1994 – 2026',500,szC*0.85,szC*0.02);dot=szC*0.9;x0=cx-(wc+dot+wy)/2
  t,_=text('CNE',800,szC,x0,yC,C['bandtx'],track=szC*0.04);parts.append(t)
  parts.append(f'<circle cx="{x0+wc+dot/2:.1f}" cy="{yC-szC*0.36:.1f}" r="{szC*0.07:.1f}" fill="{C["gold"]}"/>')
  t,_=text('1994 – 2026',500,szC*0.85,x0+wc+dot,yC,C['bandtx'],track=szC*0.02);parts.append(t)
  return parts,(left-0.04*H,top-0.06*H,right+0.04*H,fy+fh+0.04*H)
POS=dict(blue=B,x=RD,x2=RD,bg2='#FFFFFF',gold=GO,text=B,band=B,bandtx='#FFFFFF',bg='#FFFFFF')
NEG=dict(blue='#FFFFFF',x='#FFFFFF',x2=RD,bg2=B,gold='#E8C04A',text='#FFFFFF',band='#FFFFFF',bandtx=B,bg=B)
VB={}
for pn,lay in (('P1',lay_P1),('P2',lay_P2),('P3',lay_P3),('P4',lay_P4)):
  for lk,lines in L.items():
    for mode,C in (('',POS),('_negativo',NEG)):
      parts,box=lay(lines,C);VB[f'{pn}_{lk}{mode}']=save(f'CNE32_{pn}_CNE_{lk}{mode}',parts,box,C['bg'])
json.dump(VB,open('vb.json','w'),indent=1)
