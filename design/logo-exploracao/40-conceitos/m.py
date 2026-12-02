import math, json
# paleta por papéis: a = principal, b = segunda, c = tom claro, d = ponto/acento, bg = fundo
PAL={'claro':dict(a='#012776',b='#1E56C8',c='#6E98E8',d='#1E56C8',bg='#FFFFFF'),
     'escuro':dict(a='#FCF5E2',b='#ECFA4D',c='#6E98E8',d='#ECFA4D',bg='#012776')}
K=[0]
def uid(): K[0]+=1; return f'u{K[0]}'
def poly(pts,f,r=0):
    d='M'+' L'.join(f'{x:.2f},{y:.2f}' for x,y in pts)+'Z'
    sr=f' stroke="{f}" stroke-width="{r}" stroke-linejoin="round"' if r else ''
    return f'<path d="{d}" fill="{f}"{sr}/>'
def P(pts): return 'M'+' L'.join(f'{x:.2f},{y:.2f}' for x,y in pts)+'Z'
def circ(x,y,r,f): return f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{r:.2f}" fill="{f}"/>'
def pt(cx,cy,r,a): return (cx+r*math.cos(math.radians(a)), cy+r*math.sin(math.radians(a)))
def arc(cx,cy,r,a0,a1):
    x0,y0=pt(cx,cy,r,a0); x1,y1=pt(cx,cy,r,a1); sweep=1 if a1>a0 else 0
    return f'M{x0:.2f},{y0:.2f} A{r},{r} 0 {1 if abs(a1-a0)>180 else 0} {sweep} {x1:.2f},{y1:.2f}'
def stroke(d,c,w,cap='butt'): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="{cap}" stroke-linejoin="round"/>'
def masked(shape_fill, holes):  # holes = svg em preto
    i=uid(); return f'<defs><mask id="{i}" maskUnits="userSpaceOnUse" x="-50" y="-50" width="300" height="300"><rect x="-50" y="-50" width="300" height="300" fill="white"/>{holes}</mask></defs><g mask="url(#{i})">{shape_fill}</g>'
def clip(inner, clipd):
    i=uid(); return f'<defs><clipPath id="{i}"><path d="{clipd}"/></clipPath></defs><g clip-path="url(#{i})">{inner}</g>'
def g(s,tr): return f'<g transform="{tr}">{s}</g>'
# avião visto de cima (aponta para cima), caixa 100x100 centrada em 50,50
PLANE="M50,4 C55,4 57,10 57,17 L57,38 L96,60 L96,69 L57,58 L57,80 L69,89 L69,95 L50,90 L31,95 L31,89 L43,80 L43,58 L4,69 L4,60 L43,38 L43,17 C43,10 45,4 50,4 Z"
def plane(cx,cy,s,rot,f): return f'<path transform="translate({cx} {cy}) rotate({rot}) scale({s/100}) translate(-50 -50)" d="{PLANE}" fill="{f}"/>'
# avião de papel (aponta para a direita), caixa ~100
def paper(cx,cy,s,rot,fa,fb):
    k=s/100
    w=[(50,-8),(-50,-30),(-18,10)]; kl=[(50,-8),(-12,16),(-20,40),(-2,18)]
    T=lambda pts:[(cx+k*(x*math.cos(math.radians(rot))-y*math.sin(math.radians(rot))), cy+k*(x*math.sin(math.radians(rot))+y*math.cos(math.radians(rot)))) for x,y in pts]
    return poly(T(w),fa)+poly(T(kl),fb)

M=[]
def mk(name,idea):
    def deco(f): M.append((name,idea,f)); return f
    return deco

# ---------- AVIÃO DE PAPEL ----------
@mk('Dobra','Avião de papel em duas facetas e uma fenda. Lido de longe é uma seta a subir.')
def m01(p):
    return poly([(170,38),(30,104),(86,124)],p['a'])+poly([(170,38),(100,128),(90,170),(114,140)],p['b'])
@mk('Facetas','Duas lâminas cruzadas formam a ave/avião; onde se sobrepõem, o tom fica mais escuro.')
def m02(p):
    A=[(66,40),(136,112),(108,146),(54,54)]; B=[(52,156),(104,106),(172,106),(122,156)]
    return poly(A,p['c'],8)+poly(B,p['b'],8)+clip(poly(B,p['a'],8),P(A))
@mk('Dardo','Avião de papel visto de cima, em duas metades: a diáspora e a casa no mesmo voo.')
def m03(p):
    return poly([(97,28),(42,166),(97,138)],p['a'])+poly([(103,28),(158,166),(103,138)],p['b'])

