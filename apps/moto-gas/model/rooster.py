# The rooster's body from the scan "Rooster" by thunk3d.scanner (Sketchfab, CC BY): welded, its base and legs cut away (the
# film gives it legs that run), decimated. Colours are the scan's own vertex colours.
#   blender -b --python rooster.py -- <in.glb> <out.glb>
import bpy,sys,bmesh
f,o=sys.argv[-2:]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=f)
# The scan comes in 39 slices: one mesh first, or only one slice gets cleaned.
ms=[x for x in bpy.data.objects if x.type=='MESH']; m=ms[0]
for x in ms: x.select_set(True)
bpy.context.view_layer.objects.active=m; bpy.ops.object.join()
bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM'); bpy.ops.object.transform_apply()
b=bmesh.new(); b.from_mesh(m.data)
bmesh.ops.delete(b,geom=[v for v in b.verts if v.co.z<-652],context='VERTS')
bmesh.ops.remove_doubles(b,verts=b.verts,dist=0.02)
print("WELD",len(b.verts),len(b.faces)); b.to_mesh(m.data); b.free()
d=m.modifiers.new('d','DECIMATE'); d.ratio=60000/len(m.data.polygons); bpy.ops.object.modifier_apply(modifier='d')
for p in m.data.polygons: p.use_smooth=True
s=0.52/353.0
for v in m.data.vertices: v.co=((v.co.x-15)*s,(v.co.y+25)*s,(v.co.z+757.5)*s)
if m.data.has_custom_normals: bpy.ops.mesh.customdata_custom_splitnormals_clear()
xs=[[v.co[i] for v in m.data.vertices] for i in range(3)]; print("BBOX",[(round(min(a),3),round(max(a),3)) for a in xs],len(m.data.polygons))
low=[v.co for v in m.data.vertices if v.co.z<0.165]; print("LOW",[(round(min(c[i] for c in low),3),round(max(c[i] for c in low),3)) for i in range(3)])
bpy.ops.export_scene.gltf(filepath=o,export_yup=True,use_selection=True)
