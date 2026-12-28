# お店の部屋の一覧。 python3 -I rooms.py <部屋の番号,…> <出力フォルダー> [幅px] [標本数] [スレッド]
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from roomlib import *
import roomlib as L
sys.modules['rooms']=sys.modules[__name__]
P=B+'rooms/';PI=math.pi
def st(i,x,y,**k):return model(i,x,y,**k)
def chairs(i,x,y,r=.62,n=2,a0=0,h=None,l=None):
    for k in range(n):a=a0+k*2*PI/n;model(i,x+math.sin(a)*r,y-math.cos(a)*r,rot=a+PI,h=h,l=l)
def tableset(i,x,y,ch,n=2,a0=PI/2,r=.66,s=1,h=None,tz=.74,cup=1):
    o,sz=model(i,x,y,s=s,h=h);chairs(ch,x,y,r,n,a0)
    if cup:
        for k in range(n):
            a=a0+k*2*PI/n;q=.26;cx,cy=x+math.sin(a)*q,y-math.cos(a)*q;lathe([(0,0),(.055,.0),(.075,.012),(.0,.010)],cx,cy,sz[2],col('#f4f1ea',.25),18);lathe([(0,.0),(.026,.0),(.038,.055),(.034,.055),(.024,.008),(0,.008)],cx,cy,sz[2]+.008,col('#f4f1ea',.25),18)
    return sz[2]
def bowl(x,y,z,c='#20344e',r=.10,l=None,food='#c98a3a'):lathe([(0,0),(r*.45,0),(r*.5,.012),(r,r*.72),(r*.94,r*.72),(r*.55,.03)],x,y,z,col(c,.25),22,l);cyl(x,y,z+r*.55,z+r*.58,r*.86,col(food,.35),20,l=l)
def fridge(x0,x1,y0,y1,h,cells=CAN,c='#e8eaea',rows=5,doors=3):
    box(x0,x1,y0+.05,y1,0,h,col(c,.4));box(x0+.05,x1-.05,y0+.03,y0+.052,.28,h-.12,col('#dfe8f0',.6,em=.35),bv=0);w=(x1-x0-.1)/doors;G=[]
    zs=[.32+(h-.5)*k/rows for k in range(rows)]
    for z in zs:
        box(x0+.05,x1-.05,y0-.30,y0+.03,z-.02,z-.005,col('#d8dde0',.4),bv=0);G+=rowg(x0+.07,x1-.07,y0-.26,z,.07,cells,(.062,.07),(.15,.24),.24,.006,same=4)
    goods(G);box(x0,x1,y0-.34,y0+.05,0,.26,col(c,.4));box(x0,x1,y0-.34,y0+.05,h-.12,h,col(c,.4))
    for i in range(doors+1):x=x0+.03+i*w;box(x-.03,x+.03,y0-.36,y0-.32,.26,h-.12,col('#3a3d40',.35,.4))
    area((x0+x1)/2,y0-.30,h-.15,(x1-x0)*.9,.1,11,(.93,.97,1))
def gondola(x0,x1,y0,y1,h,cells,l=None,zs=(.12,.46,.80,1.12)):
    m=col('#e4e4e0',.5);box(x0,x1,(y0+y1)/2-.02,(y0+y1)/2+.02,0,h,m);box(x0,x1,y0,y1,0,.10,m);G=[]
    for z in zs:
        if z+.1>h:continue
        box(x0,x1,y0,y1,z-.02,z,m,bv=0);box(x0,x1,y0-.006,y0,z-.035,z+.01,col('#f6d84a' if R.random()<.5 else '#ffffff',.5),bv=0);G+=rowg(x0+.02,x1-.02,y0+.01,z,.16,cells,(.07,.17),(.12,.26),min(.27,h-z+.1))
    goods(G)
