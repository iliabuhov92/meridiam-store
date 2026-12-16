"""One Blender scene and timeline for lineup, full turn and camera close-up."""
import bpy,math,sys,os,json,time
from pathlib import Path
from mathutils import Vector
ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/'preview-cinema'
bpy.ops.wm.open_mainfile(filepath=str(ROOT/'phone-study-v2/meridiam-phone-photo-v2.blend'))
s=bpy.context.scene;phone=bpy.data.objects['Meridiam_Phone'];cam=s.camera
for o in s.objects:
 if o.name in ['Studio sweep','Studio • floor','Ground']:o.hide_render=True
for o in [phone,cam]:o.animation_data_clear()
cam.data.animation_data_clear()
# Clone the entire real hierarchy, keeping distinct graphite surface materials.
original=[phone,*phone.children_recursive];copies={}
for o in original:
 c=o.copy()
 if o.data:c.data=o.data.copy()
 s.collection.objects.link(c);copies[o]=c;c.name='Graphite • '+o.name
for o,c in copies.items():
 if o.parent in copies:c.parent=copies[o.parent]
 for slot in c.material_slots:
  if not slot.material:continue
  if any(k in slot.material.name for k in ['satin silver','frosted silver']):
   slot.material=slot.material.copy()
   sh=next(n for n in slot.material.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
   sh.inputs['Base Color'].default_value=(.085,.105,.135,1)
graphite=copies[phone]
# Existing Meridiam artwork and corrected front UV orientation.
mat=bpy.data.materials['Meridiam • display'];nodes=mat.node_tree.nodes
tex=next(n for n in nodes if n.type=='TEX_IMAGE');tex.image=bpy.data.images.load(str(ROOT/'preview-phone/assets/meridiam-screen.png'))
uv=nodes.new('ShaderNodeTexCoord');mapping=nodes.new('ShaderNodeVectorMath');mapping.operation='MULTIPLY_ADD'
mapping.inputs[1].default_value=(-1,1,1);mapping.inputs[2].default_value=(1,0,0)
mat.node_tree.links.new(uv.outputs['UV'],mapping.inputs[0]);mat.node_tree.links.new(mapping.outputs[0],tex.inputs['Vector'])
sh=next(n for n in nodes if n.type=='BSDF_PRINCIPLED');sh.inputs['Roughness'].default_value=.12
if sh.inputs.get('Emission Strength'):sh.inputs['Emission Strength'].default_value=.35
for name,power in [('Key diffusion panel',2.6),('Right edge strip',3.1),('Background softbox',1.6)]:bpy.data.objects[name].data.energy=power
cam.data.type='PERSP';cam.data.sensor_fit='VERTICAL';cam.data.sensor_height=36;cam.data.lens=72;cam.data.shift_x=0;cam.data.shift_y=0;cam.data.dof.use_dof=False
s.render.engine=os.environ.get('CINEMA_ENGINE','CYCLES');s.render.film_transparent=True
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.render.resolution_percentage=100
s.render.use_persistent_data=True;s.cycles.samples=24;s.cycles.use_denoising=True;s.cycles.adaptive_threshold=.025
try:
 prefs=bpy.context.preferences.addons['cycles'].preferences;prefs.compute_device_type='METAL';prefs.get_devices()
 for d in prefs.devices:d.use=d.type=='METAL'
 if any(d.type=='METAL' for d in prefs.devices):s.cycles.device='GPU'
except Exception:pass
s.render.fps=30;s.frame_start=1;s.frame_end=360
mode=os.environ.get('CINEMA_LAYOUT','desktop');mobile=mode=='mobile'
s.render.resolution_x=720 if mobile else 1280;s.render.resolution_y=1000 if mobile else 800
out=Path('/tmp/meridiam-cinema')/mode;out.mkdir(parents=True,exist_ok=True)
def ease(t,a,b):
 u=max(0,min(1,(t-a)/(b-a)));return u*u*u*(u*(u*6-15)+10)
def pose(frame):
 t=(frame-1)/30;handoff=ease(t,.7,2.6);leave=ease(t,.7,1.9);turn=ease(t,1,6.2);macro=ease(t,6.9,9.5)
 phone.location=(-.055+(.055 if mobile else .117)*handoff-(0 if mobile else .09)*macro,0,.0772)
 phone.rotation_euler=(math.pi/2,0,math.radians(-10+360*turn+18*macro))
 phone.scale=(1,1,1)
 graphite.location=(.055+.38*leave,0,.0772);graphite.rotation_euler=(math.pi/2,0,math.radians(-10+25*leave));graphite.scale=(1,1,1)
 # Camera dolly and aim share the same continuous timeline as the product.
 cam.location=(0,-(.65 if mobile else .42)+(.32 if mobile else .18)*macro,.105+.025*macro)
 target=Vector((0,0,.0772+.036*macro))
 if mobile:
  # More negative vertical shift leaves an independent text area above the device.
  cam.data.shift_y=.04+.09*handoff+.01*macro
 else:cam.data.shift_y=0
 cam.rotation_euler=(target-Vector(cam.location)).to_track_quat('-Z','Y').to_euler()
 for o in [phone,graphite,cam]:
  o.keyframe_insert('location',frame=frame);o.keyframe_insert('rotation_euler',frame=frame)
 cam.data.keyframe_insert('shift_y',frame=frame)
 s.frame_set(frame);bpy.context.view_layer.update()
for frame in range(1,361):pose(frame)
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'source'/f'{mode}.blend'))
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
indices=[int(x) for x in args] if args else range(1,361)
for i in indices:
 s.frame_set(i);s.render.filepath=str(out/f'{i:04}.png')
 if not Path(s.render.filepath).exists():bpy.ops.render.render(write_still=True)
 print('CINEMA_FRAME',mode,i,flush=True)
