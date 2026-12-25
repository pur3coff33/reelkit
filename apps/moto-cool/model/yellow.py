# The scanned scooter ("Yamaha X Ride" by stanleyfebriyanto, CC BY): fused wheels, stand and ground cut away (the film
# fits wheels that spin), scaled to metres. Front +X, left +Y, ground z=0.
#   blender -b --python yellow.py -- <in.glb> <out.glb> <preview prefix>
import bpy, bmesh, sys, math
from mathutils import Vector, Matrix
f, out, o = sys.argv[-3:]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f)
ms = [m for m in bpy.data.objects if m.type == 'MESH' and len(m.data.polygons)]; W = {m: m.matrix_world.copy() for m in ms}
for m in ms: m.parent = None; m.data.transform(W[m]); m.matrix_world = Matrix()
bpy.ops.object.select_all(action='DESELECT')
for m in ms: m.select_set(True)
bpy.context.view_layer.objects.active = ms[0]; bpy.ops.object.join(); me = bpy.context.view_layer.objects.active
FRONT, REAR, RAD = (.531, -.358), (-.482, -.370), .205
near = lambda c: sorted(v.co.y for v in me.data.vertices if .12 < math.hypot(v.co.x - c[0], v.co.z - c[1]) < .19 and v.co.z < c[1])
yf, yr = near(FRONT), near(REAR); yf = yf[len(yf) // 2]; yr = yr[len(yr) // 2]; print('YF', yf, 'YR', yr)
yaw = math.atan2(yf - yr, FRONT[0] - REAR[0]); print('YAW', math.degrees(yaw))
cx, cy = (FRONT[0] + REAR[0]) / 2, (yf + yr) / 2; GR = -.562; S = 1.26 / (FRONT[0] - REAR[0])
bm = bmesh.new(); bm.from_mesh(me.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
half = (FRONT[0] - REAR[0]) / 2; M = Matrix.Scale(S, 4) @ Matrix.Rotation(-yaw, 4, 'Z') @ Matrix.Translation((-cx, -cy, -GR)); bm.transform(M)
AF, AR, r = (half * S, (FRONT[1] - GR) * S), (-half * S, (REAR[1] - GR) * S), RAD * S; print('AXLES', AF, AR, r)
def gone(v):
    x, y, z = v.co
    for a, hw in ((AF, .058), (AR, .075)):
        if math.hypot(x - a[0], z - a[1]) < r and abs(y) < hw: return True
        if math.hypot(x - a[0], z - a[1]) < r + .05 and abs(y) < hw + .02: return True  # the tread
        if math.hypot(x - a[0], z - a[1]) < r + .05 and z < .09: return True
    return z < .035 or (-.36 < x < .42 and z < .18)
bmesh.ops.delete(bm, geom=[v for v in bm.verts if gone(v)], context='VERTS')
seen = set(); crumbs = []
for v in bm.verts:
    if v in seen: continue
    st = [v]; seen.add(v); isl = []
    while st:
        a = st.pop(); isl.append(a)
        for e in a.link_edges:
            b = e.other_vert(a)
            if b not in seen: seen.add(b); st.append(b)
    if len(isl) < 250: crumbs += isl
bmesh.ops.delete(bm, geom=crumbs, context='VERTS'); bm.to_mesh(me.data); bm.free()
for p in me.data.polygons: p.use_smooth = True
sm = me.modifiers.new('s', 'SMOOTH'); sm.factor = .5; sm.iterations = 4; bpy.ops.object.modifier_apply(modifier='s')
uv = me.data.uv_layers.active.data
yellow = {}
def plain(inside, at, facing):  # the tail's sticker lettering takes the colour beside it
    ps = me.data.polygons; src = min((p for p in ps if p.normal.dot(facing) > .5), key=lambda p: (p.center - Vector(at)).length); u = yellow.setdefault('uv', uv[src.loop_start].uv.copy())  # both sides take the left side's yellow
    hit = [l for p in ps if p.normal.dot(facing) > .1 and inside(*p.center) for l in p.loop_indices]  # first look, then write: a write makes Blender redo the normals
    for l in hit: uv[l].uv = u
    print('BADGE', len(hit) // 3)
for sy in (1, -1): plain(lambda x, y, z: -.80 < x < -.40 and .02 < (z - .60) - (-.42 - x) * .32 + .02 < .11 and y * sy > .05, (-.62, .15 * sy, .665), Vector((0, sy, 0)))
me.data.transform(Matrix.Rotation(math.radians(8.4), 4, 'X'))  # it was scanned leaning on its side stand
V = [v.co for v in me.data.vertices]
for x in (-.5, -.4, -.3, -.2, -.1, 0, .1, .2): print('TOP', x, round(max((v.z for v in V if abs(v.x - x) < .03 and abs(v.y) < .05), default=0), 3), end=' ')
for sy in (1, -1):
    top = [v for v in V if .85 < v.z < 1.2]; far = max(q.y * sy for q in top) - .09; e = [v for v in top if v.y * sy > far]; print('GRIP', sy, [round(sum(v[i] for v in e) / len(e), 3) for i in range(3)])
me.name = me.data.name = 'body'; print('BODY', len(me.data.polygons), [round(c, 3) for c in me.dimensions])
for i in bpy.data.images:
    if max(i.size) > 2048: i.scale(2048, int(2048 * i.size[1] / i.size[0]))
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_image_format='JPEG', export_jpeg_quality=90)
s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = 6; s.cycles.max_bounces = 3; s.render.threads_mode = 'FIXED'; s.render.threads = 3
w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1)
s.render.resolution_x = 620; s.render.resolution_y = 420
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); s.collection.objects.link(cam); s.camera = cam; cam.data.type = 'ORTHO'; cam.data.ortho_scale = 2.2
for i, v in enumerate([(0, 1, 0), (0, -1, 0), (1, 1, .6)]):
    v = Vector(v).normalized(); cam.location = Vector((0, 0, .6)) + v * 5; cam.rotation_euler = (-v).to_track_quat('-Z', 'Y').to_euler(); s.render.filepath = f"{o}_{i}.png"; bpy.ops.render.render(write_still=True)
