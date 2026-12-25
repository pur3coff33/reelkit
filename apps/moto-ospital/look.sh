#!/bin/bash
# A contact sheet of stills. bash apps/moto-ospital/look.sh <name> <scale> <seconds> <seconds> ...  → out/<name>.jpg
# Bundles once, then draws in three parts at the same time.
N=$1; S=$2; shift 2; O=apps/moto-ospital/out/look-$N; rm -rf "$O"; mkdir -p "$O"; B=$(cygpath -m /tmp)/moto-ospital-bundle-$N
AT=$(IFS=,; echo "$*"); echo "{\"at\":[$AT]}" > "$O/props.json"; n=$#; p=$(( (n + 2) / 3 ))
npx remotion bundle apps/moto-ospital/index.tsx --out-dir "$B" --public-dir apps/moto-ospital --log error > /dev/null 2>&1
for k in 0 1 2; do a=$((k * p)); b=$((a + p - 1)); [ $b -ge $n ] && b=$((n - 1)); [ $a -ge $n ] && continue
  npx remotion render "$B" moto-ospital-look "$O/$k" --sequence --image-format jpeg --frames="$a-$b" --props="$O/props.json" --gl=angle --concurrency 1 --timeout 120000 --scale "$S" --port $((3200 + k * 11 + RANDOM % 9)) --log error 2>&1 | grep -v webpack | head -8 & done; wait
i=0; for f in $(ls "$O"/*/*.jpeg | sort -t- -k3 -n); do cp "$f" "$O/$(printf %02d $i).jpg"; i=$((i + 1)); done
node_modules/ffmpeg-static/ffmpeg.exe -y -loglevel error -i "$O/%02d.jpg" -vf "scale=360:-2,tile=6x$(( (i + 5) / 6 ))" -frames:v 1 "apps/moto-ospital/out/$N.jpg"; echo "$i stills"
