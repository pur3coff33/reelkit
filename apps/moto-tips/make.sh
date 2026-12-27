#!/bin/bash
# A finished film: drawn straight from the graphics card into one x264 encode (lib/fast.ts), then joined with out/<film>/mix.wav.
#   bash apps/moto-tips/make.sh <film> [name] [seconds]      about 1.5 min for a 1:30 film; the picture is kept as out/<film>/picture-<name>.mp4
#   SOUND=1 make.sh <film>   keeps that picture and only lays the new mix under it (seconds)
#   several films: `printf '%s\n' a b c | xargs -P 3 -I{} bash apps/moto-tips/make.sh {}`. GPU_SLOTS=1 while a game is running.
#   A film with its own register.tsx (footage over the 3D) goes the old way, by screenshots: make-shots.sh.
F=$1; N=${2:-final}; A=apps/moto-tips; O=$A/out/$F; FF=node_modules/ffmpeg-static/ffmpeg.exe; [ -f $A/films/$F/register.tsx ] && exec bash $A/make-shots.sh "$@"
[ -f $O/mix.wav ] || { echo "$F has no mix.wav: run lib/sound.ts first"; exit 1; }; P=$O/picture-$N.mp4; X=$O/moto-$F$([ $N = final ] || echo "-$N")-9x16
if [ -z "$SOUND" ] || [ ! -f $P ]; then bash $A/bundle.sh $F || exit 1; . $A/lock.sh; S=${3:+to=$(python -c "print(round($3*30)-1)")}; gpu npx tsx $A/lib/fast.ts $F $P $S || exit 1; fi
$FF -y -loglevel error -i $P -i $O/mix.wav -map 0:v -map 1:a -c:v copy -af "volume=${GAIN:-0}dB" -c:a aac -b:a 256k -movflags +faststart $X.mp4 || exit 1
[ -f $A/films/$F/post.md ] && cp $A/films/$F/post.md $X.md; ls -la $X.*
