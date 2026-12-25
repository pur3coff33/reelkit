# Cuts out/voice/full-raw.wav into lines on the recognizer's word times (out/voice/w0..2.json), polishes them lightly, and writes
# layout.gen.ts (when each line plays) and captions.ts (phrases: | splits, *yellow*).   python -X utf8 apps/moto-muffler/cut.py
import array, json, os, re, subprocess
A = "apps/moto-muffler/"; O = A + "out/voice/"; FF = os.path.abspath("node_modules/ffmpeg-static/ffmpeg.exe")
W = [w for i in range(3) for w in json.load(open(f"{O}w{i}.json", encoding="utf8"))]
# id, words the recognizer heard in it, silence after it (room for the gags), caption
L = [
 ("hook", 15, .55, "*Bagong Taon* na naman.|At may *kapitbahay* ka na namang|ginawang *torotot* ang tambutso niya."),
 ("how", 21, .35, "Sa bawat *pagsabog* sa makina,|may lumalabas na *alon ng tunog.*|Sa loob ng *muffler,*|pinapatalbog 'yan,|hanggang *magbanggaan* at humina."),
 ("open", 10, .9, "E kapag *open pipe?*|Diretso sa *tulog* ng buong barangay."),
 ("safe", 37, .45, "Pero mas *ligtas* daw kapag maingay,|kasi naririnig ka ng mga *kotse.*|Sinubukan na 'yan sa *Romania.*|Kapag lampas *15 metro* ka sa likod,|*hindi ka maririnig* sa loob ng kotse.|Kahit gaano pa kaingay|ang tambutso mo."),
 ("ear", 17, .5, "Alam mo kung sino ang *nakakarinig?*|*Ikaw.*|Sa *100 decibels,*|*15 minuto* lang ang ligtas sa tenga."),
 ("ha", 5, .7, "*Ha?*|Sabi ko, *15 minuto!*"),
 ("law", 21, .35, "*Bawal* ba talaga?|Sabi ng *LTO,*|puwede ang *aftermarket* na muffler,|basta hanggang *99 decibels* lang.|Pero ang *open pipe,* bawal."),
 ("fine", 12, .5, "Mga *limang libo* ang multa.|Puwede pang *ma-impound* ang motor mo."),
 ("crush", 11, .8, "Sa *Valenzuela* nga,|*275* na tambutso ang *pinisa.*|Ayun, parang *tuyo.*"),
 ("rev", 17, .6, "At kapag *bomba* ka nang bomba|habang nakaparada,|walang *hanging* dumadaan.|*Umiinit* nang umiinit|ang makina mo."),
 ("alt", 12, .7, "Kaya ngayong *Bagong Taon,*|*torotot* na lang.|Mas *mura,* at walang *huli.*"),
 ("end", 9, 2.9, "At *tandaan* mo.|*Alas-kuwatro* ng umaga,|may *gaganti.*"),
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
norm = lambda s: re.sub(r"[^a-z]", "", re.sub(r"\d+", lambda m: {"15": "labinlimang", "100": "isangdaang", "99": "ninetynine", "275": "twohundredseventyfive", "4": "kuwatro"}[m[0]], s.lower()))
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
    if id == "ear": at[1:] = [40.23, 41.33, 43.47] # here the share of letters misses: the words' own times
    for j, p in enumerate(ph): C.append((round(cur if j == 0 else at[j] - .04, 2), round(at[j + 1] - .04 if j + 1 < len(ph) else cur + b - a + .12, 2), p))
    cur += b - a + gap
S = round(cur * 2 + .49) / 2
j = lambda o: json.dumps(o, ensure_ascii=False)
open(A + "layout.gen.ts", "w", encoding="utf8").write("// Written by cut.py from the narrator's take.\nexport const SECONDS = %s;\nexport const VOICE_TRACKS = [\n%s] as const;\n" % (S, "".join(f"  {j(t)},\n" for t in T)))
open(A + "captions.ts", "w", encoding="utf8").write("// Written by cut.py from the narrator's own timing.\nexport const CAPTIONS: { from: number; to: number; text: string }[] = [\n" + "".join(f"  {{ from: {a}, to: {b}, text: {j(p)} }},\n" for a, b, p in C) + "];\n")
print("seconds", S)
for c in C: print(*c)
