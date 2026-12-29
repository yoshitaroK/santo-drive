# 砂漠の植物の絵を作る：ナツメヤシの葉（青い葉・かれた葉）と、8つの株（ナツメの房・あし・パピルス・かれ草・低木・アカシア・ブーゲンビリア・アロエ）、ヤシの幹
# WORK=作業用フォルダ python3 -I desert.py plants|trunk <標本数> [大きさpx]
import sys,math,os,glob,numpy as np,bpy
from mathutils import Matrix,Vector
W=os.environ['WORK'].rstrip('/')+'/';OUT=W+'des/';what=sys.argv[1];SPP=int(sys.argv[2]);PX=int(sys.argv[3]) if len(sys.argv)>3 else 2048
R=np.random.default_rng(5);U=R.uniform;pi=math.pi
bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.use_denoising=False;s.cycles.max_bounces=5;s.cycles.diffuse_bounces=4;s.cycles.transparent_max_bounces=12;s.render.threads_mode='FIXED';s.render.threads=int(os.environ.get('TH','3'));s.render.film_transparent=True;s.view_settings.view_transform='Standard';s.cycles.pixel_filter_type='BOX';s.cycles.filter_width=1
w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;nt=w.node_tree;bg=nt.nodes['Background'];tc=nt.nodes.new('ShaderNodeTexCoord');mr=nt.nodes.new('ShaderNodeMapRange');vm=nt.nodes.new('ShaderNodeVectorMath');vm.operation='DOT_PRODUCT';vm.inputs[1].default_value=(-.10,.45,.88)
nt.links.new(tc.outputs['Generated'],vm.inputs[0]);nt.links.new(vm.outputs['Value'],mr.inputs[0]);mr.inputs[1].default_value=-1;mr.inputs[2].default_value=1;mr.inputs[3].default_value=.30;mr.inputs[4].default_value=1.55;nt.links.new(mr.outputs[0],bg.inputs[1]);bg.inputs[0].default_value=(1,1,1,1)
def mat_vc():
    m=bpy.data.materials.new('vc');m.use_nodes=True;n=m.node_tree;b=n.nodes['Principled BSDF'];a=n.nodes.new('ShaderNodeVertexColor');a.layer_name='c';n.links.new(a.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=1;b.inputs['Specular IOR Level'].default_value=0;return m
def mat_nm(tex=None):
    m=bpy.data.materials.new('nm');m.use_nodes=True;q=m.node_tree;q.nodes.clear();g=q.nodes.new('ShaderNodeNewGeometry');a=q.nodes.new('ShaderNodeVectorMath');a.operation='MULTIPLY_ADD';a.inputs[1].default_value=(.5,)*3;a.inputs[2].default_value=(.5,)*3;e=q.nodes.new('ShaderNodeEmission');o=q.nodes.new('ShaderNodeOutputMaterial')
    q.links.new(g.outputs['Normal'],a.inputs[0]);q.links.new(a.outputs[0],e.inputs[0]);out=e.outputs[0]
    if tex:
        i=q.nodes.new('ShaderNodeTexImage');i.image=tex;t=q.nodes.new('ShaderNodeBsdfTransparent');x=q.nodes.new('ShaderNodeMixShader');q.links.new(i.outputs['Alpha'],x.inputs[0]);q.links.new(t.outputs[0],x.inputs[1]);q.links.new(e.outputs[0],x.inputs[2]);out=x.outputs[0]
    q.links.new(out,o.inputs[0]);return m
class M:
    def __init__(s):s.v=[];s.f=[];s.c=[]
    def strip(s,P,X,wd,cols,fold=.0,N=None):   # P=中心の点の列 X=横の向き wd=半分のはば fold=V字の深さ
        n=len(P);b=len(s.v)
        for i in range(n):
            p=P[i];x=X[i]*wd[i];d=(N[i] if N is not None else np.array([0,0,1.]))*wd[i]*fold
            s.v+= [p-x+d,p,p+x+d];s.c+=[cols[i]]*3
        for i in range(n-1):
            a=b+i*3;s.f+=[(a,a+1,a+4,a+3),(a+1,a+2,a+5,a+4)]
    def tube(s,P,r,cols,k=5):
        b=len(s.v);n=len(P)
        for i in range(n):
            d=P[min(n-1,i+1)]-P[max(0,i-1)];d=d/(np.linalg.norm(d)+1e-9);x=np.cross(d,[0,0,1.] if abs(d[2])<.9 else [1.,0,0]);x/=np.linalg.norm(x);y=np.cross(d,x)
            for j in range(k):
                a=j/k*2*pi;s.v.append(P[i]+(x*math.cos(a)+y*math.sin(a))*r[i]);s.c.append(cols[i])
        for i in range(n-1):
            for j in range(k):s.f.append((b+i*k+j,b+i*k+(j+1)%k,b+(i+1)*k+(j+1)%k,b+(i+1)*k+j))
    def ell(s,c,r,col,ax=None,nu=8,nv=5):
        b=len(s.v);A=np.eye(3) if ax is None else ax
        for i in range(nv+1):
            t=i/nv*pi
            for j in range(nu):
                a=j/nu*2*pi;s.v.append(np.array(c)+A@(np.array([math.sin(t)*math.cos(a),math.cos(t),math.sin(t)*math.sin(a)])*r));s.c.append(col)
        for i in range(nv):
            for j in range(nu):s.f.append((b+i*nu+j,b+i*nu+(j+1)%nu,b+(i+1)*nu+(j+1)%nu,b+(i+1)*nu+j))
    def obj(s,mt,smooth=True):
        me=bpy.data.meshes.new('m');me.from_pydata([tuple(p) for p in s.v],[],s.f);a=me.color_attributes.new('c','FLOAT_COLOR','POINT');C=np.ones((len(s.v),4),np.float32);C[:,:3]=np.array(s.c);a.data.foreach_set('color',C.ravel());me.polygons.foreach_set('use_smooth',[smooth]*len(me.polygons));me.materials.append(mt);me.update();o=bpy.data.objects.new('o',me);bpy.context.scene.collection.objects.link(o);return o
A3=lambda *a:np.array(a,float);nz=lambda v:v/(np.linalg.norm(v)+1e-9);mix=lambda a,b,t:np.array(a)*(1-t)+np.array(b)*t
VC=mat_vc();NMV=mat_nm()
def shoot(name,objs,scale,cx,cy,px):
    cam=bpy.data.objects.new('cam',bpy.data.cameras.new('c'));s.collection.objects.link(cam);s.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=scale;cam.location=(cx,cy,20);cam.data.clip_end=60;s.render.resolution_x=s.render.resolution_y=px;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
    s.cycles.samples=SPP;s.render.filepath=OUT+name+'.png';bpy.ops.render.render(write_still=True)
    for o,n in objs:
        for i,m in enumerate(n):o.data.materials[i]=m
    s.view_settings.view_transform='Raw';s.cycles.samples=max(8,SPP//3);s.render.filepath=OUT+name+'n.png';bpy.ops.render.render(write_still=True);s.view_settings.view_transform='Standard'
if what=='plants':
    m=M();objs=[]
    # 茎から出る細い葉を1枚。p0=つけ根 a=向き(ラジアン) L=長さ w=はば bend=先の曲がり
    def leaflet(p0,a,L,wd,c0,c1,bend=0,z0=0,z1=0,fold=.5,n=6,roll=0,w0=.55):
        P=[];X=[];Q=[];C=[];N=[];p=np.array(p0,float)
        for i in range(n+1):
            t=i/n;b=a+bend*t;d=A3(math.cos(b),math.sin(b),0);P.append(p+A3(0,0,z0+(z1-z0)*t*t));x=A3(-d[1],d[0],0);r=roll*(1-.3*t);X.append(x*math.cos(r)+A3(0,0,1)*math.sin(r));N.append(A3(0,0,1)*math.cos(r)-x*math.sin(r));Q.append(wd*(w0+(1-w0)*min(1,t*4))*(1-t**3.2)**.8+.0006);C.append(mix(c0,c1,t**2.2));p=p+d*L/n
        m.strip(P,X,Q,C,fold,N)
    def frond(y,n,dry):
        c=A3(.23,.235,.085) if not dry else A3(.36,.25,.12);P=[A3(x,y,.012) for x in np.linspace(.0,3.97,30)];m.tube(P,[.026*(1-x/4.05)**.8+.003 for x in np.linspace(0,3.97,30)],[c*U(.9,1.1)]*30,6)
        for sg in(1,-1):
            for i in range(n):
                t=(i+U(-.3,.3))/(n-1);t=min(max(t,0),1);x=.42+3.52*t
                if dry and U()<.16:continue
                L=.60*max(.30,math.sin(pi*(.17+.70*t)))**.75*U(.90,1.06);ph=math.radians(64-35*t+R.normal(0,3.4 if not dry else 13))
                if t>.93:L*=.95
                L=min(L,.475/max(.25,math.sin(ph)))
                if dry:L*=U(.45,1);c0=mix((.40,.29,.15),(.20,.125,.06),U()**1.4);c1=c0*U(.6,1.0)
                else:
                    g=U();c0=mix((.105,.135,.062),(.185,.215,.115),g);c1=mix(c0,(.36,.29,.13),U(.1,.75))
                leaflet((x,y+sg*.008,.012),sg*ph,L,U(.0125,.0165)*(1 if not dry else .8),c0,c1,bend=-sg*U(.05,.32) if not dry else sg*U(-.5,.6),z0=U(0,.02),z1=U(-.05,.06),fold=U(.25,.8),roll=U(-.7,.7))
        for sg in(1,-1):
            for i in range(9):
                x=.10+i*.036;leaflet((x,y,.012),sg*math.radians(U(52,72)),.05+.018*i,.007,c*.9,c*.7,z1=.02,n=2)
    frond(3.5,78,0);frond(2.5,86,1)
    cell=lambda k:(k%4,1-k//4)          # 株の左下
    # 0 ナツメの房（上から下がる）
    X0,Y0=cell(0);T=A3(X0+.5,Y0+.97,0);kn=A3(X0+.5,Y0+.72,0);m.tube([T,mix(T,kn,.5)+A3(.012,0,0),kn],[.020,.017,.012],[A3(.50,.34,.10)]*3)
    for i in range(46):
        a=-pi/2+R.normal(0,.55);L=U(.38,.62);P=[];p=kn+A3(0,U(-.02,.10),U(-.02,.05));z=U(-.10,.16)
        for j in range(9):
            t=j/8;b=a*(1-t*.6)+(-pi/2)*t*.6;P.append(p.copy()+A3(0,0,z*math.sin(t*pi/2)));p=p+A3(math.cos(b),math.sin(b),0)*L/8
        P=[np.array([np.clip(q[0],X0+.05,X0+.95),max(q[1],Y0+.045),q[2]]) for q in P];m.tube(P,[.0042]*9,[A3(.52,.36,.10)]*9,4)
        for j in range(2,9):
            for e in range(3):
                q=mix(P[j-1],P[j],U())+A3(U(-.014,.014),U(-.008,.008),U(-.014,.02));g=U();m.ell(q,A3(.0125,.0205,.0125)*U(.85,1.12),mix((.50,.17,.03),(.24,.075,.022),g) if U()<.8 else A3(.60,.34,.07))
    def fit(b,X0,lim=.40,e=.075):
        for i in range(b,len(m.v)):
            d=m.v[i][0]-(X0+.5);q=abs(d)
            if q>lim:m.v[i][0]=X0+.5+math.copysign(lim+e*(1-math.exp(-(q-lim)/e)),d)
    # 1 あし・がま（水ぎわ）
    X0,Y0=cell(1);b0=len(m.v)
    for i in range(120):
        x=X0+.5+R.normal(0,.135);a=pi/2+(x-X0-.5)*-1.5*1+R.normal(0,.09);a=pi/2-(x-X0-.5)*1.7+R.normal(0,.10);L=U(.42,.95);g=U();bd=(-1 if x>X0+.5 else 1)*U(.05,.75)*(1 if U()<.8 else -1);L=min(L,(.97-abs(x-X0-.5)*.3))
        leaflet((np.clip(x,X0+.2,X0+.8),Y0+.012,U(-.12,.12)),a,L*.98,U(.0075,.0135),mix((.09,.13,.035),(.17,.20,.07),g),mix((.20,.21,.07),(.42,.34,.16),U()),bend=bd*.8,z1=U(-.05,.1),fold=.5,roll=U(-.6,.6),n=9,w0=.8)
    for i in range(6):
        x=X0+.5+R.normal(0,.10);h=U(.70,.93);tx=x+U(-.06,.06);m.tube([A3(x,Y0+.01,.13),A3(tx,Y0+h,.14)],[.006,.004],[A3(.20,.20,.08)]*2,5);q=[A3(tx+(x-tx)*(1-t),Y0+h*t,.14) for t in(.76,.80,.90,.93)];m.tube(q,[.006,.017,.017,.006],[A3(.16,.075,.03)]*4,8)
    fit(b0,X0)
    # 2 パピルス
    X0,Y0=cell(2)
    for i in range(26):
        x=X0+.5+R.normal(0,.09);a=pi/2-(x-X0-.5)*2.3+R.normal(0,.10);h=U(.42,.80);z=U(-.1,.1);p1=A3(x+math.cos(a)*h,Y0+.01+math.sin(a)*h,z);p1[0]=np.clip(p1[0],X0+.17,X0+.83);c=mix((.10,.15,.045),(.17,.21,.08),U());m.tube([A3(x,Y0+.01,z),mix((x,Y0+.01,z),p1,.55)+A3(U(-.01,.01),0,0),p1],[.0085,.007,.005],[c]*3,5)
        for j in range(54):
            b=U(0,2*pi);e=U(-.5,1.0);d=nz(A3(math.cos(b),e*.85+.05,math.sin(b)));L=U(.10,.165);P=[p1+d*L*t+A3(0,-.085*t*t*(1.2-e),0) for t in(0,.35,.7,1.)];P=[np.array([np.clip(q[0],X0+.02,X0+.98),min(q[1],Y0+.985),q[2]]) for q in P];m.tube(P,[.0026,.0024,.0020,.0014],[c*1.05,c*1.1,c*1.25,c*1.45],3)
    # 3 かれ草の株
    X0,Y0=cell(3);b0=len(m.v)
    for i in range(330):
        x=X0+.5+R.normal(0,.055);a=pi/2+R.normal(0,.44);a=np.clip(a,.62,pi-.62);L=U(.28,.80)*(1-.25*abs(a-pi/2));g=U();sg=-1 if a<pi/2 else 1
        c0=mix((.17,.15,.055),(.33,.255,.12),g) if U()<.72 else mix((.10,.13,.045),(.17,.19,.075),g);leaflet((x,Y0+.008,U(-.1,.1)),a,L,U(.0032,.0058),c0,mix(c0,(.52,.42,.24),U(.3,.95)),bend=sg*U(-.1,.95),z1=U(-.05,.1),fold=.4,roll=U(-.8,.8),n=8,w0=.9)
    for i in range(26):
        x=X0+.5+R.normal(0,.05);a=np.clip(pi/2+R.normal(0,.30),.9,pi-.9);L=U(.62,.90);P=[A3(x,Y0+.01,.1)+A3(math.cos(a+(a-pi/2)*.4*t),math.sin(a+(a-pi/2)*.4*t),0)*L*t for t in np.linspace(0,1,6)];P=[np.array([np.clip(q[0],X0+.03,X0+.97),min(q[1],Y0+.98),q[2]]) for q in P];m.tube(P,[.0028]*5+[.0015],[A3(.42,.33,.17)]*6,3)
        for j in range(16):
            q=mix(P[4],P[5],j/15);b=a+R.normal(0,.5);leaflet(q,b,U(.018,.040),.0040,(.50,.40,.23),(.60,.50,.32),n=2)
    fit(b0,X0)
    # 5 アカシア：平たく広がる枝先
    X0,Y0=cell(5)
    def feather(p,a,L,c):
        d=A3(math.cos(a),math.sin(a),0);x=A3(-d[1],d[0],0);z=U(-.03,.05);m.tube([p,p+d*L],[.0013,.0008],[c*.8]*2,3)
        for j in range(9):
            t=(j+.8)/9.4;q=p+d*L*t+A3(0,0,z)
            for g in(1,-1):leaflet(q,a+g*1.15,L*.34*math.sin(pi*(.22+.68*t)),.0031,c*U(.85,1.15),c*U(1.0,1.35),n=2,roll=U(-.5,.5),fold=.2,w0=.9)
    tips=[];base=A3(X0+.5,Y0+.02,0)
    def grow(p,a,L,r,lv):
        n=4;P=[p];b=a
        for i in range(n):b+=R.normal(0,.16);P.append(P[-1]+A3(math.cos(b),math.sin(b)*(.80 if lv else 1),0)*L/n+A3(0,0,U(-.02,.02)))
        m.tube(P,[r*(1-.5*i/n) for i in range(n+1)],[A3(.17,.125,.09)*U(.85,1.15)]*(n+1),5)
        if lv<3:
            for i in range(3 if lv else 5):t=U(.35,1);q=P[min(n,int(t*n)+1)];grow(q,b+U(.35,1.05)*(1 if (i%2) else -1),L*U(.55,.78),r*.55,lv+1)
        if lv>=1:
            for i in range(9):tips.append((P[R.integers(1,n+1)]+A3(U(-.02,.02),U(-.02,.02),U(-.03,.03)),b+R.normal(0,1.2)))
    grow(base,pi/2,.42,.014,0)
    for p,a in tips:
        L=U(.055,.085);e=p+A3(math.cos(a),math.sin(a),0)*L
        if X0+.015<e[0]<X0+.985 and Y0+.02<e[1]<Y0+.985 and X0+.02<p[0]<X0+.98 and p[1]<Y0+.98:feather(p,a,L,mix((.105,.135,.045),(.19,.215,.095),U()))
    # 6 ブーゲンビリア
    X0,Y0=cell(6);tips=[];b0=len(m.v)
    ok=lambda p,k=.05:((p[0]-X0-.5)/(.5-k))**2+((p[1]-Y0-.46)/(.52-k))**2<1.0+.22*math.sin(p[0]*31+p[1]*17) and X0+k<p[0]<X0+1-k and Y0+.03<p[1]<Y0+1-k
    def vine(p,a,L,r,lv):
        n=6;P=[p];b=a
        for i in range(n):
            b+=R.normal(0,.20);q=P[-1]+A3(math.cos(b),math.sin(b),0)*L/n+A3(0,0,U(-.03,.03));q[1]=max(q[1],Y0+.032)
            if not ok(q,.075):break
            P.append(q)
        k=len(P)
        if k<2:return
        m.tube(P,[r*(1-.6*i/n) for i in range(k)],[A3(.16,.12,.075)]*k,4)
        for i in range(1,k):tips.append((P[i],b))
        if lv<2:
            for i in range(7 if lv==0 else 3):vine(P[R.integers(1,k)],b+U(.3,1.3)*(1 if i%2 else -1),L*U(.45,.70),r*.6,lv+1)
    vine(A3(X0+.5,Y0+.02,0),pi/2,.70,.011,0);vine(A3(X0+.45,Y0+.02,0),pi/2+.5,.55,.009,0);vine(A3(X0+.55,Y0+.02,0),pi/2-.5,.55,.009,0)
    def pet(p,a,L,wd,c0,c1,tilt):    # 丸みのある葉
        d=A3(math.cos(a),math.sin(a),0);x=A3(-d[1],d[0],0);P=[];Q=[]
        for t in np.linspace(0,1,6):P.append(p+d*L*t+A3(0,0,tilt*t*t));Q.append(wd*max(.02,math.sin(pi*min(.985,.06+t**.8*.93))))
        r=U(-.7,.7);m.strip(P,[x*math.cos(r)+A3(0,0,1)*math.sin(r)]*6,Q,[mix(c0,c1,t) for t in np.linspace(0,1,6)],.35,[A3(0,0,1)]*6)
    for p,b in tips:
        for i in range(2):
            q=p+A3(U(-.035,.035),U(-.03,.03),U(-.04,.02))
            if ok(q,.06):pet(q,U(0,2*pi),U(.035,.055),U(.012,.018),mix((.05,.085,.022),(.12,.16,.05),U()),A3(.15,.19,.06),U(-.01,.02))
    for p,b in tips*2:
        if U()<.34:continue
        q=p+A3(U(-.045,.045),U(-.02,.055),U(.02,.07))
        if not ok(q,.05):continue
        a0=U(0,2*pi);g=U();c=mix((.66,.045,.24),(.80,.13,.40),g)
        for j in range(3):pet(q,a0+j*2.094+U(-.2,.2),U(.028,.040),U(.014,.018),c*.9,c*U(.95,1.2),U(.0,.03))
        m.ell(q+A3(0,0,.012),A3(.004,.004,.004),A3(.85,.80,.55),nu=5,nv=3)
    fit(b0,X0)
    # 7 アロエ
    X0,Y0=cell(7)
    for i in range(34):
        f=i/33;a=pi/2+(U(-1.32,1.32) if i<24 else U(-.5,.5));L=U(.42,.56)*(1-.12*f) if i<24 else U(.5,.72);L=min(L,.47/max(.2,abs(math.cos(a)))*.98);z=.16*(1-f)+U(-.03,.03);n=9;P=[];X=[];Q=[];C=[];c=mix((.10,.155,.085),(.17,.225,.13),U());b=a;p=A3(X0+.5+math.cos(a)*.02,Y0+.02,z);cu=U(.1,.6)*(1 if a>pi/2 else -1)
        for j in range(n+1):
            t=j/n;b=a+cu*(t-.25) if j>2 else a;d=A3(math.cos(b),math.sin(b),0);P.append(np.array([np.clip(p[0],X0+.02,X0+.98),np.clip(p[1],Y0+.01,Y0+.98),p[2]]));X.append(A3(-d[1],d[0],0));Q.append(.036*(1-t)**.75*(1+.25*math.sin(t*pi))+.0012);C.append(mix(c*.75,mix(c,(.33,.20,.10),max(0,t-.75)*2.4),min(1,t*2)));p=p+d*L/n
        m.strip(P,X,Q,C,.7,[A3(0,0,1)]*(n+1))
        for j in range(1,n):
            for g in(1,-1):q=P[j]+X[j]*Q[j]*g+A3(0,0,Q[j]*.7);leaflet(q,math.atan2(X[j][1]*g,X[j][0]*g)+.0,.010,.0028,(.42,.34,.16),(.45,.30,.14),n=1)
    # 花の茎
    for x,h in((.52,.93),(.44,.80)):
        m.tube([A3(X0+.5,Y0+.1,-.02),A3(X0+x,Y0+h,-.02)],[.007,.004],[A3(.20,.17,.08)]*2,5)
        for j in range(70):
            t=U(.70,1.0);q=mix((X0+.5,Y0+.1,-.02),(X0+x,Y0+h,-.02),t);a=U(0,2*pi);m.ell(q+A3(math.cos(a)*.022*(1.35-t),-.008,math.sin(a)*.022*(1.35-t)),A3(.0055,.016,.0055),mix((.62,.13,.03),(.75,.30,.06),U()),nu=5,nv=3)
    objs.append((m.obj(VC),[NMV]))
    # 4 低木（はかった立体素材）
    X0,Y0=cell(4);before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=glob.glob(W+'ph/wild_rooibos_bush_1k/*.gltf')[0]);new=[o for o in bpy.data.objects if o not in before and o.type=='MESH'];bpy.context.view_layer.update()
    print('低木',[(o.name,len(o.data.polygons),tuple(round(v,2) for v in o.dimensions)) for o in new]);new.sort(key=lambda o:-len(o.data.polygons));o=new[0]
    for q in new[1:]:q.hide_render=True
    co=np.empty(len(o.data.vertices)*3,np.float32);o.data.vertices.foreach_get('co',co);co=co.reshape(-1,3);M0=np.array(o.matrix_world);co=co@M0[:3,:3].T+M0[:3,3];lo,hi=co.min(0),co.max(0);k=.96/max(hi[0]-lo[0],hi[2]-lo[2]);p=np.stack([(co[:,0]-(lo[0]+hi[0])/2)*k+X0+.5,(co[:,2]-lo[2])*k+Y0+.012,-(co[:,1]-(lo[1]+hi[1])/2)*k],1).astype(np.float32)
    o.parent=None;o.matrix_world=Matrix.Identity(4);o.data.vertices.foreach_set('co',p.ravel());ns=[]
    bpy.context.view_layer.objects.active=o;o.select_set(True)
    for n in('custom_normal',):
        if n in o.data.attributes:o.data.attributes.remove(o.data.attributes[n])
    o.data.update();new_m=[]
    for mt in o.data.materials:
        cl=al=None
        for n in mt.node_tree.nodes:
            if n.type=='BSDF_PRINCIPLED':
                for k,nm in(('Base Color','c'),('Alpha','a')):
                    l=n.inputs[k].links
                    while l and l[0].from_node.type!='TEX_IMAGE':
                        q=[x for x in l[0].from_node.inputs if x.links];l=q[0].links if q else None
                    if l:
                        if nm=='c':cl=l[0].from_node.image
                        else:al=l[0].from_node.image
        q=bpy.data.materials.new('b');q.use_nodes=True;t=q.node_tree;b=t.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=1;b.inputs['Specular IOR Level'].default_value=0;x=t.nodes.new('ShaderNodeTexImage');x.image=cl;g=t.nodes.new('ShaderNodeVectorMath');g.operation='MULTIPLY';g.inputs[1].default_value=(1.5,1.42,1.3);t.links.new(x.outputs[0],g.inputs[0]);t.links.new(g.outputs[0],b.inputs['Base Color'])
        # 写真の黒い所は、すきま（配られている絵に すけ具合が入っていないので、明るさから作る）
        def key(t,x):
            v=t.nodes.new('ShaderNodeRGBToBW');r=t.nodes.new('ShaderNodeMapRange');r.inputs[1].default_value=.006;r.inputs[2].default_value=.022;t.links.new(x.outputs[0],v.inputs[0]);t.links.new(v.outputs[0],r.inputs[0]);return r.outputs[0]
        lf='leaves' in mt.name or 'twigs' in mt.name
        if lf:t.links.new(key(t,x),b.inputs['Alpha'])
        nm=mat_nm(cl if lf else None)
        if lf:
            tt=nm.node_tree;xi=[n for n in tt.nodes if n.type=='TEX_IMAGE'][0];mx=[n for n in tt.nodes if n.type=='MIX_SHADER'][0];tt.links.new(key(tt,xi),mx.inputs[0])
        new_m.append(q);ns.append(nm);print('材料',mt.name,cl and cl.name,al and al.name)
    for i,q in enumerate(new_m):o.data.materials[i]=q
    objs.append((o,ns));shoot('plants',objs,4,2,2,PX)
else:
    # ヤシの幹：切りおとした葉のつけ根が、うろこのように重なる。1まい=まわり1周
    m=M();NC,NR=7,9
    for iy in range(-3,NR+3):
        for ix in range(-2,NC+3):
            jx,jy=ix%NC,iy%NR;r=np.random.default_rng(jx*131+jy*17+3);u=lambda a,b:r.uniform(a,b);cx=(ix+(.5 if jy%2 else 0)+u(-.07,.07))/NC;cy=(iy+u(-.10,.10))/NR;wd=.094*u(.9,1.12);h=.155*u(.92,1.15);t=u(.045,.075);c=mix((.20,.145,.10),(.33,.265,.20),u(0,1));sk=u(-.02,.02);tz=u(-.012,.012)
            # 下がはば広く、上がせまい。上のはしは手前に起きている
            rows=[(0,1.05,.0),(.30,1.0,.022),(.62,.80,.045),(.88,.52,.062),(1,.44,t)];b=len(m.v)
            for(v,q,z)in rows:
                for x in np.linspace(-1,1,7):
                    m.v.append(A3(cx+x*wd*q+sk*v,cy+v*h+(1-x*x)*.012*v,z*(1-.65*x*x)+tz+.004*v));m.c.append(c*(.70+.45*v)*(1-.10*abs(x)))
            for i in range(4):
                for j in range(6):a=b+i*7+j;m.f.append((a,a+1,a+8,a+7))
            # 切り口
            e=b+28;b2=len(m.v)
            for x in np.linspace(-1,1,7):m.v.append(A3(cx+x*wd*.42+sk,cy+h*1.0+.012*(1-x*x)+.006,(t*(1-.65*x*x)+tz)*.2));m.c.append(c*.55)
            for j in range(6):m.f.append((e+j,e+j+1,b2+j+1,b2+j))
            # すじ
            for k in range(10):
                x=u(-.8,.8);L=u(.05,.12);p=A3(cx+x*wd,cy+u(0,h*.6),.055*(1-.65*x*x)+.006);m.tube([p,p+A3(u(-.012,.012),L,.004),p+A3(u(-.02,.02),L*1.7,-.01)],[.0016,.0014,.0008],[A3(.36,.29,.21)*u(.6,1.2)]*3,3)
    # 奥の板
    b=len(m.v);m.v+=[A3(-1,-1,-.02),A3(2,-1,-.02),A3(2,2,-.02),A3(-1,2,-.02)];m.c+=[A3(.12,.085,.06)]*4;m.f.append((b,b+1,b+2,b+3))
    # 本物の皮の写真で、色にむらをつける
    n=VC.node_tree;bs=n.nodes['Principled BSDF'];vc=bs.inputs['Base Color'].links[0].from_socket;im=n.nodes.new('ShaderNodeTexImage');im.image=bpy.data.images.load(glob.glob(W+'ph/palm_bark_1k/Diffuse.*')[0]);g=n.nodes.new('ShaderNodeNewGeometry');n.links.new(g.outputs['Position'],im.inputs['Vector']);mm=n.nodes.new('ShaderNodeVectorMath');mm.operation='MULTIPLY';sc=n.nodes.new('ShaderNodeVectorMath');sc.operation='SCALE';sc.inputs['Scale'].default_value=1.0;ad=n.nodes.new('ShaderNodeVectorMath');ad.operation='MULTIPLY_ADD';ad.inputs[1].default_value=(3.4,)*3;ad.inputs[2].default_value=(.52,)*3;n.links.new(im.outputs[0],ad.inputs[0]);n.links.new(ad.outputs[0],sc.inputs[0]);n.links.new(vc,mm.inputs[0]);n.links.new(sc.outputs[0],mm.inputs[1]);n.links.new(mm.outputs[0],bs.inputs['Base Color'])
    o=m.obj(VC);shoot('trunk',[(o,[NMV])],1,.5,.5,PX)
