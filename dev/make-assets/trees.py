# 木の骨組みと、葉のついた枝先（札）の置き場所を計算する。 python3 -I trees.py <出力.json> [木の番号…]
# 木の番号： 0 ケヤキ 1 クスノキ 2 カツラ 3 杉 4 庭の松 5 はざ木 6 プラタナス 7 桜
import sys,json,numpy as np
from scipy.spatial import cKDTree
nz=lambda a:a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9)

def grow(trunk,att,di,dk,D,trop,rs,maxn=900,wob=.12):
    """空間充填で枝をのばす（光のある所＝点に向かって育つ）"""
    P=[np.array(p,float) for p in trunk];par=[-1]+list(range(len(trunk)-1));A=att.copy()
    for it in range(400):
        if len(A)==0 or len(P)>maxn:break
        d,i=cKDTree(np.array(P)).query(A);ok=d<di
        if not ok.any():break
        S={}
        for j,k in zip(i[ok],np.where(ok)[0]):S.setdefault(j,[]).append(k)
        add=0
        for j,ks in S.items():
            v=nz(A[ks]-P[j]).sum(0);v=nz(v)+np.array(trop)+rs.normal(0,wob,3)
            if par[j]>=0:v=v+.55*nz(P[j]-P[par[j]])
            q=P[j]+D*nz(v)
            if cKDTree(np.array(P)).query(q)[0]<D*.45:continue
            P.append(q);par.append(int(j));add+=1
        if not add:break
        d,_=cKDTree(np.array(P)).query(A);A=A[d>dk]
    return np.array(P),np.array(par)

def radii(P,par,r0,rb,e=2.35):
    n=len(P);R=np.zeros(n);S=np.zeros(n)
    for i in range(n-1,-1,-1):
        R[i]=max(S[i],r0**e)**(1/e)
        if par[i]>=0:S[par[i]]+=R[i]**e
    k=rb/R[0]
    return np.maximum(R*k,.006)

def lines(P,par,R,rmin):
    ch=[[] for _ in P]
    for i,p in enumerate(par):
        if p>=0:ch[p].append(i)
    out=[];st=[(0,None)]
    while st:
        i,pp=st.pop();L=[] if pp is None else [pp];
        if R[i]<rmin and pp is not None:continue
        while True:
            L.append(i)
            c=sorted(ch[i],key=lambda j:-R[j])
            if not c:break
            for j in c[1:]:st.append((j,i))
            if R[c[0]]<rmin*.62:break
            i=c[0]
        if len(L)>1:out.append(L)
    return out

def simp(p,r,tol):
    """曲がりの小さい点をはぶく"""
    k=[0,len(p)-1]
    def rec(a,b):
        if b-a<2:return
        ab=p[b]-p[a];t=np.clip(((p[a+1:b]-p[a])@ab)/max(ab@ab,1e-9),0,1);d=np.linalg.norm(p[a+1:b]-p[a]-t[:,None]*ab,axis=1)+np.abs(r[a+1:b]-(r[a]+(r[b]-r[a])*t))*1.5;i=d.argmax()
        if d[i]>tol:k.append(a+1+i);rec(a,a+1+i);rec(a+1+i,b)
    rec(0,len(p)-1);return sorted(set(k))

def crown(rs,n,lobes):
    """木の葉の外形（いくつかのふくらみの集まり）の中に点をまく。外がわを多めに"""
    w=np.array([l[3]*l[4]*l[5] for l in lobes]);o=[]
    for k in rs.choice(len(lobes),n,p=w/w.sum()):
        l=lobes[k];d=nz(rs.normal(size=3));r=rs.uniform(.12,1)**(1/2.6);o.append(np.array(l[:3])+d*r*np.array(l[3:6]))
    return np.array(o)

