# バルカの市場の店の中（4部屋）。 WORK=作業用フォルダ python3 -I rooms3.py <番号,…> <出力フォルダー> [幅px] [標本数] [スレッド]
#   0 つぼとランプ  1 じゅうたん  2 香辛料とナツメ  3 茶店。じゅうたんの絵は、先に rugs.py で rooms/ に作っておく
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from roomlib import *
import roomlib as L
P=B+'rooms/';PI=math.pi
AD='#c79a68';WD='#6b4a2c'
def walls(fl='floor_tiles_06',tint='#c9a57a'):
    a=tx('painted_plaster_wall',2.6,AD,.95,1.3);shell(tx(fl,1.7,tint,.55),a,a,col('#8a6a48',.95))
    w=tx('weathered_brown_planks',1.4,'#c8a078',.8)if 0 else tx('dark_wood',1.4,'#d8a878',.7)
    for x in np.arange(-3.3,3.5,.82):cyl2((x,0,2.93),(x,D,2.93),.075,w)      # 天井の丸太
def cyl2(a,b,r,mat,n=14,l=None):
    a=Vector(a);b=Vector(b);d=b-a;h=d.length;o=lathe([(0,0),(r,0),(r,h),(0,h)],0,0,0,mat,n,l);o.matrix_world=Matrix.Translation(a)@d.to_track_quat('Z','Y').to_matrix().to_4x4();return o
def rugp(i):return pic(P+f'rugA{i}.png',.95)
def rugw(x,z1,w,i,y=D-.05,h=None,l=None):   # 壁や棒にかけたじゅうたん
    h=h or w*1.5;V=[];F=[];U=[];n=18
    for j in range(n+1):
        for t in range(9):u=t/8;V.append((x-w/2+w*u,y-.03-.035*math.sin(u*PI*3+i)*(j/n)-.02*math.sin(j*.7),z1-h*j/n));
    for j in range(n):
        for t in range(8):
            a=j*9+t;F.append((a,a+9,a+10,a+1));U+=[(t/8,1-j/n),(t/8,1-(j+1)/n),((t+1)/8,1-(j+1)/n),((t+1)/8,1-j/n)]
    mesh(V,F,rugp(i),U,True,l)
def rugf(x,y,w,h,i,rz=0,z=.012,l=None):   # 床のじゅうたん
    c,s=math.cos(rz),math.sin(rz);q=lambda a,b:(x+a*c-b*s,y+a*s+b*c,z);plane([q(-w/2,-h/2),q(w/2,-h/2),q(w/2,h/2),q(-w/2,h/2)],rugp(i),l=l)
def stack(x,y,w,d,n,l=None,z=0):   # たたんで重ねたじゅうたん
    for k in range(n):
        h=rr(.055,.085);e=rr(-.03,.03);c=pick(['#7f1d1a','#1c3a5a','#9a4a1e','#23504a','#5c1f33','#c0a06a']);o=box(x-w/2+e,x+w/2+e,y-d/2,y+d/2,z,z+h,col(c,.95),bv=.024,l=l);plane([(x-w/2+e+.02,y-d/2-.003,z+.01),(x+w/2+e-.02,y-d/2-.003,z+.01),(x+w/2+e-.02,y-d/2-.003,z+h-.01),(x-w/2+e+.02,y-d/2-.003,z+h-.01)],pic(P+f'cushA{R.randrange(4)}.png',.95),((0,.1*k%.8),(1,.1*k%.8),(1,.1*k%.8+.12),(0,.1*k%.8+.12)),l=l);z+=h
    i=R.randrange(6);plane([(x-w/2,y-d/2,z+.004),(x+w/2,y-d/2,z+.004),(x+w/2,y+d/2,z+.004),(x-w/2,y+d/2,z+.004)],rugp(i),((0,.2),(1,.2),(1,.8),(0,.8)),l=l);return z
