# 車の形を「計算式の曲面」で作る道具。面の式 F(x,y,z)=0 を細かい格子で形にし、三角形をへらす
# 座標： z=前、y=上、x=左（右ハンドルの席は x<0）。長さはm
import numpy as np
from scipy.interpolate import CubicSpline,PchipInterpolator
from skimage import measure
import fast_simplification as fs
f4=np.float32
def cs(*p,k=0):
    z=np.array([q[0] for q in p],float);v=np.array([q[1] for q in p],float);s=PchipInterpolator(z,v) if k else CubicSpline(z,v,bc_type='natural');lo,hi=z[0],z[-1]
    return lambda q:s(np.clip(q,lo,hi)).astype(f4)
def ss(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def smax(a,b,r):
    if np.isscalar(r) and r<=0:return np.maximum(a,b)
    return np.minimum(np.maximum(a,b),-r)+np.sqrt(np.maximum(a+r,0)**2+np.maximum(b+r,0)**2)
def smin(a,b,r):return -smax(-a,-b,r)
def gs(x,s):return np.exp(-(x/s)**2)
def ln(*a):return np.sqrt(sum(q*q for q in a))
def rbox(x,y,z,c,h,r):   # 角の丸い箱
    d=[np.abs(q-o)-(k-r) for q,o,k in zip((x,y,z),c,h)];return np.sqrt(sum(np.maximum(q,0)**2 for q in d))+np.minimum(np.maximum(np.maximum(d[0],d[1]),d[2]),0)-r
def poly2(u,v,P):   # 多角形までの距離（中がマイナス）
    P=np.asarray(P,f4);n=len(P);d=None;s=None
    for i in range(n):
        a,b=P[i],P[(i+1)%n];e=b-a;w0,w1=u-a[0],v-a[1];t=np.clip((w0*e[0]+w1*e[1])/(e@e),0,1);q=(w0-e[0]*t)**2+(w1-e[1]*t)**2;d=q if d is None else np.minimum(d,q)
        c1=v>=a[1];c2=v<b[1];c3=e[0]*w1>e[1]*w0;f=np.where((c1&c2&c3)|(~c1&~c2&~c3),-1,1).astype(f4);s=f if s is None else s*f
    return np.sqrt(d)*s
def rpoly(P,r):   # 角の丸い多角形
    P=np.asarray(P,float);c=P.mean(0);n=len(P);Q=[]
    A=0.5*sum(P[i][0]*P[(i+1)%n][1]-P[(i+1)%n][0]*P[i][1] for i in range(n));sg=1 if A>0 else -1
    N=[];
    for i in range(n):e=P[(i+1)%n]-P[i];e/=np.hypot(*e);N.append(np.array([-e[1],e[0]])*sg)
    for i in range(n):   # 内側へ r だけ寄せた角
        n0,n1=N[i-1],N[i];M=np.array([n0,n1]);b=np.array([n0@P[i]+r,n1@P[i]+r]);Q.append(np.linalg.solve(M,b))
    return lambda u,v:poly2(u,v,Q)-r
def grad(F,p,e=1.5e-3):
    p=p.astype(np.float64);g=np.zeros_like(p)
    for i in range(3):
        d=np.zeros(3);d[i]=e;a=p+d;b=p-d;g[:,i]=F(a[:,0],a[:,1],a[:,2])-F(b[:,0],b[:,1],b[:,2])
    return g/(2*e)
def nrm(v):return v/np.maximum(np.linalg.norm(v,axis=1,keepdims=True),1e-9)
def march(F,lo,hi,h,lev=0.,chunk=96):
    ax=[np.arange(l,u+h*.5,h,dtype=f4) for l,u in zip(lo,hi)];x,y,z=ax[0][:,None,None],ax[1][None,:,None],ax[2][None,None,:]
    G=np.empty((len(ax[0]),len(ax[1]),len(ax[2])),f4)
    for i in range(0,len(ax[2]),chunk):G[:,:,i:i+chunk]=F(x,y,z[:,:,i:i+chunk])
    if G.min()>=lev or G.max()<=lev:return np.zeros((0,3)),np.zeros((0,3),int)
    v,f,_,_=measure.marching_cubes(G,lev);v=v*h+np.array(lo);return v,f[:,::-1]
def snap(F,v,lev=0.,it=2,mx=.004):   # 頂点を面の上にのせ直す
    for _ in range(it):
        g=grad(F,v);d=(F(*v.T)-lev)/np.maximum((g*g).sum(1),.05);s=g*d[:,None];l=np.linalg.norm(s,axis=1,keepdims=True);v=v-s*np.minimum(1,mx/np.maximum(l,1e-9))
    return v
def tris(F,v,f,out=None):   # 向きを外向きにそろえる
    a,b,c=v[f[:,0]],v[f[:,1]],v[f[:,2]];n=np.cross(b-a,c-a);m=(a+b+c)/3;g=grad(F,m)
    if (n*g).sum(1).mean()<0:f=f[:,::-1]
    return f
def simp(v,f,n):
    if len(f)<=n:return v,f
    v2,f2=fs.simplify(v.astype(f4),f.astype(np.int32),target_count=int(n),agg=3.);return v2.astype(float),f2.astype(int)
class Mesh:   # V:点 F:三角 N:三角の角ごとの向き C:三角ごとの色 M:材質 E:光
    def __init__(s):s.P=[];s.N=[];s.C=[];s.M=[];s.E=[];s.U=[];s.T=[];s.S=[];s.one=0
    def add(s,P,N,c,m,e=0.,U=None,t=0):   # P,N=(n,3,3)。U=絵の中の場所（0..1） t=絵の番号（0=絵なし）
        n=len(P)
        if not n:return
        s.P.append(np.asarray(P,float));s.N.append(np.asarray(N,float));s.C.append(np.broadcast_to(np.asarray(c,float),(n,3)).copy() if np.ndim(c)<2 else np.asarray(c));s.M.append(np.full(n,float(m)) if np.ndim(m)<1 else m);s.E.append(np.full(n,float(e)) if np.ndim(e)<1 else e);s.U.append(np.zeros((n,3,2)) if U is None else np.clip(np.asarray(U,float),0,1));s.T.append(np.full(n,float(t)));s.S.append(np.full(n,s.one))
    def cat(s):return [np.concatenate(q) for q in(s.P,s.N,s.C,s.M,s.E)]
    def n(s):return sum(len(q) for q in s.P)
def halve(F,P,N,fl):   # 印のついた辺を半分に分ける（となりの三角も同じ所で分けるので、割れ目ができない）
    J=[1,2,0];Q=P[:,J]
    K=np.round(np.stack([P,Q],2).reshape(-1,2,3)*2e4).astype(np.int64);sw=(K[:,0]*np.array([1,1<<20,1<<40])).sum(1)>(K[:,1]*np.array([1,1<<20,1<<40])).sum(1);K[sw]=K[sw][:,::-1];_,inv=np.unique(K.reshape(-1,6),axis=0,return_inverse=True);inv=inv.reshape(-1);any_=np.zeros(inv.max()+1,bool);any_[inv[fl.reshape(-1)]]=True;fl=any_[inv].reshape(-1,3);k=fl.sum(1)
    m=(P+P[:,J])/2;q=m[fl];gr=grad(F,q);dd=F(*q.T)/np.maximum((gr*gr).sum(1),.05);st=gr*dd[:,None];l=np.linalg.norm(st,axis=1,keepdims=True);m[fl]=q-st*np.minimum(1,.006/np.maximum(l,1e-9))
    n=nrm((N+N[:,J]).reshape(-1,3)).reshape(-1,3,3);gn=nrm(gr);ok=(n[fl]*gn).sum(1)>.90;t=n[fl];t[ok]=gn[ok];n[fl]=t;OP=[P[k==0]];ON=[N[k==0]];r3=np.arange(3)
    def rot(i,s):ix=(s[:,None]+r3)%3;r=np.arange(len(i))[:,None];return [x[i][r,ix] for x in(P,N,m,n)]
    i=np.where(k==3)[0]
    if len(i):
        p,w,mm,nn=P[i],N[i],m[i],n[i]
        for t in(0,1,2):OP.append(np.stack([p[:,t],mm[:,t],mm[:,t-1]],1));ON.append(np.stack([w[:,t],nn[:,t],nn[:,t-1]],1))
        OP.append(mm.copy());ON.append(nn.copy())
    i=np.where(k==1)[0]
    if len(i):p,w,mm,nn=rot(i,fl[i].argmax(1));OP+=[np.stack([p[:,0],mm[:,0],p[:,2]],1),np.stack([mm[:,0],p[:,1],p[:,2]],1)];ON+=[np.stack([w[:,0],nn[:,0],w[:,2]],1),np.stack([nn[:,0],w[:,1],w[:,2]],1)]
    i=np.where(k==2)[0]
    if len(i):p,w,mm,nn=rot(i,((~fl[i]).argmax(1)+1)%3);OP+=[np.stack([p[:,0],mm[:,0],mm[:,1]],1),np.stack([mm[:,0],p[:,1],mm[:,1]],1),np.stack([p[:,0],mm[:,1],p[:,2]],1)];ON+=[np.stack([w[:,0],nn[:,0],nn[:,1]],1),np.stack([nn[:,0],w[:,1],nn[:,1]],1),np.stack([w[:,0],nn[:,1],w[:,2]],1)]
    P,N=np.concatenate(OP),np.concatenate(ON)
    return P,N
def refine(F,P,N,g,tol,it=6,hm=.010):   # 式 g=0 の線が、まっすぐな辺では表せない所だけ、三角形を細かくする（となりと割れ目ができないように、辺ごとに決める）
    J=[1,2,0]
    for _ in range(it):
        nt=len(P);d=g(P.reshape(-1,3)).reshape(-1,3);b=d[:,J];Q=P[:,J];L=np.linalg.norm(P-Q,axis=2);x=d*b<0;t=np.where(x,d/np.where(x,d-b,1),.5);X=P+(Q-P)*t[...,None];near=(np.minimum(np.abs(d),np.abs(b))<L)&(L>hm);e=np.full(d.shape,0.);e[near]=g(X[near]);fl=near&np.where(x,np.abs(e)>tol,e*d<-tol*np.abs(d))
        two=(x.sum(1)==2)   # 線が三角形を横切る所の、まん中のずれ
        i=np.where(two)[0]
        if len(i):
            o=(~x[i]).argmax(1);r=np.arange(len(i));m=(X[i][r,(o+1)%3]+X[i][r,(o+2)%3])/2;bad=np.abs(g(m))>tol;k=L[i].argmax(1);w=bad&(L[i][r,k]>hm);fl[i[w],k[w]]=True
        if not fl.any():break
        P,N=halve(F,P,N,fl)
    return P,N
def bend(F,P,N,tol,hm=.022,it=4,box=None):   # 面のまるみから tol より離れる辺を細かくする（ふちのガタガタを防ぐ）
    J=[1,2,0]
    for _ in range(it):
        Q=P[:,J];L=np.linalg.norm(P-Q,axis=2);m=(P+Q)/2;q=m.reshape(-1,3);gr=grad(F,q);dd=(F(*q.T)/np.maximum(np.linalg.norm(gr,axis=1),.25)).reshape(-1,3);fl=(np.abs(dd)>tol)&(L>hm)&(np.abs(dd)<.03)
        if box is not None:fl&=box(q).reshape(-1,3)
        if not fl.any():break
        P,N=halve(F,P,N,fl)
    return P,N
def corner(F,v,f,e=1.2e-3,k=.22):   # 角ごとの向き。角から三角の内側へ少し入った所で面の向きを測る（とがった所がにじまない）
    P=v[f];c=P.mean(1,keepdims=True);d=c-P;l=np.linalg.norm(d,axis=2,keepdims=True);Q=P+d*np.minimum(k,.02/np.maximum(l,1e-6));q=Q.reshape(-1,3);n=nrm(grad(F,q,e)).reshape(-1,3,3)
    fn=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);fn/=np.maximum(np.linalg.norm(fn,axis=1,keepdims=True),1e-12)
    bad=(n*fn[:,None,:]).sum(2)<.35;n=np.where(bad[...,None],np.broadcast_to(fn[:,None,:],n.shape),n);return P,n
