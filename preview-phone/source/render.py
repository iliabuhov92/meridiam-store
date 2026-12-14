"""Key product frames for the Phone visual prototype. Own project geometry."""
import bpy, math, sys
from pathlib import Path
from mathutils import Vector
ROOT=Path(__file__).resolve().parents[2]
bpy.ops.wm.open_mainfile(filepath=str(ROOT/'phone-study-v2/meridiam-phone-photo-v2.blend'))
s=bpy.context.scene;phone=bpy.data.objects['Meridiam_Phone'];cam=s.camera
for o in s.objects:
 if o.name in ['Studio sweep','Studio • floor','Ground']:o.hide_render=True
s.render.film_transparent=True;s.render.resolution_x=1000;s.render.resolution_y=1200;s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
s.cycles.samples=64;s.cycles.use_denoising=True;s.cycles.adaptive_threshold=.018
try:
 prefs=bpy.context.preferences.addons['cycles'].preferences;prefs.compute_device_type='METAL';prefs.get_devices()
 for d in prefs.devices:d.use=d.type=='METAL'
 if any(d.type=='METAL' for d in prefs.devices):s.cycles.device='GPU'
except Exception:pass
bpy.data.objects['Key diffusion panel'].data.energy=2.5
bpy.data.objects['Right edge strip'].data.energy=3.2
bpy.data.objects['Background softbox'].data.energy=1.5
mat=bpy.data.materials['Meridiam • display'];nodes=mat.node_tree.nodes
p=next(n for n in nodes if n.type=='BSDF_PRINCIPLED')
p.inputs['Roughness'].default_value=.075;p.inputs['Coat Weight'].default_value=.9;p.inputs['Coat Roughness'].default_value=.045
# Retain original artwork, darken its surface to separate glass from silver metal.
for name in ['Base Color','Emission Color']:
 inp=p.inputs.get(name)
 if inp and inp.is_linked:
  src=inp.links[0].from_socket
  mult=nodes.new('ShaderNodeMixRGB');mult.blend_type='MULTIPLY';mult.inputs[0].default_value=1;mult.inputs[2].default_value=(.36,.43,.56,1)
  mat.node_tree.links.new(src,mult.inputs[1]);mat.node_tree.links.new(mult.outputs[0],inp)
phone.location.z=.0772
shots=[('silver',-10,(.17,-.36,.19),(0,0,.079),78),('cameras',-18,(.065,-.17,.18),(0,0,.128),85),('edge',105,(.075,-.22,.145),(0,0,.11),75),('glass',170,(.17,-.36,.19),(0,0,.079),78),('graphite',-10,(.17,-.36,.19),(0,0,.079),78)]
for name,angle,pos,focus,lens in shots:
 if '--' in sys.argv and name not in sys.argv[sys.argv.index('--')+1:]:continue
 if name=='graphite':
  for m in bpy.data.materials:
   if not m.use_nodes:continue
   sh=next((n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None)
   if sh and 'satin silver' in m.name:sh.inputs['Base Color'].default_value=(.10,.12,.15,1)
   if sh and 'frosted silver' in m.name:sh.inputs['Base Color'].default_value=(.07,.085,.105,1)
 phone.rotation_euler=(math.pi/2,0,math.radians(angle));cam.location=pos;cam.rotation_euler=(Vector(focus)-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.lens=lens;cam.data.dof.use_dof=False
 s.render.filepath=str(ROOT/'preview-phone/assets'/f'{name}.png');bpy.ops.render.render(write_still=True)
