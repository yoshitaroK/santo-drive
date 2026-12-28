# お店の絵を3枚の画像にまとめる： pack_shop.py <部屋のフォルダー> <正面のフォルダー> <出力フォルダー> [品質 部屋,手前,正面]
#  shop_r = 部屋 18枚（1024×427、2列×9段） / shop_f = 手前の家具と人（676×282、3列×6段、透明つき） / shop_w = 窓とドア 24枚（256×404、8列×3段、透明つき）
import sys,os,numpy as np
from PIL import Image
D,F,O=sys.argv[1:4];Q=[int(x) for x in (sys.argv[4] if len(sys.argv)>4 else '74,70,78').split(',')]
r=np.zeros((4096,2048,3),np.uint8)
for i in range(18):
    a=np.asarray(Image.open(f'{D}/r{i:02d}.png').convert('RGB').resize((1024,427),Image.LANCZOS));p=np.pad(a,((14,14),(0,0),(0,0)),'edge');y=i//2*455;r[y:y+455,i%2*1024:(i%2+1)*1024]=p
Image.fromarray(r).save(O+'/shop_r.webp',quality=Q[0],method=6)
f=np.zeros((2048,2048,4),np.uint8)
def rs(im,w,h):
    """透明のふちに黒がにじまないように縮める"""
    a=np.asarray(im.convert('RGBA')).astype(np.float32)/255;a[...,:3]*=a[...,3:];q=np.stack([np.asarray(Image.fromarray(a[...,k]).resize((w,h),Image.LANCZOS)) for k in range(4)],2);q=np.clip(q,0,1);al=q[...,3:];q[...,:3]=np.where(al>.004,q[...,:3]/np.maximum(al,.004),0);return (np.clip(q,0,1)*255+.5).astype(np.uint8)
def bleed(a,n=6):
    """透明な所にまわりの色を広げておく（絵をちぢめて保存しても、ふちの色が変わらない）"""
    a=a.astype(np.float32);c=a[...,:3]*(a[...,3:]>8);w=(a[...,3:]>8).astype(np.float32)
    for _ in range(n):
        s=sum(np.roll(c,(dy,dx),(0,1)) for dy in(-1,0,1) for dx in(-1,0,1));k=sum(np.roll(w,(dy,dx),(0,1)) for dy in(-1,0,1) for dx in(-1,0,1));m=(w==0)&(k>0);c=np.where(m,s/np.maximum(k,1),c);w=np.where(m,1,w)
    a[...,:3]=c;return a.astype(np.uint8)
for i in range(18):f[i//3*341+30:i//3*341+312,i%3*682+3:i%3*682+679]=rs(Image.open(f'{D}/f{i:02d}.png'),676,282)
Image.fromarray(bleed(f)).save(O+'/shop_f.webp',quality=Q[1],alpha_quality=80,method=6,exact=True)
w=np.zeros((1212,2048,4),np.uint8)
for i in range(24):w[i//8*404:i//8*404+404,i%8*256:i%8*256+256]=rs(Image.open(f'{F}/w{i:02d}.png'),256,404)
Image.fromarray(bleed(w,4)).save(O+'/shop_w.webp',quality=Q[2],alpha_quality=85,method=6,exact=True)
for k in 'rfw':print('shop_'+k,round(os.path.getsize(f'{O}/shop_{k}.webp')/1024),'KB')
