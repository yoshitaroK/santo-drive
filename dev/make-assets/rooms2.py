# お店の部屋の一覧（つづき 7〜17）
from roomlib import *
import rooms as Z
from rooms import tableset,bowl,fridge,gondola,bouquet,stripes,strip2,noren,chairs
P=B+'rooms/';PI=math.pi;st=model
def karaoke():
    shell(tx('marble_tiles',2.2,'#4a3f5a',.12),col('#2a1838',.5),col('#241432',.5),col('#120c1a',.7));p='#ff3f9a';c='#3fc8ff'
    plane([(-2.6,5.36,1.55),(2.6,5.36,1.55),(2.6,5.36,2.75),(-2.6,5.36,2.75)],pic(P+'neon.png',.5,3.2))
    for z,k in((2.86,p),(1.42,c)):box(-3.4,3.4,5.30,5.34,z,z+.03,col(k,.5,em=14),bv=0)
    counter(-2.0,2.0,3.9,4.5,1.05,col('#f2eef4',.15,cc=.5),col('#3a1f52',.3),panels=0);box(-2.0,2.0,3.86,3.89,.16,.19,col(p,.5,em=16),bv=0);box(-2.0,2.0,3.86,3.89,.92,.95,col(c,.5,em=16),bv=0)
    for x in(-1.2,1.0):box(x-.24,x+.24,4.1,4.13,1.10,1.42,col('#0c0c10',.2));box(x-.21,x+.21,4.135,4.14,1.13,1.39,col('#5aa8ff',.5,em=2))
    person(3,-.3,4.75);person(4,1.7,4.8,rot=-.1)
    for sd in(-1,1):
        x=sd*3.56
        for i,y in enumerate((1.3,2.4,3.5,4.6)):
            box(min(x,x-sd*.03),max(x,x-sd*.03),y-.36,y+.36,.9,2.0,col('#0a0a0e',.4));a,b=(y+.32,y-.32) if sd>0 else(y-.32,y+.32);X=x-sd*.034;plane([(X,a,.95),(X,b,.95),(X,b,1.95),(X,a,1.95)],pic(P+f'art{(i+sd)%6}.png',.5,1.1))
        box(min(x,x-sd*.03),max(x,x-sd*.03),.8,5.3,2.55,2.58,col(p if sd<0 else c,.5,em=14),bv=0)
        bulb(sd*3.2,3,2.5,40,(1,.25,.6) if sd<0 else(.25,.75,1),.2)
    st('sofa_03',-2.6,3.2,rot=PI/2,h=.8);st('sofa_03',2.6,3.2,rot=-PI/2,h=.8)
    for x in(-2.2,0,2.2):
        for y in(1.4,2.9):downl(x,y,26,(1,.84,.92))
    layer('F');st('sofa_02',-2.0,1.7,h=.8,rot=PI);st('coffee_table_round_01',.4,1.6,h=.42);st('potted_plant_04',3.0,1.6,h=1.15);person(6,1.6,1.75,rot=PI*.95);person(5,2.15,1.6,rot=-PI*.7)
    layer('R');daylight(30);area(0,4.2,2.9,3.8,.8,60,(1,.8,.95));return dict(zc=1.6,key=.15)
