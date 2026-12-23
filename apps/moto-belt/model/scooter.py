# Straightens the scanned scooter ("vespa69" by Tao.Parinya, Sketchfab, CC BY), cuts out the kickstand, the ground and the
# fused wheels (the film fits wheels that spin), scales it to metres and exports it: front +X, left side +Y, ground Z=0.
#   blender -b --python scooter.py -- <in.glb> <out.glb> <preview prefix>
import bpy, bmesh, sys, math
from mathutils import Vector, Matrix
f, out, o = sys.argv[-3:]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=f)
R = Matrix.Rotation(math.radians(-9), 4, 'Z') @ Matrix.Rotation(math.radians(14), 4, 'X') @ Matrix.Rotation(math.radians(4.4), 4, 'Y')
ms = [m for m in bpy.data.objects if m.type == 'MESH']
W = {m: m.matrix_world.copy() for m in ms}
for m in ms:
    m.parent = None
    m.data.transform(R @ W[m]); m.matrix_world = Matrix()
bpy.ops.object.select_all(action='DESELECT')
for m in ms: m.select_set(True)
bpy.context.view_layer.objects.active = ms[0]
if len(ms) > 1: bpy.ops.object.join()
me = bpy.context.view_layer.objects.active
FRONT, REAR, RAD = (0.612, -0.336), (-0.606, -0.348), 0.206
YW, HALF = -0.080, 0.062
S, GROUND = 1.107, -0.540
bm = bmesh.new(); bm.from_mesh(me.data)
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
def gone(v):
    x, y, z = v.co
    for (cx, cz) in (FRONT, REAR):
        if math.hypot(x - cx, z - cz) < (RAD if cx > 0 else 0.226) and abs(y - YW) < HALF: return True
        if math.hypot(x - cx, z - cz) < RAD + .03 and z < GROUND + .035: return True
    if x < -0.775 and z < -0.13: return True  # number plate
    return (0.03 < x < 0.80 and z < -0.385) or z < GROUND + .02
bmesh.ops.delete(bm, geom=[v for v in bm.verts if gone(v)], context='VERTS')
# islands: drop crumbs
seen = set(); crumbs = []
for v in bm.verts:
    if v in seen: continue
    st = [v]; seen.add(v); isl = []
    while st:
        a = st.pop(); isl.append(a)
        for e in a.link_edges:
            b = e.other_vert(a)
            if b not in seen: seen.add(b); st.append(b)
    if len(isl) < 400: crumbs += isl
bmesh.ops.delete(bm, geom=crumbs, context='VERTS')
bm.to_mesh(me.data); bm.free()
me.data.transform(Matrix.Scale(S, 4) @ Matrix.Translation((-(FRONT[0] + REAR[0]) / 2, -YW, -GROUND)))
for p in me.data.polygons: p.use_smooth = True
# No maker's name on a scooter that breaks down: badge faces take the paint's colour from just beside them.
uv = me.data.uv_layers.active.data
def plain(inside, at, facing):
    ps = me.data.polygons
    src = min((p for p in ps if p.normal.dot(facing) > .5), key=lambda p: (p.center - Vector(at)).length)
    u = uv[src.loop_start].uv.copy(); n = 0
    for p in ps:
        if p.normal.dot(facing) > .2 and inside(*p.center):
            n += 1
            for l in p.loop_indices: uv[l].uv = u
    print('BADGE', n)
for sy in (1, -1):
    plain(lambda x, y, z: -.83 < x < -.65 and .425 < z < .505 and y * sy > .05, (-.70, .2 * sy, .515), Vector((0, sy, 0)))
plain(lambda x, y, z: x > .2 and abs(y - .0) < .035 and .86 < z < .93, (.42, .06, .89), Vector((1, 0, 0)))
plain(lambda x, y, z: x > .2 and -.2 < y < -.07 and .85 < z < .92, (.42, -.06, .84), Vector((1, 0, 0)))
d = me.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, 110000 / len(me.data.polygons))
bpy.ops.object.modifier_apply(modifier='d')
sm = me.modifiers.new('s', 'SMOOTH'); sm.factor = .5; sm.iterations = 14  # the scan's dents; the detail lives in the photo texture
bpy.ops.object.modifier_apply(modifier='s')
me.name = 'scooter_body'
print('BODY', len(me.data.polygons), [round(c, 3) for c in me.dimensions])
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_image_format='JPEG', export_jpeg_quality=90)
s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = 6; s.render.threads_mode = 'FIXED'; s.render.threads = 5
w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1)
s.render.resolution_x = 900; s.render.resolution_y = 600
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); s.collection.objects.link(cam); s.camera = cam; cam.data.type = 'ORTHO'; cam.data.ortho_scale = 2.1
for i, v in enumerate([(0, 1, 0), (1, 0, 0), (0, 0, 1), (1, 1, .6)]):
    v = Vector(v).normalized(); cam.location = Vector((0, 0, .6)) + v * 4; cam.rotation_euler = (-v).to_track_quat('-Z', 'Y').to_euler(); s.render.filepath = f"{o}{i}.png"; bpy.ops.render.render(write_still=True)
