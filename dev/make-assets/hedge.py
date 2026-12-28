# つなぎ目なしの葉の壁（生け垣）と花のじゅうたん： python3 -I hedge.py <出力> <px> <標本数> <花 0/1> <幅m> <葉の数>
import sys,math,numpy as np,bpy,glob
from scipy.cluster.vq import kmeans2
out,PX,SPP,FL,W,NL=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),float(sys.argv[5]),int(sys.argv[6])
B=__import__('os').environ['WORK'].rstrip('/')+'/';z=np.load(B+'npz/tree_small_02_2k.npz');q=np.load(B+'npz/tree_small_02_2k.comp.npz');v=z['v0'];t=z['t0'];uv=z['uv0'];leaf=np.where(q['leaf'])[0];L=q['L'];rs=np.random.default_rng(5)
o=np.argsort(L,kind='stable');st=np.r_[0,np.cumsum(np.bincount(L))];P=[];U=[]
for k in rs.choice(len(st)-1,160,False):
    tr=leaf[o[st[k]:st[k+1]]];p=v[t[tr]].reshape(-1,3).astype(float);c=p.mean(0);w,V=np.linalg.eigh(np.cov((p-c).T))
    if not .034<np.ptp((p-c)@V[:,2])<.07:continue
    X=(p-c)@np.stack([V[:,2],V[:,1],V[:,0]],1);P.append(X);U.append(uv[tr].reshape(-1,2))
print('葉の種類',len(P))
VV=[];UU=[];F=[];FV=[]
def rot(n,a):
    n=n/np.linalg.norm(n);x=np.cross(n,[0,0,1.] if abs(n[2])<.9 else [1.,0,0]);x/=np.linalg.norm(x);y=np.cross(n,x);return np.stack([x*math.cos(a)+y*math.sin(a),-x*math.sin(a)+y*math.cos(a),n])
def wrap(p):
    r=[]
    for dx in(-W,0,W):
        for dz in(-W,0,W):
            d=p+[dx,0,dz]
            if d[:,0].max()>-W*.55 and d[:,0].min()<W*.55 and d[:,2].max()>-W*.55 and d[:,2].min()<W*.55:r.append(d)
    return r
# 小枝の先ごとに葉を集める：まばらな所と、こんだ所を作る
nt=NL//14;tip=np.stack([rs.uniform(-W/2,W/2,nt),rs.uniform(.0,.13,nt)**1.0,rs.uniform(-W/2,W/2,nt)],1)
for i in range(NL):
    k=rs.integers(len(P));T=tip[i%nt];n=np.array([rs.normal(0,.55),-1,rs.normal(.35,.5)]);c=T+np.array([rs.normal(0,.028),rs.uniform(-.018,.03),rs.normal(0,.028)]);p=P[k]*rs.uniform(.72,1.05)@rot(n,rs.uniform(0,6.28))+c
    for d in wrap(p):VV.append(d);UU.append(U[k])
if FL:
    for i in range(FL):
        c=np.array([rs.uniform(-W/2,W/2),rs.uniform(-.05,-.015),rs.uniform(-W/2,W/2)]);R=rot(np.array([rs.normal(0,.35),-1,rs.normal(.2,.35)]),rs.uniform(0,6.28));r=rs.uniform(.019,.028);cup=rs.uniform(.15,.5);ps=[]
        for j in range(5):
            a=j*1.2566;ps.append(np.array([[math.cos(a+da)*dr*r,math.sin(a+da)*dr*r,h*cup*r] for dr,da,h in((.08,0,0),(.6,-.62,.3),(.97,-.4,.55),(1.03,0,.5),(.97,.4,.55),(.6,.62,.3))])@R+c)
        cn=np.array([[math.cos(a)*r*.16,math.sin(a)*r*.16,r*.1] for a in np.linspace(0,6.28,7)[:-1]])@R+c
        for pp,mi in[(x,1) for x in ps]+[(cn,2)]:
            for d in wrap(pp):F.append(mi);FV.append(d)
V=np.concatenate(VV);UVs=np.concatenate(UU);n3=len(V)//3;FA=np.concatenate(FV) if FV else np.zeros((0,3));nf=len(FA)//6
bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=SPP;s.cycles.max_bounces=4;s.render.threads_mode='FIXED';s.render.threads=2;s.view_settings.view_transform='Standard';s.cycles.use_denoising=False
w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;nt=w.node_tree;bg=nt.nodes['Background'];tc=nt.nodes.new('ShaderNodeTexCoord');vm=nt.nodes.new('ShaderNodeVectorMath');vm.operation='DOT_PRODUCT';vm.inputs[1].default_value=(0,-.8,.6);mr=nt.nodes.new('ShaderNodeMapRange');mr.inputs[1].default_value=-1;mr.inputs[2].default_value=1;mr.inputs[3].default_value=.0;mr.inputs[4].default_value=1.9;nt.links.new(tc.outputs['Generated'],vm.inputs[0]);nt.links.new(vm.outputs['Value'],mr.inputs[0]);nt.links.new(mr.outputs[0],bg.inputs[1]);bg.inputs[0].default_value=(1,1,1,1)
me=bpy.data.meshes.new('m');me.vertices.add(len(V)+len(FA));me.vertices.foreach_set('co',np.concatenate([V,FA]).astype(np.float32).ravel());me.loops.add(len(V)+len(FA));me.loops.foreach_set('vertex_index',np.arange(len(V)+len(FA),dtype=np.int32));me.polygons.add(n3+nf);me.polygons.foreach_set('loop_start',np.r_[np.arange(0,n3*3,3),n3*3+np.arange(0,nf*6,6)].astype(np.int32));me.polygons.foreach_set('material_index',np.r_[np.zeros(n3),np.array(F)].astype(np.int32));me.uv_layers.new(name='u').data.foreach_set('uv',np.concatenate([UVs,np.zeros((len(FA),2))]).astype(np.float32).ravel())
def mt(n,col=None,img=None):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=1;b.inputs['Specular IOR Level'].default_value=0
    if img:im=m.node_tree.nodes.new('ShaderNodeTexImage');im.image=bpy.data.images.load(img);m.node_tree.links.new(im.outputs[0],b.inputs['Base Color'])
    else:b.inputs['Base Color'].default_value=(*col,1)
    me.materials.append(m)
mt('leaf',img=B+'ph/tree_small_02_2k/textures/tree_small_02_leaves_diff_2k.jpg');mt('pet',(.60,.60,.60));mt('mid',(.62,.44,.08));me.update();me.validate();ob=bpy.data.objects.new('o',me);s.collection.objects.link(ob)
pl=bpy.data.meshes.new('b');pl.from_pydata([(-3,.17,-3),(3,.17,-3),(3,.17,3),(-3,.17,3)],[],[(0,1,2,3)]);mb=bpy.data.materials.new('bk');mb.use_nodes=True;mb.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.030,.032,.014,1);pl.materials.append(mb);s.collection.objects.link(bpy.data.objects.new('b',pl))
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c'));s.collection.objects.link(cam);s.camera=cam;cam.data.type='ORTHO';cam.location=(0,-20,0);cam.rotation_euler=(math.pi/2,0,0);cam.data.ortho_scale=W;s.render.resolution_x=s.render.resolution_y=PX;s.render.filepath=out;bpy.ops.render.render(write_still=True)
