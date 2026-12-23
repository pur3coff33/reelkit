# Writes captions.ts: the script's phrases (| splits, *yellow*) timed by the speech recognizer's words (out/voice/words.json).
#   python -X utf8 apps/moto-belt/captions.make.py
import json, re
A = "apps/moto-belt/"
W = json.load(open(A + "out/voice/words.json", encoding="utf8"))
V = {v["id"]: v for v in json.loads(re.search(r"VOICE_TRACKS = (\[.*\]) as const", open(A + "layout.gen.ts", encoding="utf8").read(), re.S)[1])}
S = {
 "hook": "Kapag pinabayaan mo|ang *parteng ito* ng scooter mo,|bigla ka na lang *titigil*|sa gitna ng kalsada.",
 "belt": "Sa ilalim ng takip na ito,|may isang *goma* na nagdudugtong|sa makina at sa gulong.|Ito ang *drive belt.*",
 "cvt": "Pagpihit mo ng gas,|tumatalsik palabas ang mga *flyball.*|Umaakyat ang belt sa pulley,|at *bumibilis* ang takbo mo.",
 "wear": "Pero sa bawat kilometro,|*umiinit* at napupudpod ang belt.|Numinipis ito,|tapos unti-unting nagkaka-*crack*|ang mga ngipin.",
 "snap": "Hanggang isang araw,|habang umaarangkada ka,|bigla na lang itong *mapuputol.*",
 "dead": "Umaandar pa ang makina,|pero *wala nang lakas*|na umaabot sa gulong.|Kahit pigain mo ang gas,|hindi ka na aandar.",
 "fix": "Kaya kapag *dumudulas* na|ang arangkada,|ipasilip mo na agad.|Kadalasan, pinapalitan ang belt|kada *24,000 km.*",
 "push": "Mas magaan magpalit ng belt,|kaysa *magtulak* ng motor pauwi.",
}
SPOKEN = {"24,000 km.": "twenty-four thousand kilometers"}
norm = lambda s: re.sub(r"[^a-z]", "", s.lower())
out = []
for i, text in S.items():
    words, v = W[i], V[i]; total = sum(len(norm(w)) or 4 for w, _, _ in words)
    pts, n = [], 0
    for w, a, b in words:
        l = len(norm(w)) or 4; pts.append((n / total, a)); n += l; pts.append((n / total, b))
    ph = text.split("|"); L = [len(norm(re.sub(r"24,000 km\.", SPOKEN["24,000 km."], p))) for p in ph]; T = sum(L); n = 0; st = []
    for l in L:
        # the recognizer's word start nearest to this phrase's share of the letters
        st.append(min((a for a in pts[::2]), key=lambda p: abs(p[0] - n / T))[1]); n += l
    for k, p in enumerate(ph):
        out.append((round(v["voiceAt"] + (0 if k == 0 else st[k] - 0.04), 2), round(v["voiceAt"] + (st[k + 1] - 0.04 if k + 1 < len(ph) else v["voiceDur"] + 0.1), 2), p))
open(A + "captions.ts", "w", encoding="utf8").write("// Written by captions.make.py from the narrator's own timing.\nexport const CAPTIONS: { from: number; to: number; text: string }[] = [\n" + "".join(f"  {{ from: {a}, to: {b}, text: {json.dumps(p, ensure_ascii=False)} }},\n" for a, b, p in out) + "];\n")
for o in out: print(o)
