# 車の小さい部品（鏡・取っ手・ワイパー・排気管など）。M に足す。mir=True で左右に作る
import numpy as np
from carlib import *
CR=(.60,.61,.63);BK=(.010,.010,.011);PL=(.018,.018,.02)
def surf(C,o,d):   # 面に当たった所と、その向き
    p,ok=cast(C.F,np.atleast_2d(np.array(o,float)),np.array(d,float),t1=2.6);n=nrm(grad(C.F,p));return p,n
def half(M,m0,mir):   # 左右に作る物は片側だけ残す（反対側は読むときに写る）
    return M
def blob(M,F,lo,hi,h,n,c,m,e=0.,regs=[]):   # 式の立体を1つ（x>0 の片側だけ）
    v,f=march(F,lo,hi,h);v=snap(F,v);v,f=simp(v,f,n);v=snap(F,v);f=tris(F,v,f);P,N=corner(F,v,f)
    for g,cc,mm,ee in regs:(A,An),(P,N)=split(P,N,g);M.add(A,An,cc,mm,ee)
    M.add(P,N,c,m,e)
LQ=[1.]   # 部品の細かさ（ほかの車は .4）
def mirrorp(M,C,z,y,body,s=1.,arm=.055):   # ドアの鏡
    p,_=surf(C,(1.4,y-.030,z),(-1,0,0));x0=p[0,0];c=np.array([x0+arm+.095*s,y+.035,z-.01]);H=(.098*s,.066*s,.052*s)
    F=lambda x,yy,zz:smin(rbox(x,yy,zz+.10*(x-c[0])*0,c,H,.046*s),np.maximum(np.sqrt((yy-(y-.012)-.22*(x-x0))**2*1.6+(zz-z)**2)-.022,np.maximum(x0-.03-x,x-c[0])),.018)
    blob(M,F,(x0-.04,y-.09,z-.09),(c[0]+H[0]+.02,y+.13,z+.08),.008,int(420*LQ[0]),body,1,0,[(lambda q:np.maximum(q[:,2]-(z-.01-H[2]+.006),rpoly([(-H[0]+.010,-H[1]+.010),(H[0]-.012,-H[1]+.010),(H[0]-.012,H[1]-.010),(-H[0]+.010,H[1]-.010)],.030*s)(q[:,0]-c[0],q[:,1]-c[1])),(.42,.45,.47),4,0),(lambda q:q[:,1]-(y-.012),PL,5,0)])
def handle(M,C,z,y,l=.085,c=CR,m=4):   # ドアの取っ手
    p,_=surf(C,(1.4,y,z),(-1,0,0));x=p[0,0];F=lambda X,Y,Z:np.maximum(rbox(X,Y,Z,(x+.014,y,z),(.013,.0125,l),.0115),-rbox(X,Y,Z,(x+.002,y,z),(.014,.03,l-.026),.008));blob(M,F,(x-.012,y-.02,z-l-.01),(x+.035,y+.02,z+l+.01),.004,int(220*LQ[0]),c,m)
def wiper(M,C,a,b,d,off=.010,w=.011,c=BK,n=9):   # 面にそったワイパー。a→b は (x,y,z) の出発点、d=面へ向かう向き
    P=np.linspace(a,b,n);q,ok=cast(C.F,P,np.array(d,float),t1=2.6);nn=nrm(grad(C.F,q));tube(M,q+nn*off,nn,w,.012,c,5,4)
def pipe(M,x,y,z,r=.028,l=.11,c=CR):   # 排気管
    P,N=lathe([(0,r-.004),(.0,r),(l,r)],14,'z',(x,y,z));M.add(P,N,c,4);P,N=lathe([(.03,r-.005),(.0,r-.004)],14,'z',(x,y,z));N=-N;P=P[:,::-1];N=N[:,::-1];M.add(P,N,(.01,.01,.01),5);P,N=lathe([(.03,0.0001),(.03,r-.005)],14,'z',(x,y,z));N[:]=(0,0,-1);f=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0])[:,2]>0;P[f]=P[f][:,::-1];M.add(P,N,(.004,.004,.004),3)
