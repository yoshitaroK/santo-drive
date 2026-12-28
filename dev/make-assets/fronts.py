# お店の正面（窓とドア 1.9m×3.0m）を、明るさをならした正面図で撮る。ガラスは透明。 python3 -I fronts.py <番号,…> <出力> [スレッド]
#  0-3 日本のアルミ / 4-7 日本の木 / 8-11 英国の木（白＝ゲームで色をかける） / 12-15 米国の金属と石 / 16-19 黒い金属 / 20-23 中国の木
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from roomlib import *
import roomlib as L
from PIL import Image,ImageDraw,ImageFont
W=1.9;H3=3.0;P=B+'rooms/';x0,x1=-W/2,W/2;PI=math.pi
FJ='/usr/share/fonts/opentype/ipafont-gothic/ipagp.ttf';FC='/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc'
def txt(name,t,fg,bg,w,h,z,ft=FJ,vert=0):
    q=Image.new('RGBA',(w,h),bg);d=ImageDraw.Draw(q);f=ImageFont.truetype(ft,z)
    if vert:
        n=len(t)
        for i,c in enumerate(t):d.text((w/2,h/2+(i-(n-1)/2)*z*1.08),c,font=f,fill=fg,anchor='mm')
    else:d.text((w/2,h/2),t,font=f,fill=fg,anchor='mm')
    q.save(P+name);return P+name
def card(a,b,z0,z1,y,img,al=True):plane([(a,y,z0),(b,y,z0),(b,y,z1),(a,y,z1)],pic(img,.8,0,al))
def rect(a,b,z0,z1,t,y0,y1,m,bv=.006):
    """わく"""
    box(a,a+t,y0,y1,z0,z1,m,bv,g=1);box(b-t,b,y0,y1,z0,z1,m,bv,g=1);box(a+t,b-t,y0,y1,z0,z0+t,m,bv);box(a+t,b-t,y0,y1,z1-t,z1,m,bv)
def bars(a,b,z0,z1,n,t,y0,y1,m):
    for i in range(1,n):x=a+(b-a)*i/n;box(x-t/2,x+t/2,y0,y1,z0,z1,m,.003,g=1)
def hb(a,b,z,t,y0,y1,m):box(a,b,y0-.004,y1+.003,z-t/2,z+t/2,m,.004)
def panel(a,b,z0,z1,m,y=0.,d=.03,k=.05):
    """ほりこみのある板"""
    box(a,b,y+d,y+d+.02,z0,z1,m,0);rect(a,b,z0,z1,k,y,y+d+.01,m,.008);box(a+k+.035,b-k-.035,y+d*.35,y+d+.01,z0+k+.035,z1-k-.035,m,.012)
def noren(a,b,z0,z1,c,img=None,n=4,y=-.10):
    w=(b-a)/n;q=12
    for i in range(n):
        V=[];F=[];U=[]
        for j in range(q):
            for t in(0,1):V.append((a+i*w+.008+(w-.016)*j/(q-1),y+.022*math.sin(j*1.1+i*1.7)*(1-t*.85),z0+(z1-z0)*t+(.006*math.sin(i*2.1) if t==0 else 0)))
        for j in range(q-1):
            F.append((2*j,2*j+2,2*j+3,2*j+1));u0,u1=(i+j/(q-1))/n,(i+(j+1)/(q-1))/n;U+=[(u0,0),(u1,0),(u1,1),(u0,1)]
        mesh(V,F,pic(img,.95) if img else col(c,.95),U,True)
    box(a-.06,b+.06,y-.018,y+.018,z1-.012,z1+.024,tx('dark_wood',1.2,'#c8a888',.5))
def alu(k):
    m=col('#c4c6c8',.4);d=col('#7e8286',.5);rect(x0,x1,0,H3,.035,-.02,.08,m);hb(x0,x1,2.42,.07,-.02,.08,m);box(x0,x1,-.025,.085,0,.10,d)
    if k==2:
        for a,b in((x0+.035,-.005),(.005,x1-.035)):rect(a,b,.05,2.39,.055,-.05,.0,m)
        for s in(-1,1):
            box(s*.075-.012,s*.075+.012,-.075,-.05,.95,1.30,d);
            for i in range(7):z=1.02;cyl(s*(.24+i*.095),0,0,.0005,.0005,m,6);box(s*(.24+i*.095)-.018,s*(.24+i*.095)+.018,-.052,-.050,z-.018,z+.018,col('#e8842c',.7),0)
        box(-.13,.13,-.06,-.04,2.50,2.60,col('#26282a',.4));card(x0+.12,-.42,1.45,1.62,-.052,txt('oshi.png','営業中','#ffffff','#1f7a4d',256,96,64))
    else:
        for q in(0.,):box(q-.018,q+.018,-.01,.06,2.45,H3-.03,m)
        if k==1:
            for i,a in enumerate((-.86,-.42,.02,.46)):card(a,a+.40,.16,.72,.03,P+('ad0.png','ad2.png','ad1.png','ad4.png')[i])
        if k==3:
            for a,b,z0,z1,i in((-.80,-.20,1.28,2.11,'ad3.png'),(.14,.80,.94,1.42,'ad5.png')):card(a,b,z0,z1,.03,P+i)
            box(x0+.04,x1-.04,.028,.03,.84,.90,col('#e8842c',.7),0)
