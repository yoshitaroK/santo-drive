# かたまりを1つずつ、いちばん広く見える向きから、すける背景で描く
# python3 -I spray.py <npz> <cut> <テクスチャのフォルダー> <出力の前置き> <大きさpx> <標本数> <番号,番号...> [余白]
import sys,math,numpy as np,bpy,os,glob
from mathutils import Matrix,Vector
f,cu,tx,pre,PX,SPP,ids=sys.argv[1:8];PX=int(PX);ids=[int(i) for i in ids.split(',')]
z=np.load(f);v=z['v0'];t=z['t0'];uv=z['uv0'];m=z['m0'];N=[str(x) for x in z['n0']];q=np.load(cu);leaf=np.array([('leaves' in n or 'twig' in n) for n in N])[m]
bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=int(SPP);s.cycles.use_denoising=False;s.cycles.max_bounces=4;s.cycles.diffuse_bounces=3;s.cycles.transparent_max_bounces=8;s.render.threads_mode='FIXED';s.render.threads=int(os.environ.get('TH','2'));s.render.film_transparent=True;s.view_settings.view_transform='Standard';s.cycles.pixel_filter_type='BOX';s.cycles.filter_width=1.
w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;nt=w.node_tree;bg=nt.nodes['Background'];tc=nt.nodes.new('ShaderNodeTexCoord');sp=nt.nodes.new('ShaderNodeSeparateXYZ');mr=nt.nodes.new('ShaderNodeMapRange')
# 正面(-Y)と上から明るく、うしろは暗く
vm=nt.nodes.new('ShaderNodeVectorMath');vm.operation='DOT_PRODUCT';vm.inputs[1].default_value=(0,-.86,.5);nt.links.new(tc.outputs['Generated'],vm.inputs[0]);nt.links.new(vm.outputs['Value'],mr.inputs[0]);mr.inputs[1].default_value=-1;mr.inputs[2].default_value=1;mr.inputs[3].default_value=.25;mr.inputs[4].default_value=1.65;nt.links.new(mr.outputs[0],bg.inputs[1]);bg.inputs[0].default_value=(1,1,1,1)
mats=[];FL=os.environ.get('FLOWER')
for n in N:
    mt=bpy.data.materials.new(n);mt.use_nodes=True;b=mt.node_tree.nodes['Principled BSDF'];im=mt.node_tree.nodes.new('ShaderNodeTexImage');k=n.replace('branches','branch') if glob.glob(f'{tx}/{n.replace("branches","branch")}_diff*') else n
    g=glob.glob(f'{tx}/{k}_diff*') or glob.glob(f'{tx}/{n.rsplit("_",1)[0]}_diff*') or glob.glob(f'{tx}/*bark*_diff*') or glob.glob(f'{tx}/*branch*_diff*');im.image=bpy.data.images.load(g[0]);mt.node_tree.links.new(im.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=1;b.inputs['Specular IOR Level'].default_value=0;mats.append(mt)
NM=bpy.data.materials.new('nm');NM.use_nodes=True;q_=NM.node_tree;q_.nodes.clear();ge=q_.nodes.new('ShaderNodeNewGeometry');ma=q_.nodes.new('ShaderNodeVectorMath');ma.operation='MULTIPLY_ADD';ma.inputs[1].default_value=(.5,.5,.5);ma.inputs[2].default_value=(.5,.5,.5);em=q_.nodes.new('ShaderNodeEmission');ou=q_.nodes.new('ShaderNodeOutputMaterial');q_.links.new(ge.outputs['Normal'],ma.inputs[0]);q_.links.new(ma.outputs[0],em.inputs[0]);q_.links.new(em.outputs[0],ou.inputs[0])
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c'));s.collection.objects.link(cam);s.camera=cam;cam.data.type='ORTHO';cam.location=(0,-20,0);cam.rotation_euler=(math.pi/2,0,0);cam.data.clip_end=100
s.render.resolution_x=s.render.resolution_y=PX;
def flower(k,sel,side,nrm,ax,c,ox,oz,X,mp,tt):
    rs=np.random.default_rng(k+7);lf=leaf[sel];T3=X[mp[tt[lf]]].mean(1);CL=np.load(os.environ['COMP']);lid=CL['L'][np.searchsorted(np.where(CL['leaf'])[0],sel[lf])];U,inv=np.unique(lid,return_inverse=True);n=len(U);w=np.bincount(inv);P=np.stack([np.bincount(inv,T3[:,i])/w for i in range(3)],1)
    V=[];F=[];MI=[];nb=0
    bt=X[mp[tt[~lf]]].reshape(-1,3)                      # 小枝
    for i in range(len(bt)//3):V.append(bt[i*3:i*3+3]);F.append((nb,nb+1,nb+2));MI.append(2);nb+=3
    for i in range(n):
        for _ in range(rs.integers(2,4)):
            p=P[i]+rs.normal(0,.011,3);z=np.array([rs.normal(0,.55),-1,rs.normal(.25,.55)]);z/=np.linalg.norm(z);x=np.cross(z,[0,0,1.]);x/=np.linalg.norm(x);y=np.cross(z,x);r=rs.uniform(.0125,.0175);a0=rs.uniform(0,6.28);cup=rs.uniform(.1,.6)
            for j in range(5):
                a=a0+j*1.2566;q=[]
                for (dr,da,h) in((.10,0,0),(.62,-.46,.25),(1,-.26,.5),(.93,0,.45),(1,.26,.5),(.62,.46,.25)):
                    q.append(p+x*np.cos(a+da)*dr*r+y*np.sin(a+da)*dr*r+z*h*cup*r)
                V.append(np.array(q));F+= [(nb,nb+1,nb+2,nb+3,nb+4,nb+5)];MI.append(0);nb+=6
            q=[p+x*np.cos(a)*r*.2+y*np.sin(a)*r*.2+z*r*.12 for a in np.linspace(0,6.28,7)[:-1]];V.append(np.array(q));F.append(tuple(range(nb,nb+6)));MI.append(1);nb+=6
    me=bpy.data.meshes.new('f');me.from_pydata(np.concatenate(V).tolist(),[],F);me.polygons.foreach_set('material_index',np.array(MI,np.int32))
    for col in((.86,.66,.72),(.55,.16,.24),(.10,.065,.05)):
        mt=bpy.data.materials.new('fl');mt.use_nodes=True;b=mt.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=1;b.inputs['Specular IOR Level'].default_value=0;me.materials.append(mt)
    return me
for k in ids:
    sel=q[f's{k}'];tt=t[sel];u=np.unique(tt);mp=np.zeros(len(v),np.int32);mp[u]=np.arange(len(u));p=v[u].astype(np.float64);L=v[t[sel[leaf[sel]]]].mean(1);c=L.mean(0);side,nrm,ax=q['fr'][k]
    R=np.stack([side,-nrm,ax]);X=(p-c)@R.T               # x=横 y=奥 z=枝の向き
    l2=(L-c)@R.T;a0,a1=np.percentile(l2[:,0],[.05,99.95]);b0,b1=np.percentile(l2[:,2],[.05,99.95]);size=max(a1-a0,b1-b0)*1.04;X-=np.array([(a0+a1)/2,0,(b0+b1)/2])
    me=bpy.data.meshes.new('m');me.vertices.add(len(u));me.vertices.foreach_set('co',X.astype(np.float32).ravel());nt3=len(sel);me.loops.add(nt3*3);me.loops.foreach_set('vertex_index',mp[tt].ravel().astype(np.int32));me.polygons.add(nt3);me.polygons.foreach_set('loop_start',np.arange(0,nt3*3,3,dtype=np.int32));me.polygons.foreach_set('material_index',m[sel].astype(np.int32))
    me.uv_layers.new(name='u').data.foreach_set('uv',uv[sel].astype(np.float32).ravel())
    if FL:
        bpy.data.meshes.remove(me);me=flower(k,sel,side,nrm,ax,c,(a0+a1)/2,(b0+b1)/2,X,mp,tt)
    else:
        for x in mats:me.materials.append(x)
    me.update();me.validate();o=bpy.data.objects.new('o',me);s.collection.objects.link(o);cam.data.ortho_scale=size
    s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.view_layers[0].material_override=None;s.cycles.samples=int(SPP);s.render.filepath=f'{pre}{k:02d}.png';bpy.ops.render.render(write_still=True)
    s.view_layers[0].material_override=NM;s.cycles.samples=max(8,int(SPP)//2);s.view_settings.view_transform='Raw';s.render.filepath=f'{pre}{k:02d}n.png';bpy.ops.render.render(write_still=True);s.view_settings.view_transform='Standard';print('枝',k,'大きさ',round(size,3),'三角',nt3,flush=True);bpy.data.objects.remove(o);bpy.data.meshes.remove(me)