def mirror(P,N):   # 左右の反対側も作る
    Q=P[:,::-1].copy();Q[:,:,0]*=-1;R=N[:,::-1].copy();R[:,:,0]*=-1;return np.concatenate([P,Q]),np.concatenate([N,R])
def split(P,N,g):   # 式 g(p)=0 の線で三角形を切り分ける → (g<0の側),(g>=0の側)
    d=g(P.reshape(-1,3)).reshape(-1,3);d=np.where(np.abs(d)<1e-6,1e-6,d);s=d<0;k=s.sum(1);A=[[P[k==3],N[k==3]]];B=[[P[k==0],N[k==0]]]
    for kk,(X,Y) in((1,(A,B)),(2,(B,A))):   # 1点だけ別の側
        i=np.where(k==kk)[0]
        if not len(i):continue
        t=s[i] if kk==1 else ~s[i];o=t.argmax(1);r=np.arange(len(i));ix=(o[:,None]+np.arange(3))%3;p=P[i][r[:,None],ix];n=N[i][r[:,None],ix];q=d[i][r[:,None],ix];u=(q[:,0]/(q[:,0]-q[:,1]))[:,None];w=(q[:,0]/(q[:,0]-q[:,2]))[:,None]
        ab=p[:,0]+(p[:,1]-p[:,0])*u;ac=p[:,0]+(p[:,2]-p[:,0])*w;nb=nrm(n[:,0]+(n[:,1]-n[:,0])*u);nc=nrm(n[:,0]+(n[:,2]-n[:,0])*w)
        X.append([np.stack([p[:,0],ab,ac],1),np.stack([n[:,0],nb,nc],1)]);Y.append([np.stack([ab,p[:,1],p[:,2]],1),np.stack([nb,n[:,1],n[:,2]],1)]);Y.append([np.stack([ab,p[:,2],ac],1),np.stack([nb,n[:,2],nc],1)])
    J=lambda L:(np.concatenate([q[0] for q in L]),np.concatenate([q[1] for q in L]));return J(A),J(B)
