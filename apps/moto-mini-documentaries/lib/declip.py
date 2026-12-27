# Repairs flattened peaks in a finished film's voice lines from the narrator's own recording, without moving anything in time.
#   python apps/moto-mini-documentaries/lib/declip.py <film>       originals stay in voice/clipped/. New films don't need it (tighten.py).
import os, re, shutil, subprocess, sys, wave
import numpy as np
N = "apps/moto-mini-documentaries/"; F = sys.argv[1]; V = N + f"out/{F}/voice/"; K = V + "clipped/"; FF = os.path.abspath("node_modules/ffmpeg-static/ffmpeg.exe"); os.makedirs(K, exist_ok=True)
s = open(N + f"films/{F}/timing.gen.ts", encoding="utf8").read(); ids = re.findall(r'id: "(\w+)", file:', s); G = 10 ** (-5 / 20); fixed = missed = 0
def read(f): w = wave.open(f); a = np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(np.float64) / 32768; p = w.getparams(); w.close(); return a, p
for id in ids:
    if not os.path.exists(K + id + ".wav"): shutil.copy2(V + id + ".wav", K + id + ".wav")
    x, par = read(K + id + ".wav")
    r = subprocess.run([FF, "-loglevel", "error", "-i", V + id + "-raw.wav", "-af", "highpass=f=80,acompressor=threshold=-22dB:ratio=2:attack=15:release=140:makeup=3", "-ar", "48000", "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout
    p = np.frombuffer(r, "<f4").astype(np.float64); y = x.copy(); hot = np.flatnonzero(np.abs(x) >= 0.9995); i = 0
    while i < len(hot):
        j = i
        while j + 1 < len(hot) and hot[j + 1] - hot[j] < 400: j += 1
        a, b = hot[i], hot[j] + 1; lo, hi = max(0, a - 1500), min(len(x), b + 1500); q = x[lo:hi]; n = 1 << int(np.ceil(np.log2(len(p) + len(q))))
        c = np.fft.irfft(np.fft.rfft(p, n) * np.conj(np.fft.rfft(q, n)), n)[: max(1, len(p) - len(q) + 1)]; o = int(np.argmax(c)); m = p[o:o + len(q)]; ok = np.abs(q) < 0.98
        k = float(np.dot(m[ok], q[ok]) / max(1e-9, np.dot(m[ok], m[ok]))); err = np.sqrt(np.mean((m[ok] * k - q[ok]) ** 2)) / np.sqrt(np.mean(q[ok] ** 2))
        if err < 0.05: t = np.abs(q) >= 0.98; y[lo:hi][t] = m[t] * k; fixed += 1
        else: missed += 1
        i = j + 1
    y *= G; w = wave.open(V + id + ".wav", "wb"); w.setparams(par); w.writeframes((np.clip(y, -1, 1) * 32767).round().astype("<i2").tobytes()); w.close(); top = np.abs(y).max()
    if top > 0.999: print(id, "still over", round(top, 2))
print(F, "clusters repaired", fixed, "left", missed)
