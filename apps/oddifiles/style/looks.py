# More finishes for the channel-look mock (throwaway), made from the base renders of mock.py (same scene and camera, so
# they line up): ink-<shot>-raw (white models + lines), clay-<shot>, color-<shot>.
#   .state/tools/blender/blender.exe -b --python apps/oddifiles/style/looks.py -- <shot>
# → cel, painted, woodcut, charcoal, blueprint, duotone (-<shot>.png).
import os
import sys

import bpy
import numpy as np

SHOT = sys.argv[sys.argv.index("--") + 1]
OUT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "out", "style"))
rng = np.random.default_rng(5)


def load(name):
    im = bpy.data.images.load(os.path.join(OUT, name))
    w, h = im.size
    return np.array(im.pixels[:], dtype=np.float32).reshape(h, w, 4)[:, :, :3]


def save(a, name):
    h, w = a.shape[:2]
    im = bpy.data.images.new(name, w, h)
    im.pixels.foreach_set(np.concatenate([np.clip(a, 0, 1), np.ones((h, w, 1))], 2).astype(np.float32).ravel())
    im.filepath_raw = os.path.join(OUT, f"{name}-{SHOT}.png")
    im.file_format = "PNG"
    im.save()
    print("wrote", im.filepath_raw)


def blur(a, r):
    """Box blur of radius r (twice, so it's soft), on 2D or 3D arrays."""
    r = max(1, int(r))
    for _ in range(2):
        for ax in (0, 1):
            c = np.cumsum(np.pad(a, [(r + 1, r) if i == ax else (0, 0) for i in range(a.ndim)], mode="edge"), axis=ax)
            hi = np.take(c, range(2 * r + 1, c.shape[ax]), axis=ax)
            lo = np.take(c, range(0, c.shape[ax] - 2 * r - 1), axis=ax)
            a = (hi - lo) / (2 * r + 1)
    return a


def lum(a):
    return a @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)


def noise(h, w, scale, k=1.0):
    """Smooth noise of about `scale` px."""
    return blur(rng.normal(0, 1, (h, w)).astype(np.float32), scale * k) * np.sqrt(scale * k) * 1.5


raw, clay, color = load(f"ink-{SHOT}-raw.png"), load(f"clay-{SHOT}.png"), load(f"color-{SHOT}.png")
h, w = raw.shape[:2]
k = w / 1920
yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
L = lum(raw)
lines = L < 0.3
red = (raw[:, :, 0] - np.maximum(raw[:, :, 1], raw[:, :, 2])) > 0.25
shade = np.clip((0.92 - L) / 0.6, 0, 1)          # 0 lit … 1 deep shadow, from the white-model render
shade[lines] = 0
vign = (1 - 0.22 * np.clip(np.hypot((xx - w / 2) / (w / 2), (yy - h / 2) / (h / 2)) - 0.5, 0, 1))[:, :, None]

# ---- cel: the colour render in four flat steps of light, ink lines on top (rotoscoped graphic novel, in colour)
v = color.max(2, keepdims=True) + 1e-4
steps = np.array([0.1, 0.3, 0.55, 0.85], np.float32)
vq = steps[np.clip(np.digitize(v[:, :, 0], [0.16, 0.4, 0.68]), 0, 3)][:, :, None]
grey = lum(color)[:, :, None]
cel = np.clip(grey + (color - grey) * 1.25, 0, 1) * (vq / v)
cel[lines] = (0.05, 0.04, 0.04)
save(cel * vign + rng.normal(0, 0.012, (h, w, 1)), "cel")

