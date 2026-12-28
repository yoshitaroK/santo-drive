# お店の中を作って撮るための部品。右=x 奥=y 上=z（m）。部屋は 7.2×5.4×3.0、カメラは窓の外 7m の真正面
import sys,math,os,json,glob,random,numpy as np,bpy,bmesh
from mathutils import Matrix,Vector
B=os.environ['WORK'].rstrip('/')+'/'
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import pedobj
M,D,H,CAM=7.2,5.4,3.0,7.0
R=random.Random(1);_mt={};_md={};LAY={};cur='R'
def reset(seed=1):
    global _mt,_md,LAY,cur,R
    bpy.ops.wm.read_factory_settings(use_empty=True);_mt={};_md={};LAY={};R=random.Random(seed);cur='R';pedobj._M=None
    s=bpy.context.scene;s.render.engine='CYCLES'
    for k in'RF':c=bpy.data.collections.new(k);s.collection.children.link(c);LAY[k]=c
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.75,.85,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.0
def layer(k):
    global cur
    cur=k
def rr(a,b):return R.uniform(a,b)
def pick(L):return R.choice(L)
def lin(h):
    if isinstance(h,str):h=[int(h[i:i+2],16)/255 for i in(1,3,5)]
    else:return tuple(h[:3])
    return tuple(c/12.92 if c<=.04045 else((c+.055)/1.055)**2.4 for c in h)
def _link(o,l=None):
    LAY[l or cur].objects.link(o);return o
def col(c,ro=.6,me=0,em=0,cc=0,sp=.5):
    k=('c',c if isinstance(c,str) else tuple(c),ro,me,em,cc)
    if k in _mt:return _mt[k]
    m=bpy.data.materials.new('c');m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];c=lin(c);b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=ro;b.inputs['Metallic'].default_value=me;b.inputs['Coat Weight'].default_value=cc;b.inputs['Specular IOR Level'].default_value=sp
    if em:b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=em
    _mt[k]=m;return m
def tx(i,sc=1.2,tint=(1,1,1),ro=None,nk=1.,rot=0,sat=1.,val=1.):
    """写真の素材。sc=1枚の実寸(m)"""
    k=('t',i,sc,tint if isinstance(tint,str) else tuple(tint),ro,rot,sat,val)
    if k in _mt:return _mt[k]
    m=bpy.data.materials.new(i);m.use_nodes=True;n=m.node_tree;b=n.nodes['Principled BSDF'];L=n.links.new;uv=n.nodes.new('ShaderNodeUVMap');mp=n.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1/sc,1/sc,1);mp.inputs['Rotation'].default_value=(0,0,rot);L(uv.outputs[0],mp.inputs[0])
    d=B+'ph/'+i+'_1k/'
    def im(a,cs):
        g=glob.glob(d+a+'.*');q=n.nodes.new('ShaderNodeTexImage');q.image=bpy.data.images.load(g[0],check_existing=True);q.image.colorspace_settings.name=cs;L(mp.outputs[0],q.inputs[0]);return q
    c=im('Diffuse','sRGB');hs=n.nodes.new('ShaderNodeHueSaturation');hs.inputs['Saturation'].default_value=sat;hs.inputs['Value'].default_value=val;L(c.outputs[0],hs.inputs['Color']);mx=n.nodes.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1;L(hs.outputs[0],mx.inputs[6]);mx.inputs[7].default_value=(*lin(tint),1);L(mx.outputs[2],b.inputs['Base Color'])
    if ro is None:L(im('Rough','Non-Color').outputs[0],b.inputs['Roughness'])
    else:b.inputs['Roughness'].default_value=ro
    if glob.glob(d+'nor_gl.*'):
        nm=n.nodes.new('ShaderNodeNormalMap');nm.inputs[0].default_value=nk;L(im('nor_gl','Non-Color').outputs[0],nm.inputs[1]);L(nm.outputs[0],b.inputs['Normal'])
    _mt[k]=m;return m