def pub():
    wd=tx('dark_wood',1.6,'#8a5a42',.28);shell(tx('wooden_floor_02',2.6,'#8a5636',.35),tx('wooden_panels',2.0,'#d8a088',.35),None,col('#c8b088',.8))
    counter(-3.0,3.0,3.7,4.3,1.1,tx('dark_wood',1.6,'#a86a48',.12),wd,panels=9);box(-3.0,3.0,3.55,3.58,.18,.22,col('#d8a848',.2,1))
    shelfwall(-3.0,3.0,5.02,.30,(1.12,1.52,1.92),wd,back=col('#3a2a20',.12,.6),top=2.34,div=6);box(-3.15,3.15,4.9,5.35,2.34,2.52,wd);
    for z in(1.12,1.52,1.92):bottles(-2.92,2.92,5.17,z,1.02,.10)
    for x in(-2.5,-1.5,-.5,.5,1.5,2.5):spot(x,4.6,2.7,x,5.2,1.5,16,(1,.78,.5),75)
    for x in(-1.0,-.86,-.72,.9,1.04):box(x-.02,x+.02,3.92,3.96,1.10,1.26,col('#d8a848',.2,1));cyl(x,3.92,1.26,1.46,.022,col(pick(['#1a1a1a','#8a1f1a','#1f3a5a','#e8dcc0']),.25),12);cyl(x,3.86,1.20,1.23,.012,col('#d8a848',.2,1),8)
    for i,x in enumerate((-2.4,-1.4,-.4,.6,1.6,2.5)):
        st('bar_chair_round_01',x,3.2,h=.78)
        if i in(1,2,5):person((0,3,6)[i%3],x,3.22,rot=PI,sit=.80)
        if i in(1,2,4,5):lathe([(0,0),(.032,0),(.042,.10),(.040,.15),(0,.15)],x+.14,3.85,1.10,col(pick(['#c87a1f','#4a2210']),.1),18);cyl(x+.14,3.85,1.25,1.27,.040,col('#f2ead8',.7),16)
    person(2,.1,4.65);person(1,1.9,4.7,rot=-.15)
    for sd in(-1,1):
        for y,w,h,i in((1.4,.7,.5,'land1.png'),(2.4,.44,.56,'art5.png'),(3.3,.62,.46,'land3.png'),(4.3,.5,.4,'land0.png')):frameS(y,1.95,w,h,P+i,sd,k='#c8983a',t=.045)
        for y in(1.9,3.8):bulb(sd*3.3,y,2.35,14,(1,.72,.42),.06);lathe([(.03,0),(.07,.02),(.10,.13),(.095,.13),(.06,.02)],sd*3.38,y,2.24,col('#ffd9a0',.5,em=5),16)
    st('Chandelier_03',-1.6,2.6,2.05,h=.95);st('Chandelier_03',1.6,2.6,2.05,h=.95);bulb(-1.6,2.6,2.1,46,(1,.76,.48),.2);bulb(1.6,2.6,2.1,46,(1,.76,.48),.2)
    layer('F');t='round_wooden_table_02'
    for x,a in((-2.05,PI/2),(2.05,PI/2)):
        st('wine_barrel_01',x,1.6,h=.88);cyl(x,1.6,.88,.92,.42,tx('oak_veneer_01',1.2,'#a86a40',.2),32)
        for k in(-.18,.15):lathe([(0,0),(.032,0),(.042,.10),(.040,.15),(0,.15)],x+k,1.55,.92,col('#c87a1f',.1),18);cyl(x+k,1.55,1.07,1.09,.040,col('#f2ead8',.7),16)
    person(4,-2.75,1.65,rot=PI/2-.2);person(7,-1.35,1.65,rot=-PI/2+.1);person(0,2.8,1.65,rot=-PI/2);st('bar_chair_round_01',1.25,1.6,h=.78)
    layer('R');daylight(45);return dict(zc=1.6,key=.14)