def flowerhead(V,F,MI,x,y,z,r,mi,up=.6):
    n=R.randint(9,13);t0=rr(0,6);tl=(rr(-.5,.5),rr(-.9,.1),up)
    N=Vector(tl).normalized();X=N.cross(Vector((0,0,1)) if abs(N.z)<.9 else Vector((1,0,0))).normalized();Y=N.cross(X)
    for w,(q,h) in enumerate(((1,.0),(.72,.25),(.42,.42))):
        for k in range(n-w*2):
            a=t0+w*.5+k*2*PI/(n-w*2);b=2*PI/(n-w*2)*.62;p=lambda s,da,hh:Vector((x,y,z))+(X*math.cos(a+da)+Y*math.sin(a+da))*r*s*q+N*r*hh;i=len(V);V+=[p(.12,0,h),p(.7,-b,h+.22),p(1,0,h+.30),p(.7,b,h+.22)];F.append((i,i+1,i+2,i+3));MI.append(mi)
def bouquet(x,y,z,cols,n=26,r=.17,h=.42,l=None,bk='#7d868a',bh=.30):
    lathe([(0,0),(r*.62,0),(r*.86,bh),(r*.80,bh),(r*.6,.02)],x,y,z,col(bk,.35,.4 if bk=='#7d868a' else 0),20,l);V=[];F=[];MI=[];ms=[col('#3f6a30',.7),col('#5a8a3f',.7)]+[col(c,.7) for c in cols]
    for k in range(n):
        a,q=rr(0,6.28),math.sqrt(R.random())*r*1.25;hx,hy,hz=x+math.cos(a)*q,y+math.sin(a)*q,z+bh+h*rr(.45,1.)*(1-.35*(q/r/1.25)**2);bx,by=x+math.cos(a)*q*.3,y+math.sin(a)*q*.3
        i=len(V);w=.004;V+=[Vector((bx-w,by,z+bh*.8)),Vector((bx+w,by,z+bh*.8)),Vector((hx+w,hy,hz)),Vector((hx-w,hy,hz))];F.append((i,i+1,i+2,i+3));MI.append(0)
        for _ in range(3):
            t=rr(.35,.9);lx,ly,lz=bx+(hx-bx)*t,by+(hy-by)*t,z+bh*.8+(hz-z-bh*.8)*t;b=rr(0,6.28);e=rr(.05,.10);i=len(V);V+=[Vector((lx,ly,lz)),Vector((lx+math.cos(b)*e*.5-math.sin(b)*e*.25,ly+math.sin(b)*e*.5,lz+e*.35)),Vector((lx+math.cos(b)*e,ly+math.sin(b)*e,lz+e*.4)),Vector((lx+math.cos(b)*e*.5+math.sin(b)*e*.25,ly+math.sin(b)*e*.5+e*.1,lz+e*.2))];F.append((i,i+1,i+2,i+3));MI.append(R.randint(0,1))
        flowerhead(V,F,MI,hx,hy,hz,rr(.032,.055),2+R.randrange(len(cols)))
    mesh(V,F,ms,None,l=l,mi=MI)
def stripes(img,x0,x1,y,z0,z1,l=None,em=0):
    w=(z1-z0)*1024/420;n=max(1,int((x1-x0)/(w*1.02)));g=(x1-x0-n*w)/(n+1)
    for i in range(n):a=x0+g+i*(w+g);plane([(a,y,z0),(a+w,y,z0),(a+w,y,z1),(a,y,z1)],pic(P+img,.8,em,True),l=l)
def strip2(img,sd,y0,y1,z0,z1):
    x=sd*(M/2-.045);w=(z1-z0)*1024/420;n=max(1,int((y1-y0)/w))
    for i in range(n):
        c0=y0+i*(y1-y0)/n;c1=c0+w;a,b=(c1,c0) if sd>0 else(c0,c1);plane([(x,a,z0),(x,b,z0),(x,b,z1),(x,a,z1)],pic(P+img,.8,0,True))
def noren(x0,x1,y,z0,z1,c,n=4,l=None):
    w=(x1-x0)/n;m=col(c,.9)
    for i in range(n):
        V=[];F=[];q=9
        for j in range(q):
            for t in(0,1):V.append((x0+i*w+.012+(w-.024)*j/(q-1),y+.02*math.sin(j*1.5+i)*(1-t*.8),z0+(z1-z0)*t))
        for j in range(q-1):F.append((2*j,2*j+2,2*j+3,2*j+1))
        mesh(V,F,m,None,True,l)
    box(x0-.1,x1+.1,y-.015,y+.015,z1,z1+.03,col('#5a3a22',.5),l=l)
