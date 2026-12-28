# 立体素材の中の1つの物だけを保存： python3 -I tree_npz1.py <フォルダー> <出力.npz> <物の番号>
import sys,glob,bpy,numpy as np
d,out,kk=sys.argv[1:4];kk=int(kk)
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=glob.glob(d+'/*.gltf')[0])
ob=[o for o in bpy.context.scene.objects if o.type=='MESH'];print([o.name for o in ob]);o=ob[kk]
m=o.data;m.calc_loop_triangles();n=len(m.vertices);v=np.empty(n*3,np.float32);m.vertices.foreach_get('co',v);v=v.reshape(-1,3);M=np.array(o.matrix_world,np.float32);v=v@M[:3,:3].T+M[:3,3]
t=np.empty(len(m.loop_triangles)*3,np.int32);m.loop_triangles.foreach_get('vertices',t);L=np.empty(len(t),np.int32);m.loop_triangles.foreach_get('loops',L);mi=np.empty(len(m.loop_triangles),np.int32);m.loop_triangles.foreach_get('material_index',mi)
uv=np.empty(len(m.loops)*2,np.float32);m.uv_layers.active.data.foreach_get('uv',uv);uv=uv.reshape(-1,2)
np.savez(out,v0=v,t0=t.reshape(-1,3),uv0=uv[L].reshape(-1,3,2),m0=mi,n0=np.array([x.name for x in m.materials]));print(o.name,n,len(mi),[(x.name,int((mi==i).sum())) for i,x in enumerate(m.materials)],v.min(0).round(2),v.max(0).round(2))
