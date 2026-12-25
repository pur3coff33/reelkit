#!/bin/bash
# A quick silent-motion check: every 15th frame of the film, drawn in three parts at once → out/contact/*.jpeg
O=apps/moto-cool/out/contact; rm -rf "$O"; B=$(cygpath -m /tmp)/moto-cool-bundle-c
npx remotion bundle apps/moto-cool/index.tsx --out-dir "$B" --public-dir apps/moto-cool --log error >/dev/null 2>&1
for r in 0-61 62-123 124-183; do npx remotion render "$B" moto-cool-contact "$O/$r" --sequence --image-format jpeg --frames=$r --gl=angle --concurrency 1 --timeout 120000 --scale 0.25 --port $((3300 + RANDOM % 600)) --log error 2>&1 | grep -v webpack | head -5 & done; wait; find "$O" -name "*.jpeg" | wc -l