def pile(x,y,z):
    G=[];c=pick(SPI)
    for k in range(R.randint(2,7)):
        t=rr(.016,.034);c=c if R.random()<.55 else pick(SPI);d=rr(-.008,.008);G.append((x+d,x+.21+d,y,y+.27,z,z+t-.001,c,0));z+=t
    G.append((x,x+.21,y,y+.27,z,z+.004,pick(MAG),4));goods(G)
# ============ 部屋
def ramen(cn=0):
    wd=tx('dark_wood',1.4,'#d8c4b0');shell(tx('floor_tiles_06',1.6,'#8a8580',.35),tx('long_white_tiles',1.1,ro=.25),tx('japanese_cedar_planks',2.2,'#b8a894',.6,rot=0,sat=.5),col('#6a5a4a',.9))
    box(-3.6,3.6,4.35,5.4,2.05,2.12,col('#b8bcbe',.3,.9));box(-3.6,3.6,4.5,5.38,2.12,2.6,col('#9a9ea0',.35,.9))    # 換気フード
    box(-3.4,3.4,4.7,5.35,0,.88,col('#a8acae',.32,.9));shelfz=1.62
    box(-3.4,3.4,5.12,5.36,shelfz-.03,shelfz,col('#b0b4b6',.35,.8));G=[]
    for x in np.arange(-3.2,3.2,.155):
        n=R.randint(2,6);c=pick(['#f0ede4','#20344e','#8a2a1c','#e8e2d2'])
        for k in range(n):lathe([(0,0),(.035,0),(.068,.05),(.062,.05),(.03,.008)],x,5.23,shelfz+k*.022,col(c,.3),14)
    for x,s in((-2.3,1.25),(-1.5,1.1),(.9,1.3),(1.75,1.1)):lathe([(0,0),(.17*s,0),(.17*s,.34*s),(.175*s,.345*s),(.165*s,.345*s),(.16*s,.30*s),(0,.30*s)],x,5.0,.88,col('#b8bcc0',.22,1),26)
    counter(-3.3,3.3,3.15,3.75,1.02,tx('oak_veneer_01',1.2,'#d8a070',.25),tx('japanese_cedar_planks',1.6,'#a88a70',.55,sat=.8),panels=0);box(-3.3,3.3,3.45,3.80,1.02,1.22,tx('oak_veneer_01',1.2,'#c08a60',.3))
    stripes('menu_cn.png' if cn else 'menu_ramen.png',-3.2,3.2,4.33,2.16,2.86)
    for i,x in enumerate((-2.75,-1.85,-.95,-.05,.85,1.75,2.65)):
        st('metal_stool_01' if cn else 'wooden_stool_02',x,2.72,h=.62)
        if i in(1,2,5):person((2,4,6)[i%3],x,2.74,rot=PI,sit=.66)
        if i in(1,2,4,5):bowl(x,3.32,1.02,'#e9e4d6' if cn else '#7a1f18')
    for x in(-2.3,-.5,1.3,3.0):
        for k,c in enumerate(('#2a1a14','#c8281c','#e8e2d2')):cyl(x+k*.055,3.56,1.22,1.33,.022,col(c,.2),12)
        cyl(x-.09,3.56,1.22,1.36,.035,col('#6a4a2a',.5),14)
    person(0,-1.2,4.15,rot=.15);person(4,1.5,4.2,rot=-.3)
    for x in(-2.4,-.8,.8,2.4):pendant(x,3.3,2.02,24,k='#b8281e' if not cn else '#d8d4c8',r=.16)
    tube(-1.8,4.4,1.2,.1,30,z=2.04);tube(1.8,4.4,1.2,.1,30,z=2.04)
    layer('F');tableset('WoodenTable_02' if 0 else 'small',0,0,'x') if 0 else None
    for x,r in((-2.35,.2),(2.3,-.15)):
        box(x-.42,x+.42,1.35,2.0,.70,.74,tx('oak_veneer_01',1.2,'#c08a60',.3),bv=.01,l='F')
        for a in(-.36,.36):
            for b in(1.41,1.94):box(x+a-.02,x+a+.02,b-.02,b+.02,0,.70,wd,l='F')
        for a in(-.72,.72):st('painted_wooden_chair_01' if cn else 'wooden_stool_02',x+a,1.68,rot=-PI/2 if a<0 else PI/2,l='F',h=None if cn else .46)
        cyl(x-.05,1.72,.74,.86,.03,col('#6a4a2a',.5),14,l='F');cyl(x+.05,1.74,.74,.83,.022,col('#2a1a14',.2),12,l='F')
    person(5,2.3-.72,1.68,rot=PI/2,sit=.48,l='F');bowl(2.12,1.66,.74,'#20344e',l='F')
    if cn:
        for x in(-3.1,3.1):paperl(x,1.9,2.5,l='F',em=.10)
    layer('R');daylight(60);area(0,2.2,2.95,5,1.5,55,(1,.9,.75));return dict(zc=1.6,key=.20)
