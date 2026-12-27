#!/bin/bash
# A contact sheet of stills: bash apps/moto-tips/look.sh <film> <name> <scale> <columns> <seconds> <seconds> ... → out/<film>/<name>.jpg
# One bundle per film, kept until its code changes; stills drawn in up to three lanes at once.
F=$1; N=$2; S=$3; C=$4; shift 4; A=apps/moto-tips; O=$A/out/$F/look-$N; rm -rf "$O"; mkdir -p "$O"; bash $A/bundle.sh $F || exit 1; . apps/moto-tips/lock.sh
export NODE_OPTIONS="--require ./apps/porchlight/localhost.cjs"; echo "{\"at\":[$(IFS=,; echo "$*")]}" > "$O/props.json"; n=$#; L=3; [ $n -lt 6 ] && L=2; [ $n -lt 3 ] && L=1; p=$(( (n + L - 1) / L ))
for k in $(seq 0 $((L - 1))); do a=$((k * p)); b=$((a + p - 1)); [ $b -ge $n ] && b=$((n - 1)); [ $a -ge $n ] && continue
  gpu npx remotion render .state/moto/b/$F/bundle $F-look "$O/$k" --sequence --image-format jpeg --frames="$a-$b" --props="$O/props.json" --gl=angle --concurrency 1 --timeout 120000 --scale "$S" --port $((3200 + k * 11 + RANDOM % 9)) --log error 2>&1 | grep -v webpack | head -12 & done; wait
i=0; for f in $(ls "$O"/*/*.jpeg | sort -t- -k3 -V); do cp "$f" "$O/$(printf %02d $i).jpg"; i=$((i + 1)); done
node_modules/ffmpeg-static/ffmpeg.exe -y -loglevel error -i "$O/%02d.jpg" -vf "tile=${C}x$(( (i + C - 1) / C ))" -frames:v 1 "$A/out/$F/$N.jpg"; echo "$i stills"