def gifts():
    g=col('#23493a',.45);shell(tx('herringbone_parquet',2.0,'#b89068',.35),col('#31584a',.7),None,col('#ece4d2',.9));zs=(.62,1.0,1.38,1.76,2.14)
    shelfwall(-3.55,3.55,4.95,.40,zs,g,back=col('#e6dcc4',.8),top=2.52,div=5);box(-3.55,3.55,4.85,5.35,0,.58,g)
    V=['ceramic_vase_01','ceramic_vase_02','ceramic_vase_03','ceramic_vase_04','antique_ceramic_vase_01','brass_vase_01','brass_vase_02','brass_vase_03','brass_vase_04','brass_pot_01','mantel_clock_01','alarm_clock_01','tea_set_01','wicker_basket_01']
    for z in zs:
        x=-3.4
        while x<3.35:
            k=R.random()
            if k<.62:i=pick(V[:12]);o,s=st(i,x+.09,5.14,z=z,h=rr(.17,.29));x+=max(.16,min(.34,s[0]+.05))
            elif k<.8:goods(rowg(x,x+.30,5.02,z,.2,TEA,(.08,.12),(.10,.20),same=2));x+=.36
            else:goods(books(x,x+.3,5.05,.2,z,.25));x+=.36
    counter(-1.3,1.3,3.7,4.25,.98,tx('dark_wood',1.4,'#a87a5a',.3),g,panels=4);st('CashRegister_01',.8,3.95,z=.98,s=.6,rot=PI);person(3,-.1,4.5)
    for sd in(-1,1):
        for i,(y,s) in enumerate(((1.5,.62),(2.5,.5),(3.5,.62))):frameS(y,1.95,s,s*.8,P+f'land{(i+1+(sd>0))%4}.png',sd,k='#c8983a',t=.04)
        x=sd*3.3
        for y in(1.6,2.7,3.8):st(pick(['vintage_cabinet_01' if 0 else 'chinese_commode','painted_wooden_cabinet' if 0 else 'chinese_console_table']),x,y,rot=-sd*PI/2,h=.82);st(pick(V[:9]),x,y,z=.82,h=.36);st(pick(V[:9]),x,y+.3,z=.82,h=.25)
    st('Chandelier_01',0,2.6,2.05,h=.95);bulb(0,2.6,2.15,60,(1,.84,.62),.2)
    for x in(-2.4,2.4):
        for y in(1.6,3.6):downl(x,y,34,(1,.88,.70))
    for x in(-2.8,-1.4,0,1.4,2.8):spot(x,4.2,2.9,x,5.2,1.4,26,(1,.88,.70),80)
    layer('F')
    for x0 in(-3.1,.7):
        box(x0,x0+2.4,1.35,1.9,0,.55,g);box(x0+.3,x0+2.1,1.6,1.9,.55,.80,g)
        for i in range(6):st(pick(V[:10]),x0+.22+i*.40,1.5,z=.55,h=rr(.20,.34))
        for i in range(4):st(pick(V[:12]),x0+.52+i*.44,1.75,z=.80,h=rr(.22,.40))
    st('wicker_basket_02',0,.9,h=.5) if 0 else None
    person(1,-.05,1.7,rot=PI*.9);layer('R');daylight(45);return dict(zc=1.6,key=.22)
