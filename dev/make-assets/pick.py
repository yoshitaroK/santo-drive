# 木の外がわから、形のよい枝先をさがして切り出す： python3 -I pick.py <npz> <comp> <出力> <半径m> <厚みm> <つながりm> <いくつ>
import sys,numpy as np
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
f,cf,out=sys.argv[1:4];R,TH,LK=map(float,sys.argv[4:7]);NP=int(sys.argv[7]);z=np.load(f);v=z['v0'];t=z['t0'];m=z['m0'];q=np.load(cf);leaf=q['leaf'];L=q['L']
c=v[t].mean(1);cl=c[leaf];n=L.max()+1;w=np.bincount(L,minlength=n);lc=np.stack([np.bincount(L,cl[:,i],n)/w for i in range(3)],1)   # 葉1枚ずつの中心
root=np.r_[v[v[:,2]<v[:,2].min()+.3][:,:2].mean(0)*.4+lc[:,:2].mean(0)*.6,np.percentile(lc[:,2],25)]
T=cKDTree(lc);rs=np.random.default_rng(1);ou=lc-root;far=np.linalg.norm(ou/np.array([ou[:,0].std(),ou[:,1].std(),ou[:,2].std()]),axis=1);cand=np.where(far>np.percentile(far,45))[0];cand=rs.choice(cand,min(900,len(cand)),False);res=[]
bc=c[~leaf];bi=np.where(~leaf)[0];BT=cKDTree(bc)
for i in cand:
    p0=lc[i];I=np.array(T.query_ball_point(p0,R*1.1));
    if len(I)<60:continue
    P=lc[I];cc=P.mean(0);d=P-cc;ax=cc-root;ax/=np.linalg.norm(ax);
    pp=d-np.outer(d@ax,ax);W,V=np.linalg.eigh(np.cov(pp.T));side=V[:,2];nr=np.cross(side,ax);nr/=np.linalg.norm(nr);side=np.cross(ax,nr)
    if nr[2]<0:nr=-nr;side=-side
    k=np.abs(d@nr-np.median(d@nr))<TH;I=I[k];P=P[k]
    if len(I)<50:continue
    pr=cKDTree(P).query_pairs(LK,output_type='ndarray');
    if len(pr)==0:continue
    g=coo_matrix((np.ones(len(pr)),(pr[:,0],pr[:,1])),(len(P),)*2);nc,lb=connected_components(g,False);b=np.bincount(lb).argmax();I=I[lb==b];P=P[lb==b]
    if len(I)<50:continue
    x=(P-P.mean(0))@side;y=(P-P.mean(0))@ax;sz=max(np.ptp(x),np.ptp(y));gx=((x-x.min())/sz*20).astype(int).clip(0,19);gy=((y-y.min())/sz*20).astype(int).clip(0,19);G=np.zeros((20,20));G[gy,gx]=1
    from scipy.ndimage import binary_dilation,binary_fill_holes
    cov=binary_dilation(G,iterations=1).mean();asp=min(np.ptp(x),np.ptp(y))/sz;res.append((cov*asp**.3*min(1,sz/(1.4*R)),i,I,P.mean(0),ax,nr,side,sz,cov))
res.sort(key=lambda r:-r[0]);pk=[]
for r in res:
    if all(np.linalg.norm(r[3]-s[3])>R*.75 for s in pk):pk.append(r)
    if len(pk)>=NP:break
lab=np.full(len(c),-1,np.int16);fr=[];lt=np.where(leaf)[0]
order=np.argsort(L,kind='stable');st=np.r_[0,np.cumsum(w)]
sel=[]
for k,r in enumerate(pk):
    I=r[2];tri=np.concatenate([lt[order[st[j]:st[j+1]]] for j in I]);P=lc[I];nb=np.unique(np.concatenate([np.array(a,int) for a in BT.query_ball_point(P,.055)] or [np.zeros(0,int)]).astype(int));sel.append(np.r_[tri,bi[nb]]);fr.append(np.stack([r[6],r[5],r[4]]));print(k,'点',round(r[0],3),'おおい',round(r[8],2),'大きさ',round(r[7],2),'葉',len(I),'高さ',round(r[3][2],2))
np.savez(out,n=len(pk),fr=np.array(fr),**{f's{k}':s for k,s in enumerate(sel)})
