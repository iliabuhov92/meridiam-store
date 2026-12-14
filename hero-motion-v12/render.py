import bpy, math, os, sys
from mathutils import Vector
BASE=os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.open_mainfile(filepath=os.path.join(BASE,'..','phone-study-v2','meridiam-phone-photo-v2.blend'))
s=bpy.context.scene;phone=bpy.data.objects['Meridiam_Phone']
for o in s.objects:
 if o.name in ['Studio sweep','Studio • floor','Ground']:o.hide_render=True
s.render.film_transparent=True
s.render.resolution_x=800;s.render.resolution_y=1000;s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.render.image_settings.compression=25
s.render.fps=24;s.frame_start=1;s.frame_end=81
s.cycles.samples=40;s.cycles.use_denoising=True;s.cycles.adaptive_threshold=.025
s.cycles.max_bounces=10;s.cycles.transmission_bounces=8;s.cycles.glossy_bounces=6
try:
 prefs=bpy.context.preferences.addons['cycles'].preferences;prefs.compute_device_type='METAL';prefs.get_devices()
 for device in prefs.devices:device.use=device.type=='METAL'
 if any(d.type=='METAL' for d in prefs.devices):s.cycles.device='GPU'
except Exception:pass
# Centre the same approved phone; move the physical model, not a flat image.
cam=s.camera;cam.location=(.17,-.36,.19);target=Vector((0,0,.079));cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.lens=78
# A true 180-degree turn. The reverse uses the same frames in reverse order.
for frame,angle in [(1,-10),(49,170),(81,170)]:
 phone.rotation_euler=(math.pi/2,0,math.radians(angle));phone.location.z=.0772
 phone.keyframe_insert(data_path='rotation_euler',frame=frame)
mat=bpy.data.materials['Meridiam • display']
shader=next(n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
shader.inputs['Roughness'].default_value=.14
shader.inputs['Coat Weight'].default_value=.8;shader.inputs['Coat Roughness'].default_value=.08
# A long studio softbox reflects in the actual glass, crossing it while facing forward.
normal=Vector((-math.sin(math.radians(170)),math.cos(math.radians(170)),0))
view=(cam.location-target).normalized();reflection=2*normal.dot(view)*normal-view
side=Vector((normal.y,-normal.x,0))
d=bpy.data.lights.new('Screen travelling softbox','AREA');d.shape='RECTANGLE';d.size=.045;d.size_y=.27
light=bpy.data.objects.new('Screen travelling softbox',d);s.collection.objects.link(light)
for frame,offset,power in [(1,-.24,0),(49,-.24,0),(53,-.18,1.6),(65,0,1.6),(77,.18,1.6),(81,.24,0)]:
 light.location=target+reflection*.32+side*offset
 light.rotation_euler=(target-light.location).to_track_quat('-Z','Y').to_euler();light.data.energy=power
 light.keyframe_insert(data_path='location',frame=frame);light.keyframe_insert(data_path='rotation_euler',frame=frame);light.data.keyframe_insert(data_path='energy',frame=frame)
s.render.filepath=os.path.join(BASE,'frames','phone-')
s.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(BASE,'meridiam-phone-hero.blend'))
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
frames=[int(f) for f in args] if args else range(1,82)
for frame in frames:
 if not args and os.path.exists(os.path.join(BASE,'frames',f'phone-{frame:04}.png')):continue
 s.frame_set(frame);s.render.filepath=os.path.join(BASE,'frames',f'phone-{frame:04}.png');bpy.ops.render.render(write_still=True)
