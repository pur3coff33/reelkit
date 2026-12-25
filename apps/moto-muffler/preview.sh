#!/bin/bash
# A quick silent-motion check: every 15th frame of the film, drawn in three parts at once → out/contact/*.jpeg
O=apps/moto-muffler/out/contact; rm -rf "$O"; B=$(cygpath -m /tmp)/moto-muffler-bundle-c
npx remotion bundle apps/moto-muffler/index.tsx --out-dir "$B" --public-dir apps/moto-muffler --log error >/dev/null 2>&1
for r in 0-59 60-119 120-178; do npx remotion render "$B" moto-muffler-contact "$O/$r" --sequence --image-format jpeg --frames=$r --gl=angle --concurrency 1 --timeout 120000 --scale 0.25 --port $((3300 + RANDOM % 600)) --log error 2>&1 | grep -v webpack | head -5 & done; wait; find "$O" -name "*.jpeg" | wc -l
