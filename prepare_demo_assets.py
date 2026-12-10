import bpy, os, json, math
BASE=os.path.dirname(os.path.abspath(__file__));OUT=os.path.join(BASE,'demo')
report=[]
for slug,path,rootname in [('phone','phone-study-v2/meridiam-phone-photo-v2.blend','Meridiam_Phone'),('book','lineup-v2/meridiam-lineup-v2.blend','Meridiam_Book'),('buds','lineup-v2/meridiam-lineup-v2.blend','Meridiam_Buds')]:
 bpy.ops.wm.open_mainfile(filepath=os.path.join(BASE,path))
 root=bpy.data.objects[rootname];root.location=(0,0,0);root.rotation_euler=(0,0,0)
 objects=list(root.children_recursive)
 for o in objects:
  if o.type not in {'MESH','FONT'}:continue
  bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
  bpy.ops.object.convert(target='MESH')
  if len(o.data.polygons)>300:
   mod=o.modifiers.new('Web reduction','DECIMATE');mod.ratio=.25 if slug=='book' else .6
   bpy.ops.object.modifier_apply(modifier=mod.name)
 # Portable PBR: remove procedural micro-bumps. Keep packed original screen texture.
 for m in {m for o in root.children_recursive if o.type=='MESH' for m in o.data.materials if m}:
  if not m.use_nodes:continue
  p=next((n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None)
  if not p:continue
  for link in list(m.node_tree.links):
   if link.to_node==p and link.to_socket.name in ['Normal','Roughness']:m.node_tree.links.remove(link)
  if 'optical cover' in m.name or 'internal element' in m.name:
   # Transparent surfaces use transmission in supported glTF viewers.
   p.inputs['Roughness'].default_value=.045
 bpy.ops.object.select_all(action='DESELECT');root.select_set(True)
 for o in root.children_recursive:o.select_set(True)
 target=os.path.join(OUT,slug+'.glb')
 bpy.ops.export_scene.gltf(filepath=target,export_format='GLB',use_selection=True,export_animations=False,export_texcoords=True,export_normals=True)
 tris=sum(sum(len(p.vertices)-2 for p in o.data.polygons) for o in root.children_recursive if o.type=='MESH')
 report.append({'model':slug,'bytes':os.path.getsize(target),'triangles':tris})
with open(os.path.join(OUT,'asset-report.json'),'w') as f:json.dump(report,f,indent=2)
print(json.dumps(report))