def cards(P,par,R,rs,n,L0,L1,cen,rad,tiles,up=.15,rt=.05,out=.55,flat=0.,pair=1,sp=.33,only=None,asp=1.):
    """細い枝に、葉の札を置く。まばらな所から順に選ぶ"""
    has=np.zeros(len(P),bool);has[par[par>=0]]=1;tip=~has
    c=np.where((R<rt)&(np.arange(len(P))>2))[0]
    if only is not None:c=c[only(P[c])]
    bd=nz(P-P[np.maximum(par,0)]);o=(P-cen)/rad;dep=np.linalg.norm(o,axis=1);out_=nz(o/rad)
    # 遠い点から順に（すき間が均一になる）。枝の先と外がわを優先
    sel=[];pt=P[c]+bd[c]*.12;w=(.55+.6*np.clip(dep[c],0,1.2)+.35*tip[c]);dmin=np.full(len(c),9.)
    j=int(np.argmax(w));
    for _ in range(min(n,len(c))):
        sel.append(j);dmin=np.minimum(dmin,np.linalg.norm((pt-pt[j])*np.array([1,1,1.]),axis=1));dmin[j]=-1;j=int(np.argmax(np.where(dmin<0,-1,dmin)*w))
        if dmin[j]<=0:break
    C=[]
    for s in sel:
        i=c[s];O=out_[i]
        for q in range(pair):
            t=nz(np.cross(O,nz(rs.normal(size=3))));t[1]=t[1]*.8+up
            d=nz(bd[i]*.55+O*out*(1. if q else .55)+nz(t)*(.75 if q==0 else .45)+np.array([0,up,0]))
            if flat:d=nz(d*np.array([1,1-flat,1])+np.array([0,.05*flat,0]))
            # 札の面は、なるべく外を向く（正面から葉が見える）
            nn=nz(O*(1 if q==0 else .2)+rs.normal(0,.42 if q==0 else .8,3)+(np.array([0,1.6,0])*flat));nn=nz(nn-d*(nn@d))
            if not np.isfinite(nn).all() or np.linalg.norm(nn)<.5:nn=nz(np.cross(d,[.3,.2,.9]))
            sd=np.cross(d,nn);l=rs.uniform(L0,L1)*(1.08-.16*min(1,dep[i]));C.append([P[i]-d*l*(.10 if q==0 else .16),d*l,sd*l*asp*(1 if rs.random()<.5 else -1),nn,rs.choice(tiles)])
    return C

def shade(C,cen,rad,k=.62,floor=.2):
    """葉のこみぐあいから、空の光がどれだけ届くかを計算（札のつけ根と先）"""
    M=np.array([c[0]+c[1]*.5 for c in C]);ar=np.array([np.linalg.norm(c[1])*np.linalg.norm(c[2]) for c in C])*.36
    u=[];n=40
    for i in range(n):
        y=(i+.5)/n;a=i*2.39996;r=np.sqrt(1-y*y);u.append([np.cos(a)*r,y,np.sin(a)*r])
    u=np.array(u);sg=.42;w=.35+.65*u[:,1];w/=w.sum()
    def vis(p):
        t=np.arange(.25,6.5,.3);q=p+u[:,None]*t[:,None];d2=((q[:,:,None]-M)**2).sum(-1);rho=(np.exp(-d2/(2*sg*sg))*ar).sum(-1)/((2*np.pi)**1.5*sg**3);return (np.exp(-k*rho.sum(1)*.3)*w).sum()
    r=[]
    for c in C:
        a=vis(c[0]+c[1]*.08);b=vis(c[0]+c[1]*.92);r.append((max(floor,a),max(floor,b)))
    r=np.array(r);hi=np.percentile(r,98);return np.clip(floor+(r-floor)/(hi-floor)*(1-floor),floor,1)

def finish(kd,P,par,R,C,cen,rad,rmin,tol,maxl,bark,ky=.35,floor=.2,k=.62):
    ls=lines(P,par,R,rmin);ls.sort(key=lambda l:-(R[l[min(1,len(l)-1)]]*sum(np.linalg.norm(P[a]-P[b]) for a,b in zip(l,l[1:]))));ls=ls[:maxl];B=[]
    for l in ls:
        p=P[l].copy();r=R[l].copy()
        if l[0]!=0:r[0]=min(r[0],r[1]*1.25)
        r[-1]*=.6;ks=simp(p,r,tol if l[0]==0 else tol*1.7);B.append([[round(float(x)*100) for x in p[i]]+[max(4,round(float(r[i])*1000))] for i in ks])
        if l[0]==0:                  # 幹の根もとを少し広げる
            b=B[-1];r1=b[0][3];b[0][3]=round(r1*1.55);b.insert(1,[round(float(np.interp(.32,p[:,1][:4],p[:,j][:4]))*100) if j!=1 else 32 for j in range(3)]+[round(r1*1.06)])
    ao=shade(C,cen,rad,k,floor);D=[]
    for c,a in zip(C,ao):D.append([*(round(float(x)*100) for x in c[0]),*(round(float(x)*100) for x in c[1]),*(round(float(x)*100) for x in c[2]),int(c[4]),round(float(a[0])*100),round(float(a[1])*100)])
    tr=sum((len(b)-1)*2*(7 if b[0][3]>120 else 5 if b[0][3]>42 else 3) for b in B)+len(D)*2
    top=max((c[0]+c[1])[1] for c in C);wd=max(np.hypot(*(c[0]+c[1]*.8)[[0,2]]) for c in C)
    print(kd,'枝',len(B),'節',sum(len(b) for b in B),'札',len(D),'三角',tr,'高さ',round(float(top),1),'はば',round(float(wd),2),'影',np.percentile(ao,[5,50,95]).round(2))
    return dict(b=B,c=D,o=[round(float(x)*100) for x in [*cen,*rad]],k=bark)

