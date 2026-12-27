#!/bin/bash
# The finished film: the picture in chunks of 5 s, three lanes at once, joined with out/<film>/mix.wav. About 2.5 min a minute of film.
#   bash apps/moto-mini-documentaries/make.sh <film> [name] [from-to]     e.g. "sniper", or "sniper sample 40-75" for a piece
#   Finished chunks are kept: delete out/<film>/parts-<name> after changing the picture (or only the changed chunks).
F=$1; X=${2:-final}; N=apps/moto-mini-documentaries; O=$N/out/$F; P=$O/parts-$X; mkdir -p $P; bash $N/bundle.sh $F || exit 1; . apps/moto-tips/lock.sh; export NODE_OPTIONS="--require ./apps/porchlight/localhost.cjs"; FF=node_modules/ffmpeg-static/ffmpeg.exe
S=$(grep -oE 'SECONDS = [0-9.]+' $N/films/$F/timing.gen.ts | grep -oE '[0-9.]+'); R=${3:-0-$S}; A=$(python -c "print(round(${R%-*}*30))"); T=$(python -c "print(round(${R#*-}*30))"); C=$(( (T - A + 149) / 150 ))
lane() { for c in $(seq $1 3 $((C - 1))); do f=$(printf %02d $c); [ -f $P/$f.mp4 ] && continue; a=$((A + c * 150)); b=$((a + 149)); [ $b -ge $T ] && b=$((T - 1))
  for try in 1 2; do gpu npx remotion render .state/moto/b/$F/bundle $F "$P/$f.tmp.mp4" --frames=$a-$b --muted --gl=angle --concurrency 1 --timeout 120000 --codec h264 --crf 16 --port $((10000 + RANDOM % 20000)) --log error > $P/$f.log 2>&1 && mv $P/$f.tmp.mp4 $P/$f.mp4 && break; done; done; }
lane 0 & lane 1 & lane 2 & wait
rm -f $P/list.txt; for c in $(seq 0 $((C - 1))); do f=$(printf %02d $c); [ -f $P/$f.mp4 ] || { echo "chunk $f missing"; tail -5 $P/$f.log; exit 1; }; echo "file '$f.mp4'" >> $P/list.txt; done
V=$O/$F$([ $X = final ] || echo "-$X")-9x16; $FF -y -loglevel error -f concat -safe 0 -i $P/list.txt -ss ${R%-*} -i $O/mix.wav -map 0:v -map 1:a -shortest -c:v libx264 -crf 21 -preset slow -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart $V.mp4
[ -f $N/films/$F/post.md ] && cp $N/films/$F/post.md $V.md; ls -la $V.*
