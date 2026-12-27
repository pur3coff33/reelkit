#!/bin/bash
# Puts the photos (Wikimedia Commons; post.md says whose they are) where the film reads them, at most 2600 px, lightly graded.
#   bash apps/moto-mini-documentaries/films/pantra/broll.sh        sources: .state/yt/hq/pantra-photos/NN.jpg (big/NN.jpg when there is one)
FF=node_modules/ffmpeg-static/ffmpeg.exe; IN=.state/yt/hq/pantra-photos; OUT=.state/moto/public/assets/broll/pantra; mkdir -p $OUT
p() { local s=$IN/$2.jpg; [ -s $IN/big/$2.jpg ] && s=$IN/big/$2.jpg; $FF -y -loglevel error -i $s -frames:v 1 -vf "scale='min(2600,iw)':-2:flags=lanczos,$3" -q:v 2 $OUT/$1.jpg || echo "no $1"; }
E1="eq=contrast=1.04:saturation=1.05"; UP="scale=iw*2:-2:flags=lanczos,unsharp=7:7:0.6,$E1"
p tmx155 00 "$UP"; p bohol 02 "$E1"; p cg1 10 "$UP"; p cg2 11 "$UP"
# The moving clips (YouTube, Creative Commons; post.md says whose they are), as numbered pictures at 30 a second. "ONLY=laoag,solo" cuts just those.
c() { # name source start frames crop(w:h:x:y) size grade
  [ -n "$ONLY" ] && [[ ",$ONLY," != *",$1,"* ]] && return; rm -rf "$OUT/${1:?}"; mkdir -p $OUT/$1; $FF -y -loglevel error -ss $3 -i .state/yt/hq/pantra-$2/v.mp4 -frames:v $4 -vf "fps=30,crop=$5,scale=$6:flags=lanczos,$7" -q:v 2 $OUT/$1/%03d.jpg; [ $(ls $OUT/$1 | wc -l) = $4 ] || echo "$1: $(ls $OUT/$1 | wc -l) of $4"; }
P=1080:1920; E2="eq=contrast=1.05:saturation=1.05"; SH="unsharp=5:5:0.6,$E2"; AL="eq=contrast=1.05:brightness=0.03:gamma=1.15" # AL: the red Alpha, dark at its edges
c laoag laoag 2.64 58 640:480:0:0 1080:810 "$SH"
c trike camiling2 84.90 40 800:700:20:0 1080:944 "$SH"
c palengke camiling 9.35 56 900:700:20:10 1080:840 "$SH"
c habol marinduque 16.50 62 765:1360:230:0 $P "$E2"
c ngipin alpha 14.10 47 900:915:560:165 1080:1098 "$AL"
c hatak camiling2 45.90 45 800:700:20:0 1080:944 "$SH"
c solo tmx155b 3.36 51 608:1080:650:0 $P "$E2"
c shock alpha 11.66 51 900:915:420:165 1080:1098 "$AL"
c makina alpha 16.80 55 900:915:430:165 1080:1098 "$AL"
c push cutaway 56.80 26 640:593:430:110 1080:1000 "$SH"
c salubong macalelon 26.95 48 1250:1080:130:0 1080:933 "$E2"
c cgpush cg125 5.20 55 900:640:330:0 1080:768 "$SH"
c m155 tmx155 2.75 42 1250:1080:350:0 1080:933 "$E2"
c banaue155 banaue 8.00 46 1250:1080:110:0 1080:933 "eq=contrast=1.05:gamma=1.1"
c supremo supremo 2.40 60 1440:1080:240:0 1080:810 "eq=gamma=1.1"
c alpha14 alpha 5.55 78 1360:915:400:165 1080:726 "$AL"
c brk1 barako 23.40 28 1500:1440:150:0 1080:1036 "$E2"
c brk2 barako 47.30 46 1900:1440:400:0 1080:818 "$E2"
c brk3 joyride 14.20 165 1400:1296:1100:144 1080:1000 "$E2"
c brk4 barako 51.00 30 2100:1440:200:0 1080:740 "$E2"
c caferacer cafe 0.03 58 1080:720:30:0 1080:720 "$SH"
c racer155 tmx155 4.98 70 1440:1080:220:0 1080:810 "$E2"
{ echo "// Written by broll.sh: pictures in each clip."; echo "export const LEN: Record<string, number> = {"; for d in $OUT/*/; do echo "  $(basename $d): $(ls $d | wc -l),"; done; echo "};"; } > apps/moto-mini-documentaries/films/pantra/clips.gen.ts
