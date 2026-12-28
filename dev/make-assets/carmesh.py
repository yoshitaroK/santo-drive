# 式の車を三角形にして書き出す。片側だけ作り、反対側は読むときに写す
import sys,time,json,os,tempfile,subprocess,shutil,numpy as np
from carlib import *
from lamppack import NAMES as PIC
def soup(C,n,h=.0125):   # 車体の片側（x>=0）の三角形と、角ごとの向き
    p=C.p;lo=(-.02,C.y0-.05,-C.l-.06);hi=(p['W']/2+.12,p['H']+.06,C.l+.06);v,f=march(C.F,lo,hi,h);v=snap(C.F,v)
    q=v[f].mean(1);r=C.wheel(q[:,1],q[:,2]);bad=(r<C.Ra-.012)|(q[:,1]<C.y0+.004);f=f[~bad]   # タイヤの奥と床下は、あとで簡単な形にする
    u,f=np.unique(f,return_inverse=True);v=v[u];f=f.reshape(-1,3);v,f=simp(v,f,n);v=snap(C.F,v,it=2);f=tris(C.F,v,f);P,N=corner(C.F,v,f)
    k=(P[:,:,0].min(1)>-.05);(_,_),(P,N)=split(P[k],N[k],lambda q:q[:,0]);z=np.abs(P[:,:,0])<2e-6;P[z,0]=0;N[z,0]=0;N=N/np.maximum(np.linalg.norm(N,axis=2,keepdims=True),1e-9);return clean(P,N)
def clean(P,N):a=np.linalg.norm(np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]),axis=1)>2e-8;return P[a],N[a]
def cut(M,C,P,N,regs,body,tol=.0016):   # 場所の式で、順に切り分ける。o: pre=先に切る線, h=ふちの細かさ, uv=絵の場所
    st={}
    if tol:P,N=bend(C.F,P,N,tol,box=lambda q:(C.wheel(q[:,1],q[:,2])>C.Ra+.006)&(q[:,1]>C.y0+.03))
    for r in regs:
        n,g,c,m,e=r[:5];o=r[5] if len(r)>5 else {};h=o.get('h',.0018)
        if not len(P):break
        for w in o.get('pre',[]):   # 細い線や小さい部品は、近くの三角だけ先に切る
            near=np.min(g(P.reshape(-1,3)).reshape(-1,3),1)<.16;Q,Qn=refine(C.F,P[near],N[near],w,h);(A,An),(B,Bn)=split(Q,Qn,w);A,An=clean(A,An);B,Bn=clean(B,Bn);P=np.concatenate([P[~near],A,B]);N=np.concatenate([N[~near],An,Bn])
        if h and not o.get('pre'):P,N=refine(C.F,P,N,g,h)
        (A,An),(P,N)=split(P,N,g);A,An=clean(A,An);P,N=clean(P,N);st[n]=len(A)
        if len(A):M.add(A,An,c,m,e,o['uv'](A.reshape(-1,3)).reshape(-1,3,2) if 'uv' in o else None,PIC.index(o['pic'])+1 if 'pic' in o else 0)
    M.add(P,N,body,1,0);st['車体']=len(P);return st
def cutter():   # 面を減らす道具（C++）。はじめて使うときに作る
    e=os.environ.get('WORK','/tmp')+'/meshcut';c=os.path.dirname(os.path.abspath(__file__))+'/meshcut.cpp'
    if not os.path.exists(e) or os.path.getmtime(e)<os.path.getmtime(c):t=e+str(os.getpid());subprocess.run(['g++','-O2','-std=c++17','-o',t,c],check=True);os.replace(t,e)
    return e
def thin(M,n,al=.05,mx=.40,mc=.80):   # 色の境目を守りながら三角形をへらす（meshcut.cpp）
    P,N,C,Mt,E=M.cat();U=np.concatenate(M.U);T=np.concatenate(M.T);rid=np.concatenate([np.full(len(p),i) for i,p in enumerate(M.P)]);n3=nrm(N.reshape(-1,3)).reshape(-1,3,3)
    _,ix,iv=np.unique(np.round(P.reshape(-1,3)*2e4).astype(np.int64),axis=0,return_index=True,return_inverse=True);iv=iv.reshape(-1);V=P.reshape(-1,3)[ix];F=iv.reshape(-1,3);k=(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2]);F,rid,n3,U,C,Mt,E,T=(a[k] for a in(F,rid,n3,U,C,Mt,E,T))
    d=tempfile.mkdtemp();a,b=d+'/a',d+'/b'
    with open(a,'wb') as f:np.array([len(V),len(F)],np.int32).tofile(f);V.astype(np.float32).tofile(f);F.astype(np.int32).tofile(f);rid.astype(np.int32).tofile(f);n3.astype(np.float32).tofile(f)
    subprocess.run([cutter(),a,b,str(n),str(al),str(mx),str(mc)],check=True);o=np.fromfile(b,np.int32);k=o[0];o=o[1:].reshape(k,4);shutil.rmtree(d);j,G=o[:,0],o[:,1:]
    key={}
    for i in range(len(F)):
        for c in range(3):key.setdefault((F[i,c],rid[i]),[]).append((i,c))
    P2=V[G];N2=np.empty((k,3,3));U2=np.empty((k,3,2))
    for t in range(k):
        for c in range(3):q=key[(G[t,c],rid[j[t]])];w=n3[j[t],c];e=max(q,key=lambda z:n3[z]@w);N2[t,c]=n3[e];U2[t,c]=U[e]
    R=Mesh();R.P=[P2];R.N=[N2];R.C=[C[j]];R.M=[Mt[j]];R.E=[E[j]];R.U=[U2];R.T=[T[j]];R.S=[np.zeros(k,int)];return R