def tline(rs,h,n,amp,lean=(0,0)):
    """少しだけゆれる幹"""
    a=rs.uniform(0,6.28,4);t=np.linspace(0,1,n);x=lean[0]*t+amp*(np.sin(t*3.1+a[0])-np.sin(a[0]))*t;z=lean[1]*t+amp*(np.sin(t*2.7+a[1])-np.sin(a[1]))*t;return np.stack([x,t*h-.12*(t==0),z],1)

FINE=[0,1,2,3,4,5];BIG=[6,7,8,9]
def zelkova():   # ケヤキ：ほうきを逆さにした形
    rs=np.random.default_rng(11);lob=[]
    for i in range(9):
        a=i*2.4+rs.uniform(-.3,.3);r=rs.uniform(1.15,1.75) if i<7 else rs.uniform(0,.6);y=rs.uniform(5.3,6.6) if i<7 else 7.2;lob.append((np.cos(a)*r,y,np.sin(a)*r,1.12,1.02,1.12))
    lob.append((0,4.9,0,1.5,1.1,1.5))
    P,p=grow(tline(rs,2.7,8,.05),crown(rs,1000,lob),2.4,.42,.3,(0,.34,0),rs);R=radii(P,p,.01,.165);cen=np.array([0,5.4,0]);rad=np.array([2.7,2.7,2.7])
    return finish(0,P,p,R,cards(P,p,R,rs,88,1.12,1.55,cen,rad,FINE,up=.28,pair=2),cen,rad,.021,.05,19,0)
def camphor():   # クスノキ：もこもこしたドーム
    rs=np.random.default_rng(23);lob=[]
    for i in range(11):
        h=1-1.45*(i+.5)/11;a=i*2.4;r=np.sqrt(max(0,1-h*h));lob.append((np.cos(a)*r*1.75,4.9+h*1.75,np.sin(a)*r*1.75,rs.uniform(.85,1.2),rs.uniform(.7,.95),rs.uniform(.85,1.2)))
    P,p=grow(tline(rs,2.25,7,.07,(.06,-.05)),crown(rs,1000,lob),2.4,.42,.3,(0,.10,0),rs);R=radii(P,p,.01,.185);cen=np.array([0,4.8,0]);rad=np.array([2.7,2.5,2.7])
    return finish(1,P,p,R,cards(P,p,R,rs,90,1.1,1.52,cen,rad,FINE,up=.12,pair=2),cen,rad,.022,.05,19,2)
def katsura():   # カツラ：たまご形で、すらっと高い
    rs=np.random.default_rng(37);lob=[]
    for i in range(13):
        t=(i+.5)/13;a=i*2.4;w=np.sin(np.pi*min(1,t**.72*.93+.07))**.8;lob.append((np.cos(a)*w*1.15,3.1+t*4.9,np.sin(a)*w*1.15,.5+.6*w,.85,.5+.6*w))
    P,p=grow(tline(rs,5.6,14,.05),crown(rs,1000,lob),2.,.4,.3,(0,.30,0),rs);R=radii(P,p,.01,.145);cen=np.array([0,5.4,0]);rad=np.array([2.2,3.0,2.2])
    return finish(2,P,p,R,cards(P,p,R,rs,88,1.05,1.48,cen,rad,FINE,up=.25,pair=2),cen,rad,.019,.05,19,0)
