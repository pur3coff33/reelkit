#!/bin/bash
# Cuts the outside clips into numbered pictures for the film (one source frame each; overlay.tsx slows a clip to fill its shot).
#   bash apps/moto-mini-documentaries/films/sniper/broll.sh        sources: .state/yt/hq/<clip>/v.mp4 (post.md says where each comes from)
# Writes clips.gen.ts: how many pictures each clip has. "ONLY=mxa,led" cuts just those.
FF=node_modules/ffmpeg-static/ffmpeg.exe; OUT=.state/moto/public/assets/broll/sniper; mkdir -p $OUT; n=0
c() { # name source start frames crop(w:h:x:y) size grade
  [ -n "$ONLY" ] && [[ ",$ONLY," != *",$1,"* ]] && return; (rm -rf $OUT/$1; mkdir -p $OUT/$1; $FF -y -loglevel error -ss $3 -i .state/yt/hq/$2/v.mp4 -frames:v $4 -fps_mode passthrough -vf "crop=$5,scale=$6:flags=lanczos,$7" -q:v 2 $OUT/$1/%03d.jpg; [ $(ls $OUT/$1 | wc -l) = $4 ] || echo "$1: $(ls $OUT/$1 | wc -l) of $4") & n=$((n + 1)); [ $((n % 5)) = 0 ] && wait; }
G150="eq=contrast=1.12:brightness=-0.02:saturation=1.05"; G155="colorbalance=rm=0.05:gm=-0.05:bm=0.02,eq=contrast=1.06:saturation=1.08"; G26="eq=contrast=1.05:brightness=0.02:gamma=1.15"; G19="eq=gamma=1.25:contrast=1.05"; MX="eq=contrast=1.05:saturation=1.05,unsharp=5:5:0.5"
P=1080:1920 # a whole screen
# 2026, 2015, 2021: the hook and the closing
c decal g155 4.30 30 608:1080:820:0 $P "eq=contrast=1.05:brightness=0.03:gamma=1.15"
c b150 c150 9.2 90 1490:838:60:70 1080:608 "$G150"
c b155 e155 24.65 50 1920:1080:0:0 1080:608 "$G155"
c q150 c150 8.95 46 565:1004:665:0 $P "$G150"
c r155 e155 24.65 50 1535:1080:0:0 1080:760 "$G155"
c h155 e155 30.0 36 608:1080:590:0 $P "$G155"
c n155 g155 1.10 23 608:1080:640:0 $P "eq=gamma=1.15"
# 2011: the MX, and Rossi on it in 2014
c mxa mx 8.35 47 720:720:270:0 1080:1080 "$MX"
c mxb mx 16.95 17 720:720:300:0 1080:1080 "$MX"
c ros0 mx 22.20 57 720:720:270:0 1080:1080 "$MX"
c ros1 mx 34.10 24 960:720:320:0 1080:810 "$MX"
c ros2 mx 44.85 28 960:720:0:0 1080:810 "$MX"
c ros3 mx 49.55 22 960:720:100:0 1080:810 "$MX"
c cyl cyl 6.30 78 608:1080:740:0 $P "eq=contrast=1.05"
# 2019
c d19 d150b 67.80 36 1200:1080:360:0 1080:972 "$G19"
c d19b d150b 16.40 32 608:1080:520:0 $P "$G19"
c led d150b 27.05 34 608:1080:570:0 $P "eq=gamma=1.1"
c lcd d150b 6.25 38 1080:700:640:0 1080:700 "$G19"
c eng19 d150b 18.25 26 608:1080:960:0 $P "$G19"
# the race: 2021 footage standing in for a 2019 race nobody released
c grid e155b 7.00 38 1920:1080:0:0 1080:608 "$G155"
c tuck e155b 41.00 40 1200:1080:60:0 1080:972 "$G155"
c flag e155b 9.05 46 608:1080:720:0 $P "$G155"
# 2024
c y24a f24a 26.10 14 860:860:780:110 1080:1080 "eq=gamma=1.15:contrast=1.05"
c y24b f24a 35.92 11 860:860:760:110 1080:1080 "eq=gamma=1.15:contrast=1.05"
c abs24 f24b 11.45 29 860:860:850:110 1080:1080 "eq=gamma=1.2:contrast=1.05"
# 2026
c new1 g26b 1.90 13 1440:1080:240:0 1080:810 "$G26"
c new2 g26b 2.72 14 608:1080:680:0 $P "$G26"
c new3 g26 26.00 17 1080:1080:460:0 1080:1080 "$G26"
c sp g26 30.32 16 1080:1080:60:0 1080:1080 "$G26"
wait; cp .state/yt/broll/commons/habal.jpg $OUT/classic.jpg
{ echo "// Written by broll.sh: pictures in each clip."; echo "export const LEN: Record<string, number> = {"; for d in $OUT/*/; do echo "  $(basename $d): $(ls $d | wc -l),"; done; echo "};"; } > apps/moto-mini-documentaries/films/sniper/clips.gen.ts
