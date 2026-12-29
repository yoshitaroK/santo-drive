# バルカの店の中の絵をまとめる： python3 -I pack_broom.py <部屋のフォルダー> <出力フォルダー> [品質 部屋,手前]
#  shop_br = 部屋4枚（1024×427、2列×2段） / shop_bf = 手前の品物4枚（676×282、3列×2段、透明つき）。ならべ方は pack_shop.py と同じ
import sys,os,cv2,numpy as np
from PIL import Image
D,O=sys.argv[1:3];Q=[int(x) for x in (sys.argv[3] if len(sys.argv)>3 else '78,74').split(',')]
def soft(a):
    """手前の品物の下で光がまったく届かず、真っ黒に抜けた所を、まわりの色とやわらかい影で埋める"""
    m=(a.max(2)<16).astype(np.uint8);m[:int(a.shape[0]*.30)]=0;m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8));m=cv2.dilate(m,np.ones((7,7),np.uint8))
    b=cv2.inpaint(a,m*255,9,cv2.INPAINT_TELEA).astype(np.float32);w=cv2.GaussianBlur(m.astype(np.float32),(0,0),9)[...,None];g=cv2.GaussianBlur(b,(0,0),5);k=cv2.GaussianBlur(m.astype(np.float32),(0,0),3)[...,None]
    return np.clip((b*(1-k)+g*k)*(1-.42*w),0,255).astype(np.uint8)
r=np.zeros((910,2048,3),np.uint8)
for i in range(4):
    a=soft(np.asarray(Image.open(f'{D}/r{i:02d}.png').convert('RGB').resize((1024,427),Image.LANCZOS)));y=i//2*455;r[y:y+455,i%2*1024:(i%2+1)*1024]=np.pad(a,((14,14),(0,0),(0,0)),'edge')
Image.fromarray(r).save(O+'/shop_br.webp',quality=Q[0],method=6)
f=np.zeros((682,2048,4),np.uint8)
def rs(im,w,h):
    a=np.asarray(im.convert('RGBA')).astype(np.float32)/255;a[...,:3]*=a[...,3:];q=np.stack([np.asarray(Image.fromarray(a[...,k]).resize((w,h),Image.LANCZOS)) for k in range(4)],2);q=np.clip(q,0,1);al=q[...,3:];q[...,:3]=np.where(al>.004,q[...,:3]/np.maximum(al,.004),0);return (np.clip(q,0,1)*255+.5).astype(np.uint8)
def bleed(a,n=6):
    a=a.astype(np.float32);c=a[...,:3]*(a[...,3:]>8);w=(a[...,3:]>8).astype(np.float32)
    for _ in range(n):
        s=sum(np.roll(c,(dy,dx),(0,1)) for dy in(-1,0,1) for dx in(-1,0,1));k=sum(np.roll(w,(dy,dx),(0,1)) for dy in(-1,0,1) for dx in(-1,0,1));m=(w==0)&(k>0);c=np.where(m,s/np.maximum(k,1),c);w=np.where(m,1,w)
    a[...,:3]=c;return a.astype(np.uint8)
for i in range(4):f[i//3*341+30:i//3*341+312,i%3*682+3:i%3*682+679]=rs(Image.open(f'{D}/f{i:02d}.png'),676,282)
Image.fromarray(bleed(f)).save(O+'/shop_bf.webp',quality=Q[1],alpha_quality=80,method=6,exact=True)
for k in('br','bf'):print('shop_'+k,round(os.path.getsize(f'{O}/shop_{k}.webp')/1024),'KB')