def jwood(k):
    m=tx('japanese_cedar_planks',1.6,'#8a6a50',.6,sat=.8);b=tx('dark_wood',1.2,'#a88a72',.5);rect(x0,x1,0,H3,.05,-.03,.09,b);hb(x0,x1,2.36,.10,-.03,.09,b)
    bars(x0+.05,x1-.05,2.41,2.95,9,.022,.0,.05,b);hb(x0,x1,2.68,.022,.0,.05,b)
    if k<2:
        box(x0+.05,x1-.05,.02,.07,.05,.72,m,g=1);bars(x0+.05,x1-.05,.05,.72,9,.012,.0,.02,b);hb(x0,x1,.74,.06,-.02,.09,b)
        if k:bars(x0+.05,x1-.05,.77,2.31,14,.034,.0,.06,b);hb(x0,x1,1.55,.03,.03,.07,b)
        else:
            bars(x0+.05,x1-.05,.77,2.31,4,.03,.0,.06,b);hb(x0,x1,1.55,.03,.0,.06,b)
            card(-.40,.04,1.02,1.50,-.005,P+'menu_ramen.png')
    else:
        for a,c,y in((x0+.05,.02,.03),(-.02,x1-.05,-.01)):
            rect(a,c,.03,2.31,.055,y,y+.04,b);box(a+.055,c-.055,y+.01,y+.03,.08,.62,m,g=1);hb(a,c,.65,.05,y,y+.04,b);bars(a+.055,c-.055,.67,2.26,5,.018,y+.01,y+.03,b)
            for z in(1.07,1.47,1.87):hb(a+.05,c-.05,z,.018,y+.01,y+.03,b)
        box(.04,.065,-.03,-.01,1.0,1.25,col('#c8a45a',.4,0));
        if k==3:noren(-.86,.86,1.80,2.34,'#a8281c',txt('nr1.png','らあめん','#f6ead0','#a8281c',1024,320,190))
        else:noren(-.86,.86,1.74,2.34,'#22365a',txt('nr2.png','おさけ処','#f2e8d2','#22365a',1024,350,190))
def uk(k):
    m=col('#d2d2d2',.55);br=col('#c8963a',.3)
    for s in(-1,1):
        x=s*(W/2-.05);box(x-.05,x+.05,-.05,.06,0,H3,m,.008,g=1);box(x-.022,x+.022,-.066,-.05,.68,2.30,m,.006,g=1)
    hb(x0,x1,H3-.03,.06,-.05,.06,m);hb(x0,x1,2.42,.075,-.04,.06,m)
    n=4
    for i in range(1,n):x=x0+.1+(W-.2)*i/n;box(x-.014,x+.014,-.01,.04,2.45,2.95,m,.004,g=1)
    if k!=2:
        box(x0+.1,x1-.1,.03,.06,0,.64,m,0);panel(x0+.12,-.01,.10,.58,m,-.02);panel(.01,x1-.12,.10,.58,m,-.02);box(x0+.1,x1-.1,-.03,.06,0,.09,m);box(x0+.06,x1-.06,-.085,.06,.62,.68,m,.012)
        if k==0:box(-.016,.016,-.01,.04,.68,2.39,m,.004,g=1)
        if k==1:
            for x in(-.29,.29):box(x-.014,x+.014,-.01,.04,.68,2.39,m,.004,g=1)
            hb(x0+.1,x1-.1,1.98,.026,-.01,.04,m)
        if k==3:
            box(-.016,.016,-.01,.04,.68,2.39,m,.004,g=1);c=col('#f0dcb0',.9);V=[];F=[];q=70
            for j in range(q):
                for t in(0,1):V.append((x0+.1+(W-.2)*j/(q-1),.06+.012*math.sin(j*.9)*(1.2-t),.70+t*.62-(.03 if (j%6<3 and t==0) else 0)))
            for j in range(q-1):F.append((2*j,2*j+2,2*j+3,2*j+1))
            mesh(V,F,c,None,True);cyl(0,0,0,.001,.001,m,6);box(x0+.1,x1-.1,.045,.06,1.31,1.325,br)
    else:
        a,b=-.46,.46;box(a-.06,a,-.04,.06,0,2.39,m,.006,g=1);box(b,b+.06,-.04,.06,0,2.39,m,.006,g=1)
        for u,v in((x0+.1,a-.06),(b+.06,x1-.1)):box(u,v,.03,.06,0,.64,m,0);panel(u+.01,v-.01,.10,.58,m,-.01,k=.03);box(u,v,-.06,.06,.62,.67,m,.01)
        rect(a+.01,b-.01,.04,2.38,.11,-.02,.03,m,.008);box(a+.11,b-.11,.006,.03,.10,.86,m,0);panel(a+.12,-.01,.16,.80,m,-.03,k=.03);panel(.01,b-.12,.16,.80,m,-.03,k=.03);hb(a+.1,b-.1,.88,.12,-.02,.03,m);box(-.013,.013,-.01,.02,.94,2.28,m,.004,g=1)
        box(b-.085,b-.045,-.075,-.02,.98,1.24,br,.008);box(-.14,.14,-.032,-.02,.84,.90,br,.004);box(a,b,-.10,.0,0,.045,col('#8a857c',.8));card(-.13,.13,1.52,1.68,-.012,txt('open.png','OPEN','#f7efdc','#7a1f1a',256,150,84))
