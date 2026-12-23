# "motorcycle HELMET" by djengala (Sketchfab, CC BY): spec-gloss materials three.js no longer reads, re-exported as plain PBR.
import bpy, sys
f, out = sys.argv[-2:]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=f)
for m in bpy.data.materials: print('MAT', m.name, [(n.type, n.image.name if n.type == 'TEX_IMAGE' and n.image else '') for n in m.node_tree.nodes])
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_image_format='JPEG')
