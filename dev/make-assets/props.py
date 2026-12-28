#!/usr/bin/env python3
# 標識・自動販売機・ポスト・新聞の箱・電柱の広告など、道ばたの小物の絵をまとめて作る：
#   python3 props.py <assets> [確かめる絵.png]   → props.webp を書き、src/3e_props.js に貼る表 PF を表示する
# すべて計算で描く（写真は使わない）。店・新聞・通りの名前はすべて架空
import sys,json,math,os,numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
OUT=sys.argv[1];S=4;N=1024
JP='/usr/share/fonts/opentype/ipafont-gothic/ipagp.ttf';EN='/usr/share/fonts/opentype/inter/Inter-%s.otf'
rng=np.random.default_rng(5);cells=[]
def F(p,z,w='Bold'):return ImageFont.truetype(JP if p=='j' else EN%w,int(z))
class C:   # 1つの絵。座標は仕上がりの画素（中では S 倍で描く）
    def __init__(s,w,h,bg):s.w,s.h=w,h;s.im=Image.new('RGB',(w*S,h*S),bg);s.d=ImageDraw.Draw(s.im)
    def r(s,x,y,w,h,c,rad=0,o=None,ow=0):s.d.rounded_rectangle([x*S,y*S,(x+w)*S-1,(y+h)*S-1],rad*S,fill=c,outline=o,width=int(ow*S))
    def p(s,P,c):s.d.polygon([(x*S,y*S) for x,y in P],fill=c)
    def o(s,x,y,a,c,b=None):b=b or a;s.d.ellipse([(x-a)*S,(y-b)*S,(x+a)*S,(y+b)*S],fill=c)
    def l(s,P,w,c):   # 先の丸い線
        q=[(x*S,y*S) for x,y in P];s.d.line(q,fill=c,width=int(w*S),joint='curve')
        for x,y in q:s.d.ellipse([x-w*S/2,y-w*S/2,x+w*S/2,y+w*S/2],fill=c)
    def t(s,m,x,y,z,c,f='j',w='Bold',b=.0,fit=0,sx=1.,rot=0):   # 文字：(x,y)=まんなか z=高さ b=太らせる量 fit=横幅の上限
        ft=F(f,z*S,w);k=int(b*z*S)
        while True:
            a=s.d.textbbox((0,0),m,font=ft,stroke_width=k)
            if not fit or (a[2]-a[0])*sx<=fit*S:break
            z*=.96;ft=F(f,z*S,w);k=int(b*z*S)
        W,H=a[2]-a[0]+4,a[3]-a[1]+4;q=Image.new('L',(W,H),0);ImageDraw.Draw(q).text((2-a[0],2-a[1]),m,font=ft,fill=255,stroke_width=k)
        if sx!=1:q=q.resize((max(1,int(W*sx)),H),Image.LANCZOS)
        if rot:q=q.rotate(rot,expand=True,resample=Image.BICUBIC)
        s.im.paste(Image.new('RGB',q.size,c),(int(x*S-q.size[0]/2),int(y*S-q.size[1]/2)),q)
    def v(s,m,x,y0,y1,z,c,b=.05,fit=1):   # たて書き
        n=len(m);st=(y1-y0)/n;z=min(z,st*1.02)
        for i,ch in enumerate(m):s.t('｜' if ch=='ー' else ch,x,y0+st*(i+.5),z,c,'j',b=b)
    def g(s,x,y,w,h,f):   # 明るさのむら：f(X,Y) は 0〜1 の座標から倍率を返す
        a=np.asarray(s.im).astype(np.float32);x0,y0,x1,y1=[int(v*S) for v in(x,y,x+w,y+h)];Y,X=np.mgrid[0:y1-y0,0:x1-x0];a[y0:y1,x0:x1]*=np.asarray(f((X+.5)/(x1-x0),(Y+.5)/(y1-y0)),np.float32)[...,None];s.im=Image.fromarray(np.clip(a,0,255).astype(np.uint8));s.d=ImageDraw.Draw(s.im)
    def end(s,id,dirt=.10,seed=0):
        a=np.asarray(s.im.resize((s.w,s.h),Image.LANCZOS)).astype(np.float32)
        if dirt:
            n=np.asarray(Image.fromarray((rng.random((max(2,s.h//9),max(2,s.w//9)))*255).astype(np.uint8)).resize((s.w,s.h),Image.BICUBIC)).astype(np.float32)/255;y=np.linspace(0,1,s.h)[:,None];a*=(1-dirt*(.55*n+.45*y*n+.1))[...,None]
        q=Image.fromarray(np.clip(a,0,255).astype(np.uint8));k=SC.get(id[:2],1);cells.append((id,q if k==1 else q.resize((round(s.w*k),round(s.h*k)),Image.LANCZOS)))
SC={'ad':.78,'fl':.80,'ve':.88,'ne':.84,'ti':.86,'po':.9}   # 大きな絵は少しだけ小さくしまう
RED='#c4161c';BLU='#0b4aa0';WH='#f6f6f2';BK='#15171a'
def man(c,x,y,k,col,walk=1):   # 人の形。(x,y)=足もとのまんなか k=身長
    c.o(x+.02*k*walk,y-k*.90,k*.085,col)
    if walk:
        c.l([(x+.01*k,y-k*.74),(x-.01*k,y-k*.46)],k*.17,col);c.l([(x,y-k*.46),(x+.11*k,y-k*.25),(x+.15*k,y-k*.03)],k*.085,col);c.l([(x-.01*k,y-k*.46),(x-.07*k,y-k*.24),(x-.20*k,y-k*.05)],k*.085,col);c.l([(x+.03*k,y-k*.75),(x+.16*k,y-k*.60),(x+.22*k,y-k*.47)],k*.06,col);c.l([(x-.02*k,y-k*.75),(x-.14*k,y-k*.60),(x-.15*k,y-k*.44)],k*.06,col)
    else:
        c.l([(x,y-k*.72),(x,y-k*.45)],k*.21,col)
        for s in(-1,1):c.l([(x+s*.055*k,y-k*.45),(x+s*.055*k,y-k*.04)],k*.095,col);c.l([(x+s*.115*k,y-k*.75),(x+s*.155*k,y-k*.42)],k*.06,col)
# ---- 標識（128×128。形の外は同じ色でうめる） ----
def disc(id,bg,ring,txt,tc,rw=9):
    c=C(128,128,ring);c.o(64,64,64,ring);c.o(64,64,64-rw,bg);c.t(txt,64,65,66,tc,'e','ExtraBold',sx=.92);c.end(id)
disc('sgn40',WH,RED,'40',BLU,10);disc('sgn30',WH,RED,'30',BK);disc('sgn20',WH,RED,'20',BK)
def tri(k,cy=59):r=73.9*k;return [(64+math.cos(a)*r,cy+math.sin(a)*r) for a in(math.pi/2,math.pi/2+math.tau/3,math.pi/2+2*math.tau/3)]
c=C(128,128,RED);c.p(tri(.88),WH);c.p(tri(.80),RED);c.t('止まれ',64,45,22,WH,b=.06);c.t('STOP',64,62,11,WH,'e','Bold');c.end('sgnTomare')
c=C(128,128,RED);c.p(tri(.70),WH);c.t('GIVE',64,44,17,BK,'e','ExtraBold');c.t('WAY',64,61,16,BK,'e','ExtraBold');c.end('sgnGive')
c=C(128,128,RED);o=lambda R:[(64+math.cos((i+.5)*math.pi/4)*R,64+math.sin((i+.5)*math.pi/4)*R) for i in range(8)];c.p(o(66),WH);c.p(o(61.5),RED);c.t('STOP',64,65,46,WH,'e','ExtraBold',sx=.80);c.end('sgnStop')
c=C(128,128,RED);c.r(18,53,92,22,WH);c.end('sgnNoEntry')
c=C(128,128,RED);c.o(64,64,53,BLU);c.l([(28,28),(100,100)],10,RED);c.end('sgnNoPark')
c=C(128,128,BLU);c.p([(64,20),(112,112),(16,112)],WH);man(c,62,106,66,BK);c.r(33,104,62,4,BK);c.end('sgnCross')
c=C(128,128,'#f1b70e');q=lambda k:[(64,64-k),(64+k,64),(64,64+k),(64-k,64)];c.p(q(59),BK);c.p(q(56),'#f1b70e');man(c,62,92,58,BK);c.end('sgnPedD')
c=C(104,130,WH);c.r(3,3,98,124,WH,6,BK,2.2);c.t('SPEED',52,20,18,BK,'e','Bold',sx=.92);c.t('LIMIT',52,39,18,BK,'e','Bold',sx=.92);c.t('25',52,87,66,BK,'e','Bold',sx=.92);c.end('sgnMph')
c=C(96,130,WH);c.r(3,3,90,124,WH,5,'#13713f',2);c.t('2 HR',48,29,30,'#13713f','e','ExtraBold');c.t('PARKING',48,55,16,'#13713f','e','Bold');c.t('8AM–6PM',48,74,14,'#13713f','e','SemiBold');c.t('MON–FRI',48,90,12,'#13713f','e','SemiBold');c.l([(24,109),(72,109)],4,'#13713f');c.p([(16,109),(28,102),(28,116)],'#13713f');c.p([(80,109),(68,102),(68,116)],'#13713f');c.end('sgnPark')
c=C(152,76,BLU);c.r(3,3,146,70,BLU,6,WH,2);c.p([(136,38),(100,14),(100,28),(16,28),(16,48),(100,48),(100,62)],WH);c.end('sgnOne')
# ---- 信号の横の、交差点の名前と通りの名前 ----
for i,(a,b) in enumerate([('空き地通り','Akichi-dori St.'),('塔の広場前','To-no-hiroba-mae'),('さくら坂下','Sakurazaka-shita'),('三日月橋西','Mikazukibashi-nishi')]):
    c=C(248,64,'#fbfbf8');c.r(2,2,244,60,'#fbfbf8',5,'#16337a',2);c.t(a,124,25,33,'#16337a',b=.045,fit=226);c.t(b,124,51,13,'#16337a','e','SemiBold',fit=220);c.end('nmT%d'%i,.05)
for i,a in enumerate(['Willow Ave','Heron St','10th St','Dome Way','Cherry Row','14th St']):
    c=C(250,52,'#0f6a41');c.r(2,2,246,48,'#0f6a41',5,WH,1.8);c.t(a,125,27,32,WH,'e','SemiBold',fit=214);c.end('stD%d'%i,.05)
# ---- 電話ボックス・郵便 ----
c=C(170,31,'#f7f3e4');c.t('TELEPHONE',85,16,20,BK,'e','SemiBold',sx=1.12,fit=150);c.end('tele',.03)
c=C(60,84,'#f4f2ea');c.r(1.5,1.5,57,81,'#f4f2ea',2,BK,1);c.t('POST',30,11,11,RED,'e','Bold')
for i in range(8):c.r(8,24+i*6,20+7*(i%3),1.8,'#34373a');c.r(43,24+i*6,9,1.8,'#34373a')
c.end('collect')
c=C(128,240,'#c4241c');c.g(0,0,128,240,lambda X,Y:1.04-.10*Y);c.r(10,16,108,30,'#a81b15',3);c.r(14,22,100,12,'#0c0a0a',2);c.r(14,20,100,3,'#e2574e',1);c.t('手紙・はがき',64,56,11,WH,b=.05);c.t('〒',64,98,62,WH,b=.10);c.t('POST',64,137,13,WH,'e','Bold');c.r(20,152,88,60,'#f2f0e9',3)
c.t('取集時刻',64,161,10,RED,b=.05)
for i in range(5):c.r(26,171+i*7.4,76,.8,'#9a9a94');c.r(30,174+i*7.4,16,2,'#3b3e42');c.r(54,174+i*7.4,12,2,'#3b3e42');c.r(80,174+i*7.4,14,2,'#3b3e42')
c.r(98,222,8,8,'#d8d3c8',4);c.o(102,226,1.6,BK);c.end('post')
# ---- 自動販売機 ----
DR=['#d3222a','#f4f4ef','#1c55b5','#23a05a','#f2b01e','#5a2f1b','#e46a1c','#111214','#7ac4e6','#8c2f86','#c9c9c4','#2f7f43']
def vend(id,body,acc,name,hot):
    W,H=208,372;c=C(W,H,body);c.r(0,0,W,26,acc);c.t(name,W/2,13,17,WH,b=.06,fit=180);c.r(7,30,W-14,168,'#2a2d30',4);c.r(10,33,W-20,162,'#eef4f8',3);c.g(10,33,W-20,162,lambda X,Y:.86+.16*np.exp(-((Y*3%1)-.10)**2*30)+.0*X)
    for r in range(3):
        y=33+r*54
        for i in range(9):
            x=15.5+i*20.1;k=int(rng.integers(len(DR)));k2=int(rng.integers(len(DR)));k2=k2 if k2!=k else(k2+1)%len(DR);pet=(r==0 and i%3!=1)or(r==1 and i>6);h=38 if pet else 28;w=12.5 if pet else 13.5;x+=(17-w)/2;y1=y+41;q=y1-h
            if pet:c.r(x+3.6,q-3,w-7.2,5,'#e9ecee' if k!=1 else '#2f7f43',1);c.r(x,q+2,w,h-2,DR[k],4);c.r(x,q+12,w,14,DR[k2],0);c.o(x+w/2,q+19,3.6,WH)
            else:c.r(x,q,w,h,'#b9bec2',2.4);c.r(x,q+2,w,h-4,DR[k],1.5);c.p([(x,q+h*.62),(x+w,q+h*.34),(x+w,q+h*.62),(x,q+h*.88)],DR[k2]);c.o(x+w/2,q+h*.40,2.9,WH)
            c.g(x-.2,q-3,w+.4,h+3,lambda X,Y:.62+.62*np.sin(np.clip(X*.92+.04,0,1)*np.pi)**.8*(1+.35*np.exp(-((X-.28)/.07)**2)))
            ht=hot and r==2;c.r(x-1.5,y1+.6,w+3,4.4,'#cf2a22' if ht else '#1f6fc4',.6);c.r(x+.8,y1+5.6,w-1.6,4.2,'#f7f7f2',.8);c.r(x+2.5,y1+6.8,w-5,1.6,'#2a2d30')
        c.r(10,y+52.4,W-20,1.6,'#a8b0b6')
    c.r(12,206,112,88,acc,4);c.o(47,250,30,WH);c.t(name[:2],47,250,25,acc,b=.07);c.t('つめたい',102,232,10,WH,b=.05,fit=39);c.t('あったかい',102,250,10,WH,b=.05,fit=39);c.t('毎日どうぞ',102,268,9,WH,b=.04,fit=39)
    c.r(132,204,66,92,'#c9cdd0',4);c.r(138,210,54,13,'#0c1510',2);c.t('130',176,216.5,10,'#ff5a30','e','Bold');c.r(139,229,30,9,'#1a1c1e',1.5);c.r(141,232.4,26,1.8,'#53b37a');c.r(176,228,13,11,'#8f959a',2);c.r(181.6,229.6,1.8,8,'#101214');c.r(139,244,22,17,'#1b2a44',2);c.o(150,252.5,5,'#5aa7e8');c.r(168,245,20,14,'#e9ecee',2);c.t('IC',178,252,8,BK,'e','Bold');c.r(143,268,15,20,'#6f767b',2);c.r(166,268,24,20,'#14171a',3)
    c.r(16,306,W-32,42,'#8c9296',4);c.r(20,310,W-40,34,'#121416',3);c.g(20,310,W-40,34,lambda X,Y:1+1.6*np.exp(-((Y-.16)/.10)**2));c.r(76,338,56,3,'#5c6266',1);c.r(8,356,W-16,3,'#00000000' and '#2a2c2e');c.g(0,0,W,H,lambda X,Y:1-.16*(np.exp(-X*W/2.2)+np.exp(-(1-X)*W/2.2)));c.end(id,.05)
vend('vend0','#e7ebec','#1f64b8','シュワット',0);vend('vend1','#c4221d','#8d1410','カランコロン',1);vend('vend2','#1d4f9e','#12336b','茶々丸',1)
# ---- 新聞の箱・ごみ箱・メーター ----
def news(id,body,name,sub):
    c=C(100,179,body);c.r(4,4,92,20,WH,2);c.t(name,50,14.5,15,BK,'e','Black',fit=86);c.r(8,29,84,92,'#15171a',4);c.r(12,33,76,84,'#eeece2',1);c.t(name,50,41,9.5,BK,'e','Black',fit=70);c.r(15,47.5,70,.8,BK);c.t(sub,50,54,8.5,BK,'e','Bold',fit=68);k=np.array([92,112,126]);c.r(15,60,40,30,tuple(int(v) for v in k),0);c.r(15,78,40,12,'#5c6a4c');c.p([(20,78),(28,66),(36,78)],'#cfd2cc');c.r(38,68,12,10,'#b8a68a')
    for x,y0 in((59,60),(15,93),(38.5,93),(62,93)):
        for j in range(12 if y0<70 else 8):
            if y0+j*2.7<115:c.r(x,y0+j*2.7,(26 if x==59 else 20)*(.72+.28*rng.random()),1.1,'#66686a')
    c.g(12,33,76,84,lambda X,Y:1+.22*np.exp(-((X+Y*.7-.75)/.12)**2));c.r(38,127,24,7,'#2b2e30',3);c.r(6,140,88,32,body);c.t('FREE' if 'WEEK' in name else '75¢',50,156,20,WH,'e','Black');c.end(id)
news('news0','#1f4b93','THE DOME POST','CHERRY TREES IN BLOOM');news('news1','#b7261f','MORNING HERON','BRIDGE OPENS TODAY');news('news2','#d6a21b','CITY WEEKLY','WHERE TO EAT');news('news3','#2c2f31','HARBOR NEWS','SHIPS ARE BACK')
for id,k,a,b in(('binR','#2166b0','可回收物','RECYCLABLE'),('binK','#53585c','不可回收','OTHER WASTE')):
    c=C(72,72,k);cx,cy=36,28
    if id=='binR':
        for i in range(3):
            A=i*math.tau/3-math.pi/2;p=lambda r,t:(cx+math.cos(A+t)*r,cy+math.sin(A+t)*r);c.l([p(15,-.55),p(15,.55)],5,WH);c.p([p(21,.62),p(9,.62),p(15.6,1.25)],WH)
    else:c.p([(cx-13,cy-10),(cx+13,cy-10),(cx+9,cy+15),(cx-9,cy+15)],WH);c.r(cx-16,cy-16,32,4,WH,1)
    c.t(a,36,53,12,WH,b=.05,fit=62);c.t(b,36,65,7,WH,'e','SemiBold',fit=60);c.end(id)
c=C(56,95,'#565d62');c.r(5,7,46,34,'#1a1f1c',4);c.r(8,10,40,28,'#9fb08f',2);c.t('0:45',28,24,15,'#1c241a','e','Bold');c.r(8,46,40,20,'#f1c21a',2);c.t('2 HR MAX',28,56,8,BK,'e','Bold',fit=36);c.r(12,72,20,3,'#101214',1);c.o(41,74,5,'#9aa1a5');c.r(10,82,36,8,'#2a6fb5',2);c.end('meter')
# ---- 日本の小物 ----
c=C(52,121,'#f7f7f3');c.r(2,2,48,117,'#f7f7f3',3,'#d9541a',2);c.v('注意',26,8,82,34,RED,b=.09);c.t('カーブ',26,93,11,BK,b=.05,fit=40);c.t('ミラー',26,107,11,BK,b=.05,fit=40);c.end('chui')
c=C(32,54,'#f3c213');c.r(1,1,30,52,'#f3c213',1,BK,1);c.p([(16,7),(27,26),(5,26)],BK);c.p([(16,12),(23,24),(9,24)],'#f3c213');c.r(15,15,2.2,5.5,BK)
for i in range(4):c.r(5,31+i*5,22-5*(i%2),1.8,BK)
c.end('tagY');c=C(36,100,'#efefe9');c.r(1,1,34,98,'#efefe9',1,'#70757a',1);c.v('空き地幹',18,5,56,13,BK,b=.03)
c.t('27',18,66,17,BK,'e','Bold');c.r(6,77,24,.9,BK);c.t('N 3',18,87,11,BK,'e','SemiBold');c.end('tagW')
def flag(id,bg,k,m):
    c=C(100,324,bg);c.g(0,0,100,324,lambda X,Y:1.05-.16*Y);c.r(0,0,100,12,k);c.r(0,300,100,24,k)
    for x,y,r in((50,52,30),(20,92,10),(82,100,8),(24,20,7),(86,24,9)):
        for i in range(5):a=i*math.tau/5-math.pi/2;c.o(x+math.cos(a)*r*.56,y+math.sin(a)*r*.56,r*.44,'#fbe6ec' if bg!='#fbf3ee' else '#ee9ab4')
        c.o(x,y,r*.20,'#d5486f')
    c.v(m,50,112,292,31,WH if bg!='#fbf3ee' else '#8b2342',b=.07);c.end(id,.04)
flag('flag0','#c8466b','#8b2342','空き地通り');flag('flag1','#23386b','#152347','商店街')
for i,(bg,k,m,s,a) in enumerate([('#f7f7f2','#0b57a4','ふくろう歯科','この先','50m'),('#f6d21c','#1b1b1b','三日月質店','つぎの角','左へ'),('#0d6b46','#ffffff','そろばん塾','ひらめき','2階'),('#f7f7f2','#c4161c','金魚湯','まっすぐ','100m'),('#1d3f8f','#ffffff','トキワ時計店','修理します','右へ'),('#f7efe0','#6a2c14','お好み焼鉄丸','営業中','すぐ')]):
    c=C(100,294,bg);c.r(3,3,94,288,bg,3,k,2);c.v(m,50,12,206,34,k,b=.06);c.r(8,212,84,2,k);c.t(s,50,230,17,k,b=.05,fit=80);c.t(a,50,254,24,k,b=.08,fit=80);c.p([(24,283),(60,283),(60,289),(78,279.5),(60,270),(60,276),(24,276)],k);c.end('ad%d'%i,.16)
c=C(136,136,'#f8f8f4');c.o(68,68,68,'#1b5fae');c.o(68,68,60,'#f8f8f4');c.d.pieslice([8*S,8*S,128*S,128*S],180,360,fill='#e8721c');c.t('バス',68,38,29,WH,b=.08);c.t('空き地通り',68,82,20,BK,b=.06,fit=104);c.t('Akichi-dori',68,103,11,BK,'e','SemiBold');c.end('busT')
c=C(100,215,'#f8f8f4');c.r(0,0,100,24,'#1b5fae');c.t('時刻表',50,12,14,WH,b=.05)
for i in range(19):
    y=30+i*9.6;c.r(5,y+8.4,90,.5,'#a9adb0');c.t(str(5+i),12,y+4,7,'#1b5fae','e','Bold')
    for j in range(int(3+3*math.sin(i*.5)**2)+(i%2)):c.t('%02d'%((j*11+i*3)%60),27+j*11.5,y+4,5.6,'#3a3d40','e','Medium')
c.end('timeT',.04)
# ---- 歩行者用の信号の絵（白い所だけが光る） ----
c=C(64,64,'#000');man(c,32,61,58,'#fff',0);c.end('icS',0);c=C(64,64,'#000');man(c,32,61,58,'#fff',1);c.end('icW',0)
c=C(64,64,'#000');c.r(20,27,25,28,'#fff',8)
for i,(x,h) in enumerate(((22.6,18),(29.2,23),(35.8,22),(42.4,17))):c.l([(x,34),(x,32-h+6)],5.4,'#fff')
c.l([(24,48),(13,36)],6.4,'#fff');c.end('icH',0)
c=C(160,32,'#000')
for i in range(10):c.t(str(i),16*i+8,16.5,27,'#fff','e','Bold',sx=.86)
c.end('dg',0)
print('面積の割合',round(sum((a[1].size[0]+4)*(a[1].size[1]+4) for a in cells)/N/N,3),file=sys.stderr)
# ---- 1枚に並べる（大きい順に、いちばんぴったりのすき間へ） ----
A=Image.new('RGB',(N,N),(120,122,120));PF={};free=[(0,0,N,N)]   # free=まだ空いている四角
for id,im in sorted(cells,key=lambda a:(-max(a[1].size),-a[1].size[0]*a[1].size[1])):
    w,k=im.size;W,H=w+4,k+4;fit=[(min(r[2]-W,r[3]-H),max(r[2]-W,r[3]-H),r) for r in free if r[2]>=W and r[3]>=H]
    if not fit:raise SystemExit('入りきらない '+id)
    x,y=min(fit)[2][:2];n=[]
    for r in free:
        X,Y,Q,R=r
        if x>=X+Q or x+W<=X or y>=Y+R or y+H<=Y:n.append(r);continue
        if x>X:n.append((X,Y,x-X,R))
        if x+W<X+Q:n.append((x+W,Y,X+Q-x-W,R))
        if y>Y:n.append((X,Y,Q,y-Y))
        if y+H<Y+R:n.append((X,y+H,Q,Y+R-y-H))
    free=[r for i,r in enumerate(n) if not any((q[0]<=r[0] and q[1]<=r[1] and q[0]+q[2]>=r[0]+r[2] and q[1]+q[3]>=r[1]+r[3]) and (q!=r or j<i) for j,q in enumerate(n) if j!=i)]
    a=np.pad(np.asarray(im),((2,2),(2,2),(0,0)),'edge');A.paste(Image.fromarray(a),(x,y));PF[id]=[x+2,y+2,w,k]
y=sum(v[2]*v[3] for v in PF.values())/N/N
A.save(OUT+'/props.webp',quality=88,method=6);print('const PF='+json.dumps(PF,separators=(',',':')).replace('"','')+';');print('使った割合',round(y,3),os.path.getsize(OUT+'/props.webp'),file=sys.stderr)
if len(sys.argv)>2:A.save(sys.argv[2])
