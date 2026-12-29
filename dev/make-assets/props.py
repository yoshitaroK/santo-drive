#!/usr/bin/env python3
# 標識・自動販売機・ポスト・新聞の箱・電柱の広告など、道ばたの小物の絵をまとめて作る：
#   python3 props.py <assets> [確かめる絵.png]   → props.webp を書き、src/3e_props.js に貼る表 PF を表示する
# すべて計算で描く（写真は使わない）。店・新聞・通りの名前はすべて架空
import sys,json,math,os,numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
OUT=sys.argv[1];S=4;N=1024;NH=1536
JP='/usr/share/fonts/opentype/ipafont-gothic/ipagp.ttf';EN='/usr/share/fonts/opentype/inter/Inter-%s.otf'
rng=np.random.default_rng(5);cells=[]
SER='/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf';ZH='/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc'   # s=石に彫った文字 z=中国語
def F(p,z,w='Bold'):return ImageFont.truetype({'j':JP,'s':SER,'z':ZH}.get(p) or EN%w,int(z))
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
# ---- 暮らしの小物（版 5.1）：駐車場・公園・店の前・家の前 ----
YE='#f6c80e'
c=C(84,150,YE);c.r(3,3,78,144,YE,5,BK,2);c.o(42,42,30,BK);c.t('P',43,43,48,YE,'e','Black');c.t('24h',42,86,20,BK,'e','Black');c.t('ほしパーク',42,107,14,BK,b=.07,fit=72);c.r(8,119,68,22,'#c4161c',3);c.t('コイン駐車場',42,130.5,10.5,WH,b=.06,fit=62);c.end('pkP',.06)
c=C(64,36,'#0a0c0b');c.t('空',32,18.5,27,'#4dff74',b=.03);c.end('pkE',0)
c=C(110,150,'#fbfbf6');c.r(0,0,110,34,YE);c.o(17,17,12,BK);c.t('P',17.4,17.4,18,YE,'e','Black');c.t('ほしパーク',68,12.5,13,BK,b=.06,fit=74);c.t('空き地通り 第2',68,26,8,BK,b=.04,fit=74)
for i,(a,b,d) in enumerate((('8:00～20:00','60分','200'),('20:00～8:00','60分','100'))):y=38+i*30;c.r(5,y,100,27,'#eef1f3',3);c.t(a,31,y+8,8,BK,b=.04,fit=46);c.t(b,31,y+19,9,BK,b=.05);c.t(d,74,y+14.5,23,RED,'e','Black');c.t('円',99,y+19,9,RED,b=.06)
c.r(5,99,100,27,RED,3);c.t('24時間 最大',31,112.5,8.5,WH,b=.05,fit=47);c.t('900',74,113,22,YE,'e','Black');c.t('円',99,118,9,YE,b=.06)
for i in range(3):c.r(8,131+i*5.6,92-14*i,1.7,'#70757a')
c.end('pkR',.07)
c=C(72,130,'#e9ebea');c.r(0,0,72,20,'#1d5fae');c.t('精算機',36,10.5,13,WH,b=.06);c.r(8,26,56,32,'#15181a',3);c.r(11,29,50,26,'#20354a',1.5);c.t('車室番号を',36,37,7,'#cfe6f7',b=.03);c.t('押してください',36,47,7,'#cfe6f7',b=.03,fit=46)
for i in range(12):x,y=10+(i%3)*10.5,64+i//3*9.2;c.r(x,y,8.6,7.4,'#f6f6f4' if i!=11 else '#d8322a',1.4,'#8e9498',.5);c.t('123456789C0E'[i],x+4.3,y+4,5.6,BK if i!=11 else WH,'e','Bold')
c.r(46,64,18,6,'#2a2d30',1);c.r(54,65,2,4,'#0a0a0a');c.r(46,74,18,10,'#2f8a55',1.5);c.r(48,78,14,2,'#0c100d');c.o(55,93,4.6,'#b5babd');c.r(8,106,26,12,'#2a2d30',2);c.r(40,106,24,14,'#1a1c1e',2);c.end('pay',.08)
c=C(150,50,'#2c6b45');c.r(2,2,146,46,'#2c6b45',4,'#e9e4cf',1.6);c.o(24,25,8,'#f4c63a')
for i in range(8):a=i*math.pi/4;c.l([(24+math.cos(a)*11,25+math.sin(a)*11),(24+math.cos(a)*14.5,25+math.sin(a)*14.5)],2,'#f4c63a')
c.t('ひだまり公園',93,21,18,'#f7f3e4',b=.05,fit=100);c.t('Hidamari Park',93,39,9,'#f7f3e4','e','SemiBold');c.end('kpN',.08)
c=C(84,66,'#f4f1e6');c.r(1.5,1.5,81,63,'#f4f1e6',2,'#2c6b45',2);c.t('公園のやくそく',42,11,9,'#2c6b45',b=.05,fit=70)
for i in range(6):c.o(10,22+i*7,1.4,RED);c.r(14,20.6+i*7,58-9*(i%3),2,'#4a4e52')
c.end('kpR',.1)
for i,(bg,k,m,e) in enumerate(((RED,WH,'営業中',YE),('#f4c21a','#8a1410','生ビール','#8a1410'),('#15171a','#f6e6c4','らーめん',RED),('#fbfaf5','#c4161c','大売出し','#1d3f8f'))):
    c=C(44,150,bg);c.r(0,0,44,9,e);c.r(0,141,44,9,e);c.v(m,22,16,134,28,k,b=.08);c.g(0,0,44,150,lambda X,Y:1+.10*np.sin(Y*9+X*3+i));c.end('nb%d'%i,.05)