def wells(M,C,n=14):   # タイヤの奥
    Ra=C.Ra-.010;x0,x1=C.p.get('well',.50),C.p['W']/2-.02
    for z0 in C.ax:
        if z0<C.p.get('zmin',-99)-C.Ra:continue   # 荷台の下の車輪には奥の壁がいらない
        a=np.linspace(-.25,np.pi+.25,n);A=np.stack([np.full(n,x1),C.R+np.sin(a)*Ra,z0+np.cos(a)*Ra],1);B=A.copy();B[:,0]=x0;nn=np.stack([0*a,-np.sin(a),-np.cos(a)],1);strip(M,A,B,nn,(.006,)*3,3)
        c=np.array([x0,C.R,z0]);P=np.stack([np.tile(c,(n-1,1)),B[:-1],B[1:]],1);f=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0])[:,0]<0;P[f]=P[f][:,::-1];M.add(P,np.tile([1.,0,0],(n-1,3,1)),(.006,)*3,3)
def floor(M,C):   # 床下
    y=C.y0+.01;w=C.p['W']/2-.12;l=C.l-.12;b=max(-l,C.p.get('zmin',-99)+.04);P=np.array([[[0,y,b],[w,y,b],[w,y,l]],[[0,y,b],[w,y,l],[0,y,l]]],float);M.add(P,np.tile([0,-1.,0],(2,3,1)),(.006,)*3,3)
def ao(F,P,N):   # 近くの面にさえぎられて暗くなる分
    q=P.reshape(-1,3);n=N.reshape(-1,3);o=np.ones(len(q))
    for h,k in((.04,.22),(.10,.26),(.25,.28),(.55,.22)):r=q+n*h;d=np.minimum(F(*r.T),r[:,1]);o-=k*np.clip(1-d/h,0,1)
    return np.clip(o,.12,1).reshape(P.shape[:2])
def weld(M,A,deg=16):   # 同じ点をまとめる → 点の表と番号
    P,N,C,Mt,E=M.cat();U=np.concatenate(M.U);tx=np.concatenate(M.T);pal,ci=np.unique(np.round(np.concatenate([C,Mt[:,None],E[:,None],tx[:,None]],1),4),axis=0,return_inverse=True);ci=np.repeat(ci.reshape(-1),3);one=np.concatenate(M.S);p=P.reshape(-1,3);n=N.reshape(-1,3).copy();fn=np.repeat(nrm(np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0])),3,0);z=np.linalg.norm(n,axis=1)<.2;n[z]=fn[z];z=np.linalg.norm(n,axis=1)<.2;n[z]=(0,1,0);n=nrm(n);U=U.reshape(-1,2);A=A.reshape(-1)
    q=np.concatenate([np.round(p*1e4),ci[:,None],np.round(U*500)],1).astype(np.int64);_,g=np.unique(q,axis=0,return_inverse=True);g=g.reshape(-1);od=np.argsort(g,kind='stable');I=np.empty(len(p),int);out=[];cs_=np.cos(np.radians(deg));i=0;gs_=g[od]
    ed=np.flatnonzero(np.diff(gs_))+1
    for j in np.split(od,ed):   # 向きが近いものだけを1つの点にする
        left=list(j)
        while left:
            a=n[left[0]];s=[k for k in left if n[k]@a>cs_];m=n[s].sum(0);m/=np.linalg.norm(m);I[s]=len(out);out.append((p[s[0]],m,ci[s[0]],A[s].mean(),U[s[0]]));left=[k for k in left if n[k]@a<=cs_]
    src=np.full(len(out),-1);T=I.reshape(-1,3);k=(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2]);T=np.concatenate([T[k&(one==0)],T[k&(one==1)]]);od=np.unique(T.reshape(-1),return_index=True);o2=od[0][np.argsort(od[1])];src[o2]=np.arange(len(o2));out=[out[k] for k in o2]
    return dict(P=np.array([o[0] for o in out]),N=np.array([o[1] for o in out]),c=np.array([o[2] for o in out]),a=np.array([o[3] for o in out]),U=np.array([o[4] for o in out]),I=src[T].reshape(-1),pal=pal,one=3*int((k&(one==1)).sum()))