def cafe(kind=0):
    # 0 喫茶店  1 今風のコーヒー店
    if kind==0:
        shell(tx('herringbone_parquet',2.2,'#b08a68',.35),tx('beige_wall_001',2,'#e6d8be'),None,col('#d8cbb4',.9),tx('dark_paneled_wood',1.9,'#d8b8a8',.4),1.05)
        W=tx('dark_wood',1.4,'#a88878',.3);T='#fff'
    else:
        shell(tx('smooth_concrete_floor',2.4,'#c8c4be',.35,sat=.15,val=1.6),tx('red_brick_03',1.7,'#e8d8d0'),tx('concrete_wall_008',2.4,'#d8d6d2'),col('#26282a',.9));W=tx('oak_veneer_01',1.3,'#d8b890',.35)
    counter(-.6,3.3,3.55,4.15,1.05,W if kind==0 else tx('oak_veneer_01',1.3,'#c89a68',.3),W if kind==0 else col('#22302c',.45),panels=5 if kind==0 else 0)
    shelfwall(-.4,3.3,5.05,.32,(1.05,1.45,1.85,2.25),W,top=2.6)
    for z in(1.05,1.45):
        x=-.25
        while x<3.1:
            k=R.randint(0,3)
            if k==0:cyl(x,5.18,z,z+.18,.05,col(pick(['#8a2a24','#2f5a3a','#d9b25a','#20242a']),.35),18)
            elif k==1:
                for j in range(R.randint(2,4)):lathe([(0,0),(.022,0),(.036,.05),(.032,.05),(0,.01)],x,5.18,z+j*.03,col('#f2eee4',.25),14)
            elif k==2:bottle(x,5.18,z,s=.95)
            else:lathe([(0,0),(.05,0),(.062,.09),(.045,.15),(.05,.17),(0,.17)],x,5.18,z,col(pick(['#c9c4b8','#7a4a30','#e8e2d0']),.3),16)
            x+=rr(.11,.17)
    for z in(1.85,2.25):bottles(-.3,3.2,5.18,z,.9,.12)
    st('CoffeeCart_01',-9,0) if 0 else None
    # エスプレッソの機械
    X=2.2;box(X-.42,X+.42,3.62,4.05,1.05,1.12,col('#1a1a1a',.3));box(X-.40,X+.40,3.70,4.02,1.12,1.50,col('#c8ccd0' if kind else '#9a3a2a',.2,.9 if kind else .1),bv=.03);box(X-.44,X+.44,3.60,4.04,1.50,1.54,col('#d8dadc',.2,1))
    for a in(-.2,.2):cyl(X+a,3.66,1.32,1.38,.035,col('#d0d2d4',.2,1),14);box(X+a-.012,X+a+.012,3.48,3.66,1.33,1.35,col('#1a1a1a',.4))
    # ケーキの棚
    X=.45;box(X-.75,X+.75,3.60,4.05,1.05,1.08,col('#e8e8e4',.3));
    for z in(1.08,1.24):
        box(X-.72,X+.72,3.64,4.02,z-.006,z,col('#d8dcdc',.2),bv=0)
        for k,x in enumerate(np.linspace(X-.58,X+.58,5)):st(('croissant','carrot_cake','strawberry_chocolate_cake','croissant','carrot_cake')[(k+int(z*10))%5],x,3.8,z=z,s=.72 if k%5 in(0,3) else .62)
    box(X-.76,X+.76,3.62,4.04,1.42,1.44,col('#d8dadc',.2,.9));tube(X,3.7,1.4,.03,5,z=1.43,em=6)
    person(1 if kind else 4,1.2,4.55,rot=.1);
    if kind:frame(-2.2,1.9,1.5,.98,P+'board_cafe.png',k='#6a4a2a')
    else:
        frame(-2.6,1.85,.62,.44,P+'land1.png');frame(-1.75,1.95,.44,.56,P+'art5.png');st('vintage_grandfather_clock_01',-3.05,5.05,h=2.05) if 0 else None
    frameS(3.2,1.9,.7,.5,P+'land0.png',-1);frameS(1.9,1.9,.5,.66,P+'art2.png',-1);frameS(2.0,1.95,.8,.56,P+'land3.png',1)
    for x in(-2.6,-1.35) if kind==0 else(-2.4,):
        if kind==0:st('sofa_02' if 0 else 'ArmChair_01',x,4.65,h=.95)
    t='round_wooden_table_01';ch='dining_chair_02' if kind==0 else 'metal_stool_02'
    tableset(t,-2.0,3.55,'dining_chair_02',2,PI/2,.72,s=.62,h=.74);person(3,-2.0-.72,3.55,rot=PI/2,sit=.50)
    for x in(-2.6,-1.0,.6,2.2):pendant(x,2.3 if kind else 2.6,2.15,24,k='#20201f' if kind else '#8a6a2a',r=.19,sty='cone' if kind else 'globe',glass='#ffd9a0')
    for x in(-.2,.9,2.0,3.0):downl(x,4.4,16)
    st('pachira_aquatica_01',9,9) if 0 else None;st('potted_plant_01',-3.1,4.9,h=1.5)
    layer('F');tableset(t,-1.9,1.55,'dining_chair_02',2,PI/2,.72,s=.62,h=.74);tableset(t,1.75,1.65,'dining_chair_02',2,PI/2,.72,s=.62,h=.74);person(6,1.75+.72,1.65,rot=-PI/2,sit=.50);person(2,-1.9-.72,1.55,rot=PI/2,sit=.50)
    st('potted_plant_02',.05,1.7,h=1.25)
    layer('R');daylight(85);area(0,2.6,2.95,6,3,45 if kind==0 else 60,(1,.86,.68) if kind==0 else(1,.93,.84));return dict(zc=1.6,key=.20 if kind==0 else .24)