def chalk(id,fr,T1,L,col='#f3efe2'):   # 店の前の立て看板（黒板）
    c=C(78,112,fr);c.r(5,5,68,102,'#1e2a26',1.5);c.g(5,5,68,102,lambda X,Y:1+.16*np.sin(X*11+Y*5)*np.sin(Y*13-X*4));c.t(T1[0],39,16,T1[1],T1[2],T1[3],b=.05,fit=60);c.r(12,25,54,1,col)
    for x,y,z,m,k,f in L:c.t(m,x,y,z,k,f,'Bold',b=.03 if f=='j' else 0,fit=62)
    return c
c=chalk('ab0','#7a4a28',('本日のランチ',10,'#ffd95a','j'),[(39,37,8.5,'日替わり定食','#f3efe2','j'),(39,49,12,'780円','#ff9f8a','j'),(39,64,8.5,'から揚げ定食','#f3efe2','j'),(39,76,12,'850円','#ff9f8a','j'),(39,95,8,'ごはん大盛り無料','#9fe0b0','j')]);c.end('ab0',.05)
c=chalk('ab1','#2b2e31',('COFFEE & CAKE',9,'#ffd95a','e'),[(39,84,8.5,'ケーキセット','#f3efe2','j'),(39,97,11,'680円','#ff9f8a','j')]);c.p([(24,44),(54,44),(50,68),(28,68)],'#f3efe2');c.o(55,54,6.5,'#f3efe2');c.o(55,54,3.6,'#1e2a26');c.r(20,70,38,2.4,'#f3efe2',1)
for x in(32,39,46):c.l([(x,40),(x+2,36),(x-1,32)],1.3,'#f3efe2')
c.end('ab1',.05)
c=C(78,112,WH);c.r(0,0,78,112,'#5b2c86');c.r(4,4,70,104,'#6f3aa0',3);c.o(39,40,22,'#f4e6ff');c.o(48,34,18,'#6f3aa0');c.t('占い',39,76,22,'#ffe27a',b=.07);c.t('20分 1000円',39,96,10,WH,b=.05,fit=62);c.end('ab2',.05)
c=C(78,112,'#fbfbf7');c.r(0,0,78,26,'#e4572e');c.t('おすすめ',39,13.5,14,WH,b=.07,fit=66);c.r(8,31,62,34,'#d9a15a',3);c.o(39,48,24,'#f7f3ea',12);c.o(39,47,18,'#b5521c',8);c.o(32,45,5,'#e9d28a');c.o(45,49,6,'#5d8a35',4);c.t('特製カレー',39,76,12,BK,b=.06,fit=66);c.t('700円',39,96,20,RED,b=.08);c.end('ab3',.05)
def paper(c,x,y,w,h,bg,hd,m,k):
    c.r(x,y,w,h,bg);c.r(x,y,w,h*.24,hd);c.t(m,x+w/2,y+h*.125,h*.13,k,b=.05,fit=w*.86)
    for i in range(int((h*.68)/5)):c.r(x+w*.1,y+h*.32+i*5,w*(.78-.2*((i*7)%3)/2),1.5,'#6d7276')