def us(k):
    m=col('#4a4038',.4);s=tx('concrete_wall_008',1.6,'#e8e0d2',.8,val=1.5,sat=.6);rect(x0,x1,0,H3,.032,-.03,.07,m);hb(x0,x1,2.50,.055,-.03,.07,m)
    if k!=2:
        box(x0+.032,x1-.032,-.02,.07,0,.40,s,0);box(x0+.032,x1-.032,-.07,.07,.40,.46,s,.01)
        if k==1:box(-.02,.02,-.03,.06,.46,2.47,m)
        if k==3:
            card(-.55,.55,1.30,1.62,.02,txt('hrs.png','OPEN DAILY  7 - 9','#f6f0e0',(0,0,0,0),768,220,84));card(-.80,.80,.52,.60,.02,txt('ln.png','','#fff','#c8a45a',64,16,8))
    else:
        a,b=-.92,.12;rect(a,b,.02,2.47,.075,-.04,.01,m);box(a+.07,b-.07,-.03,.0,.03,.24,m);box(b,b+.04,-.03,.07,0,2.47,m);box(b+.04,x1-.03,-.02,.07,0,.40,s,0);box(b+.04,x1-.03,-.06,.07,.40,.46,s,.01)
        box(a+.10,b-.10,-.085,-.06,1.02,1.06,col('#b9b4a8',.3));box(b-.12,b-.09,-.10,-.04,.85,1.45,col('#b9b4a8',.3));card(-.70,-.28,1.62,1.80,-.02,txt('op2.png','OPEN','#c8281c','#f6efdf',256,110,80));card(.30,.80,2.58,2.88,-.02,txt('no.png','1402','#e8d9b0',(0,0,0,0),256,150,96))
def blk(k):
    m=col('#26282b',.4);rect(x0,x1,0,H3,.022,-.03,.06,m);box(x0,x1,-.035,.065,0,.07,m)
    if k==0:hb(x0,x1,2.55,.03,-.02,.05,m)
    if k==1:
        hb(x0,x1,2.55,.03,-.02,.05,m)
        for i in range(24):x=x0+.04+i*(W-.08)/23;box(x-.009,x+.009,-.035,-.01,2.565,2.97,tx('oak_veneer_01',1.2,'#d8b088',.5),0,g=1)
        box(x0+.03,x1-.03,.02,.022,.92,.945,col('#d8d4c8',.8),0);box(x0+.03,x1-.03,.02,.022,1.02,1.03,col('#d8d4c8',.8),0)
    if k==2:
        hb(x0,x1,2.55,.05,-.03,.06,m);box(-.012,.012,-.03,.0,.07,2.53,m)
        for s in(-1,1):
            box(s*.10-.016,s*.10+.016,-.10,-.065,.72,1.72,tx('oak_veneer_01',1.2,'#c8905a',.4),.008,g=1)
            for z in(.82,1.62):box(s*.10-.01,s*.10+.01,-.07,-.02,z-.01,z+.01,m)
        card(-.72,-.36,1.44,1.62,-.01,txt('cn1.png','OPEN','#ffffff','#23262a',256,128,80))
    if k==3:
        hb(x0,x1,2.55,.03,-.02,.05,m);card(-.82,-.30,1.05,2.10,.02,P+'art1.png');card(.08,.62,1.42,1.62,.02,txt('cn2.png','NEW IN','#ffffff','#a8251c',400,150,96))
