import os,sys,json
exec(open('parts.py').read())
# P3: faixa
def lay_P3(lines,C):
  X0,Y0,MW,MH=64,136,2037,1539;H=MH;parts=[P3(C)]
  xl=X0+MW+0.10*H
  parts.append(f'<line x1="{xl:.0f}" y1="{Y0+0.10*H:.0f}" x2="{xl:.0f}" y2="{Y0+0.90*H:.0f}" stroke="{C["blue"]}" stroke-width="{0.012*H:.1f}"/>')
  x=xl+0.10*H;capA=0.22*H;sizeA=capA/0.70;wA=twidth('ANOS',800,sizeA,sizeA*0.02)
  longest=max(lines,key=lambda s:twidth(s,500,100));sz=100*wA*1.08/twidth('ao serviço da democracia',500,100)*(1 if len(longest)<26 else 0.86)
  blockh=capA+0.07*H+sz*0.8+sz*1.22*(len(lines)-1);yA=Y0+MH*0.5-blockh/2+capA
  a,_=text('ANOS',800,sizeA,x,yA,C['blue'],track=sizeA*0.02);parts.append(a);y=yA+0.07*H+sz*0.8
  for ln in lines:
    t,_=text(ln,500,sz,x+sz*0.04,y,C['text']);parts.append(t);y+=sz*1.22
  right=x+max(wA,twidth(longest,500,sz));left=X0
  fy=Y0+MH+0.08*H;fh=0.19*H
  parts.append(f'<rect x="{left:.1f}" y="{fy:.1f}" width="{right-left:.1f}" height="{fh:.1f}" rx="{fh*0.12:.1f}" fill="{C["band"]}"/>')
  szC=fh*0.52;cx=(left+right)/2;yC=fy+fh/2+szC*0.36
  wc=twidth('CNE',800,szC,szC*0.04);wy=twidth('1994 – 2026',500,szC*0.85,szC*0.02);dot=szC*0.9;x0=cx-(wc+dot+wy)/2
  t,_=text('CNE',800,szC,x0,yC,C['bandtx'],track=szC*0.04);parts.append(t)
  parts.append(f'<circle cx="{x0+wc+dot/2:.1f}" cy="{yC-szC*0.36:.1f}" r="{szC*0.07:.1f}" fill="{C["gold"] if C["gold"]!=C["band"] else C["bandtx"]}"/>')
  t,_=text('1994 – 2026',500,szC*0.85,x0+wc+dot,yC,C['bandtx'],track=szC*0.02);parts.append(t)
  return parts,(left-0.04*H,Y0-0.05*H,right+0.04*H,fy+fh+0.04*H)
# P4: como a imagem — lema, linha dourada, CNE 1994 – 2026
def lay_P4(lines,C):
  X0,Y0,MW,MH=24,33,1944,1547;H=MH;parts=[P4(C)]
  st,top=stars_arc(X0,Y0,MW,H,C['gold']);parts.append(st)
  bx,tx_=1800.0,2090.0;by=Y0+MH*0.985;ty=Y0+0.06*H
  parts.append(f'<line x1="{bx}" y1="{by:.1f}" x2="{tx_}" y2="{ty:.1f}" stroke="{C["blue"]}" stroke-width="{0.014*H:.1f}"/>')
  x=tx_+0.03*H;capA=0.215*H;sizeA=capA/0.70;wA=twidth('ANOS',800,sizeA,sizeA*0.02)
  longest=max(lines,key=lambda s:twidth(s,600,100));sz=100*wA*1.12/twidth('ao serviço da democracia',600,100)*(1 if len(longest)<26 else 0.86)
  szC=0.135*H;capC=szC*0.70
  blockh=capA+0.08*H+sz*0.8+sz*1.22*(len(lines)-1)+0.07*H+0.012*H+0.08*H+capC
  yA=Y0+MH*0.52-blockh/2+capA
  a,_=text('ANOS',800,sizeA,x,yA,C['blue'],track=sizeA*0.02);parts.append(a);y=yA+0.08*H+sz*0.8
  for ln in lines:
    t,_=text(ln,600,sz,x+sz*0.04,y,C['text']);parts.append(t);y+=sz*1.22
  ry=y-sz*1.22+0.07*H
  parts.append(f'<rect x="{x+sz*0.04:.1f}" y="{ry:.1f}" width="{wA*0.45:.1f}" height="{0.012*H:.1f}" fill="{C["gold"]}"/>')
  yC=ry+0.012*H+0.08*H+capC
  t,wc=text('CNE',800,szC,x,yC,C['cne'],track=szC*0.01);parts.append(t)
  t,wy=text('1994 – 2026',500,szC*0.62,x+wc+szC*0.30,yC-capC*0.05,C['text'],track=szC*0.03);parts.append(t)
  right=x+max(wA,twidth(longest,600,sz),wc+szC*0.30+wy)
  return parts,(X0-0.04*H,top-0.06*H,right+0.04*H,max(Y0+MH,yC)+0.06*H)