c=C(150,96,'#3f6b52');c.g(0,0,150,96,lambda X,Y:1+.05*np.sin(X*40)*np.sin(Y*30));c.r(0,0,150,14,'#e9e6da');c.t('掲 示 板',75,7.4,10,'#2c4a3a',b=.05)
paper(c,7,20,32,44,'#fbfaf4','#d8322a','夏まつり',WH);paper(c,44,19,30,42,'#fdf6c9','#1d5fae','防犯だより',WH);paper(c,79,22,30,42,'#f7fbff','#2f8a55','清そうの日',WH);paper(c,114,18,30,42,'#fff4ee','#e8842c','ラジオ体操',WH);paper(c,20,68,34,24,'#fbfaf4','#6f3aa0','まいご猫',WH);paper(c,96,68,40,24,'#fbfaf4','#33383c','工事のお知らせ',WH);c.end('kei',.06)
c=C(96,68,'#dcdcd4');c.r(0,0,96,68,'#dcdcd4',3,'#b9b9b1',1);c.o(37,34,29,'#c3c4bd');c.o(37,34,27,'#24282a')
for i in range(9):c.d.ellipse([(37-27+i*3)*S,(34-27+i*3)*S,(37+27-i*3)*S,(34+27-i*3)*S],outline='#b9bbb5',width=int(1.1*S))
for i in range(4):a=i*math.pi/4;c.l([(37-math.cos(a)*27,34-math.sin(a)*27),(37+math.cos(a)*27,34+math.sin(a)*27)],1.1,'#b9bbb5')
c.o(37,34,5,'#c9cac4');c.r(71,6,20,56,'#d2d2ca',1);c.t('KAZE',81,13,6,'#4b6a8f','e','Bold')
for i in range(8):c.r(73,22+i*4.6,16,1.4,'#8f918b')
c.end('acu',.14)
c=C(64,84,'#fbfaf5');c.r(0,0,64,40,'#17365c');c.t('TO LET',32,21,17,WH,'e','ExtraBold',fit=56);c.t('Finch & Rowe',32,54,9,'#17365c','e','Bold',fit=56);c.r(10,64,44,2,'#c9a24a');c.t('Lettings',32,74,7,'#17365c','e','SemiBold');c.end('tl0',.06)
c=C(64,84,'#a3182a');c.t('FOR',32,18,14,WH,'e','ExtraBold');c.t('SALE',32,36,19,WH,'e','ExtraBold',fit=56);c.r(0,52,64,32,'#fbfaf5');c.t('Harbour',32,62,10,'#a3182a','e','Bold');c.t('Homes',32,74,10,'#a3182a','e','Bold');c.end('tl1',.06)
c=C(72,72,'#1f4f96');c.o(36,36,35,'#eef3fa');c.o(36,36,32.6,'#1f4f96');c.t('ADA',36,20,8.5,WH,'e','SemiBold');c.t('MERRIWEATHER',36,30,7.6,WH,'e','SemiBold',fit=58);c.t('1834–1901',36,39.5,6.6,WH,'e','Medium');c.t('Clockmaker',36,48.5,7,WH,'e','Medium');c.t('lived here',36,57,6.4,WH,'e','Medium');c.end('plq',.03)
c=chalk('abE','#23262a',('TODAY',12,'#ffd95a','e'),[(39,36,9,'Pie & Mash','#f3efe2','e'),(39,47,11,'9.50','#ff9f8a','e'),(39,61,9,'Fish & Chips','#f3efe2','e'),(39,72,11,'11.00','#ff9f8a','e'),(39,86,9,'Sunday Roast','#f3efe2','e'),(39,97,11,'14.00','#ff9f8a','e')]);c.end('abE',.05)
c=C(62,150,'#e79bb0');c.g(0,0,62,150,lambda X,Y:1.06-.2*Y)
for x,y,q in((31,30,20),(12,64,9),(50,70,11),(20,128,12),(48,120,8)):
    for i in range(5):a=i*math.tau/5-math.pi/2;c.o(x+math.cos(a)*q*.56,y+math.sin(a)*q*.56,q*.44,'#fdf0f3')
    c.o(x,y,q*.2,'#c9456a')
