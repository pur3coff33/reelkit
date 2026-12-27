#!/bin/bash
# The old way, by browser screenshots, for a film with its own compositions (footage over the 3D); make.sh calls it when it's needed.
# The picture in chunks of 5 s, three lanes at once on the graphics card, joined with out/<film>/mix.wav.
#   bash apps/moto-tips/make.sh <film> [name] [seconds]     finished chunks are kept; delete out/<film>/parts-<name> after changing the picture
#   several films at once: give each its own PORT (3700, 3701 … 3716), and set GPU_SLOTS (lock.sh)
F=$1; N=${2:-final}; A=apps/moto-tips; O=$A/out/$F; P=$O/parts-$N; mkdir -p $P; bash $A/bundle.sh $F || exit 1; . apps/moto-tips/lock.sh; export NODE_OPTIONS="--require ./apps/porchlight/localhost.cjs"; FF=node_modules/ffmpeg-static/ffmpeg.exe
S=${3:-$(grep -oE 'SECONDS = [0-9.]+' $A/films/$F/timing.gen.ts | grep -oE '[0-9.]+')}; T=$(python -c "print(round($S*30))"); C=$(( (T + 149) / 150 ))
lane() { for c in $(seq $1 3 $((C - 1))); do f=$(printf %02d $c); [ -f $P/$f.mp4 ] && continue; a=$((c * 150)); b=$((a + 149)); [ $b -ge $T ] && b=$((T - 1))
  for try in 1 2; do gpu npx remotion render .state/moto/b/$F/bundle $F "$P/$f.tmp.mp4" --frames=$a-$b --muted --gl=angle --concurrency 1 --timeout 120000 --codec h264 --crf 16 --port $((${PORT:-3700} + c * 17)) --log error > $P/$f.log 2>&1 && mv $P/$f.tmp.mp4 $P/$f.mp4 && break; done; done; }
lane 0 & lane 1 & lane 2 & wait
rm -f $P/list.txt; for c in $(seq 0 $((C - 1))); do f=$(printf %02d $c); [ -f $P/$f.mp4 ] || { echo "chunk $f missing"; tail -5 $P/$f.log; exit 1; }; echo "file '$f.mp4'" >> $P/list.txt; done
X=$O/moto-$F$([ $N = final ] || echo "-$N")-9x16; $FF -y -loglevel error -f concat -safe 0 -i $P/list.txt -i $O/mix.wav -map 0:v -map 1:a -c:v libx264 -crf 21 -preset slow -pix_fmt yuv420p -af "volume=${GAIN:-0}dB" -c:a aac -b:a 256k -movflags +faststart $X.mp4
[ -f $A/films/$F/post.md ] && cp $A/films/$F/post.md $X.md; ls -la $X.*
