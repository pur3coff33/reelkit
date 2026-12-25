# Cuts out/voice/full-raw.wav into lines on the recognizer's word times (out/voice/w0..2.json), polishes them lightly, and writes
# layout.gen.ts (when each line plays) and captions.ts (phrases: | splits, *yellow*).   python -X utf8 apps/moto-cool/cut.py
import array, json, os, re, subprocess
A = "apps/moto-cool/"; O = A + "out/voice/"; FF = os.path.abspath("node_modules/ffmpeg-static/ffmpeg.exe")
W = [w for i in range(3) for w in json.load(open(f"{O}w{i}.json", encoding="utf8"))]
# id, words the recognizer heard in it, silence after it (room for the gags), caption
L = [
 ("hook", 13, .3, "Ang *apoy* sa loob ng makina mo,|halos *doble* ng init ng *lava!*"),
 ("melt", 7, 1.2, "E bakit hindi *natutunaw*|ang motor mo?"),
 ("who", 13, .35, "Kasi may *nagpapalamig* diyan.|*Hangin,*|*langis,*|o *coolant.*|Depende kung anong motor mo."),
 ("air", 27, .35, "Una, *air-cooled.*|Tulad ng *TMX,*|at *Gixxer 155.*|'Yung mga *palikpik*|sa makina?|Hindi lang 'yan *pamporma.*|Diyan dumadaan ang *hangin,*|para tangayin ang init."),
 ("traffic", 9, 1.0, "Pero sa *traffic,*|walang hangin.|Kaya pareho kayong *naluluto.*"),
 ("fan", 20, .75, "E ang *Mio,*|nakatago ang makina|sa loob ng *kaha.*|Kaya may sarili siyang *bentilador,*|na pinapaikot mismo|ng makina."),
 ("oil", 23, .35, "Pangalawa, *oil-cooled.*|*Gixxer 250.*|Dito, 'yung *langis,*|hindi lang pampadulas.|Siya rin ang *bumubuhat* ng init,|papunta sa *oil cooler* sa harap."),
 ("bros", 8, .45, "Oo, parehong *Gixxer.*|*Magkapatid,*|pero magkaiba ng *pampalamig.*"),
 ("liquid", 18, .35, "Pangatlo, *liquid-cooled.*|*Sniper,* at *Aerox.*|May *coolant* na umiikot|sa paligid ng makina,|tapos nagpapalamig|sa *radiator.*"),
 ("tap", 18, .4, "Pero huwag *tubig gripo,* ha?|*Kakalawangin* 'yan.|*Coolant* ang ilagay mo.|Mas mataas pa ang init|bago *kumulo.*"),
 ("cap", 9, 1.6, "At *huwag na huwag* mong bubuksan|ang radiator|habang *mainit!*"),
 ("fly", 3, 1.0, "Ayan. *Lumipad* tuloy."),
 ("best", 15, .5, "E alin ang *pinakamagaling?*|*Air,* pinakasimple at mura.|*Liquid,* pinakamalakas|magpalamig.|*Oil,* nasa gitna."),
 ("care", 19, .95, "Pero kahit alin pa 'yan,|*i-check* mo lagi|ang *langis* at *coolant.*|Kung hindi, puwede ka nang|magprito ng *itlog* diyan."),
 ("egg", 5, 2.3, "Uy! Huwag sa *harap niya!*"),
]
print(sum(l[1] for l in L), len(W))
i = 0; G = []
for id, n, _, _ in L: G.append(W[i:i + n]); i += n; print(f"{id:8}", G[-1][0][0], "…", G[-1][-1][0])
assert i == len(W), (i, len(W))
raw = subprocess.run([FF, "-loglevel", "error", "-i", O + "full-raw.wav", "-ac", "1", "-ar", "48000", "-f", "s16le", "-"], capture_output=True).stdout
x = array.array("h"); x.frombytes(raw); R = 48000; hop = R // 100
env = [max(abs(v) for v in x[k:k + hop]) for k in range(0, len(x) - hop, hop)]
def edge(t0, t1):  # the quietest 60 ms between two words
    a, b = int(t0 * 100), max(int(t0 * 100) + 7, int(t1 * 100)); return min(range(a, b - 5), key=lambda k: sum(env[k:k + 6])) / 100 + .03
cut = [max(0, G[0][0][1] - .5)] + [edge(G[k][-1][2] - .1, G[k + 1][0][1] + .12) for k in range(len(G) - 1)] + [len(x) / R]
norm = lambda s: re.sub(r"[^a-z]", "", re.sub(r"\d+", lambda m: {"155": "onefiftyfive", "250": "twofifty"}[m[0]], s.lower()))
cur = .25; T = []; C = []
for k, (id, n, gap, cap) in enumerate(L):
    a, b = int(cut[k] * 100), int(cut[k + 1] * 100); loud = [j for j in range(a, min(b, len(env))) if env[j] > 420]
    a, b = max(a, loud[0] - 6) / 100, min(b, loud[-1] + 14) / 100
    subprocess.run([FF, "-y", "-loglevel", "error", "-ss", f"{a:.3f}", "-to", f"{b:.3f}", "-i", O + "full-raw.wav", "-af", f"highpass=f=80,acompressor=threshold=-22dB:ratio=2:attack=15:release=140:makeup=3,afade=t=in:d=0.01,areverse,afade=t=in:d=0.03,areverse", "-ar", "48000", "-ac", "1", f"{O}{id}.wav"], check=True)
    words = [(w, round(cur + s - a, 2), round(cur + e - a, 2)) for w, s, e in G[k]]
    T.append(dict(id=id, file=f"out/voice/{id}.wav", voiceAt=round(cur, 3), voiceDur=round(b - a, 3)))
    # captions: each phrase starts at the word nearest its share of the letters
    tot = sum(len(norm(w)) or 2 for w, _, _ in words); m = 0; st = []
    for w, s, e in words: st.append((m / tot, s)); m += len(norm(w)) or 2
    ph = cap.split("|"); q = [len(norm(p)) for p in ph]; m = 0; at = []
    for l in q: at.append(min(st, key=lambda p: abs(p[0] - m / sum(q)))[1]); m += l
    for j, p in enumerate(ph): C.append((round(cur if j == 0 else at[j] - .04, 2), round(at[j + 1] - .04 if j + 1 < len(ph) else cur + b - a + .12, 2), p))
    cur += b - a + gap
S = round(cur * 2 + .49) / 2
j = lambda o: json.dumps(o, ensure_ascii=False)
open(A + "layout.gen.ts", "w", encoding="utf8").write("// Written by cut.py from the narrator's take.\nexport const SECONDS = %s;\nexport const VOICE_TRACKS = [\n%s] as const;\n" % (S, "".join(f"  {j(t)},\n" for t in T)))
open(A + "captions.ts", "w", encoding="utf8").write("// Written by cut.py from the narrator's own timing.\nexport const CAPTIONS: { from: number; to: number; text: string }[] = [\n" + "".join(f"  {{ from: {a}, to: {b}, text: {j(p)} }},\n" for a, b, p in C) + "];\n")
print("seconds", S)
for c in C: print(*c)
