"""One physical full turn for autoplay, colour lineup and scroll narrative."""
import bpy, math, sys, json, os
from pathlib import Path
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/'preview-phone/assets/orbit'
bpy.ops.wm.open_mainfile(filepath=str(ROOT/'phone-study-v2/meridiam-phone-photo-v2.blend'))
s=bpy.context.scene; phone=bpy.data.objects['Meridiam_Phone']; cam=s.camera
for o in s.objects:
    if o.name in ['Studio sweep','Studio • floor','Ground']: o.hide_render=True
phone.animation_data_clear(); cam.animation_data_clear(); cam.data.animation_data_clear()
phone.location=(0,0,.0772)
cam.location=(.10,-.40,.13); target=Vector((0,0,.0772))
cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type='PERSP'; cam.data.sensor_fit='VERTICAL'; cam.data.sensor_height=36
cam.data.lens=78; cam.data.shift_x=0; cam.data.shift_y=0; cam.data.dof.use_dof=False
s.render.engine=os.environ.get('MERIDIAM_RENDER_ENGINE','CYCLES'); s.render.film_transparent=True
s.render.resolution_x=768; s.render.resolution_y=1024; s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'
s.render.use_persistent_data=True; s.cycles.samples=32; s.cycles.use_denoising=True
s.cycles.adaptive_threshold=.018
try:
    prefs=bpy.context.preferences.addons['cycles'].preferences; prefs.compute_device_type='METAL'; prefs.get_devices()
    for d in prefs.devices: d.use=d.type=='METAL'
    if any(d.type=='METAL' for d in prefs.devices): s.cycles.device='GPU'
except Exception: pass
for name,power in [('Key diffusion panel',2.6),('Right edge strip',3.1),('Background softbox',1.6)]:
    bpy.data.objects[name].data.energy=power
mat=bpy.data.materials['Meridiam • display']; nodes=mat.node_tree.nodes
tex=next(n for n in nodes if n.type=='TEX_IMAGE')
tex.image=bpy.data.images.load(str(ROOT/'preview-phone/assets/meridiam-screen.png'))
uv=nodes.new('ShaderNodeTexCoord'); mapping=nodes.new('ShaderNodeVectorMath'); mapping.operation='MULTIPLY_ADD'
mapping.inputs[1].default_value=(-1,1,1); mapping.inputs[2].default_value=(1,0,0)
mat.node_tree.links.new(uv.outputs['UV'],mapping.inputs[0]); mat.node_tree.links.new(mapping.outputs[0],tex.inputs['Vector'])
p=next(n for n in nodes if n.type=='BSDF_PRINCIPLED')
p.inputs['Roughness'].default_value=.12; p.inputs['Coat Weight'].default_value=.7
p.inputs['Coat Roughness'].default_value=.08
if p.inputs.get('Emission Strength'): p.inputs['Emission Strength'].default_value=.35
# Same lens, pivot and framing at every angle: no rescaling per frame.
meshes=[o for o in phone.children_recursive if o.type=='MESH']
def pose(i):
    phone.rotation_euler=(math.pi/2,0,math.radians(-10+i*360/240))
    bpy.context.view_layer.update()
for i in range(0,240,5):
    pose(i)
    pts=[world_to_camera_view(s,cam,o.matrix_world@Vector(c)) for o in meshes for c in o.bound_box]
    extent=max(max(abs(p.x-.5)/.42,abs(p.y-.5)/.44) for p in pts)
    if extent>1: cam.data.lens/=extent
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
indices=[int(x) for x in args] if args else range(240)
for i in indices:
    pose(i); path=OUT/f'{i:03}.png'
    if os.environ.get('MERIDIAM_RENDER_ENGINE'): path=OUT/f'eevee-{i:03}.png'
    if path.exists(): continue
    s.render.filepath=str(path); bpy.ops.render.render(write_still=True)
    print('ORBIT_FRAME',i,flush=True)
# A matching graphite pose, not a different photograph.
if not args:
    for m in bpy.data.materials:
        if not m.use_nodes: continue
        sh=next((n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None)
        if sh and 'satin silver' in m.name: sh.inputs['Base Color'].default_value=(.10,.12,.15,1)
        if sh and 'frosted silver' in m.name: sh.inputs['Base Color'].default_value=(.07,.085,.105,1)
    pose(0); s.render.filepath=str(OUT/'graphite.png'); bpy.ops.render.render(write_still=True)
