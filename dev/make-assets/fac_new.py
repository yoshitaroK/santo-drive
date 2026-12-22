# 新潟風の農家・蔵と、上海風の路地の家の壁（fac.py の道具を使う）。使い方: python3 -I fac_new.py <作業フォルダ/（as/conc.webp を置く）>
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import fac,cv2,numpy as np
from fac import *
fac.B=sys.argv[1]
W1,W2='#3b2a1e','#4a3626'
def boards(f,x,y,w,h,n,cols,z=0.,rough=.85):              # 縦の板張り
    for i in range(n): f.rect(x+i*w/n,y,w/n-1.2,h,z+f.r.random()*.006,cols[int(f.r.integers(0,len(cols)))],rough,var=.35)
    for i in range(n+1): f.rect(x+i*w/n-1.2,y,1.4,h,z-.012,'#17110c',.95)
def lattice(f,x,y,w,h,n,col,z=.02):
    for i in range(n+1): f.rect(x+i*w/n-1.5,y,3,h,z,col,.7)
def noka():
    f=F(21,'#e4dfd2',.86); r=f.r
    for b in range(4):
        x=b*Q
        # 2階：白いしっくい、黒い柱と梁、木の窓と戸袋
        y=0; f.rect(x-6,y,12,Q,.045,W1,.75,var=.2); f.rect(x,y+20,Q,11,.05,W1,.75); f.rect(x,y+232,Q,24,.05,W2,.8)
        if b%4!=3:
            ox=34 if b%2 else 26; f.rect(x+ox-6,y+66,200,120,.02,W1,.75); f.glass(x+ox,y+72,138,108,-.07,'#6b5a48',5,mv=(.25,.5,.75),mh=(.62,),mt=3,frough=.6); boards(f,x+ox+140,y+70,50,112,5,['#5a4534','#4d3b2c','#655040'],.05); f.rect(x+ox-10,y+184,208,9,.10,W2,.7,bevel=2); f.rect(x+ox-10,y+54,208,10,.13,'#4b4f54',.5,bevel=3); f.drip(x+ox,y+194,190,.7)
        else: f.rect(x+Q//2-5,y,10,Q,.045,W1,.75); f.rect(x,y+130,Q,9,.045,W1,.75)
        # 1階：掃き出し窓、玄関の格子戸、腰から下は板張り
        y=Q; f.rect(x-6,y,12,Q,.05,W1,.75,var=.2); f.rect(x,y+6,Q,14,.05,W1,.75)
        if b==1:
            f.rect(x+20,y+34,216,214,-.12,'#5b4c3c',.8); f.glass(x+30,y+44,196,204,-.16,'#4c3a2b',7,mv=(.5,),mt=9,frough=.6)
            for k in (0,1): lattice(f,x+40+k*98,y+52,80,120,7,'#5a4432',-.13)
            f.rect(x+36,y+176,88,66,-.13,'#5a4432',.7); f.rect(x+132,y+176,88,66,-.13,'#5a4432',.7); f.rect(x+8,y+110,16,40,.03,'#d9c79a',.6)
        elif b==3:
            f.rect(x+6,y+20,Q-12,96,0,'#e4dfd2',.86); f.glass(x+76,y+58,104,62,-.08,'#a8a49b',5,mv=(.5,),frough=.4,metal=.5); lattice(f,x+76,y+54,104,70,11,'#a8a49b',.03); boards(f,x+6,y+130,Q-12,118,14,['#4a3728','#3f2f23','#57412f'],.02)
        else:
            f.rect(x+14,y+40,228,210,-.05,'#d8d5cc',.5); f.glass(x+20,y+46,216,200,-.12,'#b9b6ae' if b else '#6b5a48',5,mv=(.25,.5,.75),mh=(.30,),mt=4,frough=.4,metal=.5); f.rect(x+10,y+28,236,12,.09,'#5a5f64',.5,bevel=3)
        f.rect(x,y+246,Q,10,.07,'#a39e94',.9)
        # 土蔵：白壁、下はなまこ壁、黒い窓わく
        y=2*Q; f.rect(x,y,Q,Q,0,'#efece3',.8); f.rect(x,y+10,Q,8,.05,'#f3f0e8',.8,bevel=3)
        yy,xx=np.mgrid[y+166:y+248,x:x+Q]; u=((xx-x)+(yy-y))/32.; v=((xx-x)-(yy-y))/32.; d=np.minimum(np.abs(u-np.round(u)),np.abs(v-np.round(v))); k=np.clip((.13-d)/.05,0,1); q=(slice(y+166,y+248),slice(x,x+Q)); f.C[q]=lin('#2c3034')*(1-k[...,None])+lin('#efece3')*k[...,None]; f.H[q]=.035*k; f.R[q]=.55+.3*k
        f.rect(x,y+160,Q,8,.05,'#efece3',.8,bevel=2); f.rect(x,y+246,Q,10,.06,'#8f8a80',.9)
        if b%2: f.rect(x+82,y+58,92,76,.07,'#f1eee6',.8,bevel=4); f.rect(x+94,y+68,68,56,-.02,'#17181a',.6); lattice(f,x+98,y+70,60,52,6,'#2c2f31',.01); f.rect(x+76,y+46,104,10,.14,'#34383c',.5,bevel=3); f.drip(x+80,y+136,92,.8)
        if b==2: f.rect(x+60,y+92,136,156,.05,'#f1eee6',.8,bevel=5); f.rect(x+76,y+106,104,142,-.05,'#1c1b1a',.6); boards(f,x+80,y+110,46,134,3,['#2a2420','#332b25'],-.02); boards(f,x+130,y+110,46,134,3,['#2a2420','#332b25'],-.02)
        # 納屋：古い縦板とシャッター
        y=3*Q; boards(f,x,y,Q,Q,16,['#6b5846','#5b4a3b','#7a6653','#4f4033','#8a7763'],0.,.92)
        if b==1:
            f.rect(x+12,y+40,232,210,-.05,'#9aa3a6',.5)
            for i in range(26): f.rect(x+14,y+44+i*8,228,5,-.035,'#aeb6b8',.45,metal=.4,bevel=2)
        if b==3: f.rect(x+70,y+70,116,70,-.04,'#3a2f26',.8); f.glass(x+76,y+76,104,58,-.08,'#7a6653',4,mv=(.33,.66),mh=(.5,),frough=.7)
        f.rect(x,y+120,Q,7,.03,'#5b4a3b',.9); f.rect(x,y+246,Q,10,.05,'#9c968c',.9)
    return f.finish('noka',1.2,1.3,.1)
def lane():
    f=F(22,'#8e8a84'); f.bricks(S/54,S/171,1.5,['#8b8780','#7d7a75','#98938a','#6f6d69','#a19a8f'],'#c3bdb0',.009,[.32,.26,.2,.12,.1])
    red=['#a04f36','#8d4430','#b05c40']; r=f.r
    for b in range(4):
        x=b*Q
        for y in (0,Q):
            for yb in (24,196 if y==0 else 60):          # 赤れんがの帯
                for i in range(14): f.rect(x+i*Q/14+.7,y+yb,Q/14-1.4,5,.012,red[int(r.integers(0,3))],.88,var=.25); f.rect(x+i*Q/14+.7,y+yb+7,Q/14-1.4,5,.012,red[int(r.integers(0,3))],.88,var=.25)
        # 2階：木の窓とよろい戸
        y=0
        for o in ((30,) if b%2 else (24,140)):
            w=92 if b%2==0 else 190; f.rect(x+o-4,y+44,w+8,150,-.10,'#4a2f22',.7); f.glass(x+o,y+48,w,142,-.14,'#6b3b2a',5,mv=(.5,) if b%2==0 else (.25,.5,.75),mh=(.28,.64),mt=3.5,frough=.6); f.rect(x+o-12,y+192,w+24,9,.07,'#cbc3b2',.85,bevel=2); f.drip(x+o-10,y+202,w+20,.9)
            for i in range(9): f.rect(x+o-8+i*(w+16)/9+.6,y+34,(w+16)/9-1.2,10,.014,red[i%3],.86,var=.2)
        # 1階：石の門（石庫門）と、格子の窓
        y=Q
        if b%2==0:
            f.rect(x+44,y+24,168,232,.09,'#c9c1ae',.85,bevel=3); f.rect(x+34,y+20,188,18,.15,'#d3cbb8',.85,bevel=3); f.rect(x+44,y+38,168,26,.12,'#c2b9a5',.85,bevel=2); f.rect(x+72,y+44,112,14,.13,'#8c8372',.9); f.rect(x+70,y+68,116,188,-.12,'#171412',.45)
            for k in (0,1): f.rect(x+73+k*57,y+72,53,182,-.09,'#1d1815' if b else '#4a1c16',.42,bevel=2); cv2.circle(f.C,(int(x+118+k*20),int(y+160)),5,lin('#b98b3a').tolist(),-1)
        else:
            f.rect(x+52,y+58,150,118,-.10,'#4a2f22',.7); f.glass(x+56,y+62,142,110,-.14,'#6b3b2a',5,mv=(.33,.66),mt=3.5,frough=.6)
            for i in range(12): f.rect(x+58+i*12.4,y+60,2.4,114,.02,'#23262a',.5)
            f.rect(x+44,y+176,166,9,.07,'#cbc3b2',.85,bevel=2); f.drip(x+48,y+186,158,.9); f.rect(x+214,y+130,26,40,.07,'#b4b7b8',.5,bevel=2)
        f.rect(x,y+236,Q,20,.03,'#a39c90',.9)
        # 古い集合住宅：クリーム色の壁、窓、室外機、物干し
        for y in (2*Q,3*Q):
            f.rect(x,y,Q,Q,0,'#cdbfa3' if y==2*Q else '#c6b79b',.88,var=.05); f.rect(x,y+244,Q,12,.05,'#b3a68c',.88,bevel=2); f.drip(x,y,Q,.7)
            f.rect(x+20,y+54,112,142,-.12,'#8f8a80',.8); f.glass(x+24,y+58,104,134,-.17,'#c6c9c8',4,mv=(.5,),mh=(.24,),frough=.35,metal=.6); f.rect(x+14,y+196,124,8,.08,'#c9bda4',.85,bevel=2); f.drip(x+16,y+204,120,1.)
            f.rect(x+168,y+74,60,96,-.12,'#8f8a80',.8); f.glass(x+172,y+78,52,88,-.17,'#c6c9c8',4,mh=(.4,),frough=.35,metal=.6)
            if r.random()<.75: f.rect(x+158,y+184,62,42,.16,'#dcdcd6',.5,bevel=3); f.rect(x+164,y+190,34,30,.145,'#70757a',.5); f.rect(x+212,y+100,4,86,.03,'#d9d9d2',.6)
            if r.random()<.6:
                for i in range(2): f.rect(x+18,y+206+i*10,118,2.5,.22,'#b9bcbe',.3)
                for i in range(int(r.integers(2,6))): f.rect(x+22+i*22,y+208,17,int(r.integers(26,44)),.2,['#dfe6ea','#8aa3bd','#c58a7c','#e6dcc0','#5b6a78','#b8c4a8','#c3464a'][int(r.integers(0,7))],.95,var=.2)
    return f.finish('lane',1.3,1.3,.15)
P=[noka(),lane()]
cv2.imwrite(fac.B+'prev.jpg',np.hstack(P)[...,::-1],[1,88])
