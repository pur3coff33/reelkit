#!/bin/bash
# Cuts the outside clips into numbered pictures for the film (one source frame each; overlay.tsx slows a clip to fill its shot).
#   bash apps/moto-mini-documentaries/films/click/broll.sh        sources: .state/yt/hq/click-<clip>/v.mp4 (post.md says where each comes from)
# Writes clips.gen.ts: how many pictures each clip has. "ONLY=v1a,tail" cuts just those.
FF=node_modules/ffmpeg-static/ffmpeg.exe; OUT=.state/moto/public/assets/broll/click; mkdir -p $OUT; n=0
c() { # name source start frames crop(w:h:x:y) size grade
  [ -n "$ONLY" ] && [[ ",$ONLY," != *",$1,"* ]] && return; (rm -rf $OUT/$1; mkdir -p $OUT/$1; $FF -y -loglevel error -ss $3 -i .state/yt/hq/click-$2/v.mp4 -frames:v $4 -fps_mode passthrough -vf "crop=$5,scale=$6:flags=lanczos,$7" -q:v 2 $OUT/$1/%03d.jpg; [ $(ls $OUT/$1 | wc -l) = $4 ] || echo "$1: $(ls $OUT/$1 | wc -l) of $4") & n=$((n + 1)); [ $((n % 5)) = 0 ] && wait; }
NIGHT="eq=gamma=1.25:contrast=1.08:saturation=1.05"; SUN="eq=contrast=1.05:saturation=1.05"; NCX="eq=gamma=1.15:contrast=1.04"; ROAD="eq=contrast=1.08:saturation=1.15:gamma=1.05"
P=1080:1920 # a whole screen
# 2015
c v1a v1 50.0 90 1500:1080:210:0 1080:778 "$NIGHT"
c v1b v1 12.0 70 1000:1000:860:60 1080:1080 "$NIGHT"
# 2018: the 125i
c v2a v2b 97.6 40 1080:1080:330:0 1080:1080 "$SUN"
c v2b v2b 143.0 60 1080:1080:840:0 1080:1080 "$SUN"
# 2020
c ecq1 ecq 173.0 110 608:1080:656:0 $P "fps=30,$ROAD"
c ecq2 ecq 183.0 90 1300:1080:310:0 1080:896 "fps=30,$ROAD"
# Manila today
c mnl mnl2 14.6 120 608:1080:560:0 $P "$ROAD"
c mnlb mnl2 27.9 50 1200:1080:500:0 1080:972 "$ROAD"
# 2022
c c160a c160 12.75 28 1067:800:400:140 1080:810 "$NCX"
c c160b c160 48.6 28 450:800:735:140 $P "$NCX"
c v3a v3 21.7 34 1440:1080:240:0 1080:810 "$NCX"
c v3b v3 43.2 32 608:1080:560:0 $P "$NCX"
# 2026
c y26a own 2.7 34 1500:1080:300:0 1080:778 "$SUN"
c y26b own 77.5 90 608:1080:300:0 $P "$SUN"
c upuan own 32.0 170 1300:1080:300:0 1080:896 "$SUN"
c camb street 40.7 28 1440:1080:240:0 1080:810 "$NCX"
c camb2 street 32.6 38 530:942:680:0 $P "$NCX"
c st street 6.2 48 1440:1080:240:0 1080:810 "eq=gamma=1.35:contrast=1.05"
c lunch street 56.3 60 1440:1080:480:0 1080:810 "$NCX"
c n160a n160 2.7 56 1440:1080:240:0 1080:810 "$NCX"
c n160b n160 13.36 15 608:1080:656:0 $P "$NCX"
c n160c n160 20.95 34 1080:1080:500:0 1080:1080 "$NCX"
wait; cp .state/yt/hq/click-photos/Honda_Click_150.jpg $OUT/p150a.jpg; [ -f $OUT/p150b.jpg ] || $FF -y -loglevel error -i .state/yt/hq/click-photos/Honda_Click_150_version_2_model_2019.jpg -vf scale=2160:-2 -q:v 2 $OUT/p150b.jpg
{ echo "// Written by broll.sh: pictures in each clip."; echo "export const LEN: Record<string, number> = {"; for d in $OUT/*/; do echo "  $(basename $d): $(ls $d | wc -l),"; done; echo "};"; } > apps/moto-mini-documentaries/films/click/clips.gen.ts
