# 車の灯火・ホイールの絵を Blender で撮る： WORK=作業用フォルダ python3 -I lamps.py [名前…]   → WORK/car/lamp/<名前>_c.png（見た目） _m.png（夜に光る所）
import bpy,math,sys,os,numpy as np
W=os.environ.get('WORK','.');OUT=W+'/car/lamp/';PI=math.pi
SIZE=dict(headR=(256,256),tailH=(160,256),tailV=(96,256),headK=(256,256),rimA=(256,256),headW=(320,192),tailW=(320,192),rimS=(192,192),headS=(320,192),tailS=(320,192))
def reset(w,h):
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=96;s.cycles.use_denoising=True;s.render.resolution_x=w*2;s.render.resolution_y=h*2;s.view_settings.view_transform='Standard';s.cycles.max_bounces=10
    c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=2*max(w,h)/h;o=bpy.data.objects.new('c',c);o.location=(0,0,5);s.collection.objects.link(o);s.camera=o
    # 空と地面（絵の上が空）
    wd=bpy.data.worlds.new('w');s.world=wd;wd.use_nodes=True;n=wd.node_tree;tc=n.nodes.new('ShaderNodeTexCoord');sp=n.nodes.new('ShaderNodeSeparateXYZ');mr=n.nodes.new('ShaderNodeMapRange');mr.inputs[1].default_value=-1;mr.inputs[2].default_value=1;rp=n.nodes.new('ShaderNodeValToRGB');e=rp.color_ramp.elements
    for p,c in((0,(.10,.10,.11,1)),(.44,(.20,.20,.20,1)),(.495,(.10,.10,.11,1)),(.51,(1.0,.98,.95,1)),(.62,(.75,.85,1.0,1)),(1,(.35,.52,.85,1))):
        k=e.new(p) if p not in(0,1) else e[0 if p==0 else -1];k.color=c
    n.links.new(tc.outputs['Generated'],sp.inputs[0]);n.links.new(sp.outputs['Y'],mr.inputs[0]);n.links.new(mr.outputs[0],rp.inputs[0]);n.links.new(rp.outputs[0],n.nodes['Background'].inputs[0]);n.nodes['Background'].inputs[1].default_value=.95
    for loc,sz,pw in(((-3,4,5),1.6,260),((3.5,3,4),.8,120)):
        l=bpy.data.lights.new('a','AREA');l.energy=pw;l.size=sz;o=bpy.data.objects.new('a',l);o.location=loc;s.collection.objects.link(o);v=-np.array(loc,float);from_=__import__('mathutils').Vector(v);o.rotation_euler=from_.to_track_quat('-Z','Y').to_euler()
def mat(c,r=.3,m=0.,tr=0.,em=0.,ior=1.5,coat=0.):
    M=bpy.data.materials.new('m');M.use_nodes=True;b=M.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m;b.inputs['IOR'].default_value=ior
    b.inputs['Transmission Weight'].default_value=tr;b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=em;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.03;return M
OB=[]
def mesh(v,f,m,lit=0.,smooth=False,col=None):
    d=bpy.data.meshes.new('o');d.from_pydata([tuple(map(float,p)) for p in v],[],[tuple(int(i) for i in q) for q in f]);d.materials.append(m)
    if smooth:d.polygons.foreach_set('use_smooth',[True]*len(d.polygons))
    o=bpy.data.objects.new('o',d);bpy.context.scene.collection.objects.link(o);OB.append((o,lit,col));return o
def rev(pr,n,m,c=(0,0),lit=0.,smooth=False,sx=1.,sy=1.,a0=0.):   # 回転体 pr=[(半径,奥行き)]
    v=[];f=[]
    for r,z in pr:
        for j in range(n):a=j/n*2*PI+a0;v.append((c[0]+math.cos(a)*r*sx,c[1]+math.sin(a)*r*sy,z))
    for i in range(len(pr)-1):
        for j in range(n):k=(j+1)%n;f.append((i*n+j,i*n+k,(i+1)*n+k,(i+1)*n+j))
    return mesh(v,f,m,lit,smooth)
