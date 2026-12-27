#!/bin/bash
# A sample at final quality from pieces of a film: bash apps/moto-tips/sample.sh <film> <name> <from-to> [<from-to> ...]   (seconds) → out/<film>/<name>.mp4
F=$1; N=$2; shift 2; A=apps/moto-tips; O=$A/out/$F; FF=node_modules/ffmpeg-static/ffmpeg.exe; [ -f $A/films/$F/register.tsx ] && { echo "$F has its own compositions: sample it with make-shots.sh $F $N <seconds>"; exit 1; }
[ -f $O/mix.wav ] || { echo "$F has no mix.wav: run lib/sound.ts first"; exit 1; }; bash $A/bundle.sh $F || exit 1; . $A/lock.sh; gpu npx tsx $A/lib/fast.ts $F $O/$N-picture.mp4 at=$(IFS=,; echo "$*") || exit 1
C=$(python -c "
import sys; o=[]
for i,r in enumerate(sys.argv[1:]):
    a,b=(round(float(v)*30)/30 for v in r.split('-')); o.append(f'[1:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.01[a{i}];')
print(''.join(o)+''.join(f'[a{i}]' for i in range(len(o)))+f'concat=n={len(o)}:v=0:a=1[a]')" "$@")
$FF -y -loglevel error -i $O/$N-picture.mp4 -i $O/mix.wav -filter_complex "$C" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 256k -movflags +faststart $O/$N.mp4 && rm $O/$N-picture.mp4; ls -la $O/$N.mp4