def plane():   # プラタナス：太い枝が杯の形に開く
    rs=np.random.default_rng(5);lob=[]
    for i in range(8):
        a=i*np.pi/4+rs.uniform(-.25,.25);r=rs.uniform(1.35,1.85);lob.append((np.cos(a)*r,rs.uniform(4.7,6.4),np.sin(a)*r,rs.uniform(.95,1.2),rs.uniform(.9,1.15),rs.uniform(.95,1.2)))
    lob+=[(0,6.7,0,1.35,1.0,1.35),(.2,5.2,-.1,1.2,.9,1.2)]
    P,p=grow(tline(rs,2.75,8,.05),crown(rs,900,lob),2.5,.48,.32,(0,.18,0),rs);R=radii(P,p,.012,.2,2.1);cen=np.array([0,5.4,0]);rad=np.array([2.85,2.35,2.85])
    return finish(6,P,p,R,cards(P,p,R,rs,92,1.2,1.62,cen,rad,BIG,up=.10,pair=2),cen,rad,.024,.055,19,1)
def sakura():   # 桜：低い所から横に広がる
    rs=np.random.default_rng(71);lob=[]
    for i in range(11):
        a=i*2.4;r=rs.uniform(1.2,2.1) if i<9 else .4;lob.append((np.cos(a)*r,rs.uniform(3.3,4.7) if i<9 else 5.1,np.sin(a)*r,rs.uniform(.95,1.25),rs.uniform(.55,.8),rs.uniform(.95,1.25)))
    P,p=grow(tline(rs,1.75,6,.10,(.14,.05)),crown(rs,1000,lob),2.4,.42,.3,(0,.06,0),rs);R=radii(P,p,.01,.18);cen=np.array([0,4.0,0]);rad=np.array([3.0,1.9,3.0])
    return finish(7,P,p,R,cards(P,p,R,rs,84,1.1,1.5,cen,rad,[14,15],up=.06,pair=2),cen,rad,.021,.05,20,2,floor=.34,k=.4)
def cedar():   # 杉：まっすぐな幹、上ほど細い
    rs=np.random.default_rng(3);H=12.2;P=[np.array([0,-.12,0])];par=[-1];R=[.21];tr=[0]
    for i in range(1,13):P.append(np.array([rs.normal(0,.015),H*i/12.4,rs.normal(0,.015)]));par.append(tr[-1]);R.append(.21*(1-i/12.6)**.85+.008);tr.append(i)
    C=[];n=72;cen=np.array([0,5.6,0]);rad=np.array([2.2,7.,2.2])
    for i in range(n):
        t=((i+.5)/n)**1.12;y=2.3+t*9.6;W=(1-t)**.86*2.0+.10;a=i*2.39996+rs.uniform(-.25,.25);o=np.array([np.cos(a),0,np.sin(a)]);
        for q in range(2):
            a2=a+(rs.uniform(.5,1.2)*(1 if i%2 else -1) if q else 0);o=np.array([np.cos(a2),0,np.sin(a2)]);l=(rs.uniform(1.15,1.5))*(1-.42*t);d=nz(o*(1 if q==0 else .85)+np.array([0,(-.10+.62*t) if q==0 else .42+.45*t,0]));b=np.array([0,y,0])+o*max(0,W-l*.82)*(1 if q==0 else .8);nn=nz(np.array([0,1,0])*(1.0 if q==0 else .35)+o*(.45 if q==0 else 1)+rs.normal(0,.22,3));nn=nz(nn-d*(nn@d));C.append([b,d*l,np.cross(d,nn)*l*.92*(1 if rs.random()<.5 else -1),nn,rs.choice([10,11])])
        if i%4==0 and y<9.5:k=len(P);j=max(0,min(12,int(y/H*12.4)));P.append(np.array([0,y-.15,0])+o*.04);par.append(j);R.append(.026);P.append(np.array([0,y-.05,0])+np.array([np.cos(a),0,np.sin(a)])*W*.62);par.append(k);R.append(.01)
    for j in range(3):a=j*2.1;d=nz(np.array([np.cos(a)*.16,1,np.sin(a)*.16]));nn=nz(np.cross(d,[np.cos(a+1),0,np.sin(a+1)]));C.append([np.array([0,11.25,0]),d*1.35,np.cross(d,nn)*.8,nn,10])
    return finish(3,np.array(P),np.array(par),np.array(R),C,cen,rad,.012,.03,16,3,k=.7)