def bowl(c,r0,r1,d,m,na=24,nr=5,lit=0.,sx=1.,sy=1.,bump=.0):   # 反射板。小さい鏡をならべたもの
    v=[];f=[];g=4
    for i in range(nr):
        for j in range(na):
            b=len(v)
            for p in range(g+1):
                for q in range(g+1):
                    u=(i+p/g)/nr;w=(j+q/g)/na*2*PI+(i%2)*PI/na;r=r0+(r1-r0)*u;z=-d*(1-(r/r1)**2)+bump*4*(p/g)*(1-p/g)*4*(q/g)*(1-q/g)*.25*(r1-r0)/nr;v.append((c[0]+math.cos(w)*r*sx,c[1]+math.sin(w)*r*sy,z))
            for p in range(g):
                for q in range(g):f.append((b+p*(g+1)+q,b+(p+1)*(g+1)+q,b+(p+1)*(g+1)+q+1,b+p*(g+1)+q+1))
    return mesh(v,f,m,lit,True)
def tor(c,R,r,z,m,lit=0.,n=72,k=12,sx=1.,sy=1.):
    v=[];f=[]
    for i in range(n):
        a=i/n*2*PI
        for j in range(k):b=j/k*2*PI;q=R+math.cos(b)*r;v.append((c[0]+math.cos(a)*q*sx,c[1]+math.sin(a)*q*sy,z+math.sin(b)*r))
    for i in range(n):
        for j in range(k):f.append((i*k+j,((i+1)%n)*k+j,((i+1)%n)*k+(j+1)%k,i*k+(j+1)%k))
    return mesh(v,f,m,lit,True)
def ball(c,r,z,m,lit=0.,sz=1.,n=40):
    pr=[(max(1e-4,r*math.sin(t/16*PI/1)),z+r*sz*math.cos(t/16*PI)) for t in range(17)];return rev(pr,n,m,c,lit,True)
def path(P,w,z,m,lit=0.,closed=False,h=None,k=8):   # 線にそった丸い管（光の線）
    P=np.array(P,float);T=np.roll(P,-1,0)-np.roll(P,1,0) if closed else np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True);S=np.stack([-T[:,1],T[:,0]],1);v=[];f=[];n=len(P);h=h or w
    for i in range(n):
        for j in range(k):b=j/k*2*PI;v.append((P[i,0]+S[i,0]*math.cos(b)*w,P[i,1]+S[i,1]*math.cos(b)*w,z+math.sin(b)*h))
    for i in range(n if closed else n-1):
        for j in range(k):q=(i+1)%n;f.append((i*k+j,q*k+j,q*k+(j+1)%k,i*k+(j+1)%k))
    return mesh(v,f,m,lit,True)
def rr(w,h,r,n=10,c=(0,0)):   # 角の丸い四角の線
    P=[]
    for sx,sy,a0 in((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)):
        for i in range(n+1):a=math.radians(a0+90*i/n);P.append((c[0]+sx*(w-r)+math.cos(a)*r,c[1]+sy*(h-r)+math.sin(a)*r))
    return P