def conv():
    shell(tx('interior_tiles',1.8,'#f2f0ec',.12,sat=.2,val=1.3),col('#f0f0ec',.6),None,col('#f4f4f2',.9))
    fridge(-3.55,1.2,4.75,5.38,2.35,list(CAN)+list(range(0,12)),doors=6);fridge(1.3,3.55,4.75,5.38,2.35,SN,doors=3)
    box(-3.6,3.6,4.85,5.0,2.35,2.75,col('#f08a24',.5,em=.5));box(-3.6,3.6,4.845,4.86,2.50,2.60,col('#ffffff',.5,em=.8),bv=0)
    for y in(3.35,):gondola(-3.3,-.35,y,y+.5,1.42,SN);gondola(.35,3.3,y,y+.5,1.42,list(SN)+list(TEA))
    for sd in(-1,1):
        for z in(.14,.5,.86,1.22,1.58):
            x=sd*3.6;box(min(x,x-sd*.4),max(x,x-sd*.4),1.0,4.6,z-.02,z,col('#e4e4e0',.5),bv=0);goods(rowg(1.05,4.55,3.24 if sd>0 else -3.56,z,.32,SN if sd<0 else list(MAG)+list(TEA),(.08,.18),(.14,.28),.3,f=3 if sd>0 else 1,ax='y'))
    for x in(-2.4,0,2.4):
        for y in(1.0,2.6,4.2):tube(x,y,1.25,.32,26,(.98,.99,1),em=7)
    person(1,-.05,2.9,rot=PI*.6);person(4,2.6,2.75,rot=PI)
    layer('F');gondola(-3.35,-.5,1.45,1.95,1.36,SN);gondola(.45,3.35,1.45,1.95,1.36,list(SN)+list(MED));person(3,-.02,1.75,rot=-.7)
    layer('R');daylight(70);return dict(zc=1.6,key=.40)