def cast(F,o,d,lev=0.,t0=0.,t1=1.6,n=160):   # 点 o から向き d に進み、面 F=lev に当たる所
    o=np.asarray(o,float);d=np.broadcast_to(np.asarray(d,float),o.shape);T=np.linspace(t0,t1,n);a=np.full(len(o),t0);b=np.full(len(o),np.nan);pv=F(*(o+d*t0).T)-lev
    for t in T[1:]:
        q=F(*(o+d*t).T)-lev;h=np.isnan(b)&(pv>0)&(q<=0);b[h]=t;a=np.where(np.isnan(b),t,a);pv=q
    ok=~np.isnan(b);b=np.where(ok,b,t1)
    for _ in range(18):m=(a+b)/2;q=F(*(o+d*m[:,None]).T)-lev;a=np.where(q>0,m,a);b=np.where(q>0,b,m)
    return o+d*b[:,None],ok
def strip(M,A,B,n,c,m,e=0.,closed=False):   # 点の列 A と B の間を帯でつなぐ（n=向き。列ごと、または1列）
    k=len(A);i=np.arange(k if closed else k-1);j=(i+1)%k;nA=n if n.ndim==2 else np.broadcast_to(n,A.shape)
    P=np.concatenate([np.stack([A[i],B[i],B[j]],1),np.stack([A[i],B[j],A[j]],1)]);N=np.concatenate([np.stack([nA[i],nA[i],nA[j]],1),np.stack([nA[i],nA[j],nA[j]],1)])
    fn=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);fl=(fn*N.mean(1)).sum(1)<0;P[fl]=P[fl][:,::-1];N[fl]=N[fl][:,::-1];M.add(P,N,c,m,e)
