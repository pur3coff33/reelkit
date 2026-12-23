# People as clouds of points, for points-of-light films: a MakeHuman person at full detail (real skin, brows, lashes, hair,
# clothes), given an expression and a pose, and sampled into points that know where they are, which way they face and what
# colour they are. The films light and scatter the points themselves.
#   .state/tools/blender/blender.exe -b --python apps/every-morning/people/cloud.py -- apps/every-morning/out/people [id …]
# Out: <id>.bin, little-endian float32 per point: x y z (metres, y up, z towards us) nx ny nz r g b part area _ (part: 0 skin, 1 eye,
# 2 brow or lash, 3 hair, 4 clothes; area: the square metres a point stands for, so a film can light dense and sparse parts alike), and <id>.json: the count and where the joints are.
import glob
import importlib
import json
import math
import os
import sys

import bpy
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

_mpfb = "bl_ext.user_default.mpfb.services."
HumanService = importlib.import_module(_mpfb + "humanservice").HumanService
AssetService = importlib.import_module(_mpfb + "assetservice").AssetService
ExportService = importlib.import_module(_mpfb + "exportservice").ExportService
TargetService = importlib.import_module(_mpfb + "targetservice").TargetService
DATA = os.path.join(os.path.dirname(sys.modules[_mpfb + "humanservice"].__file__), "..", "data")
USER = glob.glob(os.path.join(os.path.dirname(bpy.app.binary_path), "portable", "extensions", ".user", "user_default", "mpfb", "data"))[0]

HERE = os.path.dirname(os.path.abspath(__file__))
args = sys.argv[sys.argv.index("--") + 1:]
OUT, ONLY = args[0], set(args[1:])
os.makedirs(OUT, exist_ok=True)
CAST = json.load(open(os.path.join(HERE, "cast.json"), encoding="utf-8"))
rng = np.random.default_rng(7)
HEAD = 7.0
# Where each person's points were taken, so another face of theirs ("same": true) has the very same points, moved.
TAKEN = {}


def clear():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete()
    for block in (bpy.data.meshes, bpy.data.armatures, bpy.data.materials, bpy.data.images):
        for b in list(block):
            if b.users == 0:
                block.remove(b)


def add(body, name, subdir, kind):
    path = AssetService.find_asset_absolute_path(name + ".mhclo", asset_subdir=subdir)
    if path is None:
        raise IOError(f"no {subdir} asset {name}")
    return HumanService.add_mhclo_asset(path, body, asset_type=kind, subdiv_levels=0, material_type="MAKESKIN")


def picture(o):
    """The colour picture of a garment or hair: the one wired to its base colour, or the first it has."""
    best = None
    for m in o.data.materials:
        for n in (m.node_tree.nodes if m and m.use_nodes else []):
            if n.type == "TEX_IMAGE" and n.image:
                if any(l.to_socket.name in ("Base Color", "Color", "diffuseTexture") for s in n.outputs for l in s.links) or "diffuse" in n.name.lower():
                    return n.image
                best = best or n.image
    return best


def pixels(img):
    w, h = img.size
    a = np.empty(w * h * 4, dtype=np.float32)
    img.pixels.foreach_get(a)
    return a.reshape(h, w, 4)


def pose(rig, turns):
    """Each turn: bone, world axis, degrees, about the bone's own joint, in the order given."""
    for name, axis, deg in turns:
        pb = rig.pose.bones[name]
        at = rig.matrix_world @ pb.matrix
        head = at.to_translation()
        r = Matrix.Translation(head) @ Matrix.Rotation(math.radians(deg), 4, Vector(axis)) @ Matrix.Translation(-head)
        pb.matrix = rig.matrix_world.inverted() @ r @ at
        bpy.context.view_layer.update()


def surface(objects, dg):
    """Every garment as one thing to cast rays at, in world space."""
    vs, fs = [], []
    for o in objects:
        ev = o.evaluated_get(dg)
        me = ev.to_mesh()
        n = len(vs)
        vs += [o.matrix_world @ v.co for v in me.vertices]
        fs += [[n + i for i in f.vertices] for f in me.polygons]
        ev.to_mesh_clear()
    return BVHTree.FromPolygons(vs, fs)


