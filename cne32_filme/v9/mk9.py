# v9: mesma estrutura; o que caía na zona do intérprete (x>1590, y>735) sai de lá
s=open('an/s8.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a));s=s.replace(a,b)
# escala por cena [fator, x, y]
r("Z0();DL=9;U=0;s[1](t);c.restore()}","const q=ESC.get(s[1]);if(q){c.translate(q[1],q[2]);c.scale(q[0],q[0]);c.translate(-q[1],-q[2])}Z0();DL=9;U=0;s[1](t);c.restore()}")
r("const sc7=(i,t)=>","const ESC=new Map([[D5,[.86,70,250]],[E4,[.91,960,10]],[G4,[.84,960,10]],[I5,[.85,60,540]],[J4,[.87,110,540]],[P7,[.9,30,420]]]);\nconst sc7=(i,t)=>")
# A
r("R2_=[[90,425],[531,425],[972,425],[1413,417]]","R2_=[[90,370],[478,330],[826,380],[1224,352]]")
r("['proc',1330,560,520,735,","['proc',1290,540,520,735,");r("['const92',1545,600,500,704,","['const92',1440,440,400,563,")
# C
r("lp(1+.02*P(t,11.8,7),1.62+.05*P(t,20,5.5),e),lp(960,600,e)","lp(1+.02*P(t,11.8,7),1.36+.04*P(t,20,5.5),e),lp(960,738,e)")
r("if(t<26){lb(t,'Lei n.º'","if(t<26){c.save();c.translate(0,-1150*ez(P(t,18.4,1.1)));lb(t,'Lei n.º'")
r("'s15',1255,715,560,290,16.5,{fy:.35,r:-.8})}}","'s15',1235,712,335,290,16.5,{fy:.35,r:-.8});c.restore()}}")
r("F4(t,'d3','leg26_5X4A4811'","c.save();c.translate(800,525);c.scale(.76,.76);c.translate(-800,-525);F4(t,'d3','leg26_5X4A4811'");r("circ(1487,583,62,56,io2(P(t,30.0,.8)),9)}","circ(1487,583,62,56,io2(P(t,30.0,.8)),9);c.restore()}")
# G H
r("'leg26_5X4A4949',685,","'leg26_5X4A4949',597,");r("'mob',1280,","'mob',1104,");r("70+i%2*36,550,740,a","70+i%2*36,478,740,a");r("txt(t,s,x+275,945","txt(t,s,x+239,945")
r("'ven',1110,220,710,560","'ven',1110,150,710,560");r("c.roundRect(48+i*25.5,900-h*k*.5,13,h*k,6)","c.roundRect(48+i*21.3,900-h*k*.5,11,h*k,5)")
r("'leg26_5X4A4828',930,70,900,930","'leg26_5X4A4828',860,70,715,930")
# J K L
r("'univ_5X4A7931',1100,570,730,430","'univ_5X4A7931',1070,570,505,430")
r("'univ_5X4A7909',1325,150,505,380","'univ_5X4A7909',1325,70,505,320");r("'univ_5X4A7939',1325,575,505,390","'univ_5X4A7939',1325,418,505,308")
r("'praca',1370,130,470,350","'praca',1370,95,470,300");r("'s7749',1370,560,470,370","'s7749',1370,428,470,296")
r("'w164',90,70,540,770","'w164',90,70,478,770");r("'c5772',690,130,540,710","'c5772',597,130,478,710");r("'s12223',1290,70,540,770","'s12223',1104,70,478,770")
r("['rosto',360,","['rosto',329,");r("['voz',960,","['voz',836,");r("['sentido',1560,","['sentido',1343,")
# M: as de baixo só nascem depois de passar a zona do intérprete
r("tot=M5.at(-1).x+TW5/2+110-1920","tot=M5.at(-1).x+TW5/2+360-1920")
r("while(q.x-TW5/2-mcx(a)>1640)a+=.02;","while(i%2?q.x-TW5/2-mcx(a)>1640:q.x+TW5/2-mcx(a)>1588)a+=.02;")
r("const u=i%2==0,k=io2(P(t,a,.4))","const u=i%2==1,k=io2(P(t,a,.4))")
r("window.quadro=","window.TM5=()=>M5.map(q=>+q.a.toFixed(2));\nwindow.quadro=")
r("'c5837',770,70,1060,770","'c5837',770,70,1060,655");r("'w267',770,70,1060,770","'w267',770,70,1060,655");r("'delegados',1300,960","'delegados',1300,850")
# N O
r("'leg26_5X4A4877',90,80,840,760","'leg26_5X4A4877',90,80,840,642");r("'s12561',990,80,840,760","'s12561',990,80,840,642");r("'agentes eleitorais',510,960","'agentes eleitorais',510,850");r("'parceiros',1410,960","'parceiros',1410,850")
r("'merc_5X4A7714',1280,80,550,420","'merc_5X4A7714',1280,80,550,312");r("'leg26_5X4A4891',1280,545,550,415","'leg26_5X4A4891',1280,415,550,308")
r("'ban',1080,590,750,420","'ban',1080,590,500,420")
r("const S=550,x=1580","const S=430,x=1580");r("k=lp(426/840,1,g)","k=lp(426/840,.85,g)");r("lp(532,455,g)","lp(412,397,g)");r("'responsabiliza',1410,965","'responsabiliza',1335,850")
# P Q
r("'assoc_5X4A6140',1160,160,670,740","'assoc_5X4A6140',1160,80,670,642");r("'leg26_5X4A4868',1280,190,550,660","'leg26_5X4A4868',1280,80,550,642")
r("i<=120;i++){const x=-60+i*17","i<=145;i++){const x=-60+i*17")
r("'merc_5X4A7740',1240,150,590,720","'merc_5X4A7740',1240,80,590,642")
r("'leg26_5X4A4845',1150,70,680,430","'leg26_5X4A4845',1150,70,680,312");r("'merc_5X4A7793',1150,540,680,410","'merc_5X4A7793',1150,412,680,310")
r("'univ_5X4A7922',1360,190,480,640","'univ_5X4A7922',1360,82,480,640")
# S: coluna do logótipo 100 px para a esquerda
i=s.index("function S4(t)");a,b=s[:i],s[i:]
b=b.replace("1213,752,46","1113,752,42").replace("1213,810,46","1113,810,42").replace("1213,868,46","1113,868,42").replace("un(1215,886,345","un(1115,884,318").replace("wr('1994',1213","wr('1994',1113").replace("[[1362,630],[1560,630]]","[[1262,630],[1460,630]]").replace("1366+i*8.3","1266+i*8.3").replace("wr('2026',1580","wr('2026',1480").replace("1213,948,'25px NN'","1113,948,'24px NN'").replace("X=125,Y=215","X=95,Y=215")
s=a+b;open('an/s9.js','w').write(s)
q=open('an/s4b.js').read();assert q.count("wr('anos',1205")==1 and q.count("lx=1215,ly=105")==1
open('an/s4c.js','w').write(q.replace("wr('anos',1205","wr('anos',1105").replace("lx=1215,ly=105","lx=1115,ly=105"))
c=open('an/cap8.js').read();c=c.replace('src=s8.js','src=s9.js').replace('src=s4b.js','src=s4c.js').replace("await p.evaluate('init()')","await p.evaluate('init()');if(+a<1)console.log('M5',JSON.stringify(await p.evaluate('TM5()')))");open('an/cap9.js','w').write(c)
