#!/bin/bash
# Bundles one film into .state/moto/b/<film>/bundle, only when its code is newer: bash apps/moto-tips/bundle.sh <film>
# Public folder: .state/moto/public (the gasoline short's assets plus assets/bikes), linked in rather than copied.
F=$1; D=.state/moto/b/$F; B=$D/bundle; mkdir -p $D .state/moto/public0 .state/moto/public/assets/bikes; [ -f .state/moto/public/assets/rooster.glb ] || cp -r apps/moto-gas/assets/. .state/moto/public/assets/; . apps/moto-tips/lock.sh; cp -u apps/moto-tips/assets/bikes/*.glb .state/moto/public/assets/bikes/ 2>/dev/null; mkdir -p .state/moto/public/assets/places .state/moto/public/assets/animals; cp -u apps/moto-tips/assets/animals/*.glb .state/moto/public/assets/animals/ 2>/dev/null; cp -u apps/moto-tips/assets/places/*.jpg .state/moto/public/assets/places/
[ -f $B/index.html ] && [ -z "$(find apps/moto-tips/lib apps/moto-tips/films/$F apps/moto-gas/*.ts -newer $B/index.html -name '*.ts*' -print -quit)" ] && exit 0
echo "import { registerRoot } from 'remotion'; import { film } from \"../../../../apps/moto-tips/films/$F/scene\"; import { views } from \"../../../../apps/moto-tips/lib/register\"; registerRoot(() => <>{views(\"$F\", film)}</>);" > $D/entry.tsx
# A film with its own register.tsx (footage over the 3D) brings its own compositions.
[ -f apps/moto-tips/films/$F/register.tsx ] && echo "import { registerRoot } from 'remotion'; import { views } from \"../../../../apps/moto-tips/films/$F/register\"; registerRoot(() => <>{views()}</>);" > $D/entry.tsx
[ -e $B/public ] && cmd //c rmdir "$(cygpath -w "$(pwd)/$B/public")" 2>/dev/null
[ -d $B ] && [ ! -f $B/index.html ] && rm -rf $B # half made by a stopped run: Remotion won't overwrite it
packing npx remotion bundle $D/entry.tsx --out-dir "$(pwd -W)/$B" --public-dir .state/moto/public0 --log error 2>&1 | grep -iE "error|failed" -A6 | head -20; [ -f $B/index.html ] || exit 1
rm -rf $B/public; cmd //c mklink //J "$(cygpath -w "$(pwd)/$B/public")" "$(cygpath -w "$(pwd)/.state/moto/public")" > /dev/null
