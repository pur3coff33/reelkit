# Cuts out/voice/full-raw.wav into lines on the recognizer's word times (out/voice/w0..2.json), polishes them lightly, and writes
# layout.gen.ts (when each line plays) and captions.ts (phrases: | splits, *yellow*).   python -X utf8 apps/moto-gas/cut.py
import array, json, os, re, subprocess
A = "apps/moto-gas/"; O = A + "out/voice/"; FF = os.path.abspath("node_modules/ffmpeg-static/ffmpeg.exe")
W = [w for i in range(3) for w in json.load(open(f"{O}w{i}.json", encoding="utf8"))]
# id, words the recognizer heard in it, silence after it (room for the gags), caption
L = [
 ("hook", 10, 1.25, "Nagpa-*premium* ka lang,|feeling mo naka-*rocket* na|ang scooter mo?"),
 ("manok", 7, 1.15, "E bakit naunahan ka pa|ng *manok?*"),
 ("octane", 23, .4, "Kasi 'yung *91, 95,*|at *97,*|hindi 'yan sukat ng *lakas.*|*Octane* 'yan.|Sukat kung gaano katibay|ang gasolina,|bago ito kusang *magliyab.*"),
 ("boom", 19, .4, "Sa loob ng makina,|pinipiga ng piston|ang hangin at gasolina,|tapos sisindihan|ng *spark plug.*|*Boom!*|Aandar ka."),
 ("knock", 21, 1.15, "Pero kapag *kulang ang octane*|para sa makina mo,|may nauunang pumutok.|Parang may *kumakatok* sa loob,|kaya ang tawag, *knocking.*"),
 ("taopo", 2, .65, "*Tao po!*"),
 ("race", 33, .5, "Ngayon, kung *91*|ang nakasulat sa manual mo,|tapos nag-*95* ka?|Walang dagdag *lakas,*|walang dagdag *tipid.*|Sinubukan na 'yan|sa mga kotse sa Amerika.|*Tabla lang.*|*Wallet* mo lang ang gumaan."),
 ("need", 17, .35, "Pero kung *95*|ang hinihingi ng manual,|*sundin mo.*|Mas mataas ang compression niyan,|kaya kailangan talaga."),
 ("station", 21, .35, "E 'yung gasolinahang|*mas tipid* daw sa iba?|*Iisang national standard*|lang ang sinusunod nilang lahat.|Ang pinagkaiba, 'yung additive.|*Panlinis.*"),
 ("dirt", 17, .35, "Sa isang test,|*19 na beses* na mas maraming dumi|ang naiwan ng gasolinang|kulang sa *panlinis.*"),
 ("baso", 24, .45, "Pero ang epekto sa *konsumo?*|Mga *2 hanggang 4 porsiyento,*|at sa katagalan pa.|Sa isang full tank mo,|wala pang *isang baso.*"),
 ("oa", 8, .8, "Kaya hindi siya *hoax.*|*OA* lang ang karatula."),
 ("tipid", 13, .35, "Gusto mo talagang makatipid?|Huwag *piga nang piga,*|at *hanginan* mo ang gulong."),
 ("manual", 8, 1.0, "At basahin mo naman|ang *manual.*|Libre 'yan."),
 ("teka", 4, 2.6, "Teka!|*'Yung motor mo!*"),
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
norm = lambda s: re.sub(r"[^a-z]", "", re.sub(r"\d+", lambda m: {"91": "ninetyone", "95": "ninetyfive", "97": "ninetyseven", "19": "labinsiyam", "2": "dalawa", "4": "apat"}[m[0]], s.lower()))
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