@mk('Partida','Um delta com recorte em V e o ponto de onde parte. Mínimo: duas formas.')
def m04(p):
    return poly([(170,56),(56,84),(92,108),(80,150)],p['a'])+circ(46,150,11,p['d'])
@mk('Linha','Avião de papel desenhado com uma só linha de espessura constante.')
def m05(p):
    d='M38,104 L168,42 L104,160 L92,122 Z M168,42 L92,122'
    return stroke(d,p['a'],12)
@mk('Origami','Três planos dobrados com três tons: o voo construído por camadas.')
def m06(p):
    return poly([(168,40),(32,98),(84,118)],p['c'])+poly([(168,40),(84,118),(100,160)],p['a'])+poly([(168,40),(100,160),(118,128)],p['b'])
@mk('Rumo','Um arco contínuo termina num avião de papel: a viagem de volta, de ponta a ponta.')
def m07(p):
    return stroke(arc(100,132,62,180,270),p['a'],12)+paper(140,64,56,-12,p['b'],p['a'])

@mk('Embarque','Duas setas em V, sobrepostas: o sinal de partidas, reduzido ao essencial.')
def m08(p):
    return poly([(44,52),(104,100),(44,148),(64,100)],p['b'])+poly([(92,52),(158,100),(92,148),(112,100)],p['a'])

# ---------- BILHETE ----------
def ticket(x,y,w,h,r,nx,nr):
    return f'M{x+r},{y} H{nx-nr} A{nr},{nr} 0 0 0 {nx+nr},{y} H{x+w-r} Q{x+w},{y} {x+w},{y+r} V{y+h-r} Q{x+w},{y+h} {x+w-r},{y+h} H{nx+nr} A{nr},{nr} 0 0 0 {nx-nr},{y+h} H{x+r} Q{x},{y+h} {x},{y+h-r} V{y+r} Q{x},{y} {x+r},{y} Z'
@mk('Bilhete','O bilhete com entalhes, e o avião recortado no vazio. O picotado separa o talão.')
def m09(p):
    t=f'<path d="{ticket(26,62,148,78,10,128,10)}" fill="{p["a"]}"/>'
    holes=plane(80,101,52,90,'black')+''.join(circ(128,82+i*12.5,2.6,'black') for i in range(4))
    return g(masked(t,holes),'rotate(-14 100 100)')
@mk('Talão','Cartão de embarque vertical: o avião sobe no corpo; o ponto ocupa o talão.')
def m10(p):
    t=f'<path d="{ticket(58,24,84,152,10,0,0)}" fill="{p["a"]}"/>'
    t=f'<rect x="58" y="24" width="84" height="152" rx="12" fill="{p["a"]}"/>'
    holes=circ(58,130,10,'black')+circ(142,130,10,'black')+plane(100,74,50,0,'black')+''.join(f'<rect x="{73+i*12.4}" y="129" width="6" height="2.4" fill="black"/>' for i in range(5))
    return masked(t,holes)+circ(100,154,8,p['d'])
@mk('Bilhete em voo','O bilhete inclinado em paralelogramo, partido em dois: corpo e talão. Parece uma asa.')
def m11(p):
    return poly([(30,140),(92,70),(130,70),(68,140)],p['a'],6)+poly([(80,140),(142,70),(170,70),(108,140)],p['b'],6)
@mk('Descolar','A ponta do bilhete dobra-se e vira nariz de avião.')
def m12(p):
    t=f'<rect x="28" y="96" width="104" height="48" rx="6" fill="{p["a"]}"/>'
    return masked(t,circ(104,96,8,'black')+circ(104,144,8,'black'))+poly([(138,96),(138,144),(176,56)],p['b'])
@mk('Bilhete C','Um C com corte de picotado: o resto do anel vira o talão.')
def m13(p):
    return stroke(arc(100,100,56,40,250),p['a'],26)+stroke(arc(100,100,56,262,320),p['b'],26)
@mk('Bilhete D','Um D sólido com entalhes e picotado: o D de Diáspora é o bilhete.')
def m14(p):
    d='M56,44 H96 A56,56 0 0 1 96,156 H56 Z'
    holes=circ(84,44,9,'black')+circ(84,156,9,'black')+''.join(circ(84,66+i*13.6,2.6,'black') for i in range(6))
    return masked(f'<path d="{d}" fill="{p["a"]}"/>',holes)
