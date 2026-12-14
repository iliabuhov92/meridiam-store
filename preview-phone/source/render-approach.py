"""Key product frames for the Phone visual prototype. Own project geometry."""
import bpy, math, sys
from pathlib import Path
from mathutils import Vector
ROOT=Path(__file__).resolve().parents[2]
bpy.ops.wm.open_mainfile(filepath=str(ROOT/'phone-study-v2/meridiam-phone-photo-v2.blend'))
s=bpy.context.scene;phone=bpy.data.objects['Meridiam_Phone'];cam=s.camera
for o in s.objects:
 if o.name in ['Studio sweep','Studio • floor','Ground']:o.hide_render=True
s.render.film_transparent=True;s.render.resolution_x=800;s.render.resolution_y=1000;s.render.resolution_percentage=100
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
# A real camera move, with fixed studio lighting throughout the approach.
phone.animation_data_clear();cam.animation_data_clear();cam.data.animation_data_clear()
start=Vector((.17,-.36,.19));end=Vector((.065,-.17,.18))
a=Vector((0,0,.079));b=Vector((0,0,.128))
out=ROOT/'preview-phone/assets/approach';out.mkdir(exist_ok=True)
for i in range(41):
 t=i/40
 phone.rotation_euler=(math.pi/2,0,math.radians(-10-8*t))
 cam.location=start.lerp(end,t)
 target=a.lerp(b,t)
 cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
 cam.data.lens=78+7*t;cam.data.dof.use_dof=False
 s.render.filepath=str(out/f'{i:03}.png')
 if not Path(s.render.filepath).exists():bpy.ops.render.render(write_still=True)
