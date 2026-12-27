#!/bin/bash
# Bundles one film into .state/moto/b/<film>/bundle, only when its code is newer: bash apps/moto-mini-documentaries/bundle.sh <film>
# The pictures, bikes and the scene kit are apps/moto-tips's; the film's register.tsx lays its footage over the 3D.
F=$1; N=apps/moto-mini-documentaries; D=.state/moto/b/$F; B=$D/bundle; mkdir -p $D .state/moto/public0; . apps/moto-tips/lock.sh; [ -f .state/moto/public/assets/bikes/sniper.glb ] || { echo "run any apps/moto-tips film once: it fills .state/moto/public"; exit 1; }
[ -f $B/index.html ] && [ -z "$(find apps/moto-tips/lib $N/films/$F apps/moto-gas/*.ts -newer $B/index.html -name '*.ts*' -print -quit)" ] && exit 0
cp -u $N/assets/bikes/*.glb .state/moto/public/assets/bikes/ 2>/dev/null
echo "import { registerRoot } from 'remotion'; import { views } from \"../../../../$N/films/$F/register\"; registerRoot(() => <>{views()}</>);" > $D/entry.tsx
[ -e $B/public ] && cmd //c rmdir "$(cygpath -w "$(pwd)/$B/public")" 2>/dev/null
packing npx remotion bundle $D/entry.tsx --out-dir "$(pwd -W)/$B" --public-dir .state/moto/public0 --log error 2>&1 | grep -iE "error|failed" -A6 | head -20; [ -n "$(find $B/index.html -newer $D/entry.tsx 2>/dev/null)" ] || { echo "no bundle"; exit 1; }
rm -rf $B/public; cmd //c mklink //J "$(cygpath -w "$(pwd)/$B/public")" "$(cygpath -w "$(pwd)/.state/moto/public")" > /dev/null
