# 紹介ページの写真（screenshots/）を撮り直す： WORK=作業用フォルダ python3 dev/photos.py [街の名前...]
# 操作ボタンを隠して、時速40kmくらいで走っているところを撮る。OpenCV が必要。snow だけ雪、ほかは雪なしで撮る
import cv2,json,os,subprocess,sys
D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));W=os.environ['WORK']
HIDE="for(const i of['lz','rz','toast'])$(i).style.display='none';"
GO="me.v=11;me.vx=me.fx*11;me.vz=me.fz*11;0"
GREEN="for(const n of nodes)if(n.sig){const a=n.arms.find(a=>Math.abs(Math.cos(a.ang))>.9);if(a){n.ph=a.grp;n.st='g';n.tm=99;n.dirty=true}}"
BUS="for(let n=0;n<3600;n++){tick(1/30);if(cars.some(c=>c.on&&c.type==='bus'&&c.x>me.x&&c.x-me.x<10&&c.z<me.z-13&&c.z>me.z-30))break}"  # 赤い2階建てバスが来るまで待つ
P={'tokyo':('T',2,"teleport(-62,225,0);",'',4),'london':('L',1,"teleport(-363.5,66,PI);",BUS,3),'washington':('D',0,"teleport(330,-91,PI/2);",'',4),
   'niigata':('N',1,"teleport(33,777,-PI/2);",GREEN,24),'shanghai':('S',2,"teleport(672,363,PI/2);",GREEN,24),
   'balka':('B',1,"teleport(70,-732.5,1.6);",'',6),'snow':('N',0,"teleport(33,777,-PI/2);",GREEN,24)}
want=sys.argv[1:] or list(P)
J=[{'f':'ph_'+n,'n':P[n][4],'js':"selectTown('%s');start();setTime(%d,true);%s%s%s%s"%(P[n][0],P[n][1],P[n][2],HIDE,P[n][3],GO)} for n in want]
for w in(0,1):
    g=[j for j,n in zip(J,want) if (n=='snow')==bool(w)]
    if g:subprocess.run(['node',D+'/dev/shot.js','h',json.dumps(g)],check=True,env={**os.environ,'PAGE':'file://%s/index.html?snow=%d'%(D,w)})
for n in want:
    i=cv2.resize(cv2.imread(W+'/ph_'+n+'.png'),(1600,900),interpolation=cv2.INTER_AREA)
    for q in range(90,60,-2):
        ok,b=cv2.imencode('.jpg',i,[cv2.IMWRITE_JPEG_QUALITY,q,cv2.IMWRITE_JPEG_PROGRESSIVE,1,cv2.IMWRITE_JPEG_OPTIMIZE,1])
        if len(b)<240000:break
    open(D+'/screenshots/'+n+'.jpg','wb').write(b.tobytes());print(n,'画質',q,len(b)//1024,'KB')
