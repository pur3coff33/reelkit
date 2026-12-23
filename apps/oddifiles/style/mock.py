# Channel look mock (2026-12-11, throwaway): the same Colgante scene (Naga, 16 Sept 1972: a crowd on a hanging footbridge,
# the Virgin's barge on the river below at dusk) in three candidate looks, with the MakeHuman people from apps/ozone.
#   .state/tools/blender/blender.exe -b --python apps/oddifiles/style/mock.py -- <style> <shot> [scale%] [samples]
# style: clay | ink | shadow    shot: wide | close    → apps/oddifiles/out/style/<style>-<shot>.png
# The bridge, the barge and the bulbs are illustrative (no 1972 plans used); this only judges a look.
import math
import os
import random
import sys

import bpy
from mathutils import Vector

args = sys.argv[sys.argv.index("--") + 1:]
STYLE, SHOT = args[0], args[1]
SCALE = int(args[2]) if len(args) > 2 else 100
SAMPLES = int(args[3]) if len(args) > 3 else 64
# Motion test: a 5th argument "anim:<seconds>:<fps>" renders a slow push-in with the crowd waving, frame by frame, to
# out/style/anim/<style>-<shot>/####.png (cel: the finish applied per frame).
ANIM = tuple(float(x) for x in args[4].split(":")[1:]) if len(args) > 4 and args[4].startswith("anim") else None
COLOR = STYLE in ("color", "cel")
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
PEOPLE = os.path.join(ROOT, "apps", "ozone", "out", "people")
OUT = os.path.join(ROOT, "apps", "oddifiles", "out", "style")
os.makedirs(OUT, exist_ok=True)
random.seed(7)

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete()
scene = bpy.context.scene

# ---------- materials, per look ----------
RED = (0.62, 0.04, 0.03)


def mat(name, color, rough=0.9, emit=None, metal=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = (*emit[0], 1)
        b.inputs["Emission Strength"].default_value = emit[1]
    return m


LOOK = {
    # Everything one bone-white clay, people a cooler grey; the only colour is the channel's red, on what matters.
    "clay": dict(world=(0.78, 0.74, 0.68), wood=(0.70, 0.66, 0.60), people=(0.55, 0.55, 0.56), water=(0.30, 0.33, 0.35),
                 land=(0.62, 0.58, 0.52), accent=RED, bulb=((1.0, 0.75, 0.45), 6.0)),
    # Ink on newsprint: white models, lines and halftone added after (see finish()).
    "ink": dict(world=(0.9, 0.9, 0.9), wood=(0.85, 0.85, 0.85), people=(0.85, 0.85, 0.85), water=(0.5, 0.5, 0.5),
                land=(0.75, 0.75, 0.75), accent=(0.9, 0.05, 0.03), bulb=((1.0, 0.1, 0.05), 3.0)),
    # Shadow: every solid thing black against the dusk; only the sky, the water and the lights carry colour.
    "shadow": dict(world=(0.01, 0.01, 0.01), wood=(0.008, 0.008, 0.01), people=(0.008, 0.008, 0.01),
                   water=(0.02, 0.025, 0.03), land=(0.008, 0.008, 0.01), accent=(0.008, 0.008, 0.01),
                   bulb=((1.0, 0.7, 0.4), 12.0)),
    # Colour: muted 1972 colours, lit like clay; the base for the cel and painted finishes (looks.py).
    "color": dict(world=(0.5, 0.5, 0.5), wood=(0.22, 0.13, 0.07), people=(0.3, 0.3, 0.3), water=(0.03, 0.06, 0.065),
                  land=(0.12, 0.15, 0.08), accent=RED, bulb=((1.0, 0.75, 0.45), 6.0)),
}["color" if STYLE == "cel" else STYLE]

M_WOOD = mat("wood", LOOK["wood"])
M_STEEL = mat("steel", (0.12, 0.13, 0.14) if COLOR else LOOK["wood"], rough=0.6)
M_LAND = mat("land", LOOK["land"])
M_WATER = mat("water", LOOK["water"], rough=0.08 if STYLE != "ink" else 0.6)
M_ACCENT = mat("accent", LOOK["accent"], rough=0.7)
M_BULB = mat("bulb", (1, 1, 1), emit=LOOK["bulb"])
M_PEOPLE = mat("people", LOOK["people"], rough=0.85)


def box(name, loc, size, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot)
    o = bpy.context.object
    o.name = name
    o.scale = (size[0] / 2, size[1] / 2, size[2] / 2)
    o.data.materials.append(m)
    return o


def cyl(name, a, b, r, m, verts=8):
    a, b = Vector(a), Vector(b)
    d = b - a
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=d.length, location=(a + b) / 2)
    o = bpy.context.object
    o.name = name
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d)
    o.data.materials.append(m)
    return o