@mk('Encaixe','O ponto sai do entalhe do bilhete: o lugar que falta é o teu.')
def m15(p):
    t=f'<path d="{ticket(30,66,140,70,10,118,13)}" fill="{p["a"]}"/>'
    return t+circ(118,40,13,p['d'])
@mk('Dois bilhetes','Dois bilhetes cruzados (ida e volta) entrelaçados como o logo atual.')
def m16(p):
    a=f'<rect x="-62" y="-20" width="124" height="40" rx="8" fill="{p["a"]}"/>'
    b=f'<rect x="-62" y="-20" width="124" height="40" rx="8" fill="{p["b"]}"/>'
    gap=f'<rect x="-66" y="-26" width="132" height="52" rx="12" fill="{p["bg"]}"/>'
    A=lambda x:g(x,'translate(100 100) rotate(-30)'); B=lambda x:g(x,'translate(100 100) rotate(30)')
    return A(a)+B(gap+b)+clip(A(gap+a),'M0,0 H100 V200 H0 Z')

@mk('CD','C em arco e D sólido; o avião voa recortado dentro do D.')
def m17(p):
    D=f'<path d="M100,44 H108 A56,56 0 0 1 108,156 H100 Z" fill="{p["b"]}"/>'
    return stroke(arc(80,100,50,45,315),p['a'],20)+masked(D,plane(118,100,44,45,'black'))
@mk('Saída do C','O avião de papel sai pela abertura do C: quem parte leva a casa consigo.')
def m18(p):
    return stroke(arc(92,110,54,-20,280),p['a'],18)+paper(146,58,58,-40,p['b'],p['a'])
@mk('cd','As letras c e d; o traço do d termina cortado em ângulo, como a cauda de um avião.')
def m19(p):
    return stroke(arc(62,120,28,40,320),p['a'],16)+f'<circle cx="124" cy="120" r="28" fill="none" stroke="{p["a"]}" stroke-width="16"/>'+poly([(144,150),(160,150),(160,44),(144,60)],p['b'])

@mk('C de asa','Um C com as pontas cortadas em ângulo de asa; o ponto espera na abertura.')
def m20(p):
    c=stroke(arc(96,100,56,45,315),p['a'],22)
    return masked(c,'<path d="M120,30 L190,30 L190,70 L150,70 Z M150,130 L190,130 L190,170 L120,170 Z" fill="black"/>')+circ(150,100,12,p['d'])

@mk('D com asa','Um D cortado na diagonal por uma fenda: um avião acabou de passar.')
def m21(p):
    D=f'<path d="M54,40 H96 A60,60 0 0 1 96,160 H54 Z" fill="{p["a"]}"/>'
    return masked(D,'<path d="M30,150 L170,62 L174,70 L34,158 Z" fill="black"/>')

@mk('Entrelaçado','C e D em traço igual, entrelaçados por cima e por baixo, como o logo atual.')
def m22(p):
    C=lambda c,w: stroke(arc(84,100,44,35,325),c,w)
    D=lambda c,w: stroke('M116,56 V144 H122 A44,44 0 0 0 122,56 Z',c,w)
    return C(p['a'],16)+clip(D(p['bg'],26),'M0,100 H200 V200 H0 Z')+D(p['b'],16)+clip(C(p['bg'],26)+C(p['a'],16),'M0,0 H200 V100 H0 Z')

@mk('Meio a meio','Um círculo: metade é C em linha, metade é D cheio. O avião atravessa a fronteira.')
def m23(p):
    return stroke(arc(100,100,52,90,270),p['a'],18)+masked(f'<path d="M100,39 A61,61 0 0 1 100,161 Z" fill="{p["b"]}"/>',plane(118,100,46,45,'black'))
@mk('Monolinha','C e D desenhados numa só linha contínua, sem levantar a caneta.')
def m24(p):
    d='M86,62 A40,40 0 1 0 86,138 L112,138 L112,62 A38,38 0 0 1 112,138'
    d='M84,64 A38,38 0 1 0 84,136 M112,62 V138 H118 A38,38 0 0 0 118,62 Z'
    return stroke(d,p['a'],14)
@mk('Crescente','Um crescente lima é a curva do mundo; o avião sobe a partir dela.')
def m25(p):
    i=uid(); cres=masked(circ(92,108,58,p['b']),circ(112,92,54,'black'))
    return cres+plane(130,80,52,45,p['a'])
@mk('Destino','O D de Diáspora com o ponto lá dentro: o destino é casa.')
def m26(p):
    return stroke('M64,46 V154 H96 A54,54 0 0 0 96,46 Z',p['a'],16)+circ(100,100,13,p['d'])