def tube(M,C,nn,w,h,c,m,seg=5,e=0.,closed=False,ends=True):   # 線 C にそった、断面が半円の飾り（nn=面の向き、w=幅、h=高さ）
    C=np.asarray(C,float);k=len(C);T=np.gradient(C,axis=0) if not closed else np.roll(C,-1,0)-np.roll(C,1,0);T=nrm(T);S=nrm(np.cross(nn,T));a=np.linspace(0,np.pi,seg);R=[]
    for q in a:R.append((C+S*(np.cos(q)*w/2)+nn*(np.sin(q)*h),nrm(S*np.cos(q)/w*2+nn*np.sin(q)/h)))
    for q in range(seg-1):
        A,na=R[q];B,nb=R[q+1];i=np.arange(k if closed else k-1);j=(i+1)%k;P=np.concatenate([np.stack([A[i],B[i],B[j]],1),np.stack([A[i],B[j],A[j]],1)]);N=np.concatenate([np.stack([na[i],nb[i],nb[j]],1),np.stack([na[i],nb[j],na[j]],1)])
        fn=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);fl=(fn*N.mean(1)).sum(1)<0;P[fl]=P[fl][:,::-1];N[fl]=N[fl][:,::-1];M.add(P,N,c,m,e)
def lathe(pr,n=40,ax='x',o=(0,0,0),arc=None):   # 回転体。pr=[(軸方向,半径)…] → P,N（三角の角ごと）
    pr=np.asarray(pr,float);a=np.linspace(0,2*np.pi,n+1);t=np.gradient(pr,axis=0);P=[];N=[]
    for i in range(len(pr)-1):
        (u0,r0),(u1,r1)=pr[i],pr[i+1];du,dr=u1-u0,r1-r0;l=np.hypot(du,dr)
        if l<1e-9:continue
        nu,nr=-dr/l,du/l
        def nn(j):   # となりの面とのなす角が小さいときだけ、なめらかにつなぐ
            if j<0 or j>=len(pr)-1:return None
            d=pr[j+1]-pr[j];q=np.hypot(*d);return np.array([-d[1]/q,d[0]/q]) if q>1e-9 else None
        c=np.array([nu,nr]);b0,b1=nn(i-1),nn(i+1);n0=c if b0 is None or b0@c<.80 else (b0+c)/np.hypot(*(b0+c));n1=c if b1 is None or b1@c<.80 else (b1+c)/np.hypot(*(b1+c))
        ca,sa=np.cos(a),np.sin(a);p=lambda u,r,j:np.stack([np.full(len(j),u),r*sa[j],r*ca[j]],1);q=lambda w,j:np.stack([np.full(len(j),w[0]),w[1]*sa[j],w[1]*ca[j]],1);j=np.arange(n);k=j+1
        P+=[np.stack([p(u0,r0,j),p(u1,r1,j),p(u1,r1,k)],1),np.stack([p(u0,r0,j),p(u1,r1,k),p(u0,r0,k)],1)];N+=[np.stack([q(n0,j),q(n1,j),q(n1,k)],1),np.stack([q(n0,j),q(n1,k),q(n0,k)],1)]
    P=np.concatenate(P);N=np.concatenate(N);ar=np.linalg.norm(np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]),axis=1)>1e-10;P,N=P[ar],N[ar];fn=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);fl=(fn*N.mean(1)).sum(1)<0;P[fl]=P[fl][:,::-1];N[fl]=N[fl][:,::-1]
    if ax=='z':P=P[...,[1,2,0]];N=N[...,[1,2,0]]
    elif ax=='y':P=P[...,[2,0,1]];N=N[...,[2,0,1]]
    return P+np.asarray(o,float),N
def solid(M,F,lo,hi,h,n,c,m,e=0.,mir=True,smooth=3,post=None):   # 式の立体を形にして足す
    v,f=march(F,lo,hi,h)
    if not len(f):print('空っぽ',lo);return
    v=snap(F,v);v,f=simp(v,f,n)
    if mir:
        z=np.abs(v[:,0])<h*.8;v[z,0]=0
    v=snap(F,v,it=1);
    if mir:v[z,0]=0
    f=tris(F,v,f);P,N=corner(F,v,f);ar=np.linalg.norm(np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]),axis=1)>1e-9;P,N=P[ar],N[ar]
    if mir:k=~(np.abs(P[:,:,0]).max(1)<1e-5);P,N=mirror(P[k],N[k])
    if post:post(M,P,N)
    else:M.add(P,N,c,m,e)