def lay_P2(lines,C):return lay_seal(lines,C,P2,(251,516,1003,788))
K='#111111';NAVY='#0E2F5C'
MODES={
 'positivo':(dict(blue=B,x=RD,x2=RD,bg2='#FFFFFF',gold=GO,text=B,cne=NAVY,band=B,bandtx='#FFFFFF'),'#FFFFFF'),
 'negativo':(dict(blue='#FFFFFF',x='#FFFFFF',x2=RD,bg2=B,gold='#E8C04A',text='#FFFFFF',cne='#FFFFFF',band='#FFFFFF',bandtx=B),B),
 'mono_azul':(dict(blue=B,x=B,x2=B,bg2='#FFFFFF',gold=B,text=B,cne=B,band=B,bandtx='#FFFFFF'),'#FFFFFF'),
 'preto':(dict(blue='#000000',x='#000000',x2='#000000',bg2='#FFFFFF',gold='#000000',text='#000000',cne='#000000',band='#000000',bandtx='#FFFFFF'),'#FFFFFF'),
 'branco':(dict(blue='#FFFFFF',x='#FFFFFF',x2='#FFFFFF',bg2=K,gold='#FFFFFF',text='#FFFFFF',cne='#FFFFFF',band='#FFFFFF',bandtx=K),K)}
OUT=sys.argv[1];VB={}
only=sys.argv[2:] or ['P1','P2','P3','P4']
for pn,lay in (('P1',lay_P1),('P2',lay_P2),('P3',lay_P3),('P4',lay_P4)):
  if pn not in only:continue
  d=f'{OUT}/Proposta_0{pn[1]}';os.makedirs(d,exist_ok=True)
  for lk,lines in L.items():
    for m,(C,bg) in MODES.items():
      if lk=='lema2' and m not in('positivo','negativo'):continue
      C=dict(C,bg=bg);parts,box=lay(lines,C);VB[f'{pn}_{lk}_{m}']=save(f'{d}/CNE32_{pn}_{lk}_{m}',parts,box,bg)
json.dump(VB,open(f'vb_{"_".join(only)}.json','w'),indent=1)
SB={'P1':(P1,(23,10,1981,1570)),'P2':(P2,(251,516,1003,788)),'P3':(P3,(64,136,2037,1539)),'P4':(P4,(24,33,1944,1547))}
for pn in only:
  MK,(x0,y0,w,h)=SB[pn];d=f'{OUT}/Proposta_0{pn[1]}';pad=0.06*h
  for m in ('positivo','negativo'):
    C,bg=MODES[m];C=dict(C,bg=bg);VB[f'{pn}_simbolo_{m}']=save(f'{d}/CNE32_{pn}_simbolo_{m}',[MK(C)],(x0-pad,y0-pad,x0+w+pad,y0+h+pad),bg)
json.dump(VB,open(f'vb_{"_".join(only)}.json','w'),indent=1)
