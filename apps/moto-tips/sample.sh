#!/bin/bash
# A sample at final quality from pieces of a film: bash apps/moto-tips/sample.sh <film> <name> <from-to> [<from-to> ...]   (seconds)
# Finished chunks are kept; delete out/<film>/parts-<name> after changing the picture.
F=$1; N=$2; shift 2; A=apps/moto-tips; O=$A/out/$F; P=$O/parts-$N; mkdir -p $P; bash $A/bundle.sh $F || exit 1; . $A/lock.sh; export NODE_OPTIONS="--require ./apps/porchlight/localhost.cjs"; FF=node_modules/ffmpeg-static/ffmpeg.exe
J=(); AF=""; k=0; for r in "$@"; do a=$(python -c "print(round(${r%-*}*30))"); b=$(python -c "print(round(${r#*-}*30)-1)"); AF+="[1:a]atrim=$(python -c "print($a/30)"):$(python -c "print(($b+1)/30)"),asetpts=PTS-STARTPTS,afade=t=in:d=0.01[a$k];"; k=$((k + 1)); while [ $a -le $b ]; do e=$((a + 99)); [ $e -gt $b ] && e=$b; J+=("$a-$e"); a=$((e + 1)); done; done
lane() { local i; for i in $(seq $1 3 $((${#J[@]} - 1))); do f=$(printf %02d $i); [ -f $P/$f.mp4 ] && continue
  for try in 1 2; do gpu npx remotion render .state/moto/b/$F/bundle $F "$P/$f.tmp.mp4" --frames=${J[$i]} --muted --gl=angle --concurrency 1 --timeout 120000 --codec h264 --crf 16 --port $((3700 + i * 17)) --log error > $P/$f.log 2>&1 && mv $P/$f.tmp.mp4 $P/$f.mp4 && break; done; done; }
lane 0 & lane 1 & lane 2 & wait
rm -f $P/list.txt; for i in $(seq 0 $((${#J[@]} - 1))); do f=$(printf %02d $i); [ -f $P/$f.mp4 ] || { echo "chunk $f missing"; tail -5 $P/$f.log; exit 1; }; echo "file '$f.mp4'" >> $P/list.txt; done
$FF -y -loglevel error -f concat -safe 0 -i $P/list.txt -i $O/mix.wav -filter_complex "$AF$(for i in $(seq 0 $((k - 1))); do printf "[a$i]"; done)concat=n=$k:v=0:a=1[a]" -map 0:v -map "[a]" -c:v libx264 -crf 21 -preset slow -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart $O/$N.mp4; ls -la $O/$N.mp4
