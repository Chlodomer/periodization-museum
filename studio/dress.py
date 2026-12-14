# This pass adds a furnished, editable example exhibition and camera to the source Blender file.
import os,bpy,json
from math import pi,sin,cos
from mathutils import Vector
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
base=root+'/preview/assets/'
mounts=json.load(open(base+'mounts.json'))
scene=bpy.context.scene
display=bpy.data.collections.new('Museum • reference installation');scene.collection.children.link(display)
def print_photo(image,loc,a,w,h):
 path=base+str(image)+'.jpg'
 img=bpy.data.images.load(path,check_existing=True)
 if not img.packed_file:img.pack()
 mesh=bpy.data.meshes.new('Photographic plate')
 ratio=min(w/img.size[0],h/img.size[1]);W=img.size[0]*ratio/2;H=img.size[1]*ratio/2
 mesh.from_pydata([(-W,0,-H),(W,0,-H),(W,0,H),(-W,0,H)],[],[(0,1,2,3)]);mesh.update()
 uv=mesh.uv_layers.new()
 for i,p in enumerate([(0,0),(1,0),(1,1),(0,1)]):uv.data[i].uv=p
 name='Collection '+str(image)
 m=bpy.data.materials.get(name)
 if not m:
  m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes
  t=n.new('ShaderNodeTexImage');t.image=img;t.location=(-500,250);n.active=t
  b=n.get('Principled BSDF');m.node_tree.links.new(t.outputs[0],b.inputs['Base Color']);m.node_tree.links.new(t.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=.18
  b.inputs['Roughness'].default_value=.77
 mesh.materials.append(m)
 ob=bpy.data.objects.new(name,mesh);display.objects.link(ob);ob.rotation_euler[2]=a;ob.location=loc
for i,s,j,x,y,z,w in mounts:
 a=[-pi/2,pi/2,-pi/2,pi/2,0,0,0][i]-s*pi/2
 art=[[98708,248055,252533,248050,98708,248751],[141651,132036,466141,141651,144274,132036],[248050,99483,99398,99400,465543,99396],[165167,99439,465543,99396,'bees',99400],[132036,141651,144274,126030],[108314,144274,165167,141651],[153768,126030]][i][j+(0 if s<0 else 3 if i<4 else 1 if i==6 else 2)]
 print_photo(art,(x,y,z),a,w,1.835)
for s in [-1,1]:
 print_photo(108314 if s>0 else 165167,(s*1.631,-.85*1.31,1.926),-s*pi/2,1.27,1.72)
 print_photo(108314 if s<0 else 144274,(s*2.985,-6.875*1.31+2.155,1.921),0,1.89,2)
for j in range(3):print_photo([144274,108314,165167][j],((1-j)*2.82,-8.75*1.31+.282,1.97),pi,1.94,2.21)
for i,(x,y,a) in enumerate([(4.225,-3,-pi/2),(-4.225,-3,pi/2),(4.225,1.325,-pi/2),(-4.225,1.325,pi/2),(0,4.925,0)]):
 def loc(h,d,z):return (x*1.31+h*cos(a)-d*sin(a),y*1.31+h*sin(a)+d*cos(a),z)
 front=3.635 if i<4 else 2.129
 for s in [-1,1]:
  art=[[108314,153768],[144274,126030],[99483,248050],['gregory','seal'],[141651,132036]][i][int(s>0)]
  print_photo(art,loc(s*(1.15 if i<4 else 2.38),front-.302,2.088),a,1.61 if i<4 else 1.46,1.785)
  study=[['fort','coin'],['church','chalice'],['hall','amphora'],['jar','seal'],['lamp','cloister']][i][int(s>0)]
  ob=bpy.data.objects['Study_'+study].copy();display.objects.link(ob);ob.location=loc(s*(1.30 if i<4 else 2.38),front-1.374,.962);ob.rotation_euler[2]=a
  if study=='coin':print_photo(248055,loc(s*1.30,front-1.398,1.356),a,.4,.4)
  if study=='seal':print_photo('seal',loc(s*1.30,front-1.45,1.323),a,.4,.4)
scene.frame_start=1;scene.frame_end=277;scene.render.fps=24
for f,x,z,y,yaw,pitch in [(1,-.16,10.95,1.52,.113,.139),(76,0,7.15,1.9,0,.075),(133,0,4.24,1.78,.44,.079),(183,1.04,3.93,1.67,1.4,.05),(233,3.49,3.93,1.59,1.57,.052),(277,5.44,4.01,1.61,1.55,.042)]:
 co=scene.camera;co.location=(x,-z,y);co.rotation_euler=(pi/2+pitch,0,-yaw);co.keyframe_insert(data_path='location',frame=f);co.keyframe_insert(data_path='rotation_euler',frame=f)
scene.frame_set(1)
scene.camera.data.lens=16
for a in bpy.context.screen.areas:
 if a.type=='VIEW_3D':a.spaces.active.shading.color_type='TEXTURE'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=root+'/Periodization Museum.blend',compress=True)
