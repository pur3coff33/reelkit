# The ink look's finish (mock, throwaway): the line render (ink-<shot>-raw.png) printed on newsprint. Shading in three
# steps of halftone dots on a 45° screen, the lines solid ink, the red kept as a flat spot colour, paper tooth.
#   .state/tools/blender/blender.exe -b --python apps/oddifiles/style/ink.py -- <shot>
import os
import sys

import bpy
import numpy as np

SHOT = sys.argv[sys.argv.index("--") + 1]
OUT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "out", "style"))
src = bpy.data.images.load(os.path.join(OUT, f"ink-{SHOT}-raw.png"))
w, h = src.size
a = np.array(src.pixels[:], dtype=np.float32).reshape(h, w, 4)[:, :, :3]
k = w / 1920                               # the screen and the lines scale with the frame

lum = a @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
red = (a[:, :, 0] - np.maximum(a[:, :, 1], a[:, :, 2])) > 0.25
ink_line = lum < 0.3

# Three tones: paper, a light screen, a heavy screen (posterised so it reads drawn, not rendered).
dark = np.clip(1 - lum, 0, 1)
tone = np.where(dark < 0.18, 0.0, np.where(dark < 0.42, 0.28, 0.62))

# 45° dot screen: a dot's radius grows with the tone so its area covers that fraction of the cell.
cell = 7.0 * k
yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
u = (xx + yy) / np.sqrt(2) / cell
v = (xx - yy) / np.sqrt(2) / cell
du, dv = u - np.round(u), v - np.round(v)
dist = np.sqrt(du * du + dv * dv)
radius = np.sqrt(tone / np.pi)
dots = dist < radius

PAPER = np.array([0.93, 0.90, 0.82], dtype=np.float32)
INK = np.array([0.10, 0.09, 0.09], dtype=np.float32)
SPOT = np.array([0.72, 0.10, 0.07], dtype=np.float32)
rng = np.random.default_rng(3)
tooth = rng.normal(0, 0.018, (h, w)).astype(np.float32)[:, :, None]

out = np.broadcast_to(PAPER, (h, w, 3)).copy()
out[dots] = INK
out[red] = SPOT * np.where(dots[red, None], 0.55, 1.0)  # shade inside the red is printed over it
out[ink_line] = INK
out = np.clip(out + tooth, 0, 1)
# A soft vignette, as on a scanned print.
r = np.hypot((xx - w / 2) / (w / 2), (yy - h / 2) / (h / 2))
out *= (1 - 0.18 * np.clip(r - 0.55, 0, 1))[:, :, None]

img = bpy.data.images.new("ink", w, h)
img.pixels.foreach_set(np.concatenate([out, np.ones((h, w, 1), np.float32)], 2).ravel())
img.filepath_raw = os.path.join(OUT, f"ink-{SHOT}.png")
img.file_format = "PNG"
img.save()
print("wrote", img.filepath_raw)
