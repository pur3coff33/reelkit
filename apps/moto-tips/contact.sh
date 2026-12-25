#!/bin/bash
# A silent preview at 2 frames a second, three lanes at once → out/<film>/contact.jpg.   bash apps/moto-tips/contact.sh <film> [seconds]
F=$1; A=apps/moto-tips; O=$A/out/$F/contact; rm -rf "$O"; mkdir -p "$O"; bash $A/bundle.sh $F || exit 1; . apps/moto-tips/lock.sh; export NODE_OPTIONS="--require ./apps/porchlight/localhost.cjs"
S=${2:-$(grep -oE 'SECONDS = [0-9.]+' $A/films/$F/timing.gen.ts | grep -oE '[0-9.]+')}; n=$(python -c "print(int($S*2))"); p=$(( (n + 2) / 3 ))
for k in 0 1 2; do a=$((k * p)); b=$((a + p - 1)); [ $b -ge $n ] && b=$((n - 1)); gpu npx remotion render .state/moto/b/$F/bundle $F-contact "$O/$k" --sequence --image-format jpeg --frames=$a-$b --gl=angle --concurrency 1 --timeout 120000 --scale 0.2 --port $((3300 + k * 13)) --log error 2>&1 | grep -v webpack | head -5 & done; wait
i=0; for f in $(ls "$O"/*/*.jpeg | sort -t- -k2 -V); do cp "$f" "$O/$(printf %03d $i).jpg"; i=$((i + 1)); done; node_modules/ffmpeg-static/ffmpeg.exe -y -loglevel error -i "$O/%03d.jpg" -vf "tile=16x$(( (i + 15) / 16 ))" -frames:v 1 $A/out/$F/contact.jpg; echo "$i frames"