# ---------- AVIÃO / ESPAÇO NEGATIVO ----------
@mk('Duas margens','Duas formas (diáspora e casa) separadas por um avião em espaço negativo.')
def m27(p):
    s=f'<path d="M100,36 A64,64 0 0 0 100,164 Z" fill="{p["a"]}"/><path d="M100,36 A64,64 0 0 1 100,164 Z" fill="{p["b"]}"/>'
    return masked(s,plane(100,100,74,0,'black')+'<rect x="98" y="30" width="4" height="140" fill="black"/>')
@mk('Janela','A janela do avião, e lá fora o ponto: a ilha à vista.')
def m28(p):
    return f'<rect x="58" y="34" width="84" height="132" rx="42" fill="none" stroke="{p["a"]}" stroke-width="14"/>'+circ(114,118,15,p['d'])
@mk('Descolagem','Avião de papel a subir de uma curva lima: a descolagem.')
def m29(p):
    cres=masked(circ(96,104,64,p['b']),circ(104,90,64,'black'))
    return cres+paper(116,84,92,-20,p['a'],p['c'])

@mk('Cauda','A cauda do avião, como as companhias aéreas: o ponto é o emblema.')
def m30(p):
    return poly([(56,164),(96,164),(150,44),(118,44)],p['a'],8)+circ(116,112,11,p['bg'])+circ(116,112,8,p['d'])
@mk('Asa','Uma asa só, inclinada para trás, e o ponto à frente.')
def m31(p):
    return poly([(40,150),(110,62),(150,62),(92,150)],p['a'],10)+circ(156,40,11,p['d'])
@mk('Silhueta','O avião visto de cima, a 45°: pictograma limpo, sem detalhes.')
def m32(p):
    return plane(100,100,140,45,p['a'])+circ(100,100,0,p['d'])
@mk('Asa em arco','As asas são um só arco (o traço do logo atual); o corpo é uma linha; o ponto é o nariz.')
def m33(p):
    return stroke(arc(100,150,78,212,328),p['b'],14)+stroke('M100,72 V160',p['a'],14)+stroke(arc(100,190,34,235,305),p['a'],12)+circ(100,52,10,p['d'])

@mk('Portão','O portão de embarque em arco e o avião de papel a sair.')
def m34(p):
    return stroke('M52,170 V96 A48,48 0 0 1 148,96 V170',p['a'],14)+paper(112,108,56,-28,p['b'],p['a'])

# ---------- ROTA / PONTO ----------
@mk('Ligação','Dois pontos e um arco: daqui até casa. O ponto de chegada é maior.')
def m35(p):
    return stroke(arc(100,150,70,200,340),p['a'],10)+circ(34,126,9,p['a'])+circ(166,126,15,p['d'])
@mk('Rasto','Três traços e o avião: a viagem sem excesso.')
def m36(p):
    s=''.join(stroke(f'M{40+i*24},{150-i*24} L{52+i*24},{138-i*24}',p['b'],10,'round') for i in range(3))
    return s+plane(138,62,64,45,p['a'])
@mk('Encontro','Dois voos curvos de lados opostos que se encontram no ponto.')
def m37(p):
    return stroke('M40,168 Q46,92 84,74',p['a'],14)+stroke('M160,168 Q154,92 116,74',p['b'],14)+circ(100,68,12,p['d'])

@mk('Pin','O marcador de destino com o avião recortado.')
def m38(p):
    pin=f'<path d="M100,170 C80,140 52,116 52,86 A48,48 0 0 1 148,86 C148,116 120,140 100,170 Z" fill="{p["a"]}"/>'
    return masked(pin,plane(100,86,50,45,'black'))
@mk('Órbita','Um círculo (o mundo) e o avião na órbita: uma volta para regressar.')
def m39(p):
    return stroke(arc(100,100,58,-30,250),p['a'],10)+circ(100,100,22,p['b'])+plane(146,58,40,30,p['a'])
@mk('Horizonte','O sol (o ponto) a nascer no horizonte e o rasto do avião que chega.')
def m40(p):
    return stroke('M36,140 H164',p['a'],10)+masked(circ(100,140,30,p['d']),'<rect x="40" y="140" width="120" height="40" fill="black"/>')+stroke('M44,112 L150,52',p['a'],10)

def svg(f,mode,size=200):
    p=PAL[mode]; return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="{size}" height="{size}"><rect width="200" height="200" fill="{p["bg"]}"/>{f(p)}</svg>'
