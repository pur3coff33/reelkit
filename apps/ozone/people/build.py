# The film's people, made with MakeHuman (MPFB in portable Blender, 2026-12-04: the user picked MakeHuman's grey
# bodies after the code-drawn mannequins looked "too ai"). Each character: MakeHuman's sliders, clothes from the
# MakeHuman asset packs (CC0, or CC-BY credited in post.md), the "game_engine" rig, exported as a .glb the
# reconstruction loads and poses (recon/people.ts). Run headless:
#   .state/tools/blender/blender.exe -b --python apps/ozone/people/build.py -- apps/ozone/out/people
# Low detail on purpose (the user, 2026-12-04: "they don't need a very high detailed look"): MakeHuman's low-poly body
# proxy (~1.6k verts) instead of the 13k base mesh, clothes decimated and their folds smoothed away, hair a soft blur.
import importlib
import json
import os
import sys

import bpy
import numpy

_mpfb = "bl_ext.user_default.mpfb.services."
HumanService = importlib.import_module(_mpfb + "humanservice").HumanService
AssetService = importlib.import_module(_mpfb + "assetservice").AssetService
ExportService = importlib.import_module(_mpfb + "exportservice").ExportService
TargetService = importlib.import_module(_mpfb + "targetservice").TargetService

HERE = os.path.dirname(os.path.abspath(__file__))
CAST = json.load(open(os.path.join(HERE, "cast.json"), encoding="utf-8"))
out = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else os.path.join(HERE, "..", "out", "people")
os.makedirs(out, exist_ok=True)
only = set(sys.argv[sys.argv.index("--") + 2:]) if "--" in sys.argv else set()


def clear():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete()
    for block in (bpy.data.meshes, bpy.data.armatures, bpy.data.materials, bpy.data.images):
        for b in list(block):
            if b.users == 0:
                block.remove(b)


# How plain: the body proxy by sex, the most vertices a garment keeps (small ones stay whole), how hard its folds are smoothed, and the
# hair texture's size (its alpha is all that is kept; small = soft clumps, not strands).
PROXY = {"male": "male1591", "female": "female1605"}
MAX_VERTS = 1200
SMOOTH = (0.6, 12)
HAIR_PX = 128
# How far each garment stands off the skin (m): the first, then more per later layer (a shirt over trousers), so skin
# left at a mask's edge doesn't poke through in blotches (mock, 2026-12-04).
LIFT = (0.007, 0.004)


def add(basemesh, name, subdir, asset_type, ext=".mhclo", material="MAKESKIN"):
    path = AssetService.find_asset_absolute_path(name + ext, asset_subdir=subdir)
    if path is None:
        raise IOError(f"no {subdir} asset {name}")
    return HumanService.add_mhclo_asset(path, basemesh, asset_type=asset_type, subdiv_levels=0, material_type=material)


def plainer(o):
    """Fewer faces and no wrinkles: decimate, then smooth, applied under the armature (weights carry through). Hems,
    collars and cuffs (the open edges) stay where MakeHuman fitted them: smoothing pulled them in and decimating moved
    them, which opened gaps at waists and necklines (mock, 2026-12-04)."""
    bpy.ops.object.select_all(action="DESELECT")
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    edge_uses = {}
    for poly in o.data.polygons:
        for k in poly.edge_keys:
            edge_uses[k] = edge_uses.get(k, 0) + 1
    rim = {v for k, n in edge_uses.items() if n == 1 for v in k}
    inner = o.vertex_groups.new(name="plain_inner")
    inner.add([v.index for v in o.data.vertices if v.index not in rim], 1.0, "REPLACE")
    mods = []
    if len(o.data.vertices) > MAX_VERTS:
        dec = o.modifiers.new("plain_dec", "DECIMATE")
        dec.ratio = MAX_VERTS / len(o.data.vertices)
        dec.vertex_group = inner.name
        mods.append(dec)
    sm = o.modifiers.new("plain_smooth", "SMOOTH")
    sm.factor, sm.iterations = SMOOTH
    sm.vertex_group = inner.name
    mods.append(sm)
    for m in mods:
        while o.modifiers[0] != m:
            bpy.ops.object.modifier_move_up(modifier=m.name)
        bpy.ops.object.modifier_apply(modifier=m.name)
    # A garment made of many small pieces (the soldier's helmet: 25k verts, nearly all on open edges) hardly shrinks
    # with its edges held: cut it down freely; nothing sits under a helmet for a gap to show.
    if len(o.data.vertices) > 2 * MAX_VERTS:
        dec = o.modifiers.new("plain_dec2", "DECIMATE")
        dec.ratio = MAX_VERTS / len(o.data.vertices)
        while o.modifiers[0] != dec:
            bpy.ops.object.modifier_move_up(modifier=dec.name)
        bpy.ops.object.modifier_apply(modifier=dec.name)
    print("  plain", o.name, len(o.data.vertices), "verts")


