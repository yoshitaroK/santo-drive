# 葉を、つながっている物ごと（葉の束ごと）に分ける
import sys,numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
f,out=sys.argv[1:3];z=np.load(f);v=z['v0'];t=z['t0'];m=z['m0'];N=[str(x) for x in z['n0']];leaf=np.array([('leaves' in n or 'twig' in n) for n in N])[m]
q=np.round(v*20000).astype(np.int64);q-=q.min(0);key=q[:,0]*(1<<42)+q[:,1]*(1<<21)+q[:,2];_,inv=np.unique(key,return_inverse=True)
tl=inv[t[leaf]];n=inv.max()+1;g=coo_matrix((np.ones(len(tl)*2,np.int8),(np.r_[tl[:,0],tl[:,1]],np.r_[tl[:,1],tl[:,2]])),(n,n));nc,lab=connected_components(g,False);L=lab[tl[:,0]];u,c=np.unique(L,return_counts=True)
print('束',len(u),'三角の数',np.percentile(c,[0,10,50,90,100]))
ct=v[t[leaf]].mean(1);o=np.argsort(L);b=np.r_[0,np.cumsum(c)];S=[]
for i in range(0,len(u),max(1,len(u)//400)):
    p=ct[o[b[i]:b[i+1]]];S.append(np.r_[p.max(0)-p.min(0),c[i]])
S=np.array(S);print('大きさの中央',np.median(np.linalg.norm(S[:,:3],axis=1)),np.percentile(np.linalg.norm(S[:,:3],axis=1),[5,50,95]))
np.savez(out,L=np.searchsorted(u,L),leaf=leaf)
