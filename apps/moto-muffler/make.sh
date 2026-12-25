#!/bin/bash
# The finished film: picture in eleven chunks, three at once, joined, with out/mix.wav. bash apps/moto-muffler/make.sh
# Run it again after an interruption: finished chunks are kept. After changing the picture, pass "fresh".
# (Before: npx tsx apps/moto-muffler/voice.ts [one Gemini request], captions, sound.ts.)
set -e; O=apps/moto-muffler/out; P=$O/parts; [ "$1" = fresh ] && rm -rf $P; mkdir -p $P; B=$(cygpath -m /tmp)/moto-muffler-bundle-final; FF=node_modules/ffmpeg-static/ffmpeg.exe
npx remotion bundle apps/moto-muffler/index.tsx --out-dir "$B" --public-dir apps/moto-muffler --log error > /dev/null 2>&1
lane() { for c in "$@"; do a=$((c * 250)); e=$((a + 249)); [ $e -gt 2684 ] && e=2684; f=$(printf %02d $c); [ -f $P/$f.mp4 ] && continue
  for try in 1 2; do npx remotion render "$B" moto-muffler "$P/$f.tmp.mp4" --frames=$a-$e --muted --gl=angle --concurrency 1 --timeout 120000 --codec h264 --crf 16 --port $((3700 + c * 17)) --log error > $P/$f.log 2>&1 && mv $P/$f.tmp.mp4 $P/$f.mp4 && break; done; done; }
lane 0 3 6 9 & lane 1 4 7 10 & lane 2 5 8 & wait
rm -f $P/list.txt; for c in 00 01 02 03 04 05 06 07 08 09 10; do [ -f $P/$c.mp4 ] || { echo "chunk $c missing"; exit 1; }; echo "file '$c.mp4'" >> $P/list.txt; done
$FF -y -loglevel error -f concat -safe 0 -i $P/list.txt -i $O/mix.wav -map 0:v -map 1:a -c:v copy -c:a pcm_s16le $O/moto-muffler-9x16-raw.mov
$FF -y -loglevel error -i $O/moto-muffler-9x16-raw.mov -c:v libx264 -crf 21 -preset slow -pix_fmt yuv420p -af "volume=${GAIN:-0}dB" -c:a aac -b:a 256k -movflags +faststart $O/moto-muffler-9x16.mp4
cp apps/moto-muffler/post.md $O/moto-muffler-9x16.md; ls -la $O/*.mp4