# ---------- the river, banks, the bridge ----------
DECK = 6.0            # deck height over the water (m)
HALF = 18.0           # half the span (the river: 'at least 30 meters wide', Yuboco)
W = 2.4               # deck width
bpy.ops.mesh.primitive_plane_add(size=3000, location=(0, 0, 0))
water = bpy.context.object
water.data.materials.append(M_WATER)
if STYLE not in ("ink", "cel"):
    tex = bpy.data.textures.new("ripples", "CLOUDS")
    tex.noise_scale = 0.25
    d = water.modifiers.new("ripple", "DISPLACE")
    bpy.ops.object.modifier_add(type="SUBSURF")
    water.modifiers["Subdivision"].subdivision_type = "SIMPLE"
    water.modifiers["Subdivision"].levels = 10
    water.modifiers.move(1, 0)
    d.texture, d.strength = tex, 0.08
FOLIAGE = bpy.data.textures.new("foliage", "CLOUDS")
FOLIAGE.noise_scale = 0.9
FOLIAGE.noise_depth = 3
for side in (-1, 1):
    box("bank", (side * (HALF + 400), 0, 1.0), (800, 3000, 2.4), M_LAND)
    # Trees along the banks into the distance, then low hills, so the river runs to a horizon.
    for i in range(140):
        y = random.uniform(-80, 1400)
        x = side * (HALF + 4 + random.random() * 40 + y * 0.04)
        r = random.uniform(2.5, 5)
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3 if STYLE == "cel" else 4, radius=r, location=(x, y, 2.2 + r * 1.2))
        bpy.context.object.scale = (1, 1, 0.8)
        leaf = bpy.context.object.modifiers.new("leaf", "DISPLACE")
        leaf.texture, leaf.strength = FOLIAGE, r * 0.35
        bpy.ops.object.shade_smooth()
        bpy.context.object.data.materials.append(M_LAND)
for i in range(9):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=random.uniform(150, 260), location=(random.uniform(-700, 700), random.uniform(1300, 1700), -120))
    bpy.context.object.scale = (2.2, 1, 0.55)
    bpy.context.object.data.materials.append(M_LAND)
for side in (-1, 1):
    # A low town on each bank: houses as plain blocks with pitched roofs.
    for i in range(26):
        x = side * (HALF + 6 + random.random() * 60)
        y = random.uniform(-60, 140)
        w, dpt, h = random.uniform(5, 9), random.uniform(5, 9), random.uniform(3, 7)
        box("house", (x, y, 2.2 + h / 2), (w, dpt, h), M_LAND)
        bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=max(w, dpt) * 0.75, depth=2.2, location=(x, y, 2.2 + h + 1.1),
                                        rotation=(0, 0, math.pi / 4))
        bpy.context.object.scale = (w / max(w, dpt), dpt / max(w, dpt), 1)
        bpy.context.object.data.materials.append(M_LAND)
    # Coconut palms: a trunk and a few drooping fronds.
    for i in range(10):
        x, y = side * (HALF + 3 + random.random() * 30), random.uniform(-50, 120)
        h = random.uniform(9, 14)
        top = (x + random.uniform(-1, 1), y + random.uniform(-1, 1), 2.2 + h)
        cyl("palm", (x, y, 2.2), top, 0.18, M_LAND, 6)
        for k in range(7):
            a = k / 7 * math.tau + random.random() * 0.4
            tip = (top[0] + math.cos(a) * 3.2, top[1] + math.sin(a) * 3.2, top[2] - 1.6)
            cyl("frond", top, tip, 0.12, M_LAND, 4)

