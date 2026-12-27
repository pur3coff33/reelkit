#!/bin/bash
# Checks a finished film: still or black stretches, length, loudness, and the first, third and last picture of every shot.
#   bash apps/moto-mini-documentaries/check.sh <film>        → out/<film>/cuts0.jpg, cuts1.jpg (read them)
F=$1; O=apps/moto-mini-documentaries/out/$F; V=$O/$F-9x16.mp4; FF=node_modules/ffmpeg-static/ffmpeg.exe
# three passes at once: the picture at the size it needs, the sound without the picture, the sheets
$FF -hide_banner -an -i $V -vf "scale=270:-1:flags=fast_bilinear,freezedetect=n=-60dB:d=0.5,blackdetect=d=0.03:pix_th=0.06" -f null - 2>&1 | grep -oE "freeze_(start|duration): [0-9.]+|black_start.*|Duration: [0-9:.]+" &
$FF -hide_banner -vn -i $V -af ebur128=peak=true -f null - 2>&1 | grep -oE "^ +I: .*|Peak: .*" &
npx tsx apps/moto-mini-documentaries/lib/cuts.ts $F & wait; ls -la $V $O/$F-9x16.md
