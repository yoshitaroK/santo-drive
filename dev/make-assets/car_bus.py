# 2階建てバス（ロンドン風・架空）、観光・路線バス、上海風の路線バス
from carbox import *
from car_ktruck import PIC
def regsB(kind):
    dbl=kind=='bus'
    def regs(s):
        z=Zones(s);l=s.l;X=np.maximum;t=(1.22,2.12) if dbl else (1.28,2.42)
        z1=l-1.52;P=[(-l+.62,t[0]),(z1,t[0]),(z1,t[1]),(-l+.62,t[1])];n=7 if dbl else 7;st=(z1+l-.62)/n
        # 前のとびら（ガラスの折り戸）
        z.glassS('とびら',[(l-1.40,.40),(l-.30,.40),(l-.30,t[1]+.06),(l-1.40,t[1]+.06)],.05,0,[l-.85],.022,.022)
        if not dbl:z.glassS('中のとびら',[(-.75,.40),(.55,.40),(.55,t[1]+.06),(-.75,t[1]+.06)],.05,0,[-.10],.022,.022)
        z.glassS('横の窓',P,.05,0,[-l+.62+st*i for i in range(1,n)],.028)
        z.glassF('前の窓',z.fr,[(-1.10,t[0]-.10 if not dbl else 1.10),(1.10,t[0]-.10 if not dbl else 1.10),(1.08,t[1]+.02),(-1.08,t[1]+.02)],.09,0,.03,[0.])
        if dbl:
            z.glassS('上の窓',[(-l+.45,2.78),(l-.20,2.78),(l-.20,3.62),(-l+.45,3.62)],.06,1,[-l+.45+(2*l-.65)/8*i for i in range(1,8)],.028);z.glassF('上の前の窓',z.fr,[(-1.10,2.74),(1.10,2.74),(1.06,3.66),(-1.06,3.66)],.10,1,.03,[0.]);z.glassF('上の後ろの窓',z.re,[(-.95,2.80),(.95,2.80),(.92,3.55),(-.92,3.55)],.08,1)
            z.flat('行き先',z.fr,[(-.67,2.23),(.67,2.23),(.67,2.57),(-.67,2.57)],.05,GL,2.1)
        else:z.flat('行き先',z.fr,[(-.93,2.46),(.93,2.46),(.93,2.87),(-.93,2.87)],.06,GL,2.1)
        z.glassF('後ろの窓',z.re,[(-.92,1.42),(.92,1.42),(.90,t[1]-.04),(-.90,t[1]-.04)],.07,0)
        z.pic('前の灯火',z.fr,[(.72,.62),(1.10,.62),(1.10,.86),(.72,.86)],.05,'headW' if not dbl else 'headK',1,rim=(.012,BK,5));z.flat('下の口',z.fr,[(-.60,.42),(.60,.42),(.58,.60),(-.58,.60)],.03,BK,5)
        z.pic('後ろの灯火',z.re,[(.94,.72),(1.13,.72),(1.13,1.24),(.94,1.24)],.03,'tailV',2,rim=(.010,BK,5));z.flat('機械のふた',z.re,[(-.74,.62),(.74,.62),(.74,1.22),(-.74,1.22)],.03,BK,5);z.flat('上の赤',z.re,[(.90,s.p['H']-.42),(1.04,s.p['H']-.42),(1.04,s.p['H']-.36),(.90,s.p['H']-.36)],.02,(.45,.012,.008),6,.4)
        z.line('下の板',lambda q:X(z.side(q),q[:,2]-l+1.6),lambda q:q[:,1]-1.02,.006)
        for a in(-l+1.0,-1.9,-.95 if not dbl else -.6,.75,1.6):z.line('下の縦%d'%int(a*10+99),lambda q:X(z.side(q),q[:,1]-1.02),lambda q,a=a:q[:,2]-a,.005)
        if dbl:z.line('中の線',z.side,lambda q:q[:,1]-2.44,.012);z.add('屋根の白',lambda q:z.top(q)+.05,(.62,.62,.60),1)
        elif kind=='coach':
            z.add('色の帯1',lambda q:X(z.side(q),np.abs(q[:,1]-1.10)-.055),(.030,.110,.300),1);z.add('色の帯2',lambda q:X(z.side(q),np.abs(q[:,1]-.98)-.022),(.10,.42,.55),1)
        else:
            f=lambda q:np.where(q[:,2]<-2.0,X(-2.95+(q[:,1]-1.18)*1.05-q[:,2],q[:,2]*0-9)*-1,9);z.add('赤い所',lambda q:np.minimum(q[:,1]-1.14,q[:,2]+3.25-(q[:,1]-1.14)*.95),(.48,.030,.018),1);z.add('細い線',lambda q:np.minimum(q[:,1]-1.21,q[:,2]+3.12-(q[:,1]-1.14)*.95),(.62,.42,.06),1)
        return z.L
    return regs