# The 1972 Colgante: a Bailey bridge, "steel trusses and old timber" (Dateline Ibalon 2024; Naga tourism office: "a
# 15-year-old wooden bailey bridge"). Through-truss: the deck between two walls of 3.05 m x 1.45 m panels, festival bulbs
# strung along the top chords. Span, height and piers are unknown (illustrative here).
PANEL, PH = 3.05, 1.45
box("deck", (0, 0, DECK), (HALF * 2, W, 0.18), M_WOOD)
for i in range(int(HALF * 2 / 0.25)):
    box("plank", (-HALF + 0.125 + i * 0.25, 0, DECK + 0.1), (0.2, W, 0.03), M_WOOD)
for sx in (-1, 1):
    box("abutment", (sx * (HALF + 1.5), 0, (DECK + 2.2) / 2 - 0.1), (3.5, W + 3, DECK - 0.2), M_LAND)
for y in (-W / 2 - 0.08, W / 2 + 0.08):
    box("chord-low", (0, y, DECK + 0.05), (HALF * 2, 0.12, 0.14), M_STEEL)
    box("chord-top", (0, y, DECK + PH), (HALF * 2, 0.12, 0.14), M_STEEL)
    n = int(HALF * 2 / PANEL)
    x0 = -n * PANEL / 2
    for k in range(n + 1):
        x = x0 + k * PANEL
        box("post", (x, y, DECK + PH / 2), (0.1, 0.1, PH), M_STEEL)
        if k < n:
            mid = x + PANEL / 2
            box("post-mid", (mid, y, DECK + PH / 2), (0.07, 0.07, PH), M_STEEL)
            cyl("brace", (x, y, DECK + PH), (mid, y, DECK + 0.05), 0.035, M_STEEL, 6)
            cyl("brace", (mid, y, DECK + 0.05), (x + PANEL, y, DECK + PH), 0.035, M_STEEL, 6)
    # Festival bulbs on a wire along the top chord (the sources: decorative lights on the bridge).
    for i in range(int(HALF * 2 / 0.9)):
        x = -HALF + 0.45 + i * 0.9
        sag = 0.12 * math.sin(math.pi * ((x - x0) % PANEL) / PANEL)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.045, location=(x, y - 0.1, DECK + PH - 0.05 - sag), segments=8, ring_count=6)
        bpy.context.object.data.materials.append(M_BULB)

# ---------- the barge (the pagoda carrying the image), downstream ----------
BARGE = Vector((9.5, -6.0, 0))
box("hull", BARGE + Vector((0, 0, 0.45)), (6.5, 14, 0.9), M_WOOD)
for i, (w, h) in enumerate([(5.2, 1.4), (4.0, 1.2), (2.8, 1.1)]):
    z = 0.9 + sum(hh for _, hh in [(5.2, 1.4), (4.0, 1.2), (2.8, 1.1)][:i])
    box("tier", BARGE + Vector((0, 0, z + h / 2)), (w, w * 1.3, h), M_ACCENT if i == 2 else M_WOOD)
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=w * 0.85, depth=0.5, location=BARGE + Vector((0, 0, z + h + 0.25)),
                                    rotation=(0, 0, math.pi / 4))
    bpy.context.object.data.materials.append(M_ACCENT if STYLE != "shadow" else M_WOOD)
    for k in range(10):
        a = k / 10 * math.tau
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.06, location=BARGE + Vector((math.cos(a) * w * 0.62, math.sin(a) * w * 0.8, z + h + 0.05)),
                                             segments=8, ring_count=6)
        bpy.context.object.data.materials.append(M_BULB)
# Small boats with people around the barge.
for i in range(9):
    p = BARGE + Vector((random.uniform(-14, 14), random.uniform(-10, 16), 0))
    if (p - BARGE).length < 8:
        continue
    box("banca", p + Vector((0, 0, 0.25)), (1.0, 5.5, 0.5), M_WOOD, rot=(0, 0, random.uniform(-0.4, 0.4)))


