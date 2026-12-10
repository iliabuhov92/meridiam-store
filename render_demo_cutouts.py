import bpy,os,math
from mathutils import Vector
BASE=os.path.dirname(os.path.abspath(__file__))
for slug,path,name,color in [(slug,path,name,color) for slug,path,name in [('phone','phone-study-v2/meridiam-phone-photo-v2.blend','Meridiam_Phone'),('book','lineup-v2/meridiam-lineup-v2.blend','Meridiam_Book'),('buds','lineup-v2/meridiam-lineup-v2.blend','Meridiam_Buds')] for color in ['silver','graphite']]:
 bpy.ops.wm.open_mainfile(filepath=os.path.join(BASE,path));s=bpy.context.scene;root=bpy.data.objects[name]
 for m in bpy.data.materials:
  if not m.use_nodes:continue
  p=next((n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None)
  if color=='graphite' and p and 'satin silver' in m.name:p.inputs['Base Color'].default_value=(.10,.12,.15,1)
  if color=='graphite' and p and 'frosted silver' in m.name:p.inputs['Base Color'].default_value=(.07,.085,.105,1)
 if slug!='phone':
  for r in [bpy.data.objects['Meridiam_'+n] for n in ['Phone','Book','Buds']]:
   for o in r.children_recursive:o.hide_render=r!=root
  bpy.context.view_layer.update()
  pts=[o.matrix_world@Vector(c) for o in root.children_recursive if o.type=='MESH' for c in o.bound_box]
  lo=Vector(tuple(min(p[i] for p in pts) for i in range(3)));hi=Vector(tuple(max(p[i] for p in pts) for i in range(3)));center=(lo+hi)/2
  s.camera.location=center+Vector((.32,-.6,.32));s.camera.rotation_euler=(center-s.camera.location).to_track_quat('-Z','Y').to_euler();s.camera.data.ortho_scale=max(hi-lo)*1.7
 for o in s.objects:
  if o.name in ['Studio sweep','Studio • floor','Ground']:o.hide_render=True
 s.render.film_transparent=True
 s.cycles.samples=32;s.render.resolution_x=900;s.render.resolution_y=1125 if slug=='phone' else 900
 s.render.resolution_percentage=100;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.render.image_settings.compression=65;s.render.image_settings.quality=85
 s.render.filepath=os.path.join(BASE,'demo',slug+'-'+color+'.png');bpy.ops.render.render(write_still=True)