def bare(a, b, c, worn):
    """Which triangles of skin no garment covers: nothing just outside them, and nothing just inside that they poke through."""
    mid, nrm = (a + b + c) / 3, np.cross(b - a, c - a)
    nrm /= np.linalg.norm(nrm, axis=1, keepdims=True) + 1e-12
    out = np.ones(len(mid), dtype=bool)
    for i, (m, n) in enumerate(zip(mid, nrm)):
        m, n = Vector(m), Vector(n)
        out[i] = worn.ray_cast(m - n * 0.0005, n, 0.05)[0] is None and worn.ray_cast(m + n * 0.0005, -n, 0.02)[0] is None
    return out


def cloud(o, part, img, count, boost_above, dg, worn=None, taken=None):
    ev = o.evaluated_get(dg)
    me = ev.to_mesh()
    me.calc_loop_triangles()
    nt, mw = len(me.loop_triangles), o.matrix_world
    if not nt:
        return None, None
    co = np.empty(len(me.vertices) * 3, dtype=np.float32)
    me.vertices.foreach_get("co", co)
    no = np.empty(len(me.vertices) * 3, dtype=np.float32)
    me.vertices.foreach_get("normal", no)
    m = np.array(mw)
    co = co.reshape(-1, 3) @ m[:3, :3].T + m[:3, 3]
    no = no.reshape(-1, 3) @ np.linalg.inv(m[:3, :3])
    tv = np.empty(nt * 3, dtype=np.int32)
    me.loop_triangles.foreach_get("vertices", tv)
    tl = np.empty(nt * 3, dtype=np.int32)
    me.loop_triangles.foreach_get("loops", tl)
    tv, tl = tv.reshape(-1, 3), tl.reshape(-1, 3)
    a, b, c = co[tv[:, 0]], co[tv[:, 1]], co[tv[:, 2]]
    area = np.linalg.norm(np.cross(b - a, c - a), axis=1) / 2
    up = np.clip(((a[:, 2] + b[:, 2] + c[:, 2]) / 3 - boost_above + 0.3) / 0.3, 0, 1)
    boost = HEAD ** up
    w = area * boost
    if worn is not None:
        w = w * bare(a, b, c, worn)
    if taken:
        n, t, k, stands, dice = taken
    else:
        n = count(float(w.sum()))
        t = rng.choice(nt, n, p=w / w.sum())
        stands = (w.sum() / n / boost[t]).astype(np.float32)
        u, v = rng.random(n), rng.random(n)
        flip = u + v > 1
        u[flip], v[flip] = 1 - u[flip], 1 - v[flip]
        k = np.stack([1 - u - v, u, v], 1).astype(np.float32)
        dice = rng.random(n) * 0.6 + 0.2
    p = sum(co[tv[t, i]] * k[:, i:i + 1] for i in range(3))
    q = sum(no[tv[t, i]] * k[:, i:i + 1] for i in range(3))
    q /= np.linalg.norm(q, axis=1, keepdims=True) + 1e-9
    col, keep, at = np.full((n, 3), 0.6, dtype=np.float32), np.ones(n, dtype=bool), np.zeros((n, 2), dtype=np.float32)
    if img is not None and me.uv_layers:
        uv = np.empty(len(me.loops) * 2, dtype=np.float32)
        me.uv_layers.active.data.foreach_get("uv", uv)
        uv = uv.reshape(-1, 2)
        at = sum(uv[tl[t, i]] * k[:, i:i + 1] for i in range(3))
        px = pixels(img)
        h, wd = px.shape[:2]
        s = px[np.clip((at[:, 1] % 1 * h).astype(int), 0, h - 1), np.clip((at[:, 0] % 1 * wd).astype(int), 0, wd - 1)]
        col = s[:, :3]
        keep = s[:, 3] > dice
    ev.to_mesh_clear()
    # Blender's z is up and people face −y: ours is y up, facing us.
    xyz, nrm = p[:, [0, 2, 1]] * [1, 1, -1], q[:, [0, 2, 1]] * [1, 1, -1]
    return np.concatenate([xyz, nrm, col, np.full((n, 1), part), stands[:, None], at[:, :1]], 1).astype("<f4")[keep], (n, t, k, stands, dice)