def pic(path,ro=.6,em=0,al=False):
    k=('p',path,ro,em)
    if k in _mt:return _mt[k]
    m=bpy.data.materials.new('p');m.use_nodes=True;n=m.node_tree;b=n.nodes['Principled BSDF'];q=n.nodes.new('ShaderNodeTexImage');q.image=bpy.data.images.load(path,check_existing=True);n.links.new(q.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=ro
    if al:n.links.new(q.outputs[1],b.inputs['Alpha'])
    if em:n.links.new(q.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=em
    _mt[k]=m;return m
def mesh(V,F,mat,UV=None,smooth=False,l=None,mi=None):
    me=bpy.data.meshes.new('m');me.from_pydata([tuple(v) for v in V],[],F)
    if UV is not None:
        u=me.uv_layers.new();u.data.foreach_set('uv',np.asarray(UV,np.float32).ravel())
    for m in(mat if isinstance(mat,list) else[mat]):me.materials.append(m)
    if mi is not None:me.polygons.foreach_set('material_index',mi)
    if smooth:me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    me.validate();return _link(bpy.data.objects.new('m',me),l)
_Q=[(0,1,5,4),(1,3,7,5),(3,2,6,7),(2,0,4,6),(4,5,7,6),(2,3,1,0)]   # 前 右 後 左 上 下
def _box(x0,x1,y0,y1,z0,z1):return[(x,y,z) for z in(z0,z1) for y in(y0,y1) for x in(x0,x1)]
def _uvb(P,g=0):
    U=[]
    for q in _Q:
        for i in q:
            x,y,z=P[i]
            if q in(_Q[0],_Q[2]):u=(x,z)
            elif q in(_Q[1],_Q[3]):u=(y,z)
            else:u=(x,y)
            U.append((u[1],u[0]) if g else u)
    return U
def box(x0,x1,y0,y1,z0,z1,mat,bv=.004,g=0,rz=0,l=None):
    """箱。g=1 で木目の向きを変える"""
    if x1<x0:x0,x1=x1,x0
    P=_box(x0,x1,y0,y1,z0,z1);o=mesh(P,_Q,mat,_uvb(P,g),l=l)
    if bv and min(x1-x0,y1-y0,z1-z0)>bv*3:
        b=o.modifiers.new('b','BEVEL');b.width=bv;b.segments=2;b.limit_method='NONE'
    if rz:
        c=Vector(((x0+x1)/2,(y0+y1)/2,0));o.matrix_world=Matrix.Translation(c)@Matrix.Rotation(rz,4,'Z')@Matrix.Translation(-c)
    return o
def plane(P,mat,uv=((0,0),(1,0),(1,1),(0,1)),l=None):return mesh(P,[(0,1,2,3)],mat,uv,l=l)
def cyl(x,y,z0,z1,r,mat,n=24,r1=None,l=None):
    r1=r if r1 is None else r1;return lathe([(0,z0),(r,z0),(r1,z1),(0,z1)],x,y,0,mat,n,l,flat=True)
def lathe(pr,x,y,z,mat,n=20,l=None,flat=False,mi=None):
    V=[];F=[];U=[];MI=[]
    for j,(r,h) in enumerate(pr):
        for i in range(n):a=i/n*2*math.pi;V.append((x+math.cos(a)*r,y+math.sin(a)*r,z+h))
    for j in range(len(pr)-1):
        for i in range(n):
            a,b=i,(i+1)%n;F.append((j*n+a,j*n+b,(j+1)*n+b,(j+1)*n+a));U+=[(a/n,j),(a/n+1/n,j),(a/n+1/n,j+1),(a/n,j+1)];MI.append(mi[j] if mi else 0)
    o=mesh(V,F,mat,U,smooth=True,l=l,mi=MI)
    if flat:
        m=o.modifiers.new('e','EDGE_SPLIT');m.split_angle=math.radians(40)
    return o
def model(i,x,y,z=0,rot=0,s=1.,h=None,l=None,tint=None,pick_=None):
    """立体素材を置く。rot=0 は手前（窓）を向く。h=高さをそろえる"""
    k=(i,tint)
    if k not in _md:
        n0=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=glob.glob(B+f'ph/{i}_1k/*.gltf')[0]);N=[o for o in bpy.data.objects if o not in n0];L=[]
        bpy.context.view_layer.update()
        for o in N:
            if o.type=='MESH':
                me=o.data;me.transform(o.matrix_world);L.append((o.name,me))
            for c in list(o.users_collection):c.objects.unlink(o)
        P=np.concatenate([np.array([v.co for v in me.vertices]) for _,me in L]);lo,hi=P.min(0),P.max(0)
        for _,me in L:me.transform(Matrix.Translation((-(lo[0]+hi[0])/2,-(lo[1]+hi[1])/2,-lo[2])))
        if tint:
            for _,me in L:
                for j,mm in enumerate(me.materials):
                    q=mm.copy();n=q.node_tree;b=n.nodes.get('Principled BSDF')
                    if b and b.inputs['Base Color'].links:
                        f=b.inputs['Base Color'].links[0].from_socket;mx=n.nodes.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1;n.links.new(f,mx.inputs[6]);mx.inputs[7].default_value=(*lin(tint),1);n.links.new(mx.outputs[2],b.inputs['Base Color'])
                    me.materials[j]=q
        _md[k]=(L,hi-lo)
    L,sz=_md[k];s=h/sz[2] if h else s;O=[]
    for nm,me in L:
        if pick_ and not pick_(nm):continue
        o=bpy.data.objects.new(i,me);o.matrix_world=Matrix.Translation((x,y,z))@Matrix.Rotation(rot,4,'Z')@Matrix.Scale(s,4);_link(o,l);O.append(o)
    return O,sz*s
def person(k,x,y,rot=0,sit=0,z=0,h=1.,l=None,lean=0):
    o=pedobj.person(k,x,y,rot,sit,z,h,lean=lean)
    for c in list(o.users_collection):c.objects.unlink(o)
    return _link(o,l)
# ---- 明かり
def area(x,y,z,sx,sy,w,c=(1,.93,.82),rot=(0,0,0)):
    d=bpy.data.lights.new('a','AREA');d.shape='RECTANGLE';d.size=sx;d.size_y=sy;d.energy=w;d.color=lin(c);o=bpy.data.objects.new('a',d);o.location=(x,y,z);o.rotation_euler=rot;o.visible_camera=False;return _link(o,'R')
def spot(x,y,z,tx_,ty,tz,w,c=(1,.9,.75),ang=60,r=.04):
    d=bpy.data.lights.new('s','SPOT');d.energy=w;d.color=lin(c);d.spot_size=math.radians(ang);d.spot_blend=.6;d.shadow_soft_size=r;o=bpy.data.objects.new('s',d);o.location=(x,y,z);o.rotation_euler=(Vector((tx_,ty,tz))-Vector((x,y,z))).to_track_quat('-Z','Y').to_euler();return _link(o,'R')
def bulb(x,y,z,w,c=(1,.80,.55),r=.05):
    d=bpy.data.lights.new('p','POINT');d.energy=w;d.color=lin(c);d.shadow_soft_size=r;o=bpy.data.objects.new('p',d);o.location=(x,y,z);return _link(o,'R')
def daylight(w=60):area(0,-.05,1.55,M*.98,H*.9,w,(.80,.90,1.),rot=(math.radians(90),0,0))
def tube(x,y,sx=1.2,sy=.12,w=16,c=(1,.98,.94),z=H,em=9):
    """蛍光灯・LEDの板"""
    box(x-sx/2-.02,x+sx/2+.02,y-sy/2-.02,y+sy/2+.02,z-.05,z,col('#e8e8e6',.4));box(x-sx/2,x+sx/2,y-sy/2,y+sy/2,z-.062,z-.05,col(c,.5,em=em),bv=0);area(x,y,z-.075,sx,sy,w,c)
def downl(x,y,w=22,c=(1,.86,.66),z=H,ang=88,em=30):
    cyl(x,y,z-.012,z,.075,col('#d8d4cc',.4));cyl(x,y,z-.02,z-.012,.055,col(c,.5,em=em));spot(x,y,z-.03,x,y,0,w,c,ang,.05)
def pendant(x,y,z,w=18,c=(1,.78,.50),k='#20201f',r=.17,l=None,em=26,sty='cone',glass=None):
    m=col(k,.35);cyl(x,y,z+.17,H,.006,col('#1a1a1a'),6,l=l)
    if sty=='cone':lathe([(.025,.20),(.035,.17),(r*.55,.12),(r,.0),(r*.985,.0),(r*.53,.11)],x,y,z,m,28,l)
    elif sty=='globe':
        g=col(glass or c,.4,em=em*.16);lathe([(r*math.sin(t),r-r*math.cos(t)) for t in np.linspace(.01,3.1,14)],x,y,z-r,g,24,l);cyl(x,y,z+r*.95,z+.2,.02,m,10,l=l)
    elif sty=='drum':lathe([(r,.0),(r,.2),(r*.99,.2),(r*.99,.0)],x,y,z,col(glass or '#f3e3c0',.7,em=1.6),28,l)
    if sty!='globe':lathe([(.001,0),(.03,.012),(.036,.04),(.02,.08)],x,y,z+.02,col(c,.4,em=em),14,l)
    bulb(x,y,z-.03 if sty!='globe' else z-r-.06,w,c,.04)
def paperl(x,y,z,r=.16,h=.36,c='#c8281c',w=6,l=None,em=1.1):
    """ちょうちん"""
    n=11;P=[(r*.42,-h/2)]+[(r*math.sqrt(max(.18,1-(t*.86)**2))*(1 if i%2 else .965),t*h/2) for i,t in enumerate(np.linspace(-1,1,n*2+1))]+[(r*.42,h/2)];lathe(P,x,y,z,col(c,.8,em=em),24,l);b=col('#141110',.5);cyl(x,y,z-h/2-.03,z-h/2,r*.46,b,18,l=l);cyl(x,y,z+h/2,z+h/2+.03,r*.46,b,18,l=l);bulb(x,y,z-h/2-.10,w,(1,.45,.25),.08)
# ---- 部屋と家具
def shell(floor,back,side=None,ceil=None,dado=None,dh=1.):
    side=side or back;ceil=ceil or col('#e9e6df',.9);x=M/2
    plane([(-x,0,0),(x,0,0),(x,D,0),(-x,D,0)],floor,[(-x,0),(x,0),(x,D),(-x,D)],'R');plane([(-x,0,H),(-x,D,H),(x,D,H),(x,0,H)],ceil,[(-x,0),(-x,D),(x,D),(x,0)],'R')
    plane([(-x,D,0),(x,D,0),(x,D,H),(-x,D,H)],back,[(-x,0),(x,0),(x,H),(-x,H)],'R');plane([(-x,0,0),(-x,D,0),(-x,D,H),(-x,0,H)],side,[(0,0),(D,0),(D,H),(0,H)],'R');plane([(x,D,0),(x,0,0),(x,0,H),(x,D,H)],side,[(0,0),(D,0),(D,H),(0,H)],'R')
    if dado:
        t=.03;box(-x,x,D-t,D,0,dh,dado,l='R');box(-x,-x+t,0,D-t,0,dh,dado,l='R');box(x-t,x,0,D-t,0,dh,dado,l='R');k=.05;box(-x,x,D-k,D,dh,dh+.04,dado,g=1,l='R');box(-x,-x+k,0,D-k,dh,dh+.04,dado,l='R');box(x-k,x,0,D-k,dh,dh+.04,dado,l='R')
def counter(x0,x1,y0,y1,h,top,body,kick='#1c1a18',panels=0,tt=.05,ov=.05):
    box(x0,x1,y0+.05,y1,0,.10,col(kick,.6));box(x0,x1,y0,y1,.10,h-tt,body);box(x0-ov,x1+ov,y0-ov*1.5,y1+ov,h-tt,h,top,bv=.01,g=1)
    if panels:
        w=(x1-x0)/panels
        for i in range(panels):
            a,b=x0+i*w+.05,x0+(i+1)*w-.05
            for(u,v,p,q)in((a,b,.20,.25),(a,b,h-tt-.11,h-tt-.06)):box(u,v,y0-.018,y0+.01,p,q,body)
            for(u,v)in((a,a+.05),(b-.05,b)):box(u,v,y0-.018,y0+.01,.25,h-tt-.11,body)
LB=None
def goods(L):
    """商品の箱をまとめて1つの形に。L=[(x0,x1,y0,y1,z0,z1,絵の番号,向き)]"""
    V=[];F=[];U=[]
    for(x0,x1,y0,y1,z0,z1,c,f)in L:
        b=len(V);P=_box(x0,x1,y0,y1,z0,z1);V+=P;u0,v0=(c%16)/16,1-(c//16+1)/16;e=.003;fr=[(u0+e,v0+e),(u0+1/16-e,v0+e),(u0+1/16-e,v0+1/16-e),(u0+e,v0+1/16-e)];s=(u0+.006,v0+1/16-.006);sd=[s,(s[0]+.004,s[1]),(s[0]+.004,s[1]-.004),(s[0],s[1]-.004)]
        for i,q in enumerate(_Q):F.append(tuple(b+j for j in q));U+=fr if(i==f) else sd
    return mesh(V,F,pic(B+'rooms/labels.png',.45),U)
def rowg(x0,x1,y,z,dp,cells,w=(.06,.16),h=(.10,.24),hmax=.3,gap=.004,f=0,ax='x',same=3,fill=1.):
    """たなの1段に商品を並べる。ax='y' は横の壁ぞい（f=1 右を向く / 3 左を向く）"""
    L=[];p=x0
    while p+w[0]<x1:
        ww=min(rr(*w),x1-p);hh=min(rr(*h),hmax);c=pick(cells)
        for _ in range(R.randint(1,same)):
            if p+ww>x1+1e-6:break
            if R.random()<fill:
                j=rr(0,.012)
                L.append((p,p+ww-gap,y+j,y+dp,z,z+hh,c,f) if ax=='x' else ((y+j,y+dp) if f==3 else (y,y+dp-j))+(p,p+ww-gap,z,z+hh,c,f))
            p+=ww
        if p+.03>=x1:break
    return L
SN=range(0,64);MED=range(64,96);CAN=range(96,128);MAG=range(128,160);SPI=range(160,192);TEA=range(192,224)
BOT=[('#23422a',.036,.30),('#4a2a12',.036,.30),('#1a1f1c',.037,.31),('#7d8f86',.035,.28),('#c9b58a',.035,.29),('#2b4d6e',.034,.27),('#6e1f16',.036,.29)]
def bottle(x,y,z,k=None,s=1.,l=None):
    c,r,h=k or pick(BOT);r*=s;h*=s;lb=col(pick(['#efe7d2','#d9b25a','#f6f3ea','#8a2a1c','#1c2b3a','#e8dcb8']),.7);return lathe([(0,0),(r,0),(r,h*.16),(r*1.015,h*.16),(r*1.015,h*.46),(r,h*.46),(r,h*.60),(r*.42,h*.76),(r*.36,h*.97),(r*.42,h*.97),(r*.42,h),(0,h)],x,y,z,[col(c,.12,sp=.8),lb,col(pick(['#b89a4a','#1a1a1a','#8a1f1a','#d9d6cc']),.4,.3)],12,l,mi=[0,0,1,1,1,0,0,0,2,2,2])
def bottles(x0,x1,y,z,s=1.,step=.092,l=None):
    x=x0+.045
    while x<x1-.04:
        k=pick(BOT)
        for _ in range(R.randint(1,3)):
            if x<x1-.04:bottle(x,y+rr(-.01,.01),z,k,s*rr(.96,1.05),l);x+=step*s
def shelfwall(x0,x1,y,dp,zs,mat,back=None,side=.03,top=None,l=None,div=0):
    """たな：y=前のふち、奥は y+dp"""
    t=.025;zt=top or zs[-1]+.36
    box(x0,x1,y+dp-.015,y+dp,zs[0]-.05,zt,back or mat,l=l)
    for a in[x0,x1-side]+[x0+(x1-x0)*i/div-side/2 for i in range(1,div)] if div else[x0,x1-side]:box(a,a+side,y,y+dp-.015,0,zt,mat,l=l,g=1)
    for z in list(zs)+([zt] if top else[]):box(x0+side,x1-side,y,y+dp-.015,z-t,z,mat,l=l)
def books(x0,x1,y,dp,z,hm=.26,f=0,ax='x',cells=SPI,lo=.17):
    L=[];p=x0
    while p<x1-.02:
        w=rr(.016,.05);h=rr(lo,hm);L.append((p,p+w-.0015,y+rr(0,.02),y+dp,z,z+h,pick(cells),f) if ax=='x' else ((y+rr(0,.02),y+dp) if f==3 else (y,y+dp-rr(0,.02)))+(p,p+w-.0015,z,z+h,pick(cells),f));p+=w
    return L
def frame(x,z,w,h,img,y=D-.03,k='#2a1c12',t=.035,em=0,mat_=.0):
    """奥の壁の額"""
    box(x-w/2-t,x+w/2+t,y-.03,y+.02,z-h/2-t,z+h/2+t,col(k,.4));plane([(x-w/2,y-.032,z-h/2),(x+w/2,y-.032,z-h/2),(x+w/2,y-.032,z+h/2),(x-w/2,y-.032,z+h/2)],img if not isinstance(img,str) else pic(img,.5,em))
def frameS(y,z,w,h,img,sd,k='#2a1c12',t=.035,em=0):
    """横の壁の額。sd=-1 左の壁 / 1 右の壁"""
    x=sd*(M/2-.03);i=-sd*.032;box(min(x-.0,x+sd*.03),max(x,x+sd*.03),y-w/2-t,y+w/2+t,z-h/2-t,z+h/2+t,col(k,.4));a,b=(y+w/2,y-w/2) if sd>0 else(y-w/2,y+w/2);plane([(x+i*.2,a,z-h/2),(x+i*.2,b,z-h/2),(x+i*.2,b,z+h/2),(x+i*.2,a,z+h/2)],img if not isinstance(img,str) else pic(img,.5,em))
# ---- 撮る
def shoot(out,PX=1024,spp=64,zc=1.6,key=.26,th=4,only='RF',wh=3.2):
    import cv2
    os.environ['OPENCV_IO_ENABLE_OPENEXR']='1'
    s=bpy.context.scene;s.cycles.samples=spp;s.cycles.use_denoising=True;s.cycles.max_bounces=5;s.cycles.diffuse_bounces=4;s.cycles.glossy_bounces=2;s.cycles.transparent_max_bounces=6;s.cycles.sample_clamp_indirect=6;s.cycles.caustics_reflective=s.cycles.caustics_refractive=False;s.render.threads_mode='FIXED';s.render.threads=th
    s.view_settings.view_transform='Raw' if 'Raw' in [i.identifier for i in s.view_settings.bl_rna.properties['view_transform'].enum_items] else 'Standard';s.render.image_settings.file_format='OPEN_EXR';s.render.image_settings.color_mode='RGBA';s.render.image_settings.color_depth='16'
    c=bpy.data.objects.new('c',bpy.data.cameras.new('c'));s.collection.objects.link(c);s.camera=c;c.location=(0,-CAM,H/2);c.rotation_euler=(math.pi/2,0,0);c.data.clip_end=60;c.data.clip_start=.5
    f=[o for o in LAY['F'].all_objects if o.type=='MESH'];r=[o for o in LAY['R'].all_objects if o.type=='MESH'];A={}
    for k in only:
        for o in f:o.visible_camera=(k=='F')
        for o in r:o.visible_camera=(k=='R')
        s.render.film_transparent=(k=='F');W=M if k=='R' else M*(CAM+zc)/CAM*CAM/(CAM+zc)
        # R は窓の面、F は奥行き zc の面が、絵の幅ちょうどになるように
        dist=CAM if k=='R' else CAM+zc;c.data.sensor_width=36;c.data.lens=36*dist/M;s.render.resolution_x=PX;s.render.resolution_y=round(PX*H/M);s.render.resolution_percentage=100;s.render.filepath=out+k+'.exr';bpy.ops.render.render(write_still=True);A[k]=out+k+'.exr'
    return A
