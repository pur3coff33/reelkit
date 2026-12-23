#!/bin/bash
# The finished film: picture in three parts at once, joined, with out/mix.wav. bash apps/moto-belt/make.sh
# (Before: npx tsx apps/moto-belt/voice.ts [one Gemini request], captions.make.py, sound.ts.)
set -e; O=apps/moto-belt/out; P=$O/parts; rm -rf $P; mkdir -p $P; B=$(cygpath -m /tmp)/moto-belt-bundle-final; FF=node_modules/ffmpeg-static/ffmpeg.exe
npx remotion bundle apps/moto-belt/index.tsx --out-dir "$B" --public-dir apps/moto-belt --log error
i=0; for r in 0-529 530-1059 1060-1589; do npx remotion render "$B" moto-belt "$P/$i.mp4" --frames=$r --muted --gl=angle --concurrency 1 --timeout 120000 --codec h264 --crf 16 --port $((3700 + i * 17)) --log error > $P/$i.log 2>&1 & i=$((i + 1)); done; wait
for i in 0 1 2; do echo "file '$i.mp4'"; done > $P/list.txt
$FF -y -loglevel error -f concat -safe 0 -i $P/list.txt -i $O/mix.wav -map 0:v -map 1:a -c:v copy -c:a pcm_s16le $O/moto-belt-9x16-raw.mov
$FF -y -loglevel error -i $O/moto-belt-9x16-raw.mov -c:v libx264 -crf 21 -preset slow -pix_fmt yuv420p -af "volume=${GAIN:-0}dB" -c:a aac -b:a 256k -movflags +faststart $O/moto-belt-9x16.mp4
cp apps/moto-belt/post.md $O/moto-belt-9x16.md; ls -la $O/*.mp4