def pharm():
    shell(tx('laminate_floor_02',2.2,'#e8dcc8',.3,sat=.6),col('#eef2f0',.6),None,col('#f4f5f4',.9))
    zs=(.55,.92,1.29,1.66,2.03);w=col('#f6f7f6',.45)
    shelfwall(-3.55,3.55,4.98,.38,zs,w,back=col('#e4efe9',.7),top=2.42,div=5)
    for z in zs:goods(rowg(-3.5,3.5,5.02,z,.26,MED,(.05,.13),(.10,.24),.29,same=4))
    box(-3.6,3.6,4.9,5.4,2.42,2.86,col('#1f8a5a',.5,em=.25));
    for x in(-2.2,2.2):box(x-.05,x+.05,4.88,4.9,2.50,2.78,col('#ffffff',.5,em=1.6),bv=0);box(x-.14,x+.14,4.88,4.9,2.59,2.69,col('#ffffff',.5,em=1.6),bv=0)
    counter(-2.4,2.4,3.75,4.25,1.0,col('#f4f5f3',.25),col('#dfe9e4',.5));box(-2.4,2.4,3.74,3.755,.62,.72,col('#1f8a5a',.5),bv=0);st('CashRegister_01',1.6,3.95,z=1.0,s=.62,rot=PI)
    for x in(-1.8,-1.2,-.5):goods(rowg(x-.2,x+.25,3.86,1.0,.12,MED,(.06,.11),(.10,.17),same=2))
    person(5,.4,4.55,rot=0) if 0 else person(3,.4,4.55,rot=.1)
    for sd in(-1,1):
        for z in(.2,.6,1.0,1.4,1.8):
            x=sd*3.6;box(min(x,x-sd*.36),max(x,x-sd*.36),1.0,4.5,z-.02,z,w,bv=0);goods(rowg(1.05,4.45,3.28 if sd>0 else -3.56,z,.28,list(MED)+list(TEA),(.06,.15),(.12,.28),.32,f=3 if sd>0 else 1,ax='y'))
    for x in(-2.2,0,2.2):
        for y in(1.2,2.9,4.4):tube(x,y,1.2,.3,24,(1,.99,.97),em=7)
    layer('F');gondola(-3.1,-.7,1.4,1.9,1.3,list(MED)+list(TEA));gondola(.7,3.1,1.4,1.9,1.3,list(MED)+list(CAN));person(6,0,1.7,rot=PI*.9)
    layer('R');daylight(70);return dict(zc=1.6,key=.40)
def izakaya():
    wd=tx('dark_wood',1.5,'#8a6a58',.4);shell(tx('wooden_floor_02',2.4,'#8a5a3a',.4),tx('japanese_cedar_planks',2.4,'#8a6248',.6,sat=.65),None,tx('dark_wooden_planks' if 0 else 'japanese_cedar_planks',2.4,'#7a5a42',.7,sat=.7))
    for x in np.arange(-3.6,3.7,1.2):box(x-.05,x+.05,0,5.4,2.86,3.0,wd)
    shelfwall(-3.3,3.3,5.0,.36,(1.15,1.55,1.95),wd,top=2.36,div=4)
    for z in(1.15,1.55,1.95):bottles(-3.2,3.2,5.17,z,1.05,.098)
    counter(-3.3,1.5,3.5,4.05,1.02,tx('oak_veneer_01',1.4,'#b8804a',.22),wd);stripes('menu_izakaya.png',-3.2,3.2,4.95,2.4,2.86)
    for i,x in enumerate((-2.8,-2.0,-1.2,-.4,.4,1.1)):
        st('wooden_stool_01',x,3.05,h=.56)
        if i in(0,1,4):person((0,2,6)[i%3],x,3.07,rot=PI,sit=.60)
        if i in(0,1,3,4):cyl(x+.12,3.66,1.02,1.15,.035,col('#d8902a',.15),16);cyl(x+.12,3.66,1.15,1.18,.036,col('#f4efe2',.7),16);lathe([(0,0),(.06,0),(.085,.02),(0,.014)],x-.12,3.68,1.02,col('#e8e2d2',.3),18)
    person(4,-1.0,4.45,rot=.2)
    for x in(-2.7,-1.35,0,1.35,2.7):paperl(x,3.35,2.42,.17,.40,w=9,em=.09)
    for x in(-2.4,0,2.4):bulb(x,4.3,2.6,13,(1,.72,.45),.08)
    for sd in(-1,1):strip2('menu_izakaya.png',sd,1.2,4.2,1.75,2.55)
    layer('F')
    for x in(-2.1,2.0):
        box(x-.75,x+.75,1.35,1.95,.66,.71,tx('oak_veneer_01',1.4,'#a8703c',.25),bv=.01)
        for a in(-.66,.66):box(x+a-.04,x+a+.04,1.42,1.88,0,.66,wd)
        for k in(-.35,.3):cyl(x+k,1.62,.71,.84,.035,col('#d8902a',.15),16);lathe([(0,0),(.08,0),(.11,.025),(0,.016)],x+k*.4+.05,1.7,.71,col('#20344e',.3),18)
    for x,k,r in((-2.95,5,PI/2),(-1.2,3,-PI/2),(2.86,2,-PI/2)):st('wooden_stool_01',x,1.65,h=.42);person(k,x,1.65,rot=r,sit=.46)
    paperl(-.15,1.6,2.35,.24,.58,w=12,em=.09);paperl(3.3,1.6,2.45,.18,.42,w=8,em=.09)
    layer('R');daylight(35);area(0,2.4,2.8,6,2.4,40,(1,.72,.45));return dict(zc=1.6,key=.135)