def disc(M,C,x,y,r,d,c,m,off=.006,dome=.004,n=20,e=0.):   # 丸い紋章
    a=np.linspace(0,2*np.pi,n+1);z=-9 if d>0 else 9
    p0,n0=surf(C,(x,y,3*-d),(0,0,d));p0=p0[0];n0=n0[0];t=nrm(np.cross(n0,[0,1,0])[None])[0];b=np.cross(t,n0)
    R=[p0+n0*(off+dome*(1-k*k))+(np.cos(a)[:,None]*t+np.sin(a)[:,None]*b)*r*k for k in(.55,1.)];nn=lambda k:nrm(n0+(np.cos(a)[:,None]*t+np.sin(a)[:,None]*b)*k*.5)
    P=np.stack([np.tile(p0+n0*(off+dome),(n,1)),R[0][:-1],R[0][1:]],1);N=np.stack([np.tile(n0,(n,1)),nn(.55)[:-1],nn(.55)[1:]],1);f=(np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0])@n0)<0;P[f]=P[f][:,::-1];N[f]=N[f][:,::-1];M.add(P,N,c,m,e);strip(M,R[0],R[1],nn(.8),c,m,e);strip(M,R[1],R[1]-n0*(off+dome),nn(1.)*1.-n0*.6,c,m,e)
def nplate(M,z,y,pic,w=.165,h=.0825):   # 番号札。z<0 は後ろ
    from lamppack import NAMES
    d=1 if z>0 else -1;P=np.array([[-w*d,y-h,z],[w*d,y-h,z],[w*d,y+h,z],[-w*d,y+h,z]]);U=np.array([[0,0],[1,0],[1,1],[0,1]],float);t=[[0,1,2],[0,2,3]];M.one=1;M.add(P[t],np.tile([0,0,float(d)],(2,3,1)),(1,1,1),8,0.,U[t],NAMES.index(pic)+1);M.one=0
def decal(M,C,x0,x1,y0,y1,pic,ty,d=1,nx=8,ny=1,off=.008,c=(1,1,1)):   # 面にそって貼る、左右がちがう絵（文字など）。d=1 前 -1 後ろ
    from lamppack import NAMES
    u=np.linspace(0,1,nx+1);v=np.linspace(0,1,ny+1);X=(x0+(x1-x0)*u) if d>0 else (x1+(x0-x1)*u);G=np.array([[(x,y0+(y1-y0)*w,9.*d) for x in X] for w in v]);q,ok=cast(C.F,G.reshape(-1,3),np.array([0,0,-float(d)]),t1=9.);n=nrm(grad(C.F,q));q=(q+n*off).reshape(ny+1,nx+1,3);n=n.reshape(ny+1,nx+1,3);P=[];N=[];U=[]
    for j in range(ny):
        for i in range(nx):
            for t in((0,0),(0,1),(1,1)),((0,0),(1,1),(1,0)):P.append([q[j+a,i+b] for a,b in t]);N.append([n[j+a,i+b] for a,b in t]);U.append([(u[i+b],v[j+a]) for a,b in t])
    M.one=1;M.add(np.array(P),np.array(N),c,8,float(ty),np.array(U),NAMES.index(pic)+1);M.one=0
def half_only(M,i0):   # i0 番目から後の部品のうち、x<0 の側を捨てる（左右が同じ部品）
    for k in range(i0,len(M.P)):
        if M.S[k][0]:continue
        (_,_),(P,N)=split(M.P[k],M.N[k],lambda q:q[:,0]);n=len(P);M.C[k]=np.tile(M.C[k][0],(n,1));M.M[k]=np.full(n,M.M[k][0]);M.E[k]=np.full(n,M.E[k][0]);M.P[k]=P;M.N[k]=N;M.U[k]=np.zeros((n,3,2));M.T[k]=np.full(n,M.T[k][0]);M.S[k]=np.full(n,M.S[k][0])
