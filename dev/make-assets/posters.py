# 店の窓にはる広告を作る。写真の部分は Blender で撮る（Poly Haven の食べ物）。店名・商品名は架空
# WORK=作業用フォルダ python3 -I posters.py
import os,sys,math
B=os.environ['WORK'].rstrip('/')+'/';sys.path.insert(0,B+'tools');os.makedirs(B+'rooms/ad',exist_ok=True)
import bpy
from roomlib import *
def shot(i,out,scale,rz,cam,tz,lens=70,extra=None):
    reset(3);s=bpy.context.scene
    model(i,0,0,0,rz,scale)
    if extra:extra()
    l=bpy.data.lights.new('a','AREA');l.energy=30;l.size=1.2;o=bpy.data.objects.new('a',l);o.location=(-1.1,-.9,1.7);s.collection.objects.link(o)
    from mathutils import Vector
    o.rotation_euler=(Vector((0,0,tz))-o.location).to_track_quat('-Z','Y').to_euler()
    l=bpy.data.lights.new('b','AREA');l.energy=10;l.size=2;l.color=(1,.9,.8);o=bpy.data.objects.new('b',l);o.location=(1.4,-1.2,.8);s.collection.objects.link(o);o.rotation_euler=(Vector((0,0,tz))-o.location).to_track_quat('-Z','Y').to_euler()
    c=bpy.data.cameras.new('c');c.lens=lens;co=bpy.data.objects.new('c',c);co.location=cam;co.rotation_euler=(Vector((0,0,tz))-co.location).to_track_quat('-Z','Y').to_euler();s.collection.objects.link(co);s.camera=co
    r=s.render;r.engine='CYCLES';s.cycles.samples=48;s.cycles.use_denoising=True;r.resolution_x=r.resolution_y=420;r.film_transparent=True;r.image_settings.file_format='PNG';r.image_settings.color_mode='RGBA';s.view_settings.view_transform='Standard';r.filepath=B+'rooms/ad/'+out;r.threads_mode='FIXED';r.threads=2;bpy.ops.render.render(write_still=True);print('写真',i,flush=True)
A=sys.argv[1:]
J=dict(cro=('croissant','cro.png',1,30,(.0,-.62,.34),.03),cake=('strawberry_chocolate_cake','cake.png',1,20,(.0,-1.02,.52),.05),car=('carrot_cake','car.png',1,-25,(.0,-1.0,.5),.05),tea=('tea_set_01','tea.png',1,10,(.0,-1.3,.7),.06))
for a in A:shot(*J[a])