for c in CAST:
    if ONLY and c["id"] not in ONLY:
        continue
    clear()
    base = next((x for x in CAST if x["id"] == c.get("like")), {})
    c = {**base, **c}
    HEAD = c.get("head", 7.0)
    macros = {"gender": 0.0, "age": 0.5, "muscle": 0.45, "weight": 0.45, "proportions": 0.6, "height": 0.45, "cupsize": 0.4, "firmness": 0.5,
              "race": {"asian": 0.8, "caucasian": 0.1, "african": 0.1}, **c.get("macros", {})}
    body = HumanService.create_human(macro_detail_dict=macros)
    units = os.path.join(DATA, "targets", "expression", "units", "asian")
    for name, weight in c.get("face", {}).items():
        TargetService.load_target(body, os.path.join(units, name + ".target.gz"), weight=weight, name=name)
    # The shape of this face (a MakeHuman target, "eyes/r-eye-scale-incr", and how much of it).
    for name, weight in c.get("shape", {}).items():
        TargetService.load_target(body, os.path.join(DATA, "targets", name + ".target.gz"), weight=weight, name=name.replace("/", "-"))
    bpy.context.view_layer.update()
    rig = HumanService.add_builtin_rig(body, "game_engine")
    parts = [(body, 0, bpy.data.images.load(glob.glob(os.path.join(USER, "skins", c["skin"], "*diffuse*.png"))[0]))]
    for name, sub, kind, part in [("high-poly", "eyes", "Eyes", 1), (c["brows"], "eyebrows", "Eyebrows", 2), (c["lashes"], "eyelashes", "Eyelashes", 2), (c["hair"], "hair", "Hair", 3), *[(x, "clothes", "Clothes", 4) for x in c["clothes"]]]:
        o = add(body, name, sub, kind)
        parts.append((o, part, picture(o)))
    TargetService.bake_targets(body)
    ExportService.bake_modifiers_remove_helpers(body, bake_masks=True, bake_subdiv=False, remove_helpers=True)
    for o, part, _ in parts:
        o.modifiers.new("fine", "SUBSURF").levels = 1 if part != 3 else 2
    pose(rig, c.get("pose", []))
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    neck = (rig.matrix_world @ rig.pose.bones["neck_01"].matrix).to_translation().z
    budget = c.get("points", 900000)
    total = [0.0]
    clouds = []
    worn = surface([o for o, part, _ in parts if part == 4], dg)
    old = TAKEN[c["like"]] if c.get("same") else None
    taken = []
    for at, (o, part, img) in enumerate(parts):
        # Brows, lashes and eyes are small, and they're what makes a face: they get more than their share.
        per = {0: 1.0, 1: 2.0, 2: 14.0, 3: 1.6, 4: 1.0}[part]
        got, how = cloud(o, part, img, lambda a, per=per: max(2000, min(int(a * per * budget / 1.6), budget)), neck, dg, worn if part == 0 else None, old[0][at] if old else None)
        taken.append(how)
        if got is not None:
            clouds.append(got)
            print("  ", o.name, len(got), "points", img.name if img else "no picture")
    pts = np.concatenate(clouds)
    order = old[1] if old else rng.permutation(len(pts))
    TAKEN[c["id"]] = (taken, order)
    pts = pts[order]
    pts.tofile(os.path.join(OUT, c["id"] + ".bin"))
    joints = {b.name: [round(v, 4) for v in ((lambda p: (p.x, p.z, -p.y))((rig.matrix_world @ b.matrix).to_translation()))] for b in rig.pose.bones}
    json.dump({"count": len(pts), "joints": joints}, open(os.path.join(OUT, c["id"] + ".json"), "w"))
    print("cloud", c["id"], len(pts))
