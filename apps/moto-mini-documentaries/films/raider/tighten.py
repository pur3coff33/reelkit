# After lib/cut.ts: takes the breath or stray click before a line's first word off its WAV and moves everything after it earlier, so cuts land on the words.
#   python apps/moto-mini-documentaries/films/raider/tighten.py     (run once after every cut.ts, which writes both files afresh)
import array, re, wave
N = "apps/moto-mini-documentaries/"; T = N + "films/raider/timing.gen.ts"; s = open(T, encoding="utf8").read()
if "tightened" in s: raise SystemExit("already done")
voice = [[m[1], m[2], float(m[3]), float(m[4])] for m in re.finditer(r'\{ id: "(\w+)", file: "([^"]+)", from: ([\d.]+), to: ([\d.]+) \}', s)]
lead = {}  # gsx starts with a short "At" of its own: leave it
for id, f, a, b in voice:
    w = wave.open(N + f); r = w.getframerate(); c = w.getnchannels(); p = w.getparams(); raw = w.readframes(w.getnframes()); w.close(); x = array.array("h", raw); n = r // 100 * c
    e = [max(abs(v) for v in x[i:i + n]) / 32768 for i in range(0, len(x) - n, n)]
    # the first sound that lasts: at least 5 of the next 6 hundredths over 0.1, and no silence of 0.2 s in the half second after it
    k = next(i for i in range(len(e) - 60) if e[i] > 0.05 and sum(v > 0.1 for v in e[i:i + 6]) >= 5 and max(e[i + 8:i + 14]) > 0.1); cut = max(0, k / 100 - 0.07) if id != "gsx" else 0; lead[id] = cut if cut > 0.08 else 0
    if lead[id]:
        i = int(lead[id] * r) * c; y = x[i:]; q = r // 100
        for j in range(q * c): y[j] = int(y[j] * (j // c) / q)
        o = wave.open(N + f, "wb"); o.setparams(p); o.writeframes(y.tobytes()); o.close()
off = {}; t = 0.0
for id, *_ in voice: off[id] = (t, lead[id]); t += lead[id]
print({k: round(v, 2) for k, v in lead.items() if v}, "taken off:", round(t, 2))
def line(at):  # which line a time belongs to
    return [v for v in voice if v[2] - 0.02 <= at][-1][0]
def move(at, id, floor=None): return max(at - off[id][0] - off[id][1], (floor if floor is not None else 0))
base = {v[0]: v[2] - off[v[0]][0] for v in voice}
s = re.sub(r'(\{ id: "(\w+)", file: "[^"]+", from: )([\d.]+)(, to: )([\d.]+)', lambda m: f"{m[1]}{base[m[2]]:.3f}{m[4]}{float(m[5]) - off[m[2]][0] - off[m[2]][1]:.3f}", s)
s = re.sub(r"^  (\w+): \[([^\]]+)\],", lambda m: f"  {m[1]}: [" + ", ".join(f"{(base[m[1]] + 0.05) if i == 0 else move(float(v), m[1]):.2f}" for i, v in enumerate(m[2].split(", "))) + "],", s, flags=re.M)
def cap(m): id = line(float(m[1])); return f"{{ from: {move(float(m[1]), id, base[id]):.2f}, to: {move(float(m[2]), id):.2f}"
s = re.sub(r"\{ from: ([\d.]+), to: ([\d.]+)", cap, s); S = float(re.search(r"SECONDS = ([\d.]+)", s)[1]); s = re.sub(r"SECONDS = [\d.]+", f"SECONDS = {round((S - t) * 2) / 2}", s)
open(T, "w", encoding="utf8").write(s.replace("narrator's take.", "narrator's take, then tightened by tighten.py."))