def pine():   # 庭の松：曲がった幹と、段になった葉のかたまり
    rs=np.random.default_rng(9);P=[np.array([0,-.12,0])];par=[-1];R=[.15];
    T=[(.10,.45,.05),(.34,.95,.12),(.30,1.45,-.12),(-.06,1.9,-.20),(-.22,2.35,.05),(-.02,2.8,.18),(.10,3.2,.06)]
    for i,q in enumerate(T):P.append(np.array(q));par.append(i);R.append(.15*(1-(i+1)/9.5))
    C=[];cen=np.array([0,2.3,0]);rad=np.array([1.7,1.6,1.7]);pads=[]
    for i,(b,a,L,h,W) in enumerate([(2,.3,1.15,.10,.78),(3,2.9,1.2,.12,.80),(4,4.6,1.05,.12,.72),(4,1.5,1.0,.20,.66),(5,3.4,.95,.22,.66),(6,.4,.8,.2,.6),(6,5.2,.7,.25,.55),(7,2.2,.15,.42,.66)]):
        s=P[b];e=s+np.array([np.cos(a)*L,h,np.sin(a)*L]);m=(s+e)/2+np.array([0,-.06,0]);k=len(P);P.append(m);par.append(b);R.append(.042);P.append(e);par.append(k);R.append(.022);pads.append((e,W))
    for e,W in pads:
        for j in range(13):
            a=j*2.4+rs.uniform(-.3,.3);r=np.sqrt((j+.3)/13);o=np.array([np.cos(a),0,np.sin(a)]);l=rs.uniform(.54,.74);d=nz(o*(.25+r*.8)+np.array([0,1.0-.62*r,0]));nn=nz(rs.normal(0,.5,3)+o*.4+np.array([0,.5,0]));nn=nz(nn-d*(nn@d));C.append([e+o*r*W*.74+np.array([0,-.12+.05*(1-r),0]),d*l,np.cross(d,nn)*l*1.05*(1 if rs.random()<.5 else -1),nn,rs.choice([12,13])])
    return finish(4,np.array(P),np.array(par),np.array(R),C,cen,rad,.012,.02,20,3,k=.9,floor=.3)
def hazaki():   # はざ木：ひょろっと高く、葉は上のほうにかたまる
    rs=np.random.default_rng(41);lob=[]
    for i in range(10):
        t=(i+.5)/10;a=i*2.4;lob.append((np.cos(a)*.62*(1-.5*t),3.7+t*5.2,np.sin(a)*.62*(1-.5*t),.80-.32*t,.72,.80-.32*t))
    P,p=grow(tline(rs,8.6,22,.10),crown(rs,620,lob),1.3,.36,.27,(0,.35,0),rs);R=radii(P,p,.01,.13);cen=np.array([0,6.3,0]);rad=np.array([1.35,3.2,1.35])
    return finish(5,P,p,R,cards(P,p,R,rs,70,.9,1.22,cen,rad,FINE,up=.3,pair=2),cen,rad,.018,.045,14,0)
def bush():   # 植えこみ（半径1mの丸い低木。札だけ）
    rs=np.random.default_rng(13);C=[];n=26;cen=np.array([0,.1,0]);rad=np.array([1.,1.,1.])
    for i in range(n):
        h=(i+.5)/n;h=1-h*1.02;a=i*2.39996;r=np.sqrt(max(0,1-h*h));o=np.array([np.cos(a)*r,h,np.sin(a)*r]);t=nz(np.cross(o,rs.normal(size=3)));d=nz(o*.75+t*.6+np.array([0,.25,0]));nn=nz(o+rs.normal(0,.3,3));nn=nz(nn-d*(nn@d));l=rs.uniform(.78,1.0);C.append([o*np.array([.52,.62,.52])+np.array([0,.02,0])-d*.12,d*l,np.cross(d,nn)*l*(1 if rs.random()<.5 else -1),nn,rs.choice(FINE)])
    ao=shade(C,cen,rad,.5,.35);print('b 札',n,ao.min().round(2));return dict(b=[],c=[[*(round(float(x)*100) for x in c[0]),*(round(float(x)*100) for x in c[1]),*(round(float(x)*100) for x in c[2]),int(c[4]),round(float(a[0])*100),round(float(a[1])*100)] for c,a in zip(C,ao)],o=[0,10,0,100,100,100],k=0)
ALL=[zelkova,camphor,katsura,cedar,pine,hazaki,plane,sakura,bush]
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    w=[int(x) for x in sys.argv[2:]] or list(range(len(ALL)))
    with ProcessPoolExecutor(4) as ex:r=list(ex.map(call,w)) if 0 else [f.result() for f in [ex.submit(ALL[i]) for i in w]]
    json.dump(r,open(sys.argv[1],'w'),separators=(',',':'));import os;print('大きさ',os.path.getsize(sys.argv[1]))
