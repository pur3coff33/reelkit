#!/bin/bash
# The voice of one film: the narrator (one request, needs out/<film>/voice/APPROVED), then the words it said, then timing.gen.ts.
#   bash apps/moto-mini-documentaries/voice.sh <film>        Steps already done are kept.
#   bash apps/moto-mini-documentaries/voice.sh <film> again   a new take when a line came out wrong (another paid request); the old one stays in voice/take-<n>/
F=$1; N=apps/moto-mini-documentaries; V=$N/out/$F/voice; L=.state/moto/hear.lock; . apps/moto-tips/lock.sh; [ -f $V/APPROVED ] || { echo "no yes from the user for $F yet"; exit 1; }
[ "$2" = again ] && [ -f $V/full-raw.wav ] && { k=1; while [ -d $V/take-$k ]; do k=$((k + 1)); done; mkdir $V/take-$k; for x in full-raw.wav words-heard.json words.json words.txt; do [ -f $V/$x ] && mv $V/$x $V/take-$k/; done; }
[ -f $V/full-raw.wav ] || npx tsx $N/lib/narrate.ts $F || exit 1
hear() { node_modules/ffmpeg-static/ffmpeg.exe -y -loglevel error -i $V/full-raw.wav -ar 16000 -ac 1 -c:a pcm_s16le $V/16k.wav && python src/clip/transcribe.py $V/16k.wav $V/words-heard.json $V/words.txt large-v3-turbo tl > $V/tr.log 2>&1; }
# one recognizer at a time: it uses every processor core
[ -f $V/words-heard.json ] || { while ! mkdir $L 2>/dev/null; do _free $L; sleep 1; done; _hold $L hear; } || { tail -5 $V/tr.log; exit 1; }
python - $V <<'P' # years the way the narrator says them
import re, sys
v = sys.argv[1]; s = open(v + "/words-heard.json", encoding="utf8").read(); O = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(); T = ["", ""] + "twenty thirty forty fifty sixty seventy eighty ninety".split()
two = lambda n: O[n] if n < 20 else T[n // 10] + (O[n % 10] if n % 10 else "")
s = re.sub(r"(?<![\d.])(19|20)(\d\d)(?![\d.]\d|\d)", lambda m: m[0] if m[1] == "20" and int(m[2]) < 10 else two(int(m[1])) + ("hundred" if m[2] == "00" else two(int(m[2]))), s) if '"word' in s or '"w"' in s else s
open(v + "/words.json", "w", encoding="utf8").write(s)
P
python $N/lib/snap.py $F > /dev/null && APP=$N npx tsx apps/moto-tips/lib/cut.ts $F && python $N/lib/tighten.py $F