c.t('CHERRY',31,84,12,'#7a1f3d','e','Black',fit=54);c.t('BLOSSOM',31,97,12,'#7a1f3d','e','Black',fit=54);c.t('WEEKS',31,110,12,'#7a1f3d','e','Black',fit=54);c.end('bnD0',.04)
c=C(62,150,'#1c2f55');c.r(0,0,62,8,'#c9a24a');c.r(0,142,62,8,'#c9a24a')
c.p([(31,22),(54,40),(8,40)],'#efe9d8');c.r(8,42,46,4,'#efe9d8')
for x in(11,20,29,38,47):c.r(x,48,4.4,26,'#efe9d8')
c.r(6,76,50,5,'#efe9d8');c.t('MUSEUM',31,98,12,'#efe9d8','e','ExtraBold',fit=54);c.t('ROW',31,113,14,'#efe9d8','e','ExtraBold');c.t('Free entry',31,130,8,'#c9a24a','e','SemiBold');c.end('bnD1',.04)
c=chalk('abC','#8d1c1a',('今日特价',13,'#ffd95a','j'),[(39,40,11,'生煎包','#f3efe2','j'),(39,54,12,'12元','#ff9f8a','j'),(39,72,11,'葱油面','#f3efe2','j'),(39,86,12,'15元','#ff9f8a','j')]);c.end('abC',.05)
c=C(64,40,'#e0ac1c');c.r(0,0,64,40,'#e0ac1c',2,'#a87c0c',1.6);c.r(18,3,28,8,'#7a5a08',3);c.r(20,4.5,24,5,'#15130c',2);c.t('ほしビール',32,24,10.5,'#a51a14',b=.08,fit=54);c.r(4,33,56,2,'#a87c0c');c.end('crB',.12)
c=C(44,64,'#c9ccc8');c.r(1,1,42,62,'#c9ccc8',3,'#8f948f',1);c.o(22,22,15,'#eef2f2');c.r(12,15,20,6,'#15181a',1);c.t('04718',22,18,5.6,WH,'e','Bold');c.o(22,29,3.6,'#b0b4b6');c.r(10,42,24,12,'#f3f3ee',1);c.t('電気',22,48,8,BK,b=.04);c.end('emt',.12)
c=C(42,92,'#1d5fae');c.r(1.5,1.5,39,89,'#1d5fae',3,WH,1.4);c.v('駐輪場',21,8,58,15,WH,b=.06)
for x in(12,30):c.d.ellipse([(x-6)*S,(76-6)*S,(x+6)*S,(76+6)*S],outline=WH,width=int(1.3*S))
c.l([(12,76),(18,66),(27,66),(30,76)],1.4,WH);c.l([(18,66),(21,76),(27,66)],1.4,WH);c.l([(12,76),(21,76)],1.4,WH);c.l([(27,66),(26,62),(30,61)],1.4,WH);c.end('byk',.06)
c=C(58,82,'#fbf6e6');c.r(0,0,58,82,'#1f3f86')
for i in range(9):a=i*math.tau/9;c.l([(29+math.cos(a)*7,28+math.sin(a)*7),(29+math.cos(a)*19,28+math.sin(a)*19)],3,['#ffd23a','#ff6a4a','#7ce0ff'][i%3])
c.t('夏まつり',29,60,13,'#fff2b8',b=.08,fit=50);c.t('8月2日 塔の広場',29,74,6.4,WH,b=.04,fit=50);c.end('ps0',.06)
c=C(58,82,'#f5d21b');c.r(2,2,54,78,'#f5d21b',2,BK,1.6);c.r(14,16,26,15,BK,3);c.o(38,23.5,6,'#dfe4e6');c.o(38,23.5,3,BK);c.t('防犯カメラ',29,46,11,BK,b=.08,fit=50);c.t('作動中',29,63,15,RED,b=.09,fit=50);c.end('ps1',.08)
c=C(58,82,'#ece5d4');c.o(29,30,20,'#d1472f');c.p([(6,52),(20,30),(30,44),(40,34),(54,52)],'#24473d');c.t('山の写真展',29,63,9.6,BK,b=.06,fit=50);c.t('ギャラリー月',29,75,6.6,BK,b=.04,fit=46);c.end('ps2',.06)
c=C(58,82,'#fdfdfb');c.r(0,0,58,22,RED);c.t('貸店舗',29,11.5,14,WH,b=.08);c.t('1階 12坪',29,36,10,BK,b=.05,fit=50);c.r(8,45,42,18,'#e9ecee');c.r(12,49,12,14,'#a9bccb');c.r(28,49,18,9,'#a9bccb');c.t('三日月不動産',29,73,7.4,'#1d3f8f',b=.06,fit=50);c.end('ps3',.08)
c=C(64,64,'#f7f6f0');c.o(32,32,32,'#f7f6f0')
for i in range(12):a=i*math.pi/6;q=5 if i%3 else 8;c.l([(32+math.cos(a)*(28-q),32+math.sin(a)*(28-q)),(32+math.cos(a)*28,32+math.sin(a)*28)],1.6 if i%3 else 3,BK)
c.l([(32,32),(20,21)],3.6,BK);c.l([(32,34),(44,14)],2.4,BK);c.o(32,32,3,BK);c.end('clk',.04)
def rug(id,A,B,D,E,sd):   # 砂漠の街の敷物
    c=C(92,140,A);c.r(4,4,84,132,B);c.r(8,8,76,124,A);c.r(11,11,70,118,D)
    for k in range(12):
        for x in(6,86):c.p([(x,6+k*11.4),(x+2,11+k*11.4),(x,16+k*11.4),(x-2,11+k*11.4)],E)
    for k in range(3):
        y=33+k*37
        for q,col in((22,A),(17,E),(12,B),(6,D)):c.p([(46,y-q),(46+q*1.35,y),(46,y+q),(46-q*1.35,y)],col)
        for x in(18,74):
            for q,col in((8,E),(5,A)):c.p([(x,y+18-q),(x+q,y+18),(x,y+18+q),(x-q,y+18)],col)
    c.g(0,0,92,140,lambda X,Y:1+.05*np.sin(Y*420)+.04*np.sin(X*300));c.end(id,.12)
