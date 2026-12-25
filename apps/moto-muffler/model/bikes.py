# (Same script as moto-cool, plus the Pulsar.) Prepares the modelled motorcycles (sources and licences: post.md): straightens, scales to metres, takes the wheels
# off so they can spin, drops stands and number plates, paints the untextured one. Front +X, left +Y, ground z=0 before the
# glTF axis swap. Nodes: body, wheelF, wheelR (origins on the axles).
#   blender -b --python bikes.py -- <key> <in.glb> <out.glb> <preview prefix>
import bpy, sys, math
import numpy as np
from mathutils import Matrix, Vector
key, src, out, pre = sys.argv[-4:]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=src)
CFG = {  # turn about z, wheelbase in metres
    'sniper': (-90, 1.29), 'tmx': (90, 1.29), 'gixxer': (90, 1.345), 'pulsar': (-90, 1.325)}
turn, base = CFG[key]
R = Matrix.Rotation(math.radians(turn), 4, 'Z')
ms = [m for m in bpy.data.objects if m.type == 'MESH' and len(m.data.polygons)]
if key == 'tmx': ms = [m for m in ms if not (max(m.dimensions) > 9000 and len(m.data.polygons) < 100)]
W = {m: m.matrix_world.copy() for m in ms}
for m in ms:
    if m.data.users > 1: m.data = m.data.copy()
for m in ms: m.parent = None; m.data.transform(R @ W[m]); m.matrix_world = Matrix()
for o in list(bpy.data.objects):
    if o not in ms: bpy.data.objects.remove(o)

def pieces(m):
    """Connected pieces of a mesh, joined across split normals: [(polygon indices, lo, hi)]."""
    n = len(m.data.vertices); co = np.empty(n * 3, 'f'); m.data.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
    _, ix = np.unique(np.round(co / (np.ptp(co) + 1e-9) * 1e5).astype(int), axis=0, return_inverse=True); ix = ix.ravel()
    par = list(range(ix.max() + 1))
    def f(a):
        while par[a] != a: par[a] = par[par[a]]; a = par[a]
        return a
    ps = [[ix[v] for v in p.vertices] for p in m.data.polygons]
    for p in ps:
        a = f(p[0])
        for v in p[1:]:
            b = f(v)
            if a != b: par[b] = a
    g = {}
    for i, p in enumerate(ps): g.setdefault(f(p[0]), []).append(i)
    r = []
    for q in g.values():
        vs = np.array([v for i in q for v in m.data.polygons[i].vertices]); r.append((q, co[vs].min(0), co[vs].max(0)))
    return r

if key == 'tmx':  # modelled up on its centre stand: put both wheels down
    T = Matrix.Rotation(math.radians(4.09), 4, 'Y')
    for m in ms: m.data.transform(T)
P = [(m, *p) for m in ms for p in pieces(m) if not (key == 'gixxer' and m.name.split('_')[1] in ('41', '42', '43', '44', '12'))]
lo = np.min([p[2] for p in P], 0); hi = np.max([p[3] for p in P], 0); L = hi - lo
# The tyres: the biggest near-square pieces seen from the side.
ty = sorted([p for p in P if .22 < (p[3][0] - p[2][0]) / L[0] < .36 and .9 < (p[3][0] - p[2][0]) / (p[3][2] - p[2][2]) < 1.1], key=lambda p: -(p[3][0] - p[2][0]))
mid = (lo[0] + hi[0]) / 2
front = next(p for p in ty if (p[2][0] + p[3][0]) / 2 > mid); rear = next(p for p in ty if (p[2][0] + p[3][0]) / 2 < mid)
ax = {k: ((p[2] + p[3]) / 2, (p[3][0] - p[2][0]) / 2, (p[3][1] - p[2][1])) for k, p in (('F', front), ('R', rear))}
S = base / (ax['F'][0][0] - ax['R'][0][0]); ground = min(front[2][2], rear[2][2]); yc = (ax['F'][0][1] + ax['R'][0][1]) / 2; xc = (ax['F'][0][0] + ax['R'][0][0]) / 2
print('AXLES', {k: ([round(float(c), 4) for c in (v[0] - np.array([xc, yc, ground])) * S], 'R', round(float(v[1] * S), 4), 'W', round(float(v[2] * S), 4)) for k, v in ax.items()}, 'pieces', len(P))
print('HEIGHT', round(float((hi[2] - ground) * S), 3), 'x', round(float((lo[0] - xc) * S), 3), round(float((hi[0] - xc) * S), 3))

def mat(n, c, r, m=0.):
    t = bpy.data.materials.get(n)
    if not t:
        t = bpy.data.materials.new(n); t.use_nodes = True; b = t.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*[((x / 255 + .055) / 1.055) ** 2.4 for x in c], 1); b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = m
    return t
def paint(m, a, b):
    """The untextured model's colours, by part and place. u: 0 tail .. 1 nose, h: 0 ground .. 1 top."""
    n = int(m.name.split('_')[1]); c = (a + b) / 2; size = float(max(b - a)); u, h = (c[0] - lo[0]) / L[0], (c[2] - lo[2]) / L[2]
    blue, black, matte = mat('paint', (20, 66, 170), .28), mat('gloss', (18, 19, 22), .3), mat('matte', (24, 25, 27), .75)
    steel, alu, rubber, white = mat('steel', (170, 175, 182), .3, .95), mat('alu', (62, 65, 70), .45, .75), mat('rubber', (20, 20, 21), .9), mat('white', (232, 236, 240), .3)
    if n in (34, 38): return rubber
    if u < .4 and .18 < h < .42 and size < .035: return black  # lettering on the chain guard
    if n in (6, 13, 37, 45, 3, 31, 5, 23): return steel if n != 23 else alu
    if n in (33, 35, 36): return black
    if n == 40: return mat('stripe', (30, 92, 210), .35) if h < .5 else white
    if n in (14, 29, 9, 17, 39, 16, 8): return alu
    if n == 25: return mat('fork', (196, 148, 62), .3, .9)
    if n == 32: return blue if h > .5 else steel
    if n == 27: return blue if u > .52 and h > .3 else alu
    if n in (28, 19): return blue if (n == 28 or .55 < h) else alu
    if n == 26: return white if h > .45 else blue
    if n == 20: return mat('lamp', (235, 240, 245), .08) if h > .5 and u > .8 else black
    return black

