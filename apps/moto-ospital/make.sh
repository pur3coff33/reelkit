#!/bin/bash
# The finished film: picture in chunks of 190 frames, three at once, joined, with out/mix.wav. bash apps/moto-ospital/make.sh
# Run it again after an interruption: finished chunks are kept. After changing the picture, pass "fresh".
# (Before: voice.ts, lines.mjs, sound.ts.)
set -e; O=apps/moto-ospital/out; P=$O/parts; [ "$1" = fresh ] && rm -rf $P; mkdir -p $P; B=$(cygpath -m /tmp)/moto-ospital-bundle-final; FF=node_modules/ffmpeg-static/ffmpeg.exe
T=$(npx tsx -e 'import { SECONDS } from "./apps/moto-ospital/cues"; console.log(Math.round(SECONDS * 30))'); C=$(( (T + 189) / 190 )); echo "$T frames, $C chunks"
npx remotion bundle apps/moto-ospital/index.tsx --out-dir "$B" --public-dir apps/moto-ospital --log error > /dev/null 2>&1
lane() { for ((c = $1; c < C; c += 3)); do a=$((c * 190)); e=$((a + 189)); [ $e -ge $T ] && e=$((T - 1)); f=$(printf %02d $c); [ -f $P/$f.mp4 ] && continue
  for try in 1 2; do npx remotion render "$B" moto-ospital "$P/$f.tmp.mp4" --frames=$a-$e --muted --gl=angle --concurrency 1 --timeout 120000 --codec h264 --crf 16 --port $((3700 + c * 17)) --log error > $P/$f.log 2>&1 && mv $P/$f.tmp.mp4 $P/$f.mp4 && echo "chunk $f $(date +%T)" && break; done; done; }
lane 0 & lane 1 & lane 2 & wait
rm -f $P/list.txt; for ((c = 0; c < C; c++)); do f=$(printf %02d $c); [ -f $P/$f.mp4 ] || { echo "chunk $f missing"; exit 1; }; echo "file '$f.mp4'" >> $P/list.txt; done
$FF -y -loglevel error -f concat -safe 0 -i $P/list.txt -i $O/mix.wav -map 0:v -map 1:a -c:v copy -c:a pcm_s16le $O/moto-ospital-9x16-raw.mov
$FF -y -loglevel error -i $O/moto-ospital-9x16-raw.mov -c:v libx264 -crf 21 -preset slow -pix_fmt yuv420p -af "volume=${GAIN:-0}dB" -c:a aac -b:a 256k -movflags +faststart $O/moto-ospital-9x16.mp4
cp apps/moto-ospital/post.md $O/moto-ospital-9x16.md; ls -la $O/*.mp4