def mk(kind):
    dbl=kind=='bus';L,H=(9.60,4.30) if dbl else (10.40,3.06);l=L/2
    fr=[(.2,l-.13),(.40,l-.045),(.80,l-.004),(1.15,l),(1.60,l-.030),(2.10,l-.075),(2.55,l-.120),(3.10,l-.19)] if not dbl else [(.2,l-.13),(.40,l-.045),(.80,l-.004),(1.15,l),(1.60,l-.010),(2.30,l-.030),(3.0,l-.075),(3.6,l-.150),(4.35,l-.33)]
    return Car(dict(kind=kind,L=L,W=2.50,H=H,R=.48,wf=l-2.30,wr=-l+2.55,arch=.06,flare=.004,fw=.06,well=.80,regs=regsB(kind),col=W1 if kind!='busc' else (.66,.65,.61),clad=.330,y0=.28,zm=l-.75,zn=-l+.5,
        plan=[(-l,1.215),(-l+.6,1.245),(l-.8,1.245),(l,1.215)],side=[(.2,-.03),(.36,-.008),(.6,0),(1.2,0),(H-.9,-.020),(H-.3,-.050),(H,-.085)],top=[(-l,H-.03),(-l+.8,H),(l-.8,H),(l,H-.02)],crown=.055,front=fr,rear=[(.2,-l+.10),(.45,-l+.02),(.9,-l),(2.0,-l+.012),(H,-l+.08)],
        fx=.240,rx=.11,fn=3.6,rn=4.0,rf=.12,rr=.10,rt=.17,cabin=[[1.24 if dbl else 1.30,2.36 if dbl else 2.72,1.17,-l+.7,l-1.7,5],[2.80,4.02,1.13,-l+.5,l-.6,5]]))
def bus():return mk('bus')
def coach():return mk('coach')
def busc():return mk('busc')
def parts(M,C,lite=0):
    from carparts import wiper,nplate,blob,decal
    l=C.l;dbl=C.p['H']>4;K=C.p['kind'];n=3 if lite else 8
    if dbl:decal(M,C,-.62,.62,2.28,2.52,'destL',5,nx=n)
    else:decal(M,C,-.86,.86,2.53,2.80,'destS' if K=='busc' else 'destT',5,nx=n)
    # 大きな鏡：腕と板
    F=lambda x,y,z:np.minimum(rbox(x,y,z,(1.40,1.98,l-.10),(.105,.20,.055),.05),rbox(x,y,z,(1.27,2.20,l-.14),(.12,.018,.018),.015))
    if lite:box(M,(1.40,1.98,l-.10),(.10,.19,.05),PL,5)
    else:blob(M,F,(1.12,1.74,l-.2),(1.54,2.26,l),.014,170,PL,5,0,[(lambda q:np.maximum(q[:,2]-(l-.150),rpoly([(1.31,1.80),(1.49,1.80),(1.49,2.16),(1.31,2.16)],.04)(q[:,0],q[:,1])),(.42,.45,.47),4,0)])
    if not dbl:
        H=C.p['H'];box(M,(0,H+.09,-1.2),(.72,.12,1.05),(.55,.56,.56),1,0,'xXYzZ')
    M.one=1
    for x in() if lite else(.10,-.98):wiper(M,C,(x,1.20,l+1),(x+.86,1.26,l+1),(0,0,-1),.018,.014,n=5)
    M.one=0;k='plateL' if dbl else 'plateW'
    nplate(M,-l-.004,1.31 if dbl else 1.33,k,.26 if dbl else .165,.055 if dbl else .0825);nplate(M,l+.006,.51,k,.26 if dbl else .165,.055 if dbl else .0825)