# ---- painted: Kuwahara (each pixel takes the calmest of its four quarters' means) on the colour render, canvas tooth
r = int(6 * k)
m, s2 = blur(color, r // 2), blur(color * color, r // 2)
var = (s2 - m * m).sum(2)
off = r // 2 + 1
best, out = np.full((h, w), np.inf, np.float32), np.zeros_like(color)
for dy in (-off, off):
    for dx in (-off, off):
        vv = np.roll(var, (dy, dx), (0, 1))
        mm = np.roll(m, (dy, dx), (0, 1))
        take = vv < best
        best[take], out[take] = vv[take], mm[take]
canvas = noise(h, w, 1.2) * 0.02 + np.sin((xx * 0.7 + yy * 0.2) * 1.9) * 0.012
save(out * vign + canvas[:, :, None], "painted")

# ---- woodcut: black ink on warm paper; mid tones as carved lines that wobble, darks solid, lines bold
paper = np.array([0.92, 0.87, 0.76], np.float32)
period = 7 * k
wob = noise(h, w, 40 * k) * 6 * k
band = (np.sin(2 * np.pi * (yy + wob) / period) * 0.5 + 0.5)
ink = ((band < shade * 1.15) & (shade > 0.28)) | (shade > 0.78) | (blur(lines.astype(np.float32), 1.2 * k) > 0.2)
ink &= noise(h, w, 2) > -1.6                       # the block doesn't take ink everywhere
wc = np.broadcast_to(paper, (h, w, 3)).copy()
wc[ink] = (0.08, 0.07, 0.06)
wc[red & ~lines] = (0.66, 0.12, 0.08)
save(wc * vign + noise(h, w, 1.5)[:, :, None] * 0.02, "woodcut")

# ---- charcoal: courtroom-sketch pencil on grey paper; soft smudged lines, diagonal hatching, cross-hatch in the dark
g = np.full((h, w), 0.88, np.float32) + noise(h, w, 1.0) * 0.03 + noise(h, w, 30 * k) * 0.03
jit = noise(h, w, 6 * k) * 1.5 * k
d1 = (np.sin(2 * np.pi * (xx + yy + jit) / (6 * k)) > 1 - 1.6 * shade).astype(np.float32)
d2 = (np.sin(2 * np.pi * (xx - yy + jit) / (6 * k)) > 1 - 1.6 * np.clip(shade - 0.45, 0, 1) * 2).astype(np.float32)
hatch = np.clip(d1 + d2, 0, 1) * (0.35 + 0.25 * noise(h, w, 3 * k))
smudge = blur(shade, 8 * k) * 0.18
stroke = np.clip(blur(lines.astype(np.float32), 1.0 * k) * 1.6, 0, 1) * 0.75
dark = np.clip(hatch + smudge + stroke, 0, 0.82)
ch = (g * (1 - dark))[:, :, None] * np.array([1.0, 0.99, 0.96], np.float32)
ch[red & ~lines] = ch[red & ~lines] * np.array([1.0, 0.35, 0.3], np.float32)
save(ch * vign, "charcoal")

# ---- blueprint: white line work on Prussian blue, a faint grid; for "how it failed" scenes
bg = np.array([0.04, 0.13, 0.3], np.float32)
bp = np.broadcast_to(bg, (h, w, 3)).copy() + noise(h, w, 20 * k)[:, :, None] * 0.015
grid = ((xx % (48 * k)) < 1.2 * k) | ((yy % (48 * k)) < 1.2 * k)
bp[grid] += 0.06
hatchb = (np.sin(2 * np.pi * (xx + yy) / (7 * k)) > 1 - 0.9 * shade) & (shade > 0.35)
bp[hatchb] = bp[hatchb] * 0.5 + np.array([0.75, 0.85, 0.95], np.float32) * 0.25
bp[blur(lines.astype(np.float32), 0.8 * k) > 0.25] = (0.86, 0.92, 0.98)
bp[red & ~lines] = (0.95, 0.55, 0.2)
save(bp * vign, "blueprint")

# ---- duotone: the clay render printed in two inks, navy and cream, with the red a third plate slightly off register
lc = np.clip((lum(clay) - 0.08) / 0.8, 0, 1)[:, :, None] ** 0.9
navy, cream = np.array([0.07, 0.09, 0.17], np.float32), np.array([0.95, 0.89, 0.76], np.float32)
dt = navy + (cream - navy) * lc
cred = (clay[:, :, 0] - np.maximum(clay[:, :, 1], clay[:, :, 2])) > 0.2
cred = np.roll(cred, (int(3 * k), int(-3 * k)), (0, 1))
dt[cred] = dt[cred] * 0.35 + np.array([0.72, 0.12, 0.08], np.float32) * 0.65
save(dt * vign + rng.normal(0, 0.03, (h, w, 1)) * (1 - lc * 0.5), "duotone")