def roll(x,y,z0,z1,r,c,l=None):cyl(x,y,z0,z1,r,col(c,.95),16,l=l);lathe([(r*.2,z1+.001),(r*.35,z1+.001),(r*.35,z1+.002),(r*.2,z1+.002)],x,y,0,col('#e4c78c',.95),12,l)
GL=['#8f3f20','#9a5028','#5e2a17','#134a63','#a87a3e','#1f5c50','#bfa983','#0f3856','#96671c']
def pot(x,y,z,h,c=None,l=None,ro=None,k=None):
    k=R.randrange(5) if k is None else k;c=c or pick(GL);r=h*[.34,.30,.40,.26,.36][k];pr=[[(.5,0),(.95,.30),(1,.48),(.62,.76),(.42,.88),(.55,1.)],[(.45,0),(.9,.35),(.95,.55),(.5,.82),(.36,.92),(.6,1.)],[(.55,0),(1,.4),(.98,.62),(.75,.85),(.78,.95),(.85,1.)],[(.6,0),(.85,.25),(1,.6),(.6,.86),(.45,.93),(.7,1.)],[(.4,0),(.85,.2),(1,.42),(.55,.66),(.30,.80),(.42,1.)]][k]
    import numpy as _n;a=_n.array(pr);t=_n.linspace(0,1,22);s=_n.concatenate([[0],_n.cumsum(_n.hypot(*_n.diff(a,axis=0).T))]);s/=s[-1];from scipy.interpolate import PchipInterpolator as PI_
    q=[(float(PI_(s,a[:,0])(u))*r,float(PI_(s,a[:,1])(u))*h) for u in t];q=[(0,0)]+q+[(q[-1][0]*.86,h),(q[-1][0]*.7,h*.93),(0,h*.80)];m=col(c,ro if ro is not None else pick([.18,.35,.75]));b=col(pick(['#efe0b8','#143a52','#2a160c','#e2b04a']),.4);nn=len(q)-1;j=R.randint(8,12);lathe(q,x,y,z,[m,b],26,l,mi=[1 if i in(j,j+1,j+4) and h>.22 else 0 for i in range(nn)])
def lamp(x,y,z,s=1.,c='#ff9a3c',w=5,l=None,k=0,em=5):   # つりランプ（すかし模様の金物と、色ガラス）
    br=col('#8a6428',.35,.9);r=.13*s;h=.30*s;cyl(x,y,z+h*1.25,H-.05,.004,br,6,l=l)
    lathe([(0,h*1.30),(.02*s,h*1.28),(.03*s,h*1.15),(r*.6,h*1.02),(r*1.05,h*.92),(r*1.05,h*.89),(0,h*.9)],x,y,z,br,20,l)
    if k==0:lathe([(r*.55,0),(r,h*.35),(r*1.02,h*.62),(r*.9,h*.9)],x,y,z,col(c,.3,em=em),8,l,flat=True)
    else:lathe([(r*math.sin(t)*1.2,h*.46-h*.46*math.cos(t)) for t in np.linspace(.35,2.7,14)],x,y,z,col(c,.3,em=em),20,l)
    for i in range(8):
        a=(i+.5)*PI/4;pts=[(r*.57,0),(r*1.02,h*.35),(r*1.04,h*.62),(r*.92,h*.9)] if k==0 else [(r*math.sin(t)*1.23,h*.46-h*.47*math.cos(t)) for t in np.linspace(.35,2.7,7)]
        for(p,q)in zip(pts,pts[1:]):cyl2((x+math.cos(a)*p[0],y+math.sin(a)*p[0],z+p[1]),(x+math.cos(a)*q[0],y+math.sin(a)*q[0],z+q[1]),.0045*s,br,5,l)
    lathe([(0,-.05*s),(.012*s,-.03*s),(r*.6,0),(r*.6,.012*s),(0,.01*s)],x,y,z,br,18,l);bulb(x,y,z-.06*s,w,c,.05)
def sack(x,y,r,h,c,l=None,heap=1,b='#7d5f38'):
    m=tx('velour_velvet',.5,'#c8a878',.95)if 0 else col(b,.95);n=26;V=[];F=[]
    for j,(q,z) in enumerate(((.72,0),(.98,.12),(1.06,.45),(.98,.80),(1.04,.93),(1.08,1.),(.98,1.02),(.90,.95))):
        for i in range(n):a=i/n*2*PI;f=1+.035*math.sin(a*5+j*.8)+.02*math.sin(a*9+x*7);V.append((x+math.cos(a)*r*q*f,y+math.sin(a)*r*q*f,z*h))
    for j in range(7):
        for i in range(n):F.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    mesh(V,F,m,None,True,l);k=col(c,.95);lathe([(r*.95,h*.93),(r*.7,h*.93+r*.28*heap),(r*.35,h*.93+r*.62*heap),(.004,h*.93+r*.95*heap)],x,y,0,k,26,l)
