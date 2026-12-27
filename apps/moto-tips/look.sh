#!/bin/bash
# A contact sheet of stills: bash apps/moto-tips/look.sh <film> <name> <scale> <columns> <seconds> <seconds> ... → out/<film>/<name>.jpg
F=$1; N=$2; S=$3; C=$4; shift 4; A=apps/moto-tips; [ -f $A/films/$F/register.tsx ] && exec bash $A/look-shots.sh "$F" "$N" "$S" "$C" "$@"
mkdir -p $A/out/$F; bash $A/bundle.sh $F || exit 1; . $A/lock.sh
gpu npx tsx $A/lib/fast.ts $F $A/out/$F/$N.jpg at=$(IFS=,; echo "$*") "vf=scale=trunc(iw*$S/2)*2:-2:flags=area,tile=${C}x$(( ($# + C - 1) / C ))"