def tearoom():
    shell(tx('wooden_floor_02',2.4,'#c89a70',.35),col('#e9cfc4',.8),None,col('#f4ece0',.9),col('#f2ebe0',.5),1.0);wh=col('#f4f0e8',.5)
    st('chinese_cabinet' if 0 else 'GothicCabinet_01',-9,0) if 0 else None;shelfwall(-1.1,1.1,5.0,.36,(1.05,1.40,1.75,2.10),wh,back=col('#dcc4b4',.8),top=2.45,div=2);box(-1.15,1.15,4.9,5.36,0,.98,wh)
    for z in(1.05,1.40,1.75,2.10):
        for x in np.arange(-.95,1.0,.23):
            if R.random()<.5:
                for j in range(R.randint(2,4)):lathe([(0,0),(.022,0),(.036,.05),(.032,.05),(0,.01)],x,5.18,z+j*.03,col(pick(['#f6f2ea','#d8e4ea','#f2d8d8']),.2),14)
            else:lathe([(0,0),(.05,0),(.075,.06),(.05,.12),(.02,.13),(.012,.15),(0,.15)],x,5.18,z,col(pick(['#f6f2ea','#c8d8e4','#e8b8b8','#e8dcb0']),.2),18)
    counter(-1.6,1.6,3.95,4.45,1.0,col('#f0ebe2',.15),wh,panels=5)
    for k,x in enumerate(np.linspace(-1.3,1.3,6)):lathe([(0,0),(.07,0),(.02,.03),(.02,.14),(.16,.15),(.16,.16),(0,.155)],x,4.15,1.0,col('#f4f1ea',.2),24);st(('carrot_cake','strawberry_chocolate_cake')[k%2],x,4.15,z=1.16,s=1.1)
    person(6,.1,4.7);
    for x,w,h,i in((-2.3,.8,.6,'land0.png'),(2.3,.8,.6,'land2.png')):frame(x,1.85,w,h,P+i,k='#c8983a',t=.05)
    for sd in(-1,1):
        for y,i in((1.5,'land1.png'),(2.9,'land3.png'),(4.2,'land2.png')):frameS(y,1.9,.62,.5,P+i,sd,k='#c8983a',t=.045)
    def tb(x,y,p=(),l=None,n=2):
        cyl(x,y,.0,.70,.05,col('#3a2a20',.4),14,l=l);lathe([(0,.745),(.40,.745),(.405,.735),(.43,.50),(.45,.44),(.44,.44),(.42,.5),(.395,.73),(0,.735)],x,y,0,col('#f6f3ec',.85),40,l);chairs('painted_wooden_chair_01',x,y,.68,2,PI/2,l=l)
        lathe([(0,0),(.05,0),(.075,.06),(.05,.12),(.02,.13),(.012,.15),(0,.15)],x,y+.05,.745,col('#f2d8d8',.2),18,l)
        for a in(-.24,.24):lathe([(0,0),(.055,0),(.075,.012),(0,.010)],x+a,y-.02,.745,col('#f6f2ea',.2),18,l);lathe([(0,0),(.026,0),(.038,.055),(.034,.055),(0,.01)],x+a,y-.02,.755,col('#f6f2ea',.2),18,l)
        for a,k in p:person(k,x+a*.68,y,rot=-a*PI/2,sit=.48,l=l)
    tb(-2.3,3.4,((-1,3),(1,1)));tb(2.3,3.3,((1,7),))
    for x in(-2.0,2.0):st('Chandelier_01',x,2.4,2.08,h=.9);bulb(x,2.4,2.1,60,(1,.86,.68),.2)
    for x in(-2.6,0,2.6):downl(x,4.3,26,(1,.9,.76))
    layer('F');tb(-2.0,1.55,((-1,5),(1,2)),'F');tb(1.9,1.55,((1,3),),'F');st('potted_plant_04',-.05,1.6,h=1.1)
    layer('R');daylight(95);area(0,2.6,2.95,6.4,3.4,50,(1,.92,.82));return dict(zc=1.6,key=.30)