def cush(x,y,z,s,i,rot=0,til=0,l=None):
    V=[];F=[];U=[];n=9
    for f in(1,-1):
        for a in range(n):
            for b in range(n):
                u,v=a/(n-1)*2-1,b/(n-1)*2-1;e=(1-u**4)*(1-v**4);V.append((u*s/2*(1-.06*(1-e)),f*(.02+.085*s*2*e**.6)*.5,v*s/2*(1-.06*(1-e))+s/2))
    for f in(0,1):
        for a in range(n-1):
            for b in range(n-1):
                q=[f*n*n+a*n+b,f*n*n+(a+1)*n+b,f*n*n+(a+1)*n+b+1,f*n*n+a*n+b+1];F.append(tuple(q if not f else q[::-1]));w=[(a/8,b/8),((a+1)/8,b/8),((a+1)/8,(b+1)/8),(a/8,(b+1)/8)];U+=w if not f else w[::-1]
    o=mesh(V,F,pic(P+f'cushA{i%4}.png',.95),U,True,l);o.matrix_world=Matrix.Translation((x,y,z))@Matrix.Rotation(rot,4,'Z')@Matrix.Rotation(til,4,'X')
def shelf3(x0,x1,zs,y=4.95,dp=.40,m=None):
    m=m or tx('dark_wood',1.4,'#e0a870',.6);shelfwall(x0,x1,y,dp,zs,m,back=col('#5a3a22',.8),top=zs[-1]+.42)
def tray(x,y,z,r=.30,l=None,cups=5):
    b=col('#c08a35',.25,.95);lathe([(0,0),(r*.96,.0),(r,.02),(r*.97,.022),(r*.93,.008),(0,.008)],x,y,z,b,36,l);teapot(x+.02,y+.03,z+.008,.20,l)
    for k in range(cups):a=k*2*PI/cups+.4;lathe([(0,0),(.022,0),(.019,.03),(.027,.075),(.025,.075),(.017,.03),(0,.006)],x+math.cos(a)*r*.66,y+math.sin(a)*r*.66,z+.008,col(pick(['#c86a1e','#b8501a']),.08),14,l)
def teapot(x,y,z,h,l=None,c='#c9ccd0'):
    m=col(c,.16,.95);r=h*.42;lathe([(0,0),(r*.7,0),(r*.78,h*.05),(r,h*.30),(r*.86,h*.52),(r*.42,h*.68),(r*.46,h*.72),(r*.30,h*.84),(r*.08,h*.95),(r*.12,h),(0,h*1.05)],x,y,z,m,24,l);cyl2((x-r*.8,y,z+h*.25),(x-r*1.75,y,z+h*.62),h*.035,m,8,l)
    for a,b in(((r*.7,.55),(r*1.45,.62)),((r*1.45,.62),(r*1.55,.38)),((r*1.55,.38),(r*.95,.22))):cyl2((x+a[0],y,z+h*a[1]),(x+b[0],y,z+h*b[1]),h*.028,m,8,l)