def lift(o, metres):
    """Push a garment out along its normals, applied under the armature."""
    bpy.ops.object.select_all(action="DESELECT")
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    d = o.modifiers.new("plain_lift", "DISPLACE")
    d.direction, d.mid_level, d.strength = "NORMAL", 0.0, metres
    while o.modifiers[0] != d:
        bpy.ops.object.modifier_move_up(modifier=d.name)
    bpy.ops.object.modifier_apply(modifier=d.name)



for c in CAST:
    if only and c["id"] not in only:
        continue
    clear()
    macros = {"gender": 0.5, "age": 0.5, "muscle": 0.5, "weight": 0.5, "proportions": 0.5, "height": 0.5, "cupsize": 0.5,
              "firmness": 0.5, "race": {"asian": 0.6, "caucasian": 0.2, "african": 0.2}}
    macros.update({k: v for k, v in c.get("macros", {}).items()})
    body = HumanService.create_human(macro_detail_dict=macros)
    rig = HumanService.add_builtin_rig(body, "game_engine")
    # The proxy goes on before the clothes, so their "hide the skin underneath" groups reach it.
    proxy = add(body, PROXY["male" if macros["gender"] >= 0.5 else "female"], "proxymeshes", "Proxymeshes",
                ext=".proxy", material="NONE")
    add(body, "low-poly", "eyes", "Eyes")
    if c.get("hair"):
        add(body, c["hair"], "hair", "Hair")
    clothes = [add(body, item, "clothes", "Clothes") for item in c.get("clothes", [])]
    # One plain mesh per piece: the sliders (shape keys) baked into the body first, or the .glb would carry the default
    # human under clothes fitted to this one; then the masks that hide skin under clothes (a garment coarser than the
    # body lets it poke through otherwise), helpers gone.
    TargetService.bake_targets(body)
    ExportService.bake_modifiers_remove_helpers(body, bake_masks=True, bake_subdiv=False, remove_helpers=True)
    # The proxy is the body now: the 13k base mesh goes.
    bpy.data.objects.remove(body, do_unlink=True)
    for i, o in enumerate(clothes):
        plainer(o)
        o.vertex_groups.remove(o.vertex_groups["plain_inner"])
        lift(o, LIFT[0] + LIFT[1] * i)
    for o in [proxy, *rig.children_recursive]:
        if o.type == "MESH" and o.data.shape_keys:
            raise RuntimeError(f"{c['id']}: {o.name} still has shape keys")
    # Everyone is drawn in one clay material, so textures go, except the hair's: its alpha is what makes the strands
    # read as hair (kept small).
    clay = bpy.data.materials.new("clay")
    bpy.ops.object.select_all(action="DESELECT")
    rig.select_set(True)
    for o in rig.children_recursive:
        o.select_set(True)
        if o.type != "MESH":
            continue
        is_hair = bool(c.get("hair")) and c["hair"] in o.name.lower()
        if is_hair:
            for m in o.data.materials:
                for n in (m.node_tree.nodes if m and m.use_nodes else []):
                    if n.type == "TEX_IMAGE" and n.image:
                        if n.image.size[0] > HAIR_PX:
                            n.image.scale(HAIR_PX, HAIR_PX)
                        # Clay-grey strands: keep only the alpha, so hair reads as the same clay, not a dark patch.
                        px = numpy.empty(len(n.image.pixels), dtype=numpy.float32)
                        n.image.pixels.foreach_get(px)
                        px.reshape(-1, 4)[:, :3] = 0.8
                        n.image.pixels.foreach_set(px)
                        n.image.update()
        else:
            o.data.materials.clear()
            o.data.materials.append(clay)
        print("  part", o.name, len(o.data.vertices), "verts", "(hair)" if is_hair else "")
    bpy.context.view_layer.objects.active = rig
    path = os.path.join(out, c["id"] + ".glb")
    bpy.ops.export_scene.gltf(filepath=path, use_selection=True, export_format="GLB", export_yup=True, export_apply=False,
                              export_skins=True, export_morph=False, export_animations=False, export_materials="EXPORT")
    print("built", c["id"], path, os.path.getsize(path) // 1024, "KB")