keep = {}
for p in P:
    m, q, a, b = p; c = (a + b) / 2; u, h = (c[0] - lo[0]) / L[0], (c[2] - lo[2]) / L[2]
    g = 'body'
    for k, (o, r, w) in ax.items():
        far = max(math.hypot(x - o[0], z - o[2]) for x in (a[0], b[0]) for z in (a[2], b[2])); con = math.hypot(c[0] - o[0], c[2] - o[2])
        inside = max(abs(a[0] - o[0]), abs(b[0] - o[0]), abs(a[2] - o[2]), abs(b[2] - o[2])) < r * 1.02
        if inside and con < r * .06 and (b[1] - a[1]) < w * 2.2: g = 'wheel' + k
        elif key == 'gixxer' and inside and int(m.name.split('_')[1]) in (6, 13, 21, 33, 35, 36, 37, 40): g = 'wheel' + k
    if key == 'gixxer' and int(m.name.split('_')[1]) in (9, 10, 4, 26, 7) and u < .06 and .3 < h < .52: continue  # number plate
    if key == 'tmx' and m.name.split('.')[-1] in ('085', '025', '061', '023', '024'): continue  # number plate, stands
    if key == 'gixxer':
        t = paint(m, a, b)
        if t.name not in [s.name for s in m.data.materials if s]: m.data.materials.append(t)
        ti = [s.name if s else '' for s in m.data.materials].index(t.name)
        for i in q: m.data.polygons[i].material_index = ti
    keep.setdefault((m, g), set()).update(q)
import bmesh
made = {}
for (m, g), q in keep.items():
    d = m.data.copy(); bm = bmesh.new(); bm.from_mesh(d); bm.faces.ensure_lookup_table()
    bmesh.ops.delete(bm, geom=[bm.faces[i] for i in range(len(bm.faces)) if i not in q], context='FACES'); bm.to_mesh(d); bm.free()
    o = bpy.data.objects.new('x', d); bpy.context.scene.collection.objects.link(o); made.setdefault(g, []).append(o)
for m in ms: bpy.data.objects.remove(m)
for g, os in made.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in os: o.select_set(True)
    bpy.context.view_layer.objects.active = os[0]
    if len(os) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; o.name = o.data.name = g
    n = len(o.data.polygons); cap = {'body': 110000}.get(g, 26000)
    if n > cap: d = o.modifiers.new('d', 'DECIMATE'); d.ratio = cap / n; bpy.ops.object.modifier_apply(modifier='d')
    c = ax[g[-1]][0] if g != 'body' else np.array([xc, yc, ground])
    if g != 'body': c = np.array([c[0], c[1], c[2]])
    o.data.transform(Matrix.Scale(S, 4) @ Matrix.Translation(-Vector([float(x) for x in c])))
    if g != 'body': o.location = Vector([float(x) for x in (c - np.array([xc, yc, ground])) * S])
    print('PART', g, n, len(o.data.polygons), [s.name for s in o.data.materials][:14])
V = np.concatenate([np.array([list(o.matrix_world @ v.co) for v in o.data.vertices]) for o in bpy.data.objects if o.type == 'MESH' and o.name == 'body'])
for sy in (1, -1):
    g = V[(V[:, 2] > .8) & (V[:, 2] < 1.2) & (V[:, 1] * sy > 0)]; e = g[g[:, 1] * sy > (g[:, 1] * sy).max() - .1]; print('GRIP', sy, 'max', round(float((g[:, 1] * sy).max()), 3), 'at', np.round(e.mean(0), 3), np.round(np.ptp(e, 0), 3))
for x in (-.5, -.4, -.3, -.2, -.1, 0, .1, .2):
    c = V[(abs(V[:, 0] - x) < .03) & (abs(V[:, 1]) < .05)]; print('TOP', x, round(float(c[:, 2].max()), 3) if len(c) else None, end=' ')
print()
for i in bpy.data.images:
    if max(i.size) > 2048: i.scale(*[max(1, int(s * 2048 / max(i.size))) for s in i.size])
    print('IMG', i.name, list(i.size))
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_image_format='JPEG', export_jpeg_quality=90)
s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = 6; s.cycles.max_bounces = 3; s.render.threads_mode = 'FIXED'; s.render.threads = 3
w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1)
s.render.resolution_x = 620; s.render.resolution_y = 420
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); s.collection.objects.link(cam); s.camera = cam; cam.data.type = 'ORTHO'; cam.data.ortho_scale = 2.2
for i, v in enumerate([(0, 1, 0), (0, -1, 0), (1, 1, .6)]):
    v = Vector(v).normalized(); cam.location = Vector((0, 0, .6)) + v * 5; cam.rotation_euler = (-v).to_track_quat('-Z', 'Y').to_euler(); s.render.filepath = f'{pre}_{i}.png'; bpy.ops.render.render(write_still=True)
