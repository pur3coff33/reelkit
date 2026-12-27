#!/bin/bash
# Looks at one bike of lib/bikes: bash apps/moto-tips/garage.sh <name> <out.jpg> <columns> '<views json>' ['<more props json>']
# e.g. ... click .state/moto/click.jpg 3 '[[0,5],[-45,12],[-90,5]]' '{"rider":true}'   (views: see lib/bikes/viewer.tsx)
N=$1; O=$2; C=$3; V=$4; X=${5:-{\}}; W=.state/moto/b/garage-$N; mkdir -p $W/f; . apps/moto-tips/lock.sh; cp -u apps/moto-tips/assets/bikes/*.glb .state/moto/public/assets/bikes/ 2>/dev/null
echo "import * as mod from \"../../../../apps/moto-tips/lib/bikes/$N\"; import { registerRoot } from 'remotion'; import { view } from \"../../../../apps/moto-tips/lib/bikes/viewer\"; registerRoot(view(mod));" > $W/entry.tsx
[ -e $W/bundle/public ] && cmd //c rmdir "$(cygpath -w "$(pwd)/$W/bundle/public")" 2>/dev/null; [ -d $W/bundle ] && [ ! -f $W/bundle/index.html ] && rm -rf $W/bundle # half made: Remotion won't overwrite it
packing npx remotion bundle $W/entry.tsx --out-dir "$(pwd -W)/$W/bundle" --public-dir .state/moto/public0 --log error 2>&1 | grep -iE "error|failed" -A6 | head -20; [ -f $W/bundle/index.html ] || exit 1
rm -rf $W/bundle/public; cmd //c mklink //J "$(cygpath -w "$(pwd)/$W/bundle/public")" "$(cygpath -w "$(pwd)/.state/moto/public")" > /dev/null
rm -rf $W/f; python - "$V" "$X" > $W/p.json <<'P'
import json,sys; d={"w":800,"h":600,**json.loads(sys.argv[2])}; d["views"]=json.loads(sys.argv[1]); print(json.dumps(d))
P
export NODE_OPTIONS="--require ./apps/porchlight/localhost.cjs"; gpu npx remotion render $W/bundle bike $W/f --sequence --image-format jpeg --props=$W/p.json --gl=angle --concurrency 2 --timeout 115000 --port $((4000 + RANDOM % 900)) --log error 2>&1 | grep -v webpack | head -8
rm -f $W/s-*.jpg; i=0; for f in $(ls $W/f/*.jpeg | sort -V); do cp $f $W/s-$(printf %03d $i).jpg; i=$((i+1)); done; node_modules/ffmpeg-static/ffmpeg.exe -y -loglevel error -i $W/s-%03d.jpg -vf "tile=${C}x$(( (i+C-1)/C ))" -frames:v 1 $O; echo "$i views → $O"
