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
s.render.fps=24;s.frame_start=1;s.frame_end=96
s.cycles.samples=40;s.cycles.use_denoising=True;s.cycles.adaptive_threshold=.025
s.cycles.max_bounces=10;s.cycles.transmission_bounces=8;s.cycles.glossy_bounces=6
try:
 prefs=bpy.context.preferences.addons['cycles'].preferences;prefs.compute_device_type='METAL';prefs.get_devices()
 for device in prefs.devices:device.use=device.type=='METAL'
 if any(d.type=='METAL' for d in prefs.devices):s.cycles.device='GPU'
except Exception:pass
# Centre the same approved phone; move the physical model, not a flat image.
cam=s.camera;cam.location=(.17,-.36,.19);target=Vector((0,0,.079));cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.lens=78
for frame,angle,z in [(1,-27,.075),(16,-23,.076),(55,-8,.078),(80,-10,.0772),(96,-10,.0772)]:
 phone.rotation_euler=(math.pi/2,0,math.radians(angle));phone.location.z=z
 phone.keyframe_insert(data_path='rotation_euler',frame=frame);phone.keyframe_insert(data_path='location',frame=frame)
light=bpy.data.objects['Right edge strip']
for frame,x,power in [(1,.19,3.8),(32,.23,4.4),(61,.17,4.8),(80,.20,4.2),(96,.20,4.2)]:
 light.location.x=x;light.rotation_euler=(Vector((0,0,.08))-light.location).to_track_quat('-Z','Y').to_euler();light.data.energy=power
 light.keyframe_insert(data_path='location',frame=frame);light.keyframe_insert(data_path='rotation_euler',frame=frame);light.data.keyframe_insert(data_path='energy',frame=frame)
s.render.filepath=os.path.join(BASE,'frames','phone-')
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(BASE,'meridiam-phone-hero.blend'))
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
frames=[int(f) for f in args] if args else range(1,97)
for frame in frames:
 s.frame_set(frame);s.render.filepath=os.path.join(BASE,'frames',f'phone-{frame:04}.png');bpy.ops.render.render(write_still=True)