rug('rug0','#7d1f1c','#d8b27a','#a3352a','#1f3352',0);rug('rug1','#1f3a52','#d9c39a','#2f5f74','#b5472a',1);rug('rug2','#8a5a22','#efe0bd','#b9822f','#5c1f1a',2)
# ---- DC風：店の前の看板、役所の石の表札、旗、ホットドッグの屋台 ----
c=chalk('abD','#2b2e31',('TODAY',12,'#ffd95a','e'),[(39,36,9,'Hot Pastrami','#f3efe2','e'),(39,47,11,'9.50','#ff9f8a','e'),(39,61,9,'Crab Soup','#f3efe2','e'),(39,72,11,'6.00','#ff9f8a','e'),(39,86,9,'Iced Tea','#f3efe2','e'),(39,97,11,'2.50','#ff9f8a','e')]);c.end('abD',.05)
c=chalk('abK','#3a2a1e',('COFFEE',12,'#ffd95a','e'),[(39,36,9,'Latte','#f3efe2','e'),(39,47,11,'4.50','#ff9f8a','e'),(39,61,9,'Cold Brew','#f3efe2','e'),(39,72,11,'4.00','#ff9f8a','e'),(39,86,9,'Berry Muffin','#f3efe2','e'),(39,97,11,'3.00','#ff9f8a','e')]);c.end('abK',.05)
for i,(m,e) in enumerate((('BUREAU OF RIVERS','ESTABLISHED 1891'),('HALL OF RECORDS','READING ROOM · EAST DOOR'),('HARBOR WORKS OFFICE','ESTABLISHED 1904'))):
    c=C(168,50,'#c9c1b0');c.g(0,0,168,50,lambda X,Y:1+.05*np.sin(X*37+i)*np.sin(Y*19+X*11));c.r(3,3,162,44,None,1,'#8f8774',.8)
    c.t(m,84.6,20.8,15,'#ece6d8','s',fit=146);c.t(m,84,20,15,'#3a352b','s',fit=146);c.r(64,31.6,40,.9,'#6f6857');c.t(e,84,38.4,6.4,'#4a4438','s',fit=110);c.end('sgB%d'%i,.10)