def deli(cn=0):
    shell(tx('checkered_pavement_tiles',2.0,'#d8d4cc',.2,val=1.3),tx('long_white_tiles',1.5,ro=.2),col('#7a3422',.6) if not cn else col('#f2e4c4',.7),col('#e8e4dc',.9))
    X0,X1=-3.0,2.0;box(X0,X1,3.6,4.3,0,.55,col('#7a3422' if not cn else '#c98a3a',.4));box(X0,X1,3.62,4.3,.55,.58,col('#d8dadc',.25,.9))
    for z in(.60,.86,1.10):
        box(X0+.03,X1-.03,3.66,4.25,z-.008,z,col('#e8ecec',.2),bv=0)
        x=X0+.2
        while x<X1-.2:
            if cn or z<.8:
                i=pick(['croissant','carrot_cake','strawberry_chocolate_cake','hamburger_buns' if 0 else 'croissant'])
                for q in(3.78,4.0):st(i,x,q,z=z,s=1.0 if i=='croissant' else .85,rot=rr(0,3))
                x+=.27
            else:lathe([(0,0),(.12,0),(.14,.06),(.13,.06),(.115,.02),(0,.02)],x,3.9,z,col('#c8ccd0',.25,.9),22);cyl(x,3.9,z+.02,z+.055,.125,col(pick(['#c8502a','#e8d8a8','#7a9a3a','#a8382a','#e0a84a','#f0ead8']),.7),22);x+=.31
    box(X0,X1,3.60,4.3,1.32,1.36,col('#d8dadc',.2,.9));area((X0+X1)/2,3.75,1.30,X1-X0,.05,26,(1,.94,.84));box(X0,X1,4.3,4.9,0,.95,col('#d8dadc',.3,.8))
    for x in(X0,X1-.02):box(x,x+.02,3.6,4.3,.58,1.34,col('#c8ccd0',.2,.8))
    counter(2.1,3.4,3.6,4.3,1.0,tx('oak_veneer_01',1.3,'#b8805a',.3),col('#7a3422' if not cn else '#c98a3a',.45));st('CashRegister_01',2.8,3.95,z=1.0,s=.6,rot=PI)
    if cn:
        shelfwall(-3.0,3.0,5.0,.36,(1.25,1.62,1.99),tx('oak_veneer_01',1.3,'#d8a870',.4),top=2.36,div=4)
        for z in(1.25,1.62,1.99):
            for x in np.arange(-2.85,2.9,.24):st(pick(['croissant','croissant','carrot_cake']),x,5.16,z=z,s=1.0,rot=rr(0,3));
        box(-3.6,3.6,5.3,5.38,2.42,2.86,col('#e0a43a',.5,em=.3))
    else:
        for x in(-2.0,-.0,2.0):frame(x,2.28,1.7,1.0,P+'board_deli.png',k='#1a1a1a',t=.03,em=.3)
        box(-3.3,3.3,5.1,5.36,1.42,1.45,tx('oak_veneer_01',1.3,'#a86a40',.4));bottles(-3.2,3.2,5.24,1.45,.9,.13)
    person(2 if not cn else 1,-1.2,4.65);person(5 if not cn else 3,.8,4.7,rot=.1);person(4,2.7,4.65)
    person(7,.2,3.0,rot=PI*.95);person(0,-.6,2.9,rot=PI*1.05)
    for x in(-2.6,-1.3,0,1.3,2.6):pendant(x,3.3,2.1,26,(1,.84,.6),k='#1f1f1f' if not cn else '#d8902a',r=.17)
    fridge(2.35,3.5,5.0,5.38,2.1,CAN,doors=2) if 0 else None
    for sd in(-1,1):
        if cn:frameS(2.6,1.8,1.5,.8,P+'land2.png',sd)
        else:
            for y,i in((1.7,'art3.png'),(2.8,'land1.png')):frameS(y,1.8,.6,.6,P+i,sd,k='#1a1a1a')
    layer('F')
    if cn:
        for x0 in(-3.0,.75):
            box(x0,x0+2.25,1.4,1.95,.0,.86,tx('oak_veneer_01',1.3,'#c8945a',.4));
            for i in range(6):
                for q in(1.52,1.78):lathe([(0,0),(.13,0),(.16,.04),(.15,.04),(0,.012)],x0+.2+i*.37,q,.86,col('#a8743a',.7),20);[st('croissant',x0+.2+i*.37+rr(-.05,.05),q+rr(-.04,.04),z=.88+k*.045,s=.8,rot=rr(0,3)) for k in range(3)]
        person(6,.05,1.7,rot=PI*.9)
    else:
        for x in(-2.2,2.2):tableset('round_wooden_table_02',x,1.6,'dining_chair_02',2,PI/2,.72,s=.6,h=.76)
        person(1,-2.92,1.6,rot=PI/2,sit=.5);person(6,2.92,1.6,rot=-PI/2,sit=.5);person(3,1.48,1.6,rot=PI/2,sit=.5)
    layer('R');daylight(75);area(0,2.4,2.95,6.4,3.0,60,(1,.92,.8));return dict(zc=1.6,key=.26)
