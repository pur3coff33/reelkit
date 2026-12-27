#!/bin/bash
# Cuts the outside clips into numbered pictures, 30 a second (overlay.tsx plays or slows them to fill a shot), and copies the photos.
#   bash apps/moto-mini-documentaries/films/raider/broll.sh        sources: .state/yt/hq/raider-<clip>/ (post.md says where each comes from)
# Writes clips.gen.ts: how many pictures each clip has. "ONLY=duo1,cam2" cuts just those.
FF=node_modules/ffmpeg-static/ffmpeg.exe; OUT=.state/moto/public/assets/broll/raider; mkdir -p $OUT; n=0; H=.state/yt/hq/raider
c() { # name source start frames crop(w:h:x:y) size grade
  [ -n "$ONLY" ] && [[ ",$ONLY," != *",$1,"* ]] && return; (rm -rf $OUT/$1; mkdir -p $OUT/$1; $FF -y -loglevel error -ss $3 -i $H-$2/v.mp4 -frames:v $4 -vf "fps=30,crop=$5,scale=$6:flags=lanczos,$7" -q:v 2 $OUT/$1/%03d.jpg; [ $(ls $OUT/$1 | wc -l) = $4 ] || echo "$1: $(ls $OUT/$1 | wc -l) of $4") & n=$((n + 1)); [ $((n % 5)) = 0 ] && wait; }
P=1080:1920; Q=1080:1080; N="eq=contrast=1.04"; MALL="colorbalance=bm=-0.08:rm=0.05,eq=contrast=1.05:saturation=1.05"; SHOP="eq=gamma=1.35:contrast=1.08"
# the 2009 shape: a 2012 bike
c r12side r12 7.0 90 1920:1080:0:0 1080:608 "$N"
c r12dohc r12 144.3 60 860:860:640:60 $Q "$N"
c r12face r12 27.6 100 900:900:510:0 $Q "$N"
c r12name r12 77.6 70 1080:1080:500:0 $Q "$N"
# carburetor and Fi, 2022
c carb duo 17.6 100 1600:960:0:20 1080:648 "$MALL"
c carbdohc duo 41.3 56 860:860:230:80 $Q "$MALL"
c carbgauge duo 63.2 48 540:960:560:20 $P "$MALL"
c carbtall duo 15.4 100 540:960:560:20 $P "$MALL"
c fi duo 70.9 90 540:960:640:30 $P "$MALL"
c filcd duo 98.6 90 960:960:620:20 $Q "$MALL"
c finame duo 117.7 28 960:960:560:20 $Q "$MALL"
c fi17 fi17 26.6 100 720:720:200:0 $Q "$SHOP"
c fi17dohc fi17 19.4 40 460:460:0:200 $Q "$SHOP"
c rad rad 18.6 90 600:600:420:0 $Q "$SHOP"
c gsx gsx 13.4 130 600:360:20:0 1080:648 "eq=contrast=1.04:brightness=0.03"
# an owner's Fi, and its road
c park park 193.2 130 1080:1080:420:0 $Q "$N"
c ride ride 8.0 150 608:1080:660:0 $P "$N"
c ride2 ride 14.0 120 608:1080:660:0 $P "$N"
# the head, on a mechanic's table
c head cams 16.8 200 1080:1080:180:0 $Q "eq=gamma=1.12:contrast=1.05"
c two cams2 12.6 130 1080:1080:380:0 $Q "eq=gamma=1.15:contrast=1.05"
c lift cams2 26.35 38 1080:1080:760:0 $Q "eq=gamma=1.15:contrast=1.05"
# 2025: the same bikes, filmed at a dealer in Indonesia, where they are the Satria
c blade new 8.9 110 1920:1080:0:0 1080:608 "$N"
c bladedohc new 24.7 34 980:980:380:60 $Q "$N"
c point new 26.1 56 980:980:380:60 $Q "$N"
c bladetwo new3 10.6 120 1440:1080:240:0 1080:810 "$N"
c pro pro 8.6 130 1080:1080:560:0 $Q "$N"
c proface pro 35.4 100 608:1080:640:0 $P "$N"
c proname pro2 129.0 36 1080:1080:560:0 $Q "$N"
c disc disc 13.4 44 1080:1080:180:0 $Q "$N"
c key key 8.6 96 608:1080:900:0 $P "$N"
wait; for p in thai ph09 nb13 fxr1; do cp $H-photos/$p.jpg $OUT/$p.jpg; done
{ echo "// Written by broll.sh: pictures in each clip."; echo "export const LEN: Record<string, number> = {"; for d in $OUT/*/; do echo "  $(basename $d): $(ls $d | wc -l),"; done; echo "};"; } > apps/moto-mini-documentaries/films/raider/clips.gen.ts