def bookshop(uk=0):
    wd=tx('dark_wood',1.5,'#b89880',.35) if uk else tx('oak_veneer_01',1.4,'#d8b080',.4);shell(tx('wooden_floor_02',2.6,'#c8a078' if not uk else '#a87850',.4),col('#e4dac6' if not uk else '#31463e',.8),None,col('#efe8da',.9))
    zs=(.18,.52,.86,1.20,1.54,1.88,2.22);shelfwall(-3.58,3.58,5.0,.36,zs,wd,top=2.56,div=6)
    for z in zs:goods(books(-3.54,3.54,5.04,.24,z,.29))
    for sd in(-1,1):
        x=sd*3.6
        for y in(1.0,2.2,3.4,4.6):box(min(x,x-sd*.34),max(x,x-sd*.34),y-.02,y+.02,0,2.56,wd)
        for z in list(zs)+[2.56]:box(min(x,x-sd*.34),max(x,x-sd*.34),1.0,4.62,z-.025,z,wd,bv=0)
        for z in zs:goods(books(1.04,4.56,3.28 if sd>0 else -3.56,.26,z,.29,f=3 if sd>0 else 1,ax='y'))
    for x in(-1.75,1.75):
        box(x-1.1,x+1.1,3.2,4.0,0,.72,wd);box(x-1.15,x+1.15,3.15,4.05,.72,.76,wd)
        for i in range(7):
            for j in range(3):pile(x-1.05+i*.30,3.22+j*.26,.76)
    person(6,-.05,4.5,rot=PI);person(1,2.9,2.7,rot=PI*.7)
    for x in(-2.4,0,2.4):
        for y in(1.6,3.6):pendant(x,y,2.35,24,(1,.88,.68),k='#2a4a3e' if uk else '#e8e2d4',r=.21)
    layer('F')
    for x in(-1.95,1.95):
        box(x-1.2,x+1.2,1.35,2.0,0,.70,wd);box(x-1.25,x+1.25,1.3,2.05,.70,.74,wd)
        for i in range(8):
            for j in range(2):pile(x-1.16+i*.29,1.36+j*.32,.74)
        for i in range(5):goods([(x-.95+i*.42,x-.95+i*.42+.2,1.88,1.91,.95,1.24,pick(MAG),0)])
    person(3,0,1.75,rot=PI*.85)
    layer('R');daylight(70);area(0,2.8,2.95,6.4,3.6,70,(1,.90,.74));return dict(zc=1.6,key=.27)