def gallery():
    shell(tx('wooden_floor_02',3.0,'#e0c8a8',.25,sat=.7),col('#f3f2ee',.8),None,col('#f6f5f2',.9))
    for x,w,h,i in((-2.2,1.5,1.1,0),(0,1.15,1.42,1),(2.2,1.6,.98,4)):
        frame(x,1.62,w,h,P+f'art{i}.png',k='#1a1a1a',t=.02);spot(x,3.6,2.9,x,5.38,1.6,60,(1,.95,.88),48);cyl(x,3.6,2.86,3,.04,col('#1a1a1a',.4),12)
    for sd in(-1,1):
        for y,w,h,i in((1.6,1.1,1.1,3),(3.6,1.5,1.0,2 if sd<0 else 5)):frameS(y,1.6,w,h,P+f'art{i}.png',sd,k='#1a1a1a',t=.02);spot(sd*1.8,y,2.9,sd*3.58,y,1.6,50,(1,.95,.88),50)
    for x in(-1.9,1.9):box(x-1.1,x+1.1,2.98,3.02,2.94,2.97,col('#1a1a1a',.4))
    w=col('#f5f4f0',.6);box(-.75,.75,3.3,3.75,.38,.44,tx('oak_veneer_01',1.3,'#c89a6a',.3));[box(x-.03,x+.03,3.34,3.71,0,.38,col('#1a1a1a',.4)) for x in(-.65,.65)]
    person(3,-1.6,4.1,rot=PI*.95);person(0,1.0,4.3,rot=PI*1.1)
    layer('F')
    for x,k in((-1.9,0),(1.85,1)):
        box(x-.22,x+.22,1.35,1.79,0,1.0,w)
        if k:
            V=[];n=90
            for j in range(n):a=j/n*2*PI*3;r=.16*math.sin(j/n*PI);V.append((x+math.cos(a)*r,1.57+math.sin(a)*r,1.02+j/n*.62))
            for j in range(n-1):p=V[j];cyl(p[0],p[1],p[2],p[2]+.03,.035,col('#c89a3a',.18,1),8)
        else:lathe([(0,0),(.10,.0),(.05,.10),(.14,.28),(.20,.42),(.12,.56),(.05,.60),(.09,.70),(0,.74)],x,1.57,1.0,col('#22252a',.15,cc=.6),36)
    person(6,.35,1.7,rot=PI*.85)
    layer('R');daylight(95);area(0,2.6,2.95,6.4,3.8,95,(1,.97,.93));return dict(zc=1.6,key=.40)
