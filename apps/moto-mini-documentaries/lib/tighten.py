# After lib/cut.ts: takes breaths and lip clicks off both ends of a line, shortens only dead air inside one (over 0.9 s; the narrator's own pauses stay),
# sets one level for all lines so nothing clips, then moves every time after it, so the cuts land on the words.
#   python apps/moto-mini-documentaries/lib/tighten.py <film>     (voice.sh runs it once after every cut.ts, which writes both files afresh)
import array, math, os, re, subprocess, sys, wave
F = sys.argv[1]
N = "apps/moto-mini-documentaries/"; T = N + f"films/{F}/timing.gen.ts"; s = open(T, encoding="utf8").read(); CAP = 0.9
if "tightened" in s: raise SystemExit("already done")
gaps = [float(m) for m in re.findall(r"gap: ([\d.]+)", open(N + f"films/{F}/script.ts", encoding="utf8").read())]
voice = [(m[1], m[2], float(m[3]), float(m[4])) for m in re.finditer(r'\{ id: "(\w+)", file: "([^"]+)", from: ([\d.]+), to: ([\d.]+) \}', s)]
new, cuts, cur = {}, {}, voice[0][2]
def peak(f): w = wave.open(f); v = max(map(abs, array.array("h", w.readframes(w.getnframes())))) / 32768; w.close(); return v
def polish(f, db): subprocess.run([os.path.abspath("node_modules/ffmpeg-static/ffmpeg.exe"), "-y", "-loglevel", "error", "-i", N + f.replace(".wav", "-raw.wav"), "-af", f"highpass=f=80,acompressor=threshold=-22dB:ratio=2:attack=15:release=140:makeup=3,volume={db:.2f}dB,afade=t=in:d=0.01,areverse,afade=t=in:d=0.03,areverse", "-ar", "48000", "-ac", "1", N + f], check=True)
# cut.ts's own polish again: at its level the loudest syllables clip. Quietly first, then all lines up by the same amount, to -1 dB at the loudest.
for v in voice: polish(v[1], -12)
GAIN = -12 + 20 * math.log10(0.89 / max(peak(N + v[1]) for v in voice))
for (id, f, a, b), gap in zip(voice, gaps):
    polish(f, GAIN)
    w = wave.open(N + f); r = w.getframerate(); p = w.getparams(); x = array.array("h", w.readframes(w.getnframes())); w.close(); n = r // 100; assert p.nchannels == 1
    e = [max(abs(v) for v in x[i:i + n]) / 32768 for i in range(0, len(x) - n, n)]; top = max(e); q = 0.035 * top; loud = 0.14 * top; runs = []; k = 0
    while k < len(e):  # stretches of sound at most 0.14 s apart
        if e[k] < q: k += 1; continue
        j = last = k
        while j < len(e) and j - last < 14: last = j if e[j] >= q else last; j += 1
        if sum(v > loud for v in e[k:last + 1]) >= 5: runs.append([k / 100, (last + 1) / 100])  # the rest are breaths and clicks of the lips
        k = last + 1
    drop = []
    if runs[0][0] > 0.1: drop.append((0.0, runs[0][0] - 0.06))
    for u, v in zip(runs, runs[1:]):
        if v[0] - u[1] > CAP: drop.append((u[1] + 0.2, v[0] - (CAP - 0.2)))
    if len(e) / 100 - runs[-1][1] > 0.22: drop.append((runs[-1][1] + 0.16, len(x) / r))
    y = array.array("h"); at = 0
    for c, d in drop + [(len(x) / r, 0)]:
        part = x[int(at * r):int(c * r)]; m = min(r // 100, len(part) // 2)
        for i in range(m): part[i] = int(part[i] * i / m); part[-1 - i] = int(part[-1 - i] * i / m)
        y.extend(part); at = d
    o = wave.open(N + f, "wb"); o.setparams(p); o.writeframes(y.tobytes()); o.close(); new[id] = (cur, cur + len(y) / r); cuts[id] = (a, drop); cur += len(y) / r + gap
def move(t, id):
    a, drop = cuts[id]; u = t - a; return new[id][0] + u - sum(min(max(u - c, 0), d - c) for c, d in drop)
line = lambda t: [v[0] for v in voice if v[2] - 0.02 <= t][-1]
s = re.sub(r'(\{ id: "(\w+)", file: "[^"]+", from: )[\d.]+(, to: )[\d.]+', lambda m: f"{m[1]}{new[m[2]][0]:.3f}{m[3]}{new[m[2]][1]:.3f}", s)
s = re.sub(r"^  (\w+): \[([^\]]+)\],", lambda m: f"  {m[1]}: [" + ", ".join(f"{(new[m[1]][0] + 0.05) if i == 0 else move(float(v), m[1]):.2f}" for i, v in enumerate(m[2].split(", "))) + "],", s, flags=re.M)
def cap(m): id = line(float(m[1])); return f"{{ from: {move(float(m[1]), id):.2f}, to: {move(float(m[2]), id):.2f}"
s = re.sub(r"\{ from: ([\d.]+), to: ([\d.]+)", cap, s); S = round(cur * 2) / 2 + 0.5; s = re.sub(r"SECONDS = [\d.]+", f"SECONDS = {S:g}", s)
open(T, "w", encoding="utf8").write(s.replace("narrator's take.", "narrator's take, then tightened by tighten.py.")); print("seconds", S)
