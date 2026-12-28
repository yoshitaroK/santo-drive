# 撮った部屋（EXR）を、明るさをそろえて絵にする： dev.py <フォルダー> <番号,…>   → rNN.png（部屋） fNN.png（手前、透明つき）
import os,sys,json,numpy as np
import cv2,bpy
def exr(p):
    m=bpy.data.images.load(p);m.colorspace_settings.name='Non-Color';w,h=m.size;a=np.empty(w*h*4,np.float32);m.pixels.foreach_get(a);bpy.data.images.remove(m);return a.reshape(h,w,4)[::-1][...,[2,1,0,3]]
D=sys.argv[1];enc=lambda x:np.where(x<=.0031308,x*12.92,1.055*np.maximum(x,1e-9)**(1/2.4)-.055)
def tone(c,k,w=6.):
    # 白飛びをおさえ、暗い所は少しだけしめる
    c=np.maximum(c,0)*k;l=c@np.array([.0722,.7152,.2126])[:,None]+1e-9;l=l if l.ndim==3 else l[...,None];x=l*1.25;m=x*(1+x/(w*w))/(1+x*.62);m=np.minimum(m,1.2);m=np.where(m<.18,.18*(m/.18)**1.16,m);q=c*(m/l);mx=np.maximum(q.max(2,keepdims=True),1);w=1-np.exp(-(mx-1)*.13);return np.clip(q/mx*(1-w)+w,0,1)   # 明るすぎる所は、色を残したまま白に寄せる
for i in sys.argv[2].split(','):
    i=int(i);j=json.load(open(f'{D}/r{i:02d}.json'));r=exr(f'{D}/r{i:02d}R.exr');f=exr(f'{D}/r{i:02d}F.exr');L=r[...,:3]@np.array([.0722,.7152,.2126]);k=j['key']/np.exp(np.log(L+1e-4).mean())
    cv2.imwrite(f'{D}/r{i:02d}.png',(enc(tone(r[...,:3],k))*255+.5).astype(np.uint8))
    a=np.clip(f[...,3:4],0,1);c=np.where(a>1e-3,f[...,:3]/np.maximum(a,1e-3),0);q=np.concatenate([enc(tone(c,k)),a],2);cv2.imwrite(f'{D}/f{i:02d}.png',(q*255+.5).astype(np.uint8));print(i,'明るさ',round(float(k),3))
    b=enc(tone(r[...,:3],k));h,w=a.shape[:2];t=7/8.6;q2=cv2.resize(np.concatenate([enc(tone(c,k))*a,a],2),(round(w*t),round(h*t)),interpolation=cv2.INTER_AREA);x,y=(w-q2.shape[1])//2,(h-q2.shape[0])//2;o=b[y:y+q2.shape[0],x:x+q2.shape[1]];o[:]=q2[...,:3]+o*(1-q2[...,3:4]);cv2.imwrite(f'{D}/c{i:02d}.jpg',(b*255).astype(np.uint8))
