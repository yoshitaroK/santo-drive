# 歩行者の体を Blender に読みこむ部品。sit=座る高さ（0なら立つ）
import bpy,numpy as np,json,math,os
A='/home/user/santo-drive/assets/'
_K=None;_M=None
def _load():
    global _K
    if _K is None:
        J=json.load(open(A+'peds.json'))['k'];b=open(A+'peds.bin','rb').read();o=0;_K=[]
        for k in J:
            I=np.frombuffer(b,'<u2',k['t']*3,o);o+=k['t']*6;uv=np.frombuffer(b,'<u2',k['v']*2,o).reshape(-1,2)/65535.;o+=k['v']*4
            W=np.frombuffer(b,'<u2',k['v'],o);o+=k['v']*2;fr=np.frombuffer(b,'<i2',k['f']*k['w']*3,o).reshape(k['f'],k['w'],3)/16000.;o+=k['f']*k['w']*6;_K.append((I.reshape(-1,3).astype(int),uv,W.astype(int),fr))
    return _K
def person(k,x,y,rot=0,sit=0,z=0,h=1.,f=16,lean=0):
    global _M
    I,uv,W,fr=_load()[k];P=fr[f%len(fr)].astype(float).copy()   # x右 y上 z前
    P*=h
    if sit:
        H=.90*h;KN=.50*h;ss=lambda a,b,t:(lambda q:q*q*(3-2*q))(np.clip((t-a)/(b-a),0,1));y0=P[:,1].copy();hz=0.
        a=np.radians(86)*ss(H+.06,H-.10,y0);b=-np.radians(84)*ss(KN+.07,KN-.07,y0)
        # 腰のまわりに回す（前へ）
        def rot2(p,c,ang):
            d1=p[:,1]-c[1];d2=p[:,2]-c[2];ca,sa=np.cos(ang),np.sin(ang);q=p.copy();q[:,1]=c[1]+d1*ca+d2*sa;q[:,2]=c[2]+d2*ca-d1*sa;return q
        arm=np.abs(P[:,0])>.235*h
        a=np.where(arm&(y0>.62*h),0,a);b=np.where(arm&(y0>.62*h),0,b)
        Q=rot2(P,(0,KN,hz),b)   # まず ひざ
        Q=rot2(Q,(0,H,hz),a);Q[:,1]+=sit-H+.10*h;P=Q
    if lean:
        c,s=math.cos(lean),math.sin(lean);y1=P[:,1]-.9;P=np.stack([P[:,0],.9+y1*c-P[:,2]*s,P[:,2]*c+y1*s],1) if not sit else P
    V=P[W];c,s=math.cos(rot),math.sin(rot)   # 前(+z)→Blender では -y（手前）が rot=0
    X=V[:,0];Y=-V[:,2];XX=X*c-Y*s+x;YY=X*s+Y*c+y
    me=bpy.data.meshes.new('ped');me.from_pydata(np.stack([XX,YY,V[:,1]+z],1).tolist(),[],I.tolist());ul=me.uv_layers.new();li=np.array([l.vertex_index for l in me.loops]);ul.data.foreach_set('uv',uv[li].astype(np.float32).ravel())
    me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    if _M is None or _M.name not in bpy.data.materials:
        _M=bpy.data.materials.new('pedm');_M.use_nodes=True;n=_M.node_tree;im=n.nodes.new('ShaderNodeTexImage');im.image=bpy.data.images.load(os.environ.get('WORK','.')+'/rooms/ped.png');b=n.nodes['Principled BSDF'];n.links.new(im.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.75;n.links.new(im.outputs[1],b.inputs['Alpha'])
    me.materials.append(_M);o=bpy.data.objects.new('ped',me);bpy.context.scene.collection.objects.link(o);return o
