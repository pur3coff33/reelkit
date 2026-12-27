#!/bin/bash
# Cuts the outside clips and photos into pictures for the film (one source frame each; overlay.tsx slows a clip to fill its shot).
#   bash apps/moto-mini-documentaries/films/aerox/broll.sh        sources: .state/yt/hq/aerox-<clip>/v.mp4 and aerox-photos/ (post.md says where each comes from)
# Writes clips.gen.ts: how many pictures each clip has. "ONLY=abs,key" cuts just those.
FF=node_modules/ffmpeg-static/ffmpeg.exe; OUT=.state/moto/public/assets/broll/aerox; mkdir -p $OUT; n=0
c() { # name source start frames crop(w:h:x:y) size grade
  [ -n "$ONLY" ] && [[ ",$ONLY," != *",$1,"* ]] && return; (rm -rf $OUT/$1; mkdir -p $OUT/$1; $FF -y -loglevel error -ss $3 -i .state/yt/hq/aerox-$2/v.mp4 -frames:v $4 -fps_mode passthrough -vf "crop=$5,scale=$6:flags=lanczos,$7" -q:v 2 $OUT/$1/%03d.jpg; [ $(ls $OUT/$1 | wc -l) = $4 ] || echo "$1: $(ls $OUT/$1 | wc -l) of $4") & n=$((n + 1)); [ $((n % 5)) = 0 ] && wait; }
p() { [ -n "$ONLY" ] && [[ ",$ONLY," != *",$1,"* ]] && return; $FF -y -loglevel error -i .state/yt/hq/aerox-photos/$2.jpg -vf "scale=$3:flags=lanczos,$4" -q:v 2 $OUT/$1.jpg; }
S="eq=contrast=1.04:saturation=1.05,unsharp=5:5:0.4"; D="eq=gamma=1.2:contrast=1.05,unsharp=5:5:0.4"; P="eq=gamma=1.35:contrast=1.05"
# 2026: Premier Purple (and the Sniper's gear pedal, for "walang kambyo")
c pedal pur26 0.02 5 1080:1080:500:0 1080:1080 "$P"
c w26 pur26 7.88 22 1080:1080:620:0 1080:1080 "$P"
c p26 pur26 9.06 31 1440:1080:0:0 1080:810 "eq=gamma=1.15"
# 2017: the first Mio Aerox (2019 video), and the name
c m17 one19 10.05 54 864:864:330:108 1080:1080 "$S"
c m17b one19 12.05 30 486:864:480:108 1080:1920 "$S"
c mio std18 16.25 28 1920:1080:0:0 1080:608 "null"
c cc155 go18 69.21 13 1000:816:900:132 1080:882 "$D"
c liq cul21 16.66 16 900:772:440:154 1080:926 "$S"
c gulong go18 3.86 11 816:816:60:132 1080:1080 "$S"
c piga s18 58.22 29 900:816:200:132 1080:980 "$S"
c takbo s18 64.05 54 459:816:690:132 1080:1920 "$S"
# 2018: the S
c s1 s18 21.56 15 1224:816:560:132 1080:720 "$S"
c s2 s18 22.30 9 816:816:520:132 1080:1080 "$S"
c abs s18 16.15 34 1100:816:330:132 1080:802 "$S"
c key s18 37.80 44 1300:816:100:132 1080:678 "eq=gamma=1.15"
c stop s18 52.72 44 1200:816:60:132 1080:734 "$S"
c hilera go18 6.68 22 1088:816:300:132 1080:810 "$D"
c sold go18 101.60 46 1224:816:0:132 1080:720 "null"
c likod s18 49.44 7 816:816:480:132 1080:1080 "eq=gamma=1.3"
# 2021
c h21 n21 6.03 14 1000:816:420:130 1080:882 "$S"
c h21b n21 19.06 12 1000:816:300:130 1080:882 "$S"
c tank cul21 15.58 20 1152:772:300:154 1080:724 "$D"
c fon n21 7.92 16 816:816:480:130 1080:1080 "$S"
c fon2 n21 14.68 17 816:816:330:130 1080:1080 "$D"
c pista cul21 12.35 28 772:772:330:154 1080:1080 "$S"
# 2025 and 2026: the standard, the SP, the real shift button, Yamaha's own drawing of the motor, a track day
c aerial fast25 54.12 56 1080:1080:420:0 1080:1080 "$S"
c helmet lap26 26.85 30 1300:1080:520:0 1080:898 "$S"
c grid lap26 102.12 43 800:800:560:200 1080:1080 "$S"
c std std25 0.05 24 1500:1012:400:0 1080:729 "eq=gamma=1.25"
c stdv std25 0.05 6 570:1012:830:0 1080:1920 "eq=gamma=1.25"
c show ms25 3.92 24 1200:1080:420:0 1080:972 "$S"
c name fast25 35.58 20 1440:1080:30:0 1080:810 "eq=gamma=1.1"
c ride fast25 75.62 19 1920:1013:0:30 1080:570 "eq=gamma=1.35:contrast=1.03"
c sp sp25 1.36 63 1840:1012:30:0 1080:594 "eq=gamma=1.35"
c badge ye26 11.10 24 1080:1080:640:0 1080:1080 "$S"
c spride ye26 3.30 24 1920:1013:0:30 1080:570 "$S"
c lean ye26 17.68 22 1010:1010:190:20 1080:1080 "$S"
c side ye26 25.36 32 1440:1080:330:0 1080:810 "$S"
c cover ye26 12.32 38 1400:1080:320:0 1080:833 "eq=gamma=1.15"
c hand sp25 4.21 23 1400:790:0:0 1080:610 "eq=gamma=1.7"
c shift ye26 2.00 23 1300:1080:300:0 1080:897 "eq=gamma=1.25"
c shift2 ye26 18.56 15 1300:1080:420:0 1080:897 "eq=gamma=1.25"
c moves what26 6.72 58 1240:760:300:0 1080:662 "null"
wait
p old50b b 1400:-1 "$S"; p old50a a 1500:-1 "eq=contrast=1.05,unsharp=5:5:0.5"; p old50d d 1600:-1 "eq=contrast=1.03"; p old50c c 1600:-1 "eq=contrast=1.03"
{ echo "// Written by broll.sh: pictures in each clip."; echo "export const LEN: Record<string, number> = {"; for d in $OUT/*/; do echo "  $(basename $d): $(ls $d | wc -l),"; done; echo "};"; } > apps/moto-mini-documentaries/films/aerox/clips.gen.ts