def flowers():
    shell(tx('interior_tiles',1.5,'#d8d2c6',.3,sat=.3),col('#eeebe0',.85),None,col('#eceade',.9));wd=tx('hinoki_planks',1.5,'#d8b894',.6)
    C=[['#e4567a','#f6b4c4'],['#f3c64a','#f7e08a'],['#fff6ee','#f2e6d2'],['#8a5ad0','#c2a0ea'],['#d8344a','#e86a5a'],['#f08a4a','#f6c08a'],['#f0a6c0','#fbe0e8'],['#5a7ae0','#a8b8f0']]
    for j,(y,z) in enumerate(((3.55,.0),(4.1,.42),(4.65,.84))):
        if z:box(-3.4,1.2,y-.26,y+.30,0,z,wd)
        for i,x in enumerate(np.arange(-3.15,1.1,.47)):bouquet(x+rr(-.04,.04),y,z,pick(C)+(pick(C) if R.random()<.3 else[]),24,.17,.36,bk=pick(['#7d868a','#7d868a','#5a6a5a','#c9b89a']))
    shelfwall(-3.4,1.2,5.12,.26,(1.75,2.15),wd,top=2.5)
    for z in(1.75,2.15):
        for x in np.arange(-3.2,1.1,.30):st(pick(['ceramic_vase_01','ceramic_vase_02','ceramic_vase_03','ceramic_vase_04']),x,5.24,z=z,h=rr(.18,.30))
    counter(1.7,3.3,3.9,4.45,1.0,wd,col('#7a9a6a',.6));person(5,2.4,4.8,rot=.1);bouquet(1.95,4.1,1.0,C[2]+C[0],20,.11,.26,bk='#e8e2d2',bh=.18);st('potted_plant_04',3.15,3.2,h=.9);st('calathea_orbifolia_01',2.0,3.3,h=.7)
    for x,y in((-2.6,3.2),(-.6,3.0),(1.5,3.3),(3.0,2.4)):
        c=col('#3f6f35',.7)
        for k in range(34):
            a=rr(0,6.28);l=rr(.25,.7);V=[];F=[];q=5
            for j in range(q):
                t=j/(q-1);r=.10+.12*math.sin(t*2.2);V+=[(x+math.cos(a)*r-math.sin(a)*.012,y+math.sin(a)*r,2.55-l*t*t),(x+math.cos(a)*r+math.sin(a)*.012,y+math.sin(a)*r,2.55-l*t*t)]
            F=[(2*j,2*j+1,2*j+3,2*j+2) for j in range(q-1)];mesh(V,F,c)
        lathe([(0,0),(.10,.02),(.13,.12),(.11,.12)],x,y,2.42,col('#a8623a',.7),16);cyl(x,y,2.5,3,.004,col('#2a2a2a'),6)
    for x in(-2.4,0,2.4):
        for y in(1.6,3.4):downl(x,y,34,(1,.94,.84))
    layer('F')
    for x0 in(-3.2,.9):
        box(x0-.15,x0+2.35,1.45,1.98,0,.34,wd)
        for i in range(5):bouquet(x0+.12+i*.49,1.22,0,pick(C),24,.17,.34,bk=pick(['#7d868a','#5a6a5a','#c9b89a']));bouquet(x0+.12+i*.49,1.72,.34,pick(C)+(pick(C) if i%2 else[]),26,.18,.38,bk=pick(['#7d868a','#d8d2c4']))
    person(1,0,1.75,rot=PI*.8)
    layer('R');daylight(95);area(0,2.6,2.95,6.4,3.6,85,(1,.96,.88));return dict(zc=1.6,key=.30)
ROOM=[lambda:ramen(0),lambda:cafe(0),conv,pharm,izakaya,lambda:bookshop(0),flowers]
if __name__=='__main__':
    import time
    ids=[int(i) for i in sys.argv[1].split(',')];out=sys.argv[2];PX=int(sys.argv[3]) if len(sys.argv)>3 else 512;SP=int(sys.argv[4]) if len(sys.argv)>4 else 24;TH=int(sys.argv[5]) if len(sys.argv)>5 else 4
    if os.path.exists(os.path.dirname(os.path.abspath(__file__))+'/rooms2.py'):
        import rooms2;ROOM+=rooms2.ROOM
    for i in ids:
        t=time.time();reset(11+i*7);k=ROOM[i]();t1=time.time();shoot(f'{out}/r{i:02d}',PX,SP,k['zc'],k['key'],TH);json.dump(k,open(f'{out}/r{i:02d}.json','w'));print('部屋',i,'作る',round(t1-t,1),'撮る',round(time.time()-t1,1),'秒',flush=True)
