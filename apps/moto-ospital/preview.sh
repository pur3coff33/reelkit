#!/bin/bash
# A quick silent-motion check: every 15th frame of the film, drawn in three parts at once → out/contact/*.jpeg
# bash apps/moto-ospital/preview.sh
O=apps/moto-ospital/out/contact; rm -rf "$O"; B=$(cygpath -m /tmp)/moto-ospital-bundle-c
npx remotion bundle apps/moto-ospital/index.tsx --out-dir "$B" --public-dir apps/moto-ospital --log error >/dev/null 2>&1
N=$(npx tsx -e 'import { SECONDS } from "./apps/moto-ospital/cues"; console.log(Math.floor(SECONDS * 2))'); p=$(( (N + 2) / 3 )); echo "$N frames"
for k in 0 1 2; do a=$((k * p)); e=$((a + p - 1)); [ $e -ge $N ] && e=$((N - 1)); npx remotion render "$B" moto-ospital-contact "$O/$k" --sequence --image-format jpeg --frames=$a-$e --gl=angle --concurrency 1 --timeout 120000 --scale 0.25 --port $((3300 + RANDOM % 600)) --log error 2>&1 | grep -v webpack | head -5 & done; wait; find "$O" -name "*.jpeg" | wc -l
