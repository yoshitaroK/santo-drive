# desert.py で描いた絵を、ゲームで使う形にまとめる → des_c.webp（色） des_d.webp（すけ具合と面の向き） palm_b.webp（ヤシの幹）
# WORK=作業用フォルダ python3 -I desertpack.py <出力フォルダ>
import sys,os,numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt,gaussian_filter
D=os.environ['WORK'].rstrip('/')+'/des/';OUT=sys.argv[1];S=1024
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4);srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.clip(c,0,None)**(1/2.4)-.055)
def small(a,n):return np.stack([np.asarray(Image.fromarray(a[...,i].astype(np.float32),'F').resize((n,n),Image.BOX)) for i in range(a.shape[2])],-1)
a=np.asarray(Image.open(D+'plants.png').convert('RGBA')).astype(np.float64)/255;n=np.asarray(Image.open(D+'plantsn.png').convert('RGBA')).astype(np.float64)/255
N=n[...,:3]*2-1;N[N[...,2]<0]*=-1;A=a[...,3:4];q=small(np.concatenate([lin(a[...,:3])*A,A,N*n[...,3:4]],-1),S);al=np.clip(q[...,3],0,1);c=np.clip(q[...,:3]/np.maximum(q[...,3:4],1e-3),0,1);nn=q[...,4:]/np.maximum(np.linalg.norm(q[...,4:],axis=-1,keepdims=True),1e-3)
m=al<.25;ix=distance_transform_edt(m,return_distances=False,return_indices=True);c=c[ix[0],ix[1]];bl=np.stack([gaussian_filter(c[...,i],5) for i in range(3)],-1);c=np.where(m[...,None],bl,c)
# 細い葉が、遠くで消えないように、すけ具合を少しふくらませる
al=np.clip(al*1.18,0,1)
Image.fromarray((np.clip(srgb(c),0,1)*255+.5).astype(np.uint8)).save(OUT+'/des_c.webp',quality=70,method=6)
h=lambda a:np.asarray(Image.fromarray(a.astype(np.float32),'F').resize((512,512),Image.BOX));d=np.zeros((1024,1536));d[:,:1024]=al;d[:512,1024:]=h(nn[...,0]*(~m))*.5+.5;d[512:,1024:]=h(nn[...,1]*(~m))*.5+.5
Image.fromarray((np.clip(d,0,1)*255+.5).astype(np.uint8)).save(OUT+'/des_d.webp',quality=62,method=6)
t=np.asarray(Image.open(D+'trunk.png').convert('RGB')).astype(np.float64)/255;t=small(lin(t),512 if t.shape[0]>=1024 else t.shape[0]);Image.fromarray((np.clip(srgb(t),0,1)*255+.5).astype(np.uint8)).resize((512,512),Image.LANCZOS).save(OUT+'/palm_b.webp',quality=66,method=6)
for f in('des_c','des_d','palm_b'):print(f,os.path.getsize(OUT+'/'+f+'.webp'))
for k,(x,y,w,hh) in {'葉':(0,0,1024,256),'かれ葉':(0,256,1024,256),'ナツメ':(0,512,256,256),'あし':(256,512,256,256),'パピルス':(512,512,256,256),'かれ草':(768,512,256,256),'低木':(0,768,256,256),'アカシア':(256,768,256,256),'花':(512,768,256,256),'アロエ':(768,768,256,256)}.items():
    v=al[y:y+hh,x:x+w]>.5;print(k,'色',(srgb(c[y:y+hh,x:x+w][v].mean(0))*255).round().astype(int),'おおい',round(float(v.mean()),2))