def potsLamps():
    walls();shelf3(-3.4,-.15,(.10,.72,1.28,1.80));shelf3(.15,3.4,(.10,.72,1.28,1.80))
    for a,b in((-3.32,-.25),(.25,3.32)):
        for z,h in((.10,.50),(.72,.44),(1.28,.40),(1.80,.34)):
            x=a+.16
            while x<b-.1:
                q=h*rr(.62,.98);pot(x,5.12,z,q);x+=q*.62+.07
    for s in(-1,1):
        for i,y in enumerate((1.7,2.5,3.35,4.2)):pot(s*rr(2.95,3.2),y,0,rr(.6,1.0),k=pick([0,2,4]))
    rugf(0,2.9,2.0,3.0,0);box(-1.1,1.1,3.6,4.1,0,.78,tx('dark_wood',1.4,'#d89a60',.5));st('brass_vase_01',-.8,3.8,z=.78,h=.42);st('brass_pot_01',-.3,3.82,z=.78,h=.30);st('brass_vase_03',.25,3.85,z=.78,h=.44);st('brass_pot_02',.75,3.8,z=.78,h=.28)
    C=['#ff8a2a','#ff4a1e','#ffb545','#2aa0c8','#ff9a3c','#7ac04a','#e83a5a']
    for i in range(15):lamp(-3.0+i%5*1.5+rr(-.18,.18)+(i//5%2)*.4,1.9+i//5*1.05+rr(-.1,.1),rr(1.95,2.35),rr(.95,1.45),C[i%7],5.5,k=i%2)
    layer('F')
    for x,h,k in((-3.0,.95,0),(-2.35,.62,2),(2.5,.70,4),(3.1,1.05,0),(-1.8,.40,2)):pot(x,1.6+rr(-.1,.1),0,h,k=k,l='F')
    for x in(-2.0,1.9):lamp(x,1.55,2.12,1.25,'#ff9a3c',4,'F',0)
    layer('R');daylight(55);area(0,2.4,2.85,5,2.5,26,(1,.82,.58));return dict(zc=1.55,key=.125)
def st(i,x,y,**k):return model(i,x,y,**k)
def carpets():
    walls('smooth_concrete_floor','#c8a882')
    for i,x in enumerate((-2.85,-1.42,.0,1.42,2.85)):rugw(x,2.78,1.30,(i*2+1)%6,h=1.95)
    for x,y,n in((-2.7,4.3,9),(-1.35,4.45,6),(1.3,4.45,7),(2.75,4.25,10),(-2.95,2.7,7),(2.95,2.8,6)):stack(x,y,1.15,.80,n)
    for s in(-1,1):
        x=s*(M/2-.06);i=2+s
        plane([(x,1.2,.75),(x,2.6,.75),(x,2.6,2.75),(x,1.2,2.75)][::s],rugp(i),((0,0),(1,0),(1,1),(0,1)));plane([(x,2.9,.75),(x,4.3,.75),(x,4.3,2.75),(x,2.9,2.75)][::s],rugp((i+3)%6),((0,0),(1,0),(1,1),(0,1)))
    rugf(-.2,2.9,2.1,3.1,4,.10);rugf(1.5,2.2,1.5,2.2,2,-.25,z=.02)
    for k in range(7):roll(-.62+k*.20+rr(-.02,.02),4.75+rr(-.1,.1),0,rr(1.25,1.6),.085,pick(['#7f1d1a','#1c3a5a','#9a4a1e','#23504a','#c0a06a']))
    cush(.55,3.6,0,.5,0,.3,-.15);cush(-.25,3.75,0,.5,2,-.2,-.15);lathe([(0,0),(.26,0),(.26,.30),(0,.30)],.2,3.1,0,tx('dark_wood',1.,'#d89a60',.5),20);tray(.2,3.1,.30,.27)
    for x,y in((-2.0,2.4),(0,3.4),(2.1,2.4)):lamp(x,y,2.10,1.35,'#ffa84a',9,k=1)
    layer('F');stack(-2.75,1.62,1.2,.7,6,'F');stack(2.7,1.62,1.2,.7,8,'F')
    for k in range(4):roll(-1.75+k*.19,1.62,0,rr(1.1,1.35),.08,pick(['#7f1d1a','#1c3a5a','#9a4a1e','#23504a']),'F')
    layer('R');daylight(75);area(0,2.6,2.85,5.5,3,60,(1,.88,.70));return dict(zc=1.55,key=.14)
SPC=['#b5680e','#741a0e','#5c3812','#ad8420','#4c5420','#852c10','#bfa678','#3c1d0e','#9a4410','#575c2a','#33110d','#cdbb90']
def spices():
    walls();shelf3(-3.4,3.4,(1.18,1.62,2.06),y=5.0,dp=.34)
    for z in(1.18,1.62,2.06):
        x=-3.25
        while x<3.25:
            r=rr(.075,.11);h=rr(.24,.34);c=pick(SPC);cyl(x,5.15,z,z+h,r,col('#cfd8d4',.12),18);cyl(x,5.15,z+.01,z+h*.82,r*1.01,col(c,.7),18);cyl(x,5.15,z+h,z+h+.03,r*1.05,col('#7a5230',.6),18);x+=r*2.25
    for j,(y,z) in enumerate(((4.35,.52),(3.55,.24))):
        box(-3.35,3.35,y-.36,y+.40,0,z,tx('dark_wood',1.4,'#c89058',.7))
        for i in range(9):
            x=-3.0+i*.75
            if (i+j)%3==2:
                cyl(x,y,z,z+.16,.30,tx('dark_wood',.6,'#e8b070',.7),22,r1=.33);lathe([(.31,z+.15),(.2,z+.24),(.004,z+.34)],x,y,0,col(SPC[(i*5+j*3)%12],.95),24)
            else:lathe([(0,z),(.27,z),(.31,z+.30),(.33,z+.31),(.30,z+.30),(.0,z+.28)],x,y,0,col('#80602f',.95),24);lathe([(.29,z+.28),(.18,z+.42),(.004,z+.56)],x,y,0,col(SPC[(i*7+j*5)%12],.95),24)
    for i in range(6):sack(-3.0+i*1.2+(.1 if i%2 else 0),2.55+(i%2)*.12,.30,.50,SPC[(i*5+2)%12])
    for i in range(8):     # つるした とうがらし・にんにく・乾いた草
        x=-3.1+i*.88
        for k in range(26):a=k*2.4;z=2.62-k*.032;r=.055+.02*math.sin(k);lathe([(0,-.03),(.016,-.01),(.018,.015),(0,.04)],x+math.cos(a)*r,2.1+math.sin(a)*r,z,col(['#a81e14','#8a1610','#e8dcc0','#6a7a3a'][(i*3)%4],.45),7)
    for x in(-2.2,0,2.2):lamp(x,3.2,2.08,1.2,'#ffb04a',10,k=0)
    st('wicker_basket_01',-.4,2.05,h=.34)
    layer('F')
    for i,x in enumerate((-3.0,-2.35,-1.72,1.62,2.28,2.95)):sack(x,1.62+(i%2)*.08,.29,.46+.05*(i%3),SPC[(i*3+1)%12],'F')
    layer('R');daylight(95);area(0,2.6,2.85,6,3,85,(1,.90,.74));return dict(zc=1.55,key=.155)
def teahouse():
    walls('floor_tiles_06','#b88a62');rugf(-1.7,2.9,2.0,3.0,0);rugf(1.7,2.9,2.0,3.0,1);rugf(0,3.0,1.35,2.6,5,z=.018)
    w=tx('dark_wood',1.4,'#d89a60',.55);box(-3.5,3.5,4.62,5.38,0,.36,w)      # 奥の長いす
    for i in range(7):plane([(-3.45+i*.98,4.62,.37+.04),(-2.5+i*.98,4.62,.41),(-2.5+i*.98,5.2,.41),(-3.45+i*.98,5.2,.41)],rugp(i%6),((0,.2),(1,.2),(1,.8),(0,.8)));cush(-3.0+i*.98,5.16,.40,.56,i,0,-.18)
    for s in(-1,1):
        box(s*3.52,s*2.84,1.5,4.5,0,.36,w)
        for k in range(3):cush(s*3.32,2.0+k*.95,.38,.55,k+1,-s*PI/2,-.18)
    for x,y in((-1.65,3.5),(1.65,3.5),(-1.6,2.2),(1.6,2.25)):
        lathe([(0,0),(.20,0),(.10,.16),(.12,.30),(0,.30)],x,y,0,w,8);cyl(x,y,.30,.33,.40,w,28);tray(x,y,.33,.36,cups=6)
    for i,x in enumerate((-2.55,-.85,.85,2.55)):rugw(x,2.72,1.05,(i+2)%6,h=1.25)
    for x,y,k,c in((-2.3,3.9,1,'#ff9a3c'),(-.8,2.6,0,'#ffb545'),(.8,3.5,1,'#ff6a2a'),(2.3,2.7,0,'#ffa03c'),(0,4.3,1,'#2aa0c8')):lamp(x,y,rr(1.98,2.15),1.5,c,9,k=k)
    pot(2.95,4.35,.0,.9,'#a8522e',k=0)
    layer('F')
    for x in(-2.55,2.6):
        lathe([(0,0),(.20,0),(.10,.16),(.12,.32),(0,.32)],x,1.62,0,w,8,'F');cyl(x,1.62,.32,.35,.38,w,28,l='F');tray(x,1.62,.35,.33,'F')
        for a in(-.62,.62):lathe([(0,0),(.20,0),(.235,.10),(.235,.24),(.20,.33),(0,.35)],x+a,1.62,0,col(pick(['#7f1d1a','#9a4a1e','#23504a']),.9),22,'F')
    layer('R');daylight(60);area(0,2.6,2.85,5.5,3,48,(1,.82,.60));return dict(zc=1.5,key=.13)
ROOM=[potsLamps,carpets,spices,teahouse]
if __name__=='__main__':
    import time
    ids=[int(i) for i in sys.argv[1].split(',')];out=sys.argv[2];PX=int(sys.argv[3]) if len(sys.argv)>3 else 512;SP=int(sys.argv[4]) if len(sys.argv)>4 else 24;TH=int(sys.argv[5]) if len(sys.argv)>5 else 4
    for i in ids:
        t=time.time();reset(31+i*7);k=ROOM[i]();t1=time.time();shoot(f'{out}/r{i:02d}',PX,SP,k['zc'],k['key'],TH);json.dump(k,open(f'{out}/r{i:02d}.json','w'));print('部屋',i,'作る',round(t1-t,1),'撮る',round(time.time()-t1,1),'秒',flush=True)