def teahouse():
    wd=tx('rosewood_veneer1',1.5,'#8a5a44',.3);shell(tx('slate_floor',2.6,'#c8b8a8',.35,val=2.2),col('#e6d8bc',.85),None,tx('dark_wood',2.4,'#5a3a2c',.6),wd,1.0)
    for x in np.arange(-3.6,3.7,1.44):box(x-.06,x+.06,0,5.4,2.84,3.0,wd)
    st('chinese_cabinet',-2.45,4.98,h=2.5);st('chinese_cabinet',2.45,4.98,h=2.5)
    for sx in(-2.45,2.45):
        for z in(.9,1.3,1.68):
            for x in(-.36,-.12,.12,.36):st(pick(['ceramic_vase_01','ceramic_vase_03','antique_ceramic_vase_01','ceramic_vase_04']),sx+x,4.95,z=z,h=.2)
    plane([(-.38,5.35,.95),(.38,5.35,.95),(.38,5.35,2.62),(-.38,5.35,2.62)],pic(P+'scroll.png',.8));st('chinese_console_table',0,5.05,h=.86);st('antique_ceramic_vase_01',0,5.0,z=.86,h=.42)
    for x in(-1.15,1.15):spot(x,3.6,2.8,x*.3,5.3,1.5,8,(1,.84,.6),60)
    counter(-1.6,1.6,3.75,4.25,.95,tx('rosewood_veneer1',1.4,'#a86a4a',.15),wd,panels=4);st('tea_set_01',-.5,3.95,z=.95,s=.9)
    for x in(.4,.62,.84,1.06):cyl(x,4.0,.95,1.16,.07,col(pick(['#2f5a3a','#8a2a24','#c9a24a']),.35),20);cyl(x,4.0,1.16,1.19,.074,col('#c9a24a',.25,.8),20)
    person(7,.0,4.5)
    for x in(-2.4,2.4):st('chinese_tea_table',x,2.9,h=.5);st('tea_set_01',x,2.85,z=.5,s=.62);st('chinese_armchair',x-.85,2.95,rot=PI/2,h=1.0);st('chinese_armchair',x+.85,2.95,rot=-PI/2,h=1.0)
    person(4,2.4-.82,2.95,rot=PI/2,sit=.52)
    for x in(-2.6,-.9,.9,2.6):paperl(x,3.4,2.45,.19,.42,w=9,em=.09)
    for sd in(-1,1):
        for y in(1.6,3.2,4.7):
            x=sd*3.55;box(min(x,x-sd*.05),max(x,x-sd*.05),y-.52,y+.52,1.15,2.55,wd)
            for k in range(7):a=y-.45+k*.15;box(min(x,x-sd*.07),max(x,x-sd*.07),a-.012,a+.012,1.2,2.5,wd,bv=0)
            for k in range(9):b=1.25+k*.15;box(min(x,x-sd*.07),max(x,x-sd*.07),y-.47,y+.47,b-.012,b+.012,wd,bv=0)
            X=x-sd*.052;c=col('#ffe2b0',.8,em=.22);a,b=(y+.47,y-.47) if sd>0 else(y-.47,y+.47);plane([(X,a,1.2),(X,b,1.2),(X,b,2.5),(X,a,2.5)],c)
    layer('F');st('chinese_screen_panels',-2.75,1.55,h=1.75);st('chinese_tea_table',1.7,1.6,h=.52);st('tea_set_01',1.7,1.55,z=.52,s=.62);st('chinese_stool',.75,1.6,h=.48);st('chinese_stool',2.65,1.6,h=.48);person(1,2.65,1.6,rot=-PI/2,sit=.5);person(0,.75,1.6,rot=PI/2,sit=.5);st('potted_plant_01',-1.2,1.7,h=1.45)
    layer('R');daylight(55);area(0,2.6,2.8,6,3,45,(1,.86,.62));return dict(zc=1.6,key=.17)
