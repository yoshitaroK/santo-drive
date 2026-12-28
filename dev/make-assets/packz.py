# 数の列を小さくしまう道具： 前の値との差 → 符号を下の桁へ → 下の桁と上の桁を分けて並べる → zlib。読む側は src/1_base.js の Rd
import numpy as np,zlib
def planes(z):z=np.asarray(z).astype(np.uint16);return (z&255).astype(np.uint8).tobytes()+(z>>8).astype(np.uint8).tobytes()
def d16(a,first=0):   # 符号つき16ビットの列（前との差）
    a=np.asarray(a).astype(np.int64).reshape(-1);d=np.diff(a,prepend=first);d=((d+32768)&65535)-32768;return planes(np.where(d<0,-2*d-1,2*d))
def ix(I):   # 三角形の番号（はじめて出る点は 0）
    h=0;r=[]
    for v in np.asarray(I).reshape(-1).tolist():
        r.append(h-v);assert v<=h
        if v==h:h+=1
    return planes(r)
def squeeze(b):
    c=zlib.compressobj(9,zlib.DEFLATED,15,9);return c.compress(b)+c.flush()
def tipsify(T,n,K=16):   # 近くの三角形が続くように並べかえる（絵を描くのも速くなる）
    T=np.asarray(T).reshape(-1,3).tolist();A=[[] for _ in range(n)]
    for t,q in enumerate(T):
        for v in q:A[v].append(t)
    L=[len(a) for a in A];C=[0]*n;D=[];E=[0]*len(T);O=[];s=K+1;i=0;f=T[0][0] if T else -1
    while f>=0:
        N=[]
        for t in A[f]:
            if E[t]:continue
            q=T[t];E[t]=1;O.append(q)
            for v in q:
                D.append(v);N.append(v);L[v]-=1
                if s-C[v]>K:C[v]=s;s+=1
        b=-1;m=-1
        for v in N:
            if L[v]>0:
                p=s-C[v] if s-C[v]+2*L[v]<=K else 0
                if p>m:m=p;b=v
        while b<0 and D:
            d=D.pop()
            if L[d]>0:b=d
        while b<0 and i<n:
            if L[i]>0:b=i
            i+=1
        f=b
    return np.array(O).reshape(-1)
def firstuse(I,n):   # 点の番号を、はじめて使う順にふり直す。返り値 (新しい番号の列, 新→旧)
    u,fi=np.unique(I,return_index=True);o=u[np.argsort(fi)];m=np.full(n,-1);m[o]=np.arange(len(o));return m[I],o