def box(c,s,m,lit=0.,b=.02):
    x,y,z=c;a,bb,d=s;P=rr(a,bb,min(b*2,a*.99,bb*.99),5,(x,y));n=len(P);I=rr(a-b,bb-b,min(b*1.5,(a-b)*.99,(bb-b)*.99),5,(x,y));v=[(p[0],p[1],z-d) for p in P]+[(p[0],p[1],z-b) for p in P]+[(p[0],p[1],z) for p in I];f=[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[(n+i,n+(i+1)%n,2*n+(i+1)%n,2*n+i) for i in range(n)]+[tuple(range(2*n,3*n))];return mesh(v,f,m,lit)
def back(m,z=-1.2,s=4):return mesh([(-s,-s,z),(s,-s,z),(s,s,z),(-s,s,z)],[(0,1,2,3)],m)
def cells(x0,x1,y0,y1,nx,ny,d,m,lit=0.,z=0.):   # 四角い反射のくぼみ（リフレクター）をならべる
    v=[];f=[]
    for i in range(nx):
        for j in range(ny):
            a,b=x0+(x1-x0)*i/nx,x0+(x1-x0)*(i+1)/nx;c,e=y0+(y1-y0)*j/ny,y0+(y1-y0)*(j+1)/ny;k=len(v);g=5
            for p in range(g):
                for q in range(g):u,w=p/(g-1),q/(g-1);v.append((a+(b-a)*u,c+(e-c)*w,z-d*(1-(2*u-1)**2)*(1-(2*w-1)**2)))
            for p in range(g-1):
                for q in range(g-1):f.append((k+p*g+q,k+(p+1)*g+q,k+(p+1)*g+q+1,k+p*g+q+1))
    return mesh(v,f,m,lit,True)
CH=lambda r=.06:mat((.86,.87,.89),r,1.);DK=lambda:mat((.012,.012,.014),.35);WH=lambda e=.5:mat((.95,.97,1),.35,0,0,e);RM=lambda k=1.:mat((.80*k,.018*k,.012*k),.10,1.,coat=.6);RP=lambda k=1.,e=0.:mat((.62*k,.012*k,.008*k),.18,0,0,e,coat=1.);AM=lambda:mat((.95,.38,.03),.10,1.,coat=.6)
def headR():
    back(DK());bowl((0,0),.16,.80,.55,CH(.05),26,4,.42,bump=.35);rev([(.80,0),(.80,-.10),(.94,-.10)],64,DK());tor((0,0),.875,.050,-.03,WH(.55),1.0);rev([(.94,-.06),(.965,.02),(1.02,.02)],64,CH(.10));ball((0,0),.17,-.32,CH(.04),.9);rev([(.10,-.10),(.105,-.13),(.17,-.20)],40,DK())
def tailH():   # 自分の車の後ろの灯火（縦長）
    w,h=.625,1.0;back(RP(.35),-.25);path(rr(w-.10,h-.10,.30,14),.060,-.02,mat((.95,.10,.07),.25,0,0,.55),1.0,True);cells(-w+.20,w-.20,.02,h-.22,3,5,.16,RM(),.75,-.05);box((0,-.09,-.03),(w-.21,.050,.1),RP(.5));cells(-w+.20,w-.20,-.46,-.16,3,2,.14,AM(),0.,-.05);cells(-w+.20,w-.20,-h+.22,-.50,3,2,.14,CH(.10),0.,-.05);rev([(1.3,.0),(1.3,-.1)],8,DK())
def tailV():   # 縦長3段
    w,h=.375,1.0;back(RP(.4),-.2);
    for y0,y1,m,l in((.36,.94,RM(),1.),(-.24,.30,AM(),0.),(-.94,-.30,CH(.08),0.)):
        c=(0,(y0+y1)/2);bowl(c,.05,.30,.22,m,14,3,l,1.,(y1-y0)/.62,bump=.3);ball(c,.055,-.08,CH(.05) if l==0 else mat((1,.25,.15),.2,0,0,.5),l);path(rr(.335,(y1-y0)/2,.08,6,c),.020,-.02,RP(.8) if l else mat((.5,.5,.52),.3,1.))
def headK():   # 軽の前の灯火
    back(DK());path(rr(.97,.97,.32,14),.03,0,CH(.12),0,True);bowl((-.12,.10),.14,.72,.5,CH(.05),20,4,.42,1.,1.,bump=.35);ball((-.12,.10),.15,-.28,CH(.04),.9);path([(-.86,-.80),(-.3,-.88),(.35,-.86),(.80,-.62),(.90,-.1),(.88,.5)],.045,-.05,WH(.5),1.);bowl((.66,-.52),.03,.19,.14,AM(),12,2,0.);cells(-.92,.92,.80,.94,14,1,.05,CH(.12),0,-.1)
def headW(o=0):   # 平たい前の灯火
    a=320/192;back(mat((.03,.031,.034),.25,.6),-.45);
    for x,r in((-.55,.42),(.42,.38)):
        rev([(r+.10,-.02),(r+.03,-.10),(r,-.25)],56,CH(.08),(x,.12));rev([(r,-.25),(r-.02,-.32),(.0001,-.36)],56,DK(),(x,.12));pr=[(max(1e-4,r*.86*math.sin(t/14*PI/2)),-.22+.18*math.cos(t/14*PI/2)) for t in range(15)];rev(pr,56,mat((.75,.80,.88),.02,.55,coat=1.),(x,.12),.5,True)
    path([(-a+.12,-.55),(-.6,-.74),(.4,-.78),(1.1,-.62),(a-.16,-.20),(a-.10,.45)],.055,-.03,WH(.6),1.);cells(-a+.2,a-.35,.72,.92,18,1,.05,CH(.12),0,-.08)
    if o:cells(1.0,a-.14,-.05,.62,2,4,.08,AM(),0.,-.06)
def tailW(o=0):   # 平たい後ろの灯火
    a=320/192;back(RP(.38),-.22)
    if o==0:path([(-a+.10,.52),(-.8,.60),(.5,.60),(1.25,.52),(a-.14,.10),(1.25,-.42),(.7,-.50)],.085,-.02,mat((.95,.10,.07),.25,0,0,.6),1.);cells(-a+.12,.55,-.02,.38,9,2,.12,RM(),.55,-.05);cells(-a+.12,-.25,-.62,-.14,5,2,.12,CH(.10),0.,-.05);cells(-.15,.62,-.62,-.14,3,2,.12,AM(),0.,-.05)
    else:
        for i in range(3):path(rr(.44,.62,.16,8,(-1.12+i*1.06,.05)),.060,-.02,mat((.95,.10,.07),.25,0,0,.6),1.,True);cells(-1.42+i*1.06,-.82+i*1.06,-.42,.52,3,4,.12,RM(),.5,-.05)
    box((0,-.86,.0),(a-.05,.05,.1),mat((.5,.5,.52),.2,1.))
def rim(n,al):
    back(mat((.01,.01,.011),.6),-.9);rev([(.0001,-.52),(.50,-.52),(.62,-.55)],64,mat((.30,.29,.28),.35,1.),smooth=True);m=mat((.74,.75,.77),.22,1.) if al else mat((.62,.63,.65),.34,1.)
    rev([(1.0,.02),(.985,.04),(.955,.03),(.93,-.03),(.90,-.12),(.88,-.45)],96,m,smooth=True)
    if al:
        for i in range(n):
            for s in(-1,1):
                A=i/n*2*PI+PI/2;q=lambda u,v,z:(math.cos(A)*u-math.sin(A)*v,math.sin(A)*u+math.cos(A)*v,z);w0,w1=.045,.036;v0,v1=s*.075,s*.155;P=[]
                for u,vv,w,z in((.14,v0,w0,.02),(.45,(v0+v1)/2,w1,.06),(.90,v1,w1,-.02)):P+=[q(u,vv-w-.018,z-.16),q(u,vv-w,z-.02),q(u,vv-w*.5,z),q(u,vv+w*.5,z),q(u,vv+w,z-.02),q(u,vv+w+.018,z-.16)]
                f=[(k*6+j,k*6+j+1,(k+1)*6+j+1,(k+1)*6+j) for k in range(2) for j in range(5)];mesh(P,f,m)
        rev([(.0001,.09),(.10,.085),(.115,.05),(.20,.03),(.225,-.06)],48,m,smooth=True)
        for i in range(5):a=i/5*2*PI+PI/2+PI/5;rev([(.0001,.05),(.022,.05),(.025,.0)],6,mat((.25,.25,.26),.3,1.),(math.cos(a)*.165,math.sin(a)*.165))
    else:   # ふた付き
        rev([(.90,-.05),(.80,.03),(.62,.05),(.55,.02),(.30,.03),(.22,.09),(.0001,.11)],96,m,smooth=True)
        for i in range(n):a=(i+.5)/n*2*PI;c,s=math.cos(a),math.sin(a);e=.055;v=[(c*r-s*t,s*r+c*t,.058 if r>.7 else .056) for r,t in((.62,-e),(.80,-e*1.35),(.80,e*1.35),(.62,e))];mesh(v,[(0,1,2,3)],mat((.012,.012,.013),.5))
        tor((0,0),.27,.018,.045,CH(.08))
def shoot(name):
    global OB;OB=[];w,h=SIZE[name];reset(w,h);dict(headR=headR,tailH=tailH,tailV=tailV,headK=headK,headW=headW,headS=lambda:headW(1),tailW=tailW,tailS=lambda:tailW(1),rimA=lambda:rim(5,1),rimS=lambda:rim(10,0))[name]()
    s=bpy.context.scene;s.render.image_settings.file_format='PNG';s.render.filepath=OUT+name+'_c.png';bpy.ops.render.render(write_still=True)
    if name.startswith('rim'):return
    for o,l,c in OB:
        m=bpy.data.materials.new('e');m.use_nodes=True;n=m.node_tree;n.nodes.clear();e=n.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(l,l,l,1);t=n.nodes.new('ShaderNodeOutputMaterial');n.links.new(e.outputs[0],t.inputs[0]);o.data.materials[0]=m
    s.world.node_tree.nodes['Background'].inputs[1].default_value=0;s.cycles.samples=16;s.cycles.use_denoising=False;s.render.filepath=OUT+name+'_m.png';bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    for n in sys.argv[1:] or list(SIZE):shoot(n);print('できた',n,flush=True)
