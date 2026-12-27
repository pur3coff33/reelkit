# After voice.sh: does any line clip, start late or have times out of order?   python apps/moto-mini-documentaries/lib/voicecheck.py <film>
import re, wave, array, sys
N = "apps/moto-mini-documentaries/"; s = open(N + f"films/{sys.argv[1]}/timing.gen.ts", encoding="utf8").read(); pk = 0; bad = []
for m in re.finditer(r'id: "(\w+)", file: "([^"]+)", from: ([\d.]+), to: ([\d.]+)', s):
    w = wave.open(N + m[2]); x = array.array("h", w.readframes(w.getnframes())); r = w.getframerate(); n = r // 100; pk = max(pk, max(map(abs, x))); e = [max(map(abs, x[i:i + n])) for i in range(0, len(x) - n, n)]
    if abs(len(x) / r - (float(m[4]) - float(m[3]))) > .02: bad.append(m[1] + " length")
    k = next(i for i, v in enumerate(e) if v > .14 * max(e))
    if k > 20: bad.append(f"{m[1]} starts {k / 100} s late")
st = [float(v) for m in re.finditer(r"^  \w+: \[([^\]]+)\],", s, re.M) for v in m[1].split(", ")]
print("peak", round(pk / 32768, 2), "| problems:", bad or "none", "| phrases in order:", st == sorted(st), len(st))
