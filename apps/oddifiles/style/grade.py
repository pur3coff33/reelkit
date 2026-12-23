# Colour options for the cel look (mock, throwaway): one finished cel frame graded seven ways.
#   .state/tools/blender/blender.exe -b --python apps/oddifiles/style/grade.py -- <frame.png>
# → out/style/grades/<name>.png. The collapse was in the afternoon (~3–4:30 PM by the accounts), so "clear afternoon"
# is the truest light; the others are moods.
import os
import sys

import bpy
import numpy as np

SRC = sys.argv[sys.argv.index("--") + 1]
OUT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "out", "style", "grades"))
os.makedirs(OUT, exist_ok=True)
im = bpy.data.images.load(SRC)
w, h = im.size
a = np.array(im.pixels[:], dtype=np.float32).reshape(h, w, 4)[:, :, :3]
Y = (a @ np.array([0.2126, 0.7152, 0.0722], np.float32))[:, :, None]
ink = Y < 0.07                                          # the lines and black hair stay ink in every grade
red = ((a[:, :, 0] > 0.55) & (a[:, :, 1] < 0.22) & (a[:, :, 2] < 0.2))[:, :, None]   # the channel red only, not skin


def sat(x, s):
    g = (x @ np.array([0.2126, 0.7152, 0.0722], np.float32))[:, :, None]
    return g + (x - g) * s


def save(x, name):
    x = np.where(ink, a, np.clip(x, 0, 1))
    img = bpy.data.images.new(name, w, h)
    img.pixels.foreach_set(np.concatenate([x, np.ones((h, w, 1))], 2).astype(np.float32).ravel())
    img.filepath_raw, img.file_format = os.path.join(OUT, name + ".png"), "PNG"
    img.save()
    print("wrote", img.filepath_raw)


def split(x, shadow, highlight, amount=1.0):
    """Tint the shadows one way and the highlights another."""
    t = np.clip(Y, 0, 1)
    tint = np.array(shadow, np.float32) * (1 - t) + np.array(highlight, np.float32) * t
    return x + (tint - 0.5) * 0.35 * amount


save(a, "1-golden")                                     # as rendered: low sun, warm
# Clear afternoon: the yellow cast taken out (white balance on the highlights), a touch of warmth back.
hi = a[(Y[:, :, 0] > 0.6)].mean(0)
wb = a * (0.5 + 0.5 * hi.mean() / hi) * np.array([1.02, 1.0, 0.98], np.float32)   # halfway: neutral, not cold
save(sat(wb, 1.05), "2-afternoon")
# Faded 1972 print: blacks lifted to warm brown, highlights to cream, colour drained a little, magenta-teal drift.
f = sat(wb, 0.72)
f = np.array([0.13, 0.1, 0.09], np.float32) + f * (np.array([0.93, 0.88, 0.76], np.float32) - [0.13, 0.1, 0.09])
save(split(f, (0.45, 0.52, 0.55), (0.56, 0.5, 0.46)), "3-faded-print")
# Teal and orange: shadows to teal, light to orange (the film-poster grade).
save(split(sat(wb, 1.1), (0.3, 0.55, 0.6), (0.68, 0.52, 0.38), 1.3), "4-teal-orange")
# Monsoon: overcast grey-green, low contrast (the swollen river, the June typhoon).
m = sat(wb, 0.45) * np.array([0.92, 0.98, 0.95], np.float32)
save(0.18 + m * 0.7, "5-monsoon")
# Limited inks: every colour snapped to one of seven printing inks (a risograph poster); red only where red was.
inks = np.array([[0.1, 0.09, 0.09], [0.93, 0.89, 0.78], [0.13, 0.42, 0.45], [0.86, 0.63, 0.22], [0.72, 0.5, 0.38],
                 [0.24, 0.32, 0.5], [0.5, 0.45, 0.36]], np.float32)
d = ((wb[:, :, None, :] - inks[None, None]) ** 2).sum(3)
r = inks[d.argmin(2)]
save(np.where(red, np.array([0.75, 0.13, 0.09], np.float32), r), "6-limited-inks")
# Mono and red: warm greys, and the channel red is the only colour in the frame.
g = Y * np.array([1.0, 0.97, 0.92], np.float32)
save(np.where(red, np.array([0.8, 0.1, 0.07], np.float32), 0.06 + g * 0.95), "7-mono-red")
