import bpy,math,os,random,json
from math import pi,cos,sin
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
random.seed(72)
mats={}
def mat(name,h):
 m=bpy.data.materials.new(name);m.diffuse_color=tuple((int(h[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
 m.use_nodes=True
 b=m.node_tree.nodes.get("Principled BSDF");b.inputs['Base Color'].default_value=m.diffuse_color
 if name in ('Brass','Gilt','Silver'):b.inputs['Metallic'].default_value=.72;b.inputs['Roughness'].default_value=.27
 if name=='Glow':b.inputs['Emission Color'].default_value=(1,.82,.56,1);b.inputs['Emission Strength'].default_value=3
 if name=='Glass':b.inputs['Alpha'].default_value=.11
 m.use_backface_culling=False;mats[name]=m
for pair in ('Stone:e5d6b8 Ashlar:cdbda4 Shadow:79675a Marble:eee2c9 Sienna:9b5542 Basalt:253532 Oak:65402b Ebony:271f1c Brass:b89151 Gilt:e4c582 Silver:b7b4a7 Glow:fff3cc Glass:b2dbdd Floor:ccbea6 Vault:ddd0b6 Frame:191f20 Linen:e2cfa9 Velvet:343633 Plaster:eee2c7 Clay:b06845 Soil:926b49 Moss:88805c Ink:332019 Garnet:91362e').split():mat(*pair.split(':'))
for i,c in enumerate(['853d2e','334e61','475538','643041','355759','204641','3a4846','21413e']):mat('Paint'+str(i),c)
groups={}; group=''; origin=(0,0);angle=0
def begin(s):
 global group;group=s;groups[s]=[[],[],[]]
def point(x,y,z):
 return (origin[0]+cos(angle)*x-sin(angle)*y,origin[1]+sin(angle)*x+cos(angle)*y,z)
def mesh(v,f,m):
 verts,faces,ms=groups[group];n=len(verts);verts.extend(point(*p) for p in v)
 for face in f:faces.append(tuple(n+i for i in face));ms.append(m)
def block(x,y,z,w,d,h,m):
 mesh([(x+i*w/2,y+j*d/2,z+k*h/2) for k in (-1,1) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m)
def cyl(x,y,z,r,h,m,n=24):lathe(x,y,[(0,z),(r,z),(r,z+h),(0,z+h)],m,n)
def lathe(x,y,p,m,n=32):
 v=[(x+r*cos(2*pi*i/n),y+r*sin(2*pi*i/n),z) for r,z in p for i in range(n)]
 mesh(v,[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(p)-1) for i in range(n)],m)
def arc(x,y,z,r,R,d,m,a=0,b=pi,n=36,scale=1):
 v=[(x+radius*cos(t),y+s*d/2,z+scale*radius*sin(t)) for t in [a+(b-a)*i/n for i in range(n+1)] for radius,s in [(r,-1),(R,-1),(R,1),(r,1)]]
 mesh(v,[(4*i+j,4*i+(j+1)%4,4*i+(j+1)%4+4,4*i+j+4) for i in range(n) for j in range(4)]+[(3,2,1,0),tuple(range(n*4,n*4+4))],m)
def frame(x,y,z,w,h,t,m,depth=.045):
 for k in [-1,1]:
  block(x+k*(w-t)/2,y,z,t,depth,h,m);block(x,y,z+k*(h-t)/2,w-2*t,depth,t,m)
def pier(x,y,r,z):
 lathe(x,y,[(r*1.42,0),(r*1.42,.16),(1.23*r,.19),(1.23*r,.23),(r,.28),(.89*r,z-.29),(r,z-.24),(r,z-.2),(1.31*r,z-.09),(1.36*r,z)],'Marble',24)
 for h,R in [(.21,1.26),(.29,1.06),(z-.28,1.05),(z-.16,1.22)]:cyl(x,y,h,r*R,.026,'Brass')
 for h in [.06,z-.025]:block(x,y,h,3*r,3*r,.107,'Stone')
 for i in range(12):
  a=i*pi/6;cyl(x+r*.93*cos(a),y+r*.93*sin(a),.34,.011,z-.66,'Stone',6)
def portal(x,y,r):
 z=2.36
 for s in [-1,1]:pier(x+s*(r+.115),y,.129,z)
 arc(x,y+.08,z,r,r+.27,.30,'Shadow')
 for i in range(19):
  arc(x,y,z,r,r+(.32 if i==9 else .255),.32,'Marble' if i%2 else 'Stone',pi*(i+.025)/19,pi*(i+.975)/19,3)
 for R in [r-.012,r+.269]:arc(x,y-.02,z,R,R+.024,.329,'Brass')
 for i in range(32):
  a,b=i*pi/32,(i+1)*pi/32
  q=[(x+r*cos(t),h) for t,h in [(a,z+r*sin(a)),(b,z+r*sin(b)),(b,4.93),(a,4.93)]]
  mesh([(X,y+.12+u,Z) for u in [0,.14] for X,Z in q],[(0,1,2,3),(7,6,5,4),(0,4,5,1)],'Ashlar')
def wall(x0,x1,y,m):
 if x1-x0<.01:return
 w=x1-x0;x=(x0+x1)/2
 block(x,y+.064,2.465,w,.13,4.93,m)
 for h,t,d,c in [(.095,.19,.09,'Ebony'),(.21,.044,.098,'Brass'),(.49,.52,.036,'Basalt'),(.76,.055,.07,'Oak'),(.798,.019,.082,'Gilt'),(3.52,.06,.06,'Brass'),(3.59,.085,.11,'Stone'),(3.68,.12,.18,'Marble')]:
  block(x,y-d/2,h,w,d,t,c)
 if w>.5:
  n=max(1,round(w/1.25))
  for k in range(n):frame(x0+w*(k+.5)/n,y-.042,.49,w/n-.086,.394,.014,'Brass',.013)
def face(pos,a): 
 global origin,angle
 origin=pos;angle=a
def lamp(x,y,hang=3.1):
 cyl(x,y,hang+.22,.014,4.86-hang-.22,'Ebony',10)
 for z,r,h,m in [(0,.32,.034,'Brass'),(.034,.305,.174,'Glow'),(.21,.32,.032,'Brass'),(.24,.16,.042,'Ebony')]:cyl(x,y,hang+z,r,h,m)
 for i in range(12):cyl(x+.304*cos(i*pi/6),y+.304*sin(i*pi/6),hang,.009,.22,'Brass',6)
def bench(x,y):
 for i in range(5):block(x,y-.193+i*.096,.53,1.61,.09,.085,'Oak')
 for k in [-1,1]:
  block(x+.608*k,y,.259,.078,.41,.48,'Frame');block(x+.608*k,y,.037,.13,.45,.038,'Brass')
 block(x,y,.45,1.48,.26,.085,'Ebony')
def vitrine(x,y):
 for z,w,h,c in [(.04,.74,.08,'Frame'),(.114,.806,.06,'Brass'),(.49,.814,.698,'Oak'),(.846,.855,.048,'Ebony'),(.887,.89,.034,'Gilt'),(.929,.872,.05,'Linen'),(1.872,.885,.034,'Brass'),(1.905,.886,.033,'Ebony')]:block(x,y,z,w,w*.86,h,c)
 for s in [-1,1]:
  for t in [-1,1]:block(x+.425*s,y+.363*t,1.41,.014,.014,.925,'Brass')
  block(x+.428*s,y,1.41,.004,.714,.90,'Glass');block(x,y+.365*s,1.41,.848,.004,.90,'Glass')
  block(x,y+.317*s,1.85,.774,.022,.016,'Glow')
 frame(x,y-.357,.505,.69,.53,.017,'Brass')
 block(x,y-.373,.591,.53,.185*.09,.173,'Linen')
def ceiling(w,l,id):
 r=w/2-.02; k=1.16/r
 arc(0,0,3.69,r,r+.09,l,'Vault',scale=k)
 for i in range(-5,6):
  a=pi/2+i*.242
  block(r*cos(a),0,3.69+1.16*sin(a)-.035,.046,l,.055,'Brass' if i%2 else 'Shadow')
 for i in range(1,round(l/1.48)+1):
  y=-l/2+(i-.5)*l/round(l/1.48)
  arc(0,y,3.69,r-.081,r+.005,.098,'Stone',scale=k)
  arc(0,y,3.69,r-.095,r-.08,.041,'Brass',scale=k)
 for x in [-.42,0,.42]:block(x,0,4.70,.37,l-.25,.03,'Glow')
 for i in range(round(l/.65)+1):block(0,-l/2+.09+i*(l-.18)/round(l/.65),4.67,1.32,.042,.049,'Basalt')
def border(w,l):
 for side in [-1,1]:
  for off,t,m in [(.31,.22,'Basalt'),(.49,.047,'Sienna'),(.55,.013,'Brass'),(.29,.024,'Gilt')]:
   block(side*(w/2-off),0,.002,t,l-.38,.004,m);block(0,side*(l/2-off),.002,w-.38,t,.004,m)
def panel(x,y,z,w,h):
 block(x,y+.04,z,w,.095,h,'Ebony');frame(x,y-.013,z,w,h,.045,'Brass')
 block(x,y-.02,z,w-.09,.028,h-.09,'Velvet');frame(x,y-.038,z,w-.145,h-.145,.009,'Gilt',.012)
def spot(x,y):
 block(x,y,3.943,.03,.04,.48,'Frame');cyl(x,y,3.555,.076,.21,'Basalt',16);cyl(x,y,3.55,.063,.016,'Glow',16)
S=1.31
positions=[(4.225,-3,-pi/2),(-4.225,-3,pi/2),(4.225,1.325,-pi/2),(-4.225,1.325,pi/2),(0,4.925,0),(0,-6.875,0),(0,7.775,0),(0,-.85,0)]
placements=[]
for id,(xc,yc,a) in enumerate(positions):
 begin(['01 Crisis','02 Christianity','03 Beyond Rome','04 Merovingian Gaul','05 Monasticism','06 Atrium','07 Epilogue','08 Nave'][id])
 w,l=[(4,5.55),(4,5.55),(3.95,5.55),(3.95,5.55),(5.5,3.25),(6.9,3.75),(5.5,2.45),(2.9,8.3)][id]
 w*=S;l*=S;center=(xc*S,yc*S)
 face(center,a)
 block(0,0,-.061,w,l,.122,'Floor');border(w,l);ceiling(w,l,id)
 if id==7:
  for y in [-3.98,-1.77,.09,2.18,4.12]:lamp(0,y,3.29)
  for s in [-1,1]:
   face((s*w/2,center[1]),-s*pi/2);y=-.094
   gaps=sorted([s*2.15*S,s*(-2.175)*S]);edge=-l/2
   for x in gaps:
    wall(edge,x-.78*S,y,'Paint7');portal(x,y-.115,.78*S);edge=x+.78*S
   wall(edge,l/2,y,'Paint7')
   for x in [0,-4.65,4.65]:
    if abs(x)<1:panel(x,y-.09,1.926,1.5,1.98)
    else:
     for off in [-.32,.32]:block(x+off,y-.059,2.0,.029,.06,2.37,'Brass')
     block(x,y-.103,2.1,.089,.111,1.11,'Glow')
  continue
 front=l/2-.104
 for side in [1,-1]:
  face(center,a+(0 if side==1 else pi))
  radius=({4:.9,5:1.15}.get(id,0) if side==1 else (.78 if id<4 else 1.12 if id==4 else .9 if id==6 else 0))*S
  if radius:
   for sign in [-1,1]:wall(-w/2 if sign==-1 else radius,-radius if sign==-1 else w/2,front,'Paint'+str(id))
   portal(0,front-.10,radius)
  else:wall(-w/2,w/2,front,'Paint'+str(id))
  if side==-1 and id==5:
   for x in [-2.82,0,2.82]:panel(x,front-.114,1.97,2.19,2.46)
  if side==-1 and id<5:
   for x in [-1,1]:panel(x*(w/2+radius)/2,front-.114,1.94,(w/2-radius)*.75,1.84)
 for side in [-1,1]:
  face(center,a-side*pi/2)
  y=w/2-.093;wall(-l/2,l/2,y,'Stone')
  for x in [-l/2+.27,l/2-.27]:pier(x,y-.06,.107,3.53)
  num=3 if id<4 else 2 if id!=6 else 1
  for j in range(num):
   x=(j-(num-1)/2)*(l-.67)/num;W=(l-.7)/num-.24
   panel(x,y-.115,1.976,W,2.073);spot(x,y-.64)
   block(x,y-.183,.857,.6,.056,.112,'Brass')
   placements.append([id,side,j,*point(x,y-.162,1.976),W-.235])
 face(center,a)
 bx,by=(1.25,-.38) if id<4 else (-1.54,-1.02)
 if id==6:by=-.74
 bench(bx*S,by*S)
 if id<5:
  for s in [-1,1]:
   x=s*(1.15 if id<4 else 2.38)
   panel(x,front-.145,2.088,1.84 if id<4 else 1.69,2.02)
   vitrine(s*(1.30 if id<4 else 2.38),front-1.27)
   spot(x,front-.72)
  block(0,front-.72,3.981,w-.57,.063,.068,'Frame')
  for y in ([-2.25,-.2] if id<4 else [-.44]):lamp(0,y,3.42)
 else:
  for x in [-2.86,2.86] if id==5 else [-1.73,1.73]:
   lamp(x,-.11,3.19)
  if id==5:
   for x in [-2.985,2.985]:panel(x,front-.14,1.921,2.11,2.22)
  else:panel(0,front-.14,1.90,3.35,2.22)
# Separate object studies ready to instance on any mount. Heights up to .75 m.
face((0,0),0)
def study(key):
 begin('Study_'+key)
def bowl(shape,c):
 lathe(0,0,shape,c,48)
def band(h,r,c='Gilt',t=.015):cyl(0,0,h,r,t,c,48)
study('chalice')
bowl([(0,0),(.21,0),(.21,.03),(.14,.054),(.061,.14),(.046,.22),(.082,.25),(.088,.292),(.044,.344),(.054,.38),(.17,.403),(.232,.457),(.263,.55),(.264,.70),(.253,.70),(.248,.57),(.214,.474),(.163,.421),(0,.39)],'Silver')
for z,r in [(0,.214),(.238,.078),(.279,.092),(.455,.236),(.635,.268),(.69,.269)]:band(z,r)
for i in range(16):
 t=i*pi/8;cyl(.257*cos(t),.257*sin(t),.526,.012,.071,'Brass',8)
study('jar')
bowl([(0,0),(.13,0),(.149,.036),(.24,.142),(.313,.29),(.302,.338),(.216,.464),(.134,.501),(.123,.553),(.159,.594),(.128,.6),(.094,.533),(.151,.468),(.224,.398)],'Basalt')
for i in range(7):band(.321+i*.018,.312-i*.012,'Shadow',.006)
study('amphora')
bowl([(0,0),(.065,0),(.08,.076),(.189,.3),(.194,.412),(.167,.493),(.066,.558),(.066,.68),(.091,.695),(.09,.732),(.055,.732),(.05,.57),(.129,.51)],'Clay')
for i in [-1,1]:
 arc(i*.096,0,.553,.072,.095,.042,'Clay',-pi/2 if i==1 else pi/2,pi/2 if i==1 else 1.5*pi,20,1.27)
for h,r in [(.413,.196),(.422,.192),(.695,.093)]:band(h,r,'Sienna',.006)
for key in ['fort','church','apse','hall','pit','cloister']:
 study(key);block(0,0,.025,.76,.58,.05,'Soil');block(0,0,.053,.736,.566,.013,'Moss')
 if key in ['hall','pit']:
  if key=='pit':
   block(0,0,.066,.484,.394,.015,'Soil')
   for i in [-1,1]:
    for j in [-1,0,1]:cyl(.22*i,j*.175,.067,.016,.16 if not j else .089,'Oak',12)
  else:
   for i in range(11):
    for j in range(4):cyl(-.32+i*.064,-.164+j*.109,.06,.011,.14 if j in [1,2] else .09,'Oak',8)
   for j in [-1,1]:block(0,.16*j,.084,.66,.024,.056,'Clay')
 else:
  for i in [-1,1]:
   block(0,.165*i,.106,.59,.037,.096,'Linen');block(-.28,.106*i,.105,.035,.14,.096,'Stone')
   if key in ['fort','cloister']:
    for j in [-1,1]:block(.28*j,.166*i,.158,.082,.082,.204,'Stone')
    block(.28,0,.117,.029,.29,.114,'Marble')
   else:
    for j in range(7):cyl(-.222+j*.066,.089*i,.057,.012,.136 if key=='church' else .074,'Marble',10)
    for j in range(9):block(.224+.094*cos(j*pi/16),i*.094*sin(j*pi/16),.108,.03,.03,.093,'Marble')
   if key=='cloister':block(0,.206*i,.139,.52,.09,.16,'Sienna')
   if key=='apse':block(.19,.157*i,.1,.069,.156,.088,'Stone')
study('lamp')
lathe(-.045,0,[(0,0),(.127,0),(.13,.033),(.234,.094),(.238,.156),(.198,.19),(.094,.225),(.078,.26),(.048,.26),(.048,.204)],'Silver',40)
cyl(-.045,0,.197,.049,.009,'Ebony')
for i in range(18):
 t=i*pi/9;cyl(-.045+.193*cos(t),.193*sin(t),.157,.012,.033,'Brass',8)
arc(-.261,0,.225,.088,.122,.037,'Silver',.18,pi*1.62,25,1.02)
mesh([(.076,-.098,.083),(.076,.098,.083),(.34,.058,.152),(.34,-.058,.152),(.076,-.103,.213),(.076,.103,.213),(.34,.058,.232),(.34,-.058,.232)],[(0,1,2,3),(4,7,6,5),(0,4,5,1),(2,6,7,3),(0,3,7,4),(1,5,6,2)],'Silver')
cyl(.294,0,.229,.036,.003,'Frame')
study('stand')
block(0,0,.015,.504,.258,.03,'Ebony')
for k in [-1,1]:block(k*.151,0,.109,.022,.03,.204,'Brass')
study('folio')
block(0,.015,.369,.533,.126,.718,'Oak')
block(0,-.049,.367,.512,.042,.691,'Linen')
for i in range(8):block(0,.042-i*.012,.722,.507,.008,.003,'Linen')
for i in [-1,1]:block(i*.219,.077,.367,.04,.022,.62,'Brass')
study('coin')
arc(0,0,.394,.0001,.268,.033,'Brass',0,2*pi,72)
arc(0,0,.394,.264,.269,.037,'Gilt',0,2*pi,72)
block(0,0,.02,.415,.175,.04,'Ebony')
for k in [-1,1]:block(k*.121,0,.095,.011,.034,.155,'Brass')
study('seal')
arc(0,.072,.314,.181,.215,.101,'Brass',0,2*pi,56,1.21)
arc(0,-.022,.361,0,.207,.094,'Gilt',0,2*pi,54,1.21)
block(0,.048,.034,.332,.241,.068,'Ebony')
study('broom')
block(0,.015,.288,.031,.03,.57,'Oak')
for j in range(27):
 x=(j-13)*.012
 mesh([(x*.38,0,.532),(x*.38+.014,0,.532),(x+.014,.017,.746+random.random()*.032),(x,.017,.746+random.random()*.032)],[(0,1,2,3)],'Linen' if j%2 else 'Brass')
block(0,-.002,.568,.169,.062,.045,'Oak')
# Export each architectural zone as a separate object. All prototypes in a hidden study collection in the saved file.
studies=bpy.data.collections.new('Object library');bpy.context.scene.collection.children.link(studies)
for key,(v,f,ms) in groups.items():
 data=bpy.data.meshes.new(key);data.from_pydata(v,[],f);data.update();o=bpy.data.objects.new(key,data)
 (studies if key.startswith('Study') else bpy.context.scene.collection).objects.link(o)
 names=list(dict.fromkeys(ms))
 for m in names:data.materials.append(mats[m])
 data.polygons.foreach_set('material_index',[names.index(m) for m in ms])
bpy.ops.export_scene.gltf(filepath=root+'/preview/assets/museum.glb',export_format='GLB',export_yup=True,export_texcoords=False,export_cameras=False,export_lights=False)
studies.hide_viewport=True;studies.hide_render=True
json.dump(placements,open(root+'/preview/assets/mounts.json','w'))
cam=bpy.data.cameras.new('Visitor');co=bpy.data.objects.new('Visitor',cam);bpy.context.scene.collection.objects.link(co)
co.location=(0,-10.95,1.63);co.rotation_euler=(pi/2+.085,0,0);cam.lens=19;bpy.context.scene.camera=co
for i,(x,y,a) in enumerate(positions):
 light=bpy.data.lights.new('Diffuse skylight','AREA');light.energy=410;light.shape='DISK';light.size=3.3;lo=bpy.data.objects.new('Skylight '+str(i+1),light);bpy.context.scene.collection.objects.link(lo);lo.location=(x*S,y*S,3.39)
for area in bpy.context.screen.areas:
 if area.type=='VIEW_3D':
  sp=area.spaces.active;sp.region_3d.view_perspective='CAMERA';sp.overlay.show_overlays=False;sp.shading.color_type='MATERIAL';sp.shading.show_cavity=True
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=root+'/Periodization Museum.blend',compress=True)
exec(compile(open(root+"/studio/dress.py").read(),root+"/studio/dress.py","exec"))