def cwood(k):
    m=tx('dark_wood',1.2,'#b0604a',.4,sat=1.1);p=tx('rosewood_veneer1',1.4,'#a85a44',.35);rect(x0,x1,0,H3,.06,-.04,.09,m);hb(x0,x1,2.34,.09,-.04,.09,m)
    # 上の格子（かさねた四角の模様）
    for i in range(4):
        a=x0+.06+i*(W-.12)/4;b=a+(W-.12)/4;rect(a+.01,b-.01,2.40,2.93,.022,.0,.04,m,.002);rect(a+.09,b-.09,2.49,2.84,.018,.0,.04,m,.002);x=(a+b)/2;box(x-.009,x+.009,.0,.04,2.42,2.49,m,0);box(x-.009,x+.009,.0,.04,2.84,2.92,m,0);z=2.665;box(a+.03,a+.09,.0,.04,z-.009,z+.009,m,0);box(b-.09,b-.03,.0,.04,z-.009,z+.009,m,0)
    if k in(0,1,3):
        box(x0+.06,x1-.06,.03,.07,.04,.74,p,0);[panel(x0+.08+i*.583,x0+.08+i*.583+.565,.10,.70,p,-.01,k=.04) for i in range(3)];hb(x0,x1,.77,.07,-.05,.09,m)
        if k==0:
            for i in(1,2):x=x0+.06+(W-.12)*i/3;box(x-.02,x+.02,-.01,.06,.80,2.30,m,.004,g=1)
            hb(x0,x1,1.86,.022,.0,.04,m)
        else:
            for i in range(3):
                a=x0+.06+(W-.12)*i/3;b=a+(W-.12)/3;rect(a+.005,b-.005,.81,2.29,.036,-.01,.05,m,.003)
                if k==1:
                    bars(a+.04,b-.04,.85,2.25,5,.014,.0,.035,m)
                    for z in(1.05,1.25,1.85,2.05):hb(a+.04,b-.04,z,.014,.0,.035,m)
                else:rect(a+.12,b-.12,1.02,2.08,.018,.0,.035,m,.002);z=1.55;[box(u,v,.0,.035,z-.009,z+.009,m,0) for u,v in((a+.04,a+.12),(b-.12,b-.04))]
    else:
        for a,b in((-.62,-.004),(.004,.62)):
            rect(a,b,.05,2.29,.07,-.02,.03,m);panel(a+.06,b-.06,.12,.78,p,-.01,k=.04);hb(a+.05,b-.05,.82,.07,-.02,.03,m);bars(a+.07,b-.07,.86,2.22,4,.014,-.01,.02,m)
            for z in(1.10,1.98):hb(a+.07,b-.07,z,.014,-.01,.02,m)
        for s in(-1,1):lathe([(.0,0),(.045,.0),(.05,.012),(.02,.03),(0,.034)],0,0,0,col('#c89a3a',.3),20).matrix_world=Matrix.Translation((s*.07,-.02,1.12))@Matrix.Rotation(PI/2,4,'X')
        for s,t in((-1,'春风得意'),(1,'宾客满堂')):
            x=s*.775;box(x-.125,x+.125,.03,.07,.05,2.29,m,0);card(x-.10,x+.10,.92,2.10,.02,txt(f'dl{s}.png',t,'#1a1208','#b8261a',120,700,88,FC,1))
F=[alu,jwood,uk,us,blk,cwood]
if __name__=='__main__':
    os.environ['OPENCV_IO_ENABLE_OPENEXR']='1'
    out=sys.argv[2];th=int(sys.argv[3]) if len(sys.argv)>3 else 2
    for i in map(int,sys.argv[1].split(',')):
        reset(5+i);F[i//4](i%4);s=bpy.context.scene;w=s.world.node_tree;w.nodes['Background'].inputs[0].default_value=(1,1,1,1);w.nodes['Background'].inputs[1].default_value=.86
        d=bpy.data.lights.new('u','SUN');d.energy=.55;d.angle=1.2;o=bpy.data.objects.new('u',d);o.rotation_euler=(math.radians(38),math.radians(-14),0);s.collection.objects.link(o)
        s.cycles.samples=48;s.cycles.use_denoising=True;s.cycles.max_bounces=3;s.render.threads_mode='FIXED';s.render.threads=th;s.view_settings.view_transform='Standard';s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.render.film_transparent=True
        c=bpy.data.objects.new('c',bpy.data.cameras.new('c'));s.collection.objects.link(c);s.camera=c;c.data.type='ORTHO';c.data.ortho_scale=H3;c.location=(0,-6,H3/2);c.rotation_euler=(PI/2,0,0)
        s.render.resolution_x=512;s.render.resolution_y=808;s.render.resolution_percentage=100;s.render.pixel_aspect_x=1;s.render.pixel_aspect_y=(H3/808)/(W/512);s.render.filepath=f'{out}/w{i:02d}.png';bpy.ops.render.render(write_still=True)
    print('正面 できた',sys.argv[1])