# ---------- people ----------
KINDS = ["clubber-man", "clubber-woman", "student-woman", "older-man", "rescuer"] + ([] if STYLE in ("color", "cel") else ["bare-man"])


CLOTHES = [(0.62, 0.6, 0.52), (0.1, 0.17, 0.3), (0.17, 0.19, 0.08), (0.05, 0.16, 0.16), (0.45, 0.3, 0.07),
           (0.18, 0.11, 0.05), (0.27, 0.27, 0.27), (0.5, 0.42, 0.3)]


DRESS_RNG = random.Random(11)


def dress(name):
    n = name.lower()
    if "male1591" in n or "female1605" in n:
        return (0.32, 0.18, 0.1)                                  # skin
    if "low-poly" in n or any(h in n for h in ("short0", "bob", "ponytail", "long0", "braid")):
        return (0.02, 0.015, 0.012)                               # hair, eyes
    return DRESS_RNG.choice(CLOTHES)   # its own dice, so every look gets the same crowd


RIGS = []


def person(kind, loc, face_deg, pose="stand", scale=1.0):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(PEOPLE, kind + ".glb"))
    new = [o for o in bpy.data.objects if o not in before]
    rig = next(o for o in new if o.type == "ARMATURE")
    for o in new:
        if o.type == "MESH" and o.name.startswith("Icosphere"):
            bpy.data.objects.remove(o, do_unlink=True)
            continue
        if o.type == "MESH":
            # Every part shares the one clay material from build.py: each part gets its own copy to colour.
            for i, m in enumerate(o.data.materials):
                if m:
                    o.data.materials[i] = m.copy()
            for m in o.data.materials:
                if not m or not m.use_nodes:
                    continue
                b = next((n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
                if b is None:
                    continue
                for l in list(b.inputs["Base Color"].links):
                    m.node_tree.links.remove(l)
                b.inputs["Base Color"].default_value = (*dress(o.name), 1) if COLOR else M_PEOPLE.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value
                b.inputs["Roughness"].default_value = 0.85
    rig.location = loc
    rig.rotation_mode = "XYZ"
    rig.rotation_euler = (math.radians(90) if abs(rig.rotation_euler[0]) > 1 else 0, 0, math.radians(face_deg))
    rig.scale = (scale, scale, scale)
    rig["seed"] = random.randrange(1 << 30)
    RIGS.append((rig, pose))
    pose_rig(rig, pose)
    return rig


def aim(rig, name, d):
    """Point a bone along d (armature space: Z up, the figure faces -Y)."""
    bpy.context.view_layer.update()
    pb = rig.pose.bones[name]
    cur = (pb.tail - pb.head).normalized()
    q = cur.rotation_difference(Vector(d).normalized())
    m = pb.matrix.copy()
    loc = m.to_translation()
    r = q.to_matrix().to_4x4() @ m
    r.translation = loc
    pb.matrix = r
    bpy.context.view_layer.update()


def aim_at(rig, name, point):
    bpy.context.view_layer.update()
    pb = rig.pose.bones[name]
    aim(rig, name, Vector(point) - pb.head)


def pose_rig(rig, pose, t=0.0):
    """Pose a figure; t (seconds) moves the wavers' arms and everyone's head a little. Each figure's own dice, so a
    re-pose at a later t keeps its jitter."""
    rr = random.Random(rig["seed"])
    j = lambda: rr.uniform(-0.08, 0.08)
    ph = rr.uniform(0, math.tau)
    wav = math.sin(math.tau * 0.6 * t + ph)
    look = math.sin(0.4 * t + ph)
    if pose == "stand":
        aim(rig, "upperarm_l", (0.18 + j(), -0.02 + j(), -1))
        aim(rig, "upperarm_r", (-0.18 + j(), -0.02 + j(), -1))
        aim(rig, "lowerarm_l", (0.08, -0.25 + j(), -1))
        aim(rig, "lowerarm_r", (-0.08, -0.25 + j(), -1))
        aim(rig, "head", (0.12 * look, -0.12, 1))
    elif pose == "rail":       # forearms on the rail, leaning to look down
        aim(rig, "spine_02", (0, -0.25, 1))
        aim(rig, "upperarm_l", (0.25, -0.5, -0.8))
        aim(rig, "upperarm_r", (-0.25, -0.5, -0.8))
        aim(rig, "lowerarm_l", (-0.15, -1, 0.05))
        aim(rig, "lowerarm_r", (0.15, -1, 0.05))
        aim(rig, "head", (0.1 * look, -0.45, 1))
    elif pose == "point":
        aim(rig, "upperarm_l", (0.2, -0.02, -1))
        aim(rig, "lowerarm_l", (0.08, -0.25, -1))
        aim(rig, "upperarm_r", (-0.35 + 0.25 * wav, -1, 0.55 + 0.15 * wav))
        aim(rig, "lowerarm_r", (-0.3 + 0.45 * wav, -0.8, 0.8))
    elif pose == "recorder":   # the recorder held up to the mouth
        aim(rig, "upperarm_l", (0.2, -0.02, -1))
        aim(rig, "lowerarm_l", (0.08, -0.25, -1))
        aim(rig, "upperarm_r", (-0.25, -0.55, -0.75))
        head = rig.pose.bones["head"].head
        aim_at(rig, "lowerarm_r", head + Vector((-0.02, -0.2, -0.02)))
        aim(rig, "hand_r", (0.2, -0.2, 1))
        aim(rig, "head", (0.07 * math.sin(0.9 * t), -0.15, 1))


# The crowd on the bridge: mostly along the downstream rail, looking at the barge.
crowd_x = []
for i in range(64):
    x = -17.5 + i * 0.55 + random.uniform(-0.15, 0.15)
    if SHOT == "close" and abs(x) < 1.0:
        continue
    y = -W / 2 + 0.38 + random.uniform(-0.05, 0.12)
    person(random.choice(KINDS), (x, y, DECK + 0.09), random.uniform(-25, 25),
           random.choice(["stand", "stand", "rail", "rail", "point"]), random.uniform(0.95, 1.08))
for i in range(44):
    x = random.uniform(-17, 17)
    if SHOT == "close" and abs(x) < 0.7:
        continue
    y = random.uniform(-0.25, W / 2 - 0.3)
    person(random.choice(KINDS), (x, y, DECK + 0.09), random.uniform(-45, 45) + random.choice([0, 0, 0, 180]), random.choice(["stand", "stand", "point"]),
           random.uniform(0.95, 1.08))
# A few people in the small boats.
for o in [o for o in bpy.data.objects if o.name.startswith("banca")]:
    person(random.choice(KINDS), o.location + Vector((0, random.uniform(-1.5, 1.5), 0.45)), random.uniform(0, 360), "stand", 0.9)

# The man with the recorder (Santiago Ojeda, by the sources): at the rail, mid-span.
ojeda = person("older-man", (0.0, -W / 2 + 0.4, DECK + 0.09), 0, "recorder", 1.04)
bpy.context.view_layer.update()
hand = ojeda.matrix_world @ ojeda.pose.bones["hand_r"].head
rec = box("recorder", hand + Vector((0, -0.04, 0.04)), (0.06, 0.03, 0.105), M_ACCENT)
bpy.context.view_layer.update()
# The recorder rides the hand: its offset from the hand bone, re-applied whenever he moves (follow_hand()).
REC_OFF = (ojeda.matrix_world @ ojeda.pose.bones["hand_r"].matrix).inverted() @ rec.matrix_world


def follow_hand():
    bpy.context.view_layer.update()
    rec.matrix_world = ojeda.matrix_world @ ojeda.pose.bones["hand_r"].matrix @ REC_OFF

# ---------- light, sky, camera ----------
# The sun: (azimuth, elevation) in degrees. Clay: low from the left, the models lit from the side. Shadow: in frame,
# setting behind the bridge. Ink: high from the front left, for clear shading.
SUN = {"clay": (-100, 5), "color": (-100, 7), "cel": (-100, 7), "ink": (-130, 35), "shadow": (12, 2.0)}[STYLE]
world = bpy.data.worlds.new("w")
scene.world = world
world.use_nodes = True
wn = world.node_tree.nodes
bg = wn["Background"]
if STYLE in ("clay", "shadow", "color", "cel"):
    sky = wn.new("ShaderNodeTexSky")
    sky.sky_type = "NISHITA"
    sky.sun_elevation = math.radians(SUN[1])
    sky.sun_rotation = math.radians(SUN[0])    # 0 = +Y (upstream, behind the bridge), +90 = +X
    sky.air_density, sky.dust_density = 1.2, 3.0
    world.node_tree.links.new(sky.outputs["Color"], bg.inputs["Color"])
    bg.inputs["Strength"].default_value = {"clay": 0.35, "color": 0.4, "cel": 0.4}.get(STYLE, 0.25)
else:
    bg.inputs["Color"].default_value = (1, 1, 1, 1)
    bg.inputs["Strength"].default_value = 0.6
sun = bpy.data.lights.new("sun", "SUN")
sun.energy = {"clay": 2.2, "color": 3.0, "cel": 3.0, "ink": 4.0, "shadow": 0.0}[STYLE]
sun.angle = math.radians(2)
so = bpy.data.objects.new("sun", sun)
scene.collection.objects.link(so)
az, el = map(math.radians, SUN)
sun_dir = Vector((math.sin(az) * math.cos(el), math.cos(az) * math.cos(el), math.sin(el)))
so.rotation_euler = (-sun_dir).to_track_quat("-Z", "Y").to_euler()

cam = bpy.data.cameras.new("cam")
co = bpy.data.objects.new("cam", cam)
scene.collection.objects.link(co)
scene.camera = co
if SHOT == "wide":
    co.location = (-5.0, -22.0, 1.5)
    target = Vector((0.5, 0, DECK + 0.6))
    cam.lens = 26
    cam.dof.use_dof = STYLE == "clay"
    cam.dof.focus_distance = 22
    cam.dof.aperture_fstop = 1.2
else:
    co.location = (-1.5, -3.3, DECK + 1.95) if STYLE != "shadow" else (-1.3, -3.0, DECK + 1.05)
    target = hand + (Vector((0.45, 0, -0.1)) if STYLE != "shadow" else Vector((0.5, 0, 0.35)))
    cam.lens = 45
    cam.dof.use_dof = STYLE != "ink"
    cam.dof.focus_object = None
    cam.dof.focus_distance = (Vector(co.location) - hand).length
    cam.dof.aperture_fstop = 2.8
co.rotation_euler = (target - Vector(co.location)).to_track_quat("-Z", "Y").to_euler()
if STYLE == "cel":
    cam.dof.use_dof = False     # drawn look: all in focus; lens blur also jittered the depth the lines are read from

# No bulb right in front of the lens (they blur into big discs).
for o in [o for o in bpy.data.objects if o.type == "MESH" and o.data.materials and o.data.materials[0] == M_BULB]:
    if (o.location - Vector(co.location)).length < 3.0:
        bpy.data.objects.remove(o, do_unlink=True)

# ---------- render ----------
scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = SAMPLES
scene.cycles.use_denoising = True
scene.render.resolution_x, scene.render.resolution_y = 1920, 1080
scene.render.resolution_percentage = SCALE
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Punchy" if STYLE == "shadow" else "AgX - Medium High Contrast"
scene.view_settings.exposure = -0.8 if STYLE == "clay" else 0.0
scene.render.film_transparent = False
PASSDIR = os.path.join(OUT, "passes", f"{STYLE}-{SHOT}")
if STYLE == "cel":
    # Lines from the render's own data, not Freestyle (its strokes flickered from frame to frame, the user 2026-12-12):
    # an edge wherever the object or material changes, depth jumps, or the surface turns sharply. Same place every frame.
    k = 0
    for r, _ in RIGS:
        k += 1
        for o in r.children_recursive:
            if o.type == "MESH":
                o.pass_index = k
    for o in bpy.data.objects:
        if o.type == "MESH" and o.pass_index == 0:
            k += 1
            o.pass_index = k
    for i, m in enumerate(bpy.data.materials):
        m.pass_index = i + 1
    vl = scene.view_layers[0]
    vl.use_pass_z = vl.use_pass_normal = vl.use_pass_object_index = vl.use_pass_material_index = True
    scene.use_nodes = True
    nt = scene.node_tree
    for nd in list(nt.nodes):
        nt.nodes.remove(nd)
    rl = nt.nodes.new("CompositorNodeRLayers")
    comp = nt.nodes.new("CompositorNodeComposite")
    nt.links.new(rl.outputs["Image"], comp.inputs["Image"])
    fo = nt.nodes.new("CompositorNodeOutputFile")
    fo.base_path = PASSDIR + os.sep
    fo.format.file_format, fo.format.color_depth = "OPEN_EXR", "32"
    fo.file_slots.clear()
    for slot, out_name in (("z", "Depth"), ("nrm", "Normal"), ("ob", "IndexOB"), ("ma", "IndexMA")):
        fo.file_slots.new(slot)
        nt.links.new(rl.outputs[out_name], fo.inputs[slot])
    scene.frame_current = 1
if STYLE in ("ink", "cel"):
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = -0.35 if STYLE == "cel" else 0.0
    scene.render.use_freestyle = STYLE == "ink"
    scene.render.line_thickness_mode = "ABSOLUTE"
    scene.render.line_thickness = 1.6 * SCALE / 100
    ls = scene.view_layers[0].freestyle_settings.linesets[0]
    ls.select_by_visibility = True
    ls.select_silhouette = ls.select_border = ls.select_crease = True
    ls.linestyle.color = (0.0, 0.0, 0.0)
    if STYLE == "cel":
        ls.select_crease = False       # outlines only: crease lines scribbled over the trees
    scene.view_layers[0].freestyle_settings.crease_angle = math.radians(120)


def pass_lines(w, h):
    """Ink lines (0..1) from the depth, normal and index passes the compositor wrote for this frame."""
    import numpy as np

    def read(slot):
        path = os.path.join(PASSDIR, f"{slot}{scene.frame_current:04d}.exr")
        im = bpy.data.images.load(path, check_existing=False)
        a = np.array(im.pixels[:], dtype=np.float32).reshape(h, w, 4)
        bpy.data.images.remove(im)
        return a

    z = read("z")[:, :, 0]
    n = read("nrm")[:, :, :3]
    ob, ma = np.rint(read("ob")[:, :, 0]), np.rint(read("ma")[:, :, 0])
    e = np.zeros((h, w), bool)
    for dy, dx in ((0, 1), (1, 0)):
        sh = lambda a: np.roll(a, (-dy, -dx), (0, 1))
        zz = sh(z)
        e |= (ob != sh(ob)) | (ma != sh(ma))
        e |= np.abs(z - zz) > 0.04 * np.minimum(z, zz) + 0.03
        nn = sh(n)
        solid = ((n * n).sum(2) > 0.25) & ((nn * nn).sum(2) > 0.25)   # the sky has no normal: never a crease
        e |= solid & ((n * nn).sum(2) < 0.5)
    # Bolder near the lens (2-3 px), hairline far away, so a distant crowd doesn't fill in black; softened edges.
    near = z < 12
    thick = e | (near & (np.roll(e, 1, 0) | np.roll(e, 1, 1)))
    thick |= (z < 5) & (np.roll(thick, 1, 0) | np.roll(thick, -1, 1))
    f = thick.astype(np.float32)
    soft = (f * 4 + np.roll(f, 1, 0) + np.roll(f, -1, 0) + np.roll(f, 1, 1) + np.roll(f, -1, 1)) / 8
    return np.clip(soft * 1.6, 0, 1)


def cel_finish(src, dst):
    """The cel finish: light in four flat steps (a little blur first, so noise doesn't speckle the edges), colour
    lifted, lines and black hair solid ink, grain and a vignette."""
    import numpy as np
    im = bpy.data.images.load(src)
    w, h = im.size
    a = np.array(im.pixels[:], dtype=np.float32).reshape(h, w, 4)[:, :, :3]
    bpy.data.images.remove(im)
    v = a.max(2)
    c = np.cumsum(np.pad(v, 2, mode="edge"), 0); v2 = (c[4:] - c[:-4]) / 4
    c = np.cumsum(np.pad(v2, ((0, 0), (2, 2)), mode="edge"), 1); vs = (c[:, 4:] - c[:, :-4]) / 4
    vs = vs[:h, :w]
    steps = np.array([0.1, 0.3, 0.55, 0.85], np.float32)
    vq = steps[np.clip(np.digitize(vs, [0.16, 0.4, 0.68]), 0, 3)]
    grey = (a @ np.array([0.2126, 0.7152, 0.0722], np.float32))[:, :, None]
    out = np.clip(grey + (a - grey) * 1.1, 0, 1) * (vq / (v + 1e-4))[:, :, None]
    out[grey[:, :, 0] < 0.05] = (0.05, 0.04, 0.04)
    if STYLE == "cel":
        ink = pass_lines(w, h)[:, :, None]
        out = out * (1 - ink) + np.array([0.04, 0.03, 0.03], np.float32) * ink
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    vign = 1 - 0.22 * np.clip(np.hypot((xx - w / 2) / (w / 2), (yy - h / 2) / (h / 2)) - 0.5, 0, 1)
    out = np.clip(out * vign[:, :, None] + np.random.default_rng(int(xx[0, 1] * 0 + len(dst))).normal(0, 0.012, (h, w, 1)), 0, 1)
    img = bpy.data.images.new("cel", w, h)
    img.pixels.foreach_set(np.concatenate([out, np.ones((h, w, 1))], 2).astype(np.float32).ravel())
    img.filepath_raw, img.file_format = dst, "PNG"
    img.save()
    bpy.data.images.remove(img)


if ANIM:
    import time
    seconds, fps = ANIM
    adir = os.path.join(OUT, "anim", f"{STYLE}-{SHOT}")
    os.makedirs(adir, exist_ok=True)
    start = Vector(co.location) + (Vector((-0.9, -1.0, 0.15)) if SHOT == "close" else Vector((-3, -4, 0)))
    end = Vector(co.location)
    cam_t = co.location.copy()
    # Ripples drift: the water's texture read through an empty that moves.
    drift = bpy.data.objects.new("drift", None)
    scene.collection.objects.link(drift)
    if water.modifiers.get("ripple"):
        water.modifiers["ripple"].texture_coords, water.modifiers["ripple"].texture_coords_object = "OBJECT", drift
    moving = [(r, p) for r, p in RIGS if (r.location - end).length < 14 and (p in ("point", "recorder") or r == ojeda)]
    heads = [(r, p) for r, p in RIGS if (r.location - end).length < 9 and (r, p) not in moving]
    n = int(seconds * fps)
    first = int(args[5]) if len(args) > 5 else 0
    for f in range(first, n):
        t = f / fps
        tic = time.time()
        for r, p in moving + heads:
            for pb in r.pose.bones:
                pb.matrix_basis.identity()
            pose_rig(r, p, t)
        u = t / seconds
        e = u * u * (3 - 2 * u)
        co.location = start.lerp(end, e)
        co.rotation_euler = (target - Vector(co.location)).to_track_quat("-Z", "Y").to_euler()
        follow_hand()
        cam.dof.focus_distance = (Vector(co.location) - (ojeda.matrix_world @ ojeda.pose.bones["hand_r"].head)).length
        drift.location = (0.35 * t, 0.9 * t, 0)
        posed = time.time() - tic
        raw_f = os.path.join(adir, f"raw-{f:04d}.png")
        scene.render.filepath = raw_f
        bpy.ops.render.render(write_still=True)
        dst = os.path.join(adir, f"{f:04d}.png")
        if STYLE == "cel":
            cel_finish(raw_f, dst)
            os.remove(raw_f)
        else:
            os.replace(raw_f, dst)
        print(f"frame {f + 1}/{n} {time.time() - tic:.1f}s (posing {posed:.1f}s)", flush=True)
    sys.exit(0)

raw = os.path.join(OUT, f"{STYLE}-{SHOT}-raw.png" if STYLE in ("ink", "cel") else f"{STYLE}-{SHOT}.png")
scene.render.filepath = raw
bpy.ops.render.render(write_still=True)
if STYLE == "cel":
    cel_finish(raw, os.path.join(OUT, f"cel1-{SHOT}.png"))
print("wrote", raw)
