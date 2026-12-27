#!/bin/bash
# A silent preview at 2 frames a second → out/<film>/contact.jpg.   bash apps/moto-tips/contact.sh <film> [seconds]
F=$1; A=apps/moto-tips; [ -f $A/films/$F/register.tsx ] && exec bash $A/contact-shots.sh "$@"; mkdir -p $A/out/$F; bash $A/bundle.sh $F || exit 1; . $A/lock.sh
S=${2:-$(grep -oE 'SECONDS = [0-9.]+' $A/films/$F/timing.gen.ts | grep -oE '[0-9.]+')}; n=$(python -c "print(int($S*2))")
gpu npx tsx $A/lib/fast.ts $F $A/out/$F/contact.jpg step=15 to=$((n * 15 - 1)) "vf=scale=216:-2:flags=area,tile=16x$(( (n + 15) / 16 ))"