c=C(108,66,'#f3f0e8')
for i in range(5):c.r(0,i*14.7,108,7.3,'#a8242f')
c.r(0,0,46,36.6,'#1d2f5c');c.p([(23,8),(33,17),(13,17)],'#f3f0e8');c.r(12.4,18,21.2,2,'#f3f0e8')
for x in(13.4,18.4,23.4,28.4):c.r(x,21,2.4,8,'#f3f0e8')
c.r(11.4,30,23.2,2.2,'#f3f0e8');c.end('fgA',.05)
c=C(108,66,'#f3f0e8');c.r(0,36,108,8,'#1d3a63');c.r(0,50,108,8,'#1d3a63')
for x in(30,54,78):c.p([(x,8),(x+8,19),(x,30),(x-8,19)],'#c9932a')
c.end('fgB',.05)
c=C(150,74,'#f2c230');c.r(0,0,150,27,'#b3261e');c.t('HILLTOP HOT DOGS',75,14,14,'#fff3d2','e','Black',fit=136);c.r(8,45,52,13,'#c98a45',6);c.r(5,41,58,9,'#a8401e',4.5);c.r(8,51,52,9,'#d9a05a',4.5);c.l([(12,45),(20,43),(28,46.4),(36,43),(44,46.4),(54,43.6)],1.8,'#ffd83a')
for i,(m,e) in enumerate((('HOT DOG','4'),('PRETZEL','3'),('SODA','2'))):c.t(m,92,36+i*13,9,'#5a1712','e','ExtraBold',fit=46);c.t('$'+e,133,36+i*13,11,'#b3261e','e','Black')
c.end('crtA',.07)
# ---- 上海風：川ぞいの案内図、飲み物の売店 ----
c=C(130,86,'#eef1ee');c.r(0,0,130,17,'#1b4f7a');c.t('江岸步道 导览图',46,8.8,10.5,WH,'z',b=.05,fit=80);c.t('RIVERSIDE WALK',106,9,5.6,'#cfe2ee','e','Bold',fit=42)
c.r(4,21,122,61,'#dfe3d2');c.p([(56,21),(74,21),(80,40),(74,60),(80,82),(60,82),(55,60),(61,40)],'#8fc1dc')
for x,y,w,h in((8,25,18,14),(30,25,18,14),(8,44,18,15),(30,44,20,15),(8,64,18,14),(30,64,18,14),(86,25,14,18),(104,25,18,12),(86,50,14,12),(104,44,18,18),(86,68,14,11),(104,68,18,11)):c.r(x,y,w,h,'#f6efdc',1.4,'#c9bfa2',.7)
c.r(51,21,3.4,61,'#f3a65a');c.r(4,40.6,122,2.6,'#ffffff');c.p([(113,28),(116.4,36),(109.6,36)],'#8a5aa8');c.o(113,53,4.6,'#4f9a62');c.o(52.7,60,3.4,RED);c.r(16,55.6,33,8.6,RED,2);c.t('您在此处',32.5,60,6.6,WH,'z',b=.05);c.end('mapS',.05)
c=C(170,38,'#1f6f74');c.r(0,34,170,4,'#e9c46a');c.t('江风冰饮',52,17,25,'#fff6e2','z',b=.05,fit=92);c.t('RIVER BREEZE',130,12,9.4,'#e9c46a','e','ExtraBold',fit=66);c.t('COLD DRINKS',130,23,8,'#d6ecea','e','SemiBold',fit=66);c.end('kioS',.05)
c=C(130,60,'#fbf6ea');c.r(0,0,130,60,'#fbf6ea',2,'#1f6f74',1.6)
for i,(m,e,k) in enumerate((('柠檬茶','12元','#f2c230'),('酸梅汤','10元','#8c2f3a'),('冰奶茶','15元','#b98a5a'))):
    x=22+i*43;c.p([(x-9,8),(x+9,8),(x+6.6,31),(x-6.6,31)],k);c.r(x-10,6,20,3,'#ffffff',1,'#b9b4a6',.5);c.l([(x+2,6),(x+5,1.6)],1.4,'#d8503a');c.t(m,x,39,8.6,'#2a2a28','z',b=.04,fit=38);c.t(e,x,51,10,RED,'z',b=.06)