def boutique():
    shell(tx('large_grey_tiles' if 0 else 'marble_tiles',2.6,'#f0ece4',.12,val=1.35),col('#ece7dc',.8),None,col('#f4f2ec',.9));wd=tx('oak_veneer_01',1.3,'#c8a074',.35)
    zs=(1.05,1.40,1.75,2.10);shelfwall(-1.7,1.7,5.0,.34,zs,wd,back=col('#fff6e4',.7,em=.55),top=2.46,div=3)
    for z in zs:
        for x in np.arange(-1.55,1.6,.17):
            if R.random()<.7:
                m=col(pick(['#1c1f24','#7a4a2a','#a08a4a','#38506a','#8a2f3a']),.25)
                for s in(-1,1):lathe([(.026,0),(.030,.004),(.026,.008),(.024,.004),(.026,0)],0,0,0,m,14).matrix_world=Matrix.Translation((x+s*.034,5.08,z+.05))@Matrix.Rotation(PI/2,4,'X')
                box(x-.012,x+.012,5.078,5.084,z+.052,z+.058,m,bv=0)
            else:goods([(x-.05,x+.05,5.1,5.2,z,z+.12,pick(TEA),0)])
    box(-1.7,1.7,4.95,5.36,0,1.0,wd)
    cl=['#2d3646','#7a2a34','#c9a26a','#5a6b52','#e8e0d2','#8a6a8a','#2a2a2e','#b9b4a8','#3a5a7a','#d8b0a0']
    def rack(x0,x1,y,z,ax=0,l=None):
        cyl(0,0,0,.001,.001,col('#888888'),6,l=l);n=int((x1-x0)/.075)
        if ax==0:box(x0,x1,y-.012,y+.012,z-.012,z+.012,col('#c8a45a',.25,.9),l=l)
        else:box(y-.012,y+.012,x0,x1,z-.012,z+.012,col('#c8a45a',.25,.9),l=l)
        for k in range(n):
            t=x0+.04+k*.075;w,h=.21,rr(.62,1.0);c=col(pick(cl),.9);V=[];q=((-.05,-.03),(-w,-.13),(-w*1.02,-h),(w*1.02,-h),(w,-.13),(.05,-.03))
            for s in(-.028,.028):V+=[((t+s,y+a,z+b) if ax==0 else(y+a,t+s,z+b)) for a,b in q]
            mesh(V,[(0,1,2,3,4,5),(11,10,9,8,7,6)]+[(i,(i+1)%6,(i+1)%6+6,i+6) for i in range(6)],c,l=l)
    for sd in(-1,1):rack(1.0,4.6,sd*3.25,1.75,1);rack(1.0,4.6,sd*3.25,.92 if 0 else 2.55,1) if 0 else None;box(min(sd*3.6,sd*3.0),max(sd*3.6,sd*3.0),1.0,4.6,2.05,2.08,wd);[goods([((sd*3.3)-.16,(sd*3.3)+.16,y-.14,y+.14,2.08,2.08+rr(.12,.26),pick(TEA),3 if sd>0 else 1)]) for y in np.arange(1.2,4.5,.42)]
    rack(-3.4,-1.95,5.05,1.8);rack(1.95,3.4,5.05,1.8)
    counter(-1.2,1.2,3.7,4.2,.98,col('#f2efe8',.12),wd);st('CashRegister_01',.75,3.95,z=.98,s=.55,rot=PI);person(3,-.2,4.5)
    for x in(-2.6,-.9,.9,2.6):
        for y in(1.5,3.0,4.3):downl(x,y,26,(1,.93,.82))
    layer('F')
    for x,k in((-2.5,2),(-1.7,3),(2.4,4)):
        cyl(x,1.5,0,.02,.17,col('#c8a45a',.25,.9),24);cyl(x,1.5,.02,.85,.014,col('#c8a45a',.25,.9),8);c=col(cl[k*2%10],.9);lathe([(.0,0),(.19,0),(.17,.18),(.125,.36),(.16,.56),(.175,.70),(.10,.80),(.045,.84),(.045,.92),(0,.93)],x,1.5,.62,c,28);lathe([(0,0),(.05,.03),(.075,.12),(.055,.22),(0,.25)],x,1.5,1.52,col('#efe8dc',.5),20)
    box(.05,1.65,1.4,1.95,.70,.76,wd);[box(x-.03,x+.03,1.45,1.9,0,.7,wd) for x in(.12,1.58)];
    for i in range(5):goods([(.14+i*.29,.38+i*.29,1.5,1.8,.76,.76+rr(.05,.16),pick(TEA),0)])
    person(1,-.55,1.7,rot=PI*.9)
    layer('R');daylight(85);area(0,2.6,2.95,6.4,3.6,60,(1,.95,.87));return dict(zc=1.6,key=.34)
ROOM=[karaoke,pub,gifts,tearoom,lambda:deli(0),lambda:Z.cafe(1),gallery,lambda:Z.ramen(1),teahouse,lambda:deli(1),boutique]
