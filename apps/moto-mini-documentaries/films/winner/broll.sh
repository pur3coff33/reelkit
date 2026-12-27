#!/bin/bash
# Cuts the outside clips and photos into pictures for the film (one source frame each; overlay.tsx slows a clip to fill its shot).
#   bash apps/moto-mini-documentaries/films/winner/broll.sh        sources: .state/yt/hq/winner-<clip>/v.mp4 and winner-commons/ (post.md says where each comes from)
# Writes clips.gen.ts: how many pictures each clip has. "ONLY=key,abs" cuts just those.
FF=node_modules/ffmpeg-static/ffmpeg.exe; OUT=.state/moto/public/assets/broll/winner; mkdir -p $OUT; n=0
c() { # name source start frames crop(w:h:x:y) size grade [pictures a second, for 50 and 60 fps sources]
  [ -n "$ONLY" ] && [[ ",$ONLY," != *",$1,"* ]] && return; (rm -rf $OUT/$1; mkdir -p $OUT/$1; $FF -y -loglevel error -ss $3 -i .state/yt/hq/winner-$2/v.mp4 -frames:v $4 -fps_mode passthrough -vf "${8:+fps=$8,}crop=$5,scale=$6:flags=lanczos,$7" -q:v 2 $OUT/$1/%03d.jpg; [ $(ls $OUT/$1 | wc -l) = $4 ] || echo "$1: $(ls $OUT/$1 | wc -l) of $4") & n=$((n + 1)); [ $((n % 5)) = 0 ] && wait; }
p() { [ -n "$ONLY" ] && [[ ",$ONLY," != *",$1,"* ]] && return; $FF -y -loglevel error -i .state/yt/hq/winner-commons/$2.jpg -vf "scale=$3:flags=lanczos,$4" -frames:v 1 -update 1 -q:v 2 $OUT/$1.jpg; }
C="eq=contrast=1.08:saturation=1.1,unsharp=5:5:0.5"; S="eq=contrast=1.04:saturation=1.05,unsharp=5:5:0.4"; D="eq=gamma=1.18:contrast=1.05"
# RS150, a club ride in Agusan del Sur, 2018
c rs club 757.3 60 1080:1080:60:0 1080:1080 "$C" 30
c rsroad club 752.6 95 1300:1080:240:0 1080:897 "$C" 30
c rspark club 844.6 92 1000:1000:140:80 1080:1080 "$C" 30
c rspark2 club 849.6 80 1000:1000:140:80 1080:1080 "$C" 30
# Supra GTR 150: a new one ridden in Ilocos, 2020 (the PH bike); a showroom in Bali, 2019
c gtrpov ilocos 110 110 1290:835:120:108 1080:714 "$S" 30
c gtrpov2 ilocos 8.2 60 1290:835:120:108 1080:714 "$S" 30
c gtrside bali 84.0 60 1000:660:20:30 1080:713 "$S" 30
c gtrdecal bali 77.0 60 960:640:320:0 1080:720 "$S" 30
c gtrtyre bali 206.6 70 960:660:0:40 1080:742 "$S" 30
# RS150R, Malaysia, 2016
c my repsol 0.2 90 960:720:220:0 1080:810 "$C" 30
c mydecal repsol 8.1 40 900:675:300:20 1080:810 "$C" 30
c myrear repsol 27.0 130 960:720:0:0 1080:810 "$C" 30
# Winner X: Vietnam, 2026; the Philippines, 2025; its Malaysian twin, 2025
c vnside vnx 61.05 44 1440:1080:0:0 1080:810 "$S"
c vnpark vnx 119.05 95 1440:1080:240:0 1080:810 "$S"
c vnfront vnx 101.24 52 1080:1080:420:0 1080:1080 "$S"
c vnthree vnx 244.6 50 1300:1080:420:0 1080:897 "$S"
c key vnx 179.6 66 1440:1080:0:0 1080:810 "$S"
c phwx offroad2 4.05 48 1200:900:300:160 1080:810 "$S" 30
c phpov paragon 143 80 1240:1000:680:80 1080:871 "$S" 30
c abs hguys 74.95 34 1440:1080:480:0 1080:810 "$S"
# Winner R, Cambodia, 2025
c wrr winr 13.75 26 1088:816:400:132 1080:810 "$D"
c wrpark winr 63.28 40 1088:816:500:132 1080:810 "$D"
c wrfair winr 11.5 17 1200:700:240:248 1080:630 "$D"
c wrled winr 17.0 38 1100:596:400:312 1080:585 "$D"
c wrdisc winr 37.64 38 660:495:440:430 1080:810 "$D"
c wrfront winr 39.45 20 1088:816:500:132 1080:810 "$D"
c wrride winr 36.05 17 1088:816:680:132 1080:810 "$D"
# Sonic 150R, Indonesia, 2020
c sdecal sonicbv 34.2 80 1440:1080:480:0 1080:810 "$S" 30
c sside sonicbv 98.6 80 1440:1080:240:0 1080:810 "$S" 30
c sfront sonicbv 90.4 60 1440:1080:240:0 1080:810 "$S" 30
wait
p sonic6 6 2000:-2 "$S"; p gtr8 8 2000:-2 "$S"; p gtr2 2 2200:-2 "$S"; p sonic1 1 2000:-2 "$S"; p wxeng 10 1800:-2 "$S"; p wxsea 9 2400:-2 "$S"
{ echo "// Written by broll.sh: pictures in each clip."; echo "export const LEN: Record<string, number> = {"; for d in $OUT/*/; do echo "  $(basename $d): $(ls $d | wc -l),"; done; echo "};"; } > apps/moto-mini-documentaries/films/winner/clips.gen.ts