c.end('kioM',.05)
# ---- バルカ：市場の木の看板（絵の具で書いた） ----
for i,(bg,k,m) in enumerate((('#1f6f6a','#f0dfbe','MINT TEA'),('#b06a1c','#fbeccb','DATES & SPICE'),('#7a2320','#f0d9a8','CARPETS'))):
    c=C(140,38,bg);c.g(0,0,140,38,lambda X,Y:1+.10*np.sin(Y*26+np.sin(X*5)*1.5)+.05*np.sin(X*61));c.r(3,3,134,32,None,2,k,1.3)
    for x in(12,128):c.p([(x,10),(x+5,19),(x,28),(x-5,19)],k);c.p([(x,14.6),(x+2.4,19),(x,23.4),(x-2.4,19)],bg)
    c.t(m,70,19.5,17,k,'s',fit=100);c.end('wdB%d'%i,.22)
# ---- 歩行者用の信号の絵（白い所だけが光る） ----
c=C(64,64,'#000');man(c,32,61,58,'#fff',0);c.end('icS',0);c=C(64,64,'#000');man(c,32,61,58,'#fff',1);c.end('icW',0)
c=C(64,64,'#000');c.r(20,27,25,28,'#fff',8)
for i,(x,h) in enumerate(((22.6,18),(29.2,23),(35.8,22),(42.4,17))):c.l([(x,34),(x,32-h+6)],5.4,'#fff')
c.l([(24,48),(13,36)],6.4,'#fff');c.end('icH',0)
c=C(160,32,'#000')
for i in range(10):c.t(str(i),16*i+8,16.5,27,'#fff','e','Bold',sx=.86)
c.end('dg',0)
# ---- 東京風の屋上：ビル用の室外機（正面・上）、受水そうの板、変電設備の箱、階段室の戸、空気の口、太陽光の板 ----
def coil(c,x,y,w,h,bg='#2b2f31',st=2.6,k='#c9cac2'):   # 奥の暗いひれと、手前の細い針金
    c.r(x,y,w,h,bg)
    for i in range(int(w/1.6)):c.r(x+i*1.6,y,.5,h,'#4a5052')
    for i in range(int(h/st)+1):c.r(x,min(y+i*st,y+h-.7),w,.8,k)
    for i in range(1,4):c.r(x+w*i/4-.5,y,1,h,k)
c=C(80,128,'#d6d6ce');c.r(0,0,80,128,'#d6d6ce',2,'#a9aaa2',1);coil(c,6,8,68,50);c.r(0,62,80,1.6,'#8e9088');c.r(39.4,63,1.2,58,'#9a9c94');c.r(5,68,30,48,'#dcdcd5',1,'#b7b8b0',.8);c.r(45,68,30,48,'#dcdcd5',1,'#b7b8b0',.8)
for x in(14,54):c.r(x,88,12,5,'#5a5e5e',1.5)
c.t('KAZE',20,74.5,6,'#4b6a8f','e','Bold');c.r(50,72,20,8,'#f1efe2',0,'#8b8d86',.5)
for i in range(3):c.r(52,73.6+i*2,14,.7,'#6a6d6d')
c.r(0,121,80,7,'#7d807a');c.end('vrf',.20)
c=C(96,84,'#cfcfc7');c.r(0,0,96,84,'#cfcfc7',2,'#a4a59d',1);c.o(48,42,37,'#a9aaa2');c.o(48,42,35,'#16191a')
for i in range(5):
    a0=i*2*math.pi/5;c.p([(48+math.cos(a0+t)*r,42+math.sin(a0+t)*r) for t,r in((0,8),(.10,32),(.62,31),(.55,9))],'#3d4345')
