# The hatchback: joined by material, thinned out, 3.84 m long, front at -X, wheels split off so they can turn.
#   blender -b --python car.py -- <in.glb> <out.glb> <preview prefix>
import bpy, sys, math, numpy as np
from mathutils import Matrix, Vector
src, out, pre = sys.argv[-3:]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=src)
ms = [m for m in bpy.data.objects if m.type == 'MESH' and len(m.data.polygons)]
W = {m: m.matrix_world.copy() for m in ms}; R = Matrix.Rotation(math.radians(-90), 4, 'Z')
for m in ms:
    if m.data.users > 1: m.data = m.data.copy()
    m.parent = None; m.data.transform(R @ W[m]); m.matrix_world = Matrix()
for o in list(bpy.data.objects):
    if o not in ms: bpy.data.objects.remove(o)
co = lambda m: np.array([v.co[:] for v in m.data.vertices])
lo = np.min([co(m).min(0) for m in ms], 0); hi = np.max([co(m).max(0) for m in ms], 0); S = 3.84 / (hi[0] - lo[0]); c = (lo + hi) / 2; print('BOX', (hi - lo) * S)
T = Matrix.Scale(S, 4) @ Matrix.Translation(-Vector([float(c[0]), float(c[1]), float(lo[2])]))
G = {}
for m in ms:
    m.data.transform(T); n = m.data.materials[0].name if m.data.materials else '?'; p = co(m); a, b = p.min(0), p.max(0)
    wheel = b[2] < .72 and b[0] - a[0] < .75 and 'WHEEL' in n.upper() or 'TIRE' in n.upper() or 'TYRE' in n.upper()
    print('MESH', n[24:70], len(m.data.polygons), np.round(a, 2), np.round(b, 2), wheel); G.setdefault('wheels' if wheel else 'body', []).append(m)
for g, os in G.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in os: o.select_set(True)
    bpy.context.view_layer.objects.active = os[0]; bpy.ops.object.join(); o = bpy.context.view_layer.objects.active; o.name = o.data.name = g
    n = len(o.data.polygons); cap = {'body': 90000, 'wheels': 30000}[g]
    if n > cap: d = o.modifiers.new('d', 'DECIMATE'); d.ratio = cap / n; bpy.ops.object.modifier_apply(modifier='d')
    print('PART', g, n, len(o.data.polygons))
for i in bpy.data.images:
    if max(i.size) > 1024: i.scale(*[max(1, int(s * 1024 / max(i.size))) for s in i.size])
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_image_format='JPEG', export_jpeg_quality=88)
s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = 5; s.cycles.max_bounces = 3; s.render.threads_mode = 'FIXED'; s.render.threads = 3
w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1)
s.render.resolution_x = 620; s.render.resolution_y = 420; cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); s.collection.objects.link(cam); s.camera = cam; cam.data.type = 'ORTHO'; cam.data.ortho_scale = 4.4
for i, v in enumerate([(0, -1, 0), (-1, -1, .6)]):
    v = Vector(v).normalized(); cam.location = Vector((0, 0, .7)) + v * 9; cam.rotation_euler = (-v).to_track_quat('-Z', 'Y').to_euler(); s.render.filepath = f'{pre}_{i}.png'; bpy.ops.render.render(write_still=True)