c.o(48,42,9,'#565c5e')
for i in range(8):c.d.ellipse([(48-34+i*4)*S,(42-34+i*4)*S,(48+34-i*4)*S,(42+34-i*4)*S],outline='#c2c3bb',width=int(.9*S))
for i in range(6):a=i*math.pi/6;c.l([(48-math.cos(a)*35,42-math.sin(a)*35),(48+math.cos(a)*35,42+math.sin(a)*35)],.9,'#c2c3bb')
c.end('vrfT',.22)
c=C(72,72,'#e3dfd0');c.g(0,0,72,72,lambda X,Y:1+.10*np.clip(1-np.abs(np.abs(X-.5)-np.abs(Y-.5))*9,0,1)-.13*np.clip(1-np.minimum(np.minimum(X,1-X),np.minimum(Y,1-Y))*16,0,1)+.05*np.clip(1-np.hypot(X-.5,Y-.5)*6,0,1))
for i in range(6):
    for q in((6+i*12,2.6),(6+i*12,69.4),(2.6,6+i*12),(69.4,6+i*12)):c.o(q[0],q[1],1.1,'#8f9189')
c.end('frp',.16)
c=C(128,116,'#cdc8b6');c.r(0,0,128,116,'#cdc8b6',1,'#8f8b7c',1.4)
for i in range(4):
    x=2+i*31;c.r(x+.6,4,29.8,104,'#d3cebd',0,'#a19d8d',.9);c.r(x+(25 if i%2==0 else 3),52,3,12,'#4c4f4e',1)
    for j in range(6):c.r(x+7,86+j*2.8,17,1.5,'#77766b')
for x in(64,):c.r(x-.6,2,1.2,108,'#8a8677')
c.r(10,22,17,13,'#f3c514',1,'#2a2a28',.8);c.p([(18.5,23.6),(24.6,33.6),(12.4,33.6)],'#1c1c1a');c.p([(18.5,25.6),(22.8,32.6),(14.2,32.6)],'#f3c514');c.l([(19.2,27),(17.4,30),(19.6,30),(18,32)],.7,'#1c1c1a')
c.r(34,22,27,13,WH,0,RED,1);c.t('高圧危険',47.5,28.6,6.6,RED,b=.08,fit=24);c.r(96,24,22,8,WH,0,'#6b6e6e',.6);c.t('変電設備',107,28,4.8,BK,b=.05,fit=20);c.r(0,110,128,6,'#6f6d63');c.end('cub',.24)
c=C(48,102,'#7f8a86');c.r(0,0,48,102,'#6c7672');c.r(3,3,42,99,'#8d9893',0,'#5f6864',.8);c.r(16,14,16,24,'#2a3336',1,'#aab2ae',1.4);c.l([(18,20),(29,15.6)],.7,'#6d7a7d')
for i in range(5):c.l([(16.6,16+i*5),(31.4,16+i*5)],.35,'#56646a')
c.r(37,52,4,9,'#c9cdca',1);c.r(32,55,8,2,'#dfe2e0',.8);c.r(3,90,42,12,'#7b8581');c.end('dorR',.24)
c=C(72,48,'#b9bdbb');c.r(0,0,72,48,'#a7acaa',1,'#7d8280',1)
for i in range(8):c.r(4,4+i*5.2,64,2.2,'#d2d6d3');c.r(4,6.2+i*5.2,64,2.6,'#3a3f40')
c.end('louv',.20)
c=C(60,96,'#16233c')
for i in range(6):
    for j in range(10):c.r(1.6+i*9.6,1.6+j*9.4,8.8,8.6,'#1b2d50' if (i+j)%2 else '#1a2a4a',.8)
for i in range(6):c.r(5.6+i*9.6,1,.7,94,'#8b98ad')
c.r(0,0,60,96,None,0,'#c5cacd',1.6);c.end('sol',.05)
print('面積の割合',round(sum((a[1].size[0]+4)*(a[1].size[1]+4) for a in cells)/N/NH,3),file=sys.stderr)
# ---- 1枚に並べる（大きい順に、いちばんぴったりのすき間へ） ----
A=Image.new('RGB',(N,NH),(120,122,120));PF={};free=[(0,0,N,NH)]   # free=まだ空いている四角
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
y=sum(v[2]*v[3] for v in PF.values())/N/NH
A.save(OUT+'/props.webp',quality=84,method=6);print('const PF='+json.dumps(PF,separators=(',',':')).replace('"','')+';');print('使った割合',round(y,3),os.path.getsize(OUT+'/props.webp'),file=sys.stderr)
if len(sys.argv)>2:A.save(sys.argv[2])
