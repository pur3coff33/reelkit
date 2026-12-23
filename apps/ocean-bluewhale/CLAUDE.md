# Ocean films (`ocean-bluewhale`)

A 2:56 relaxing film, "The Life of a Blue Whale": birth, milk, migration, krill, orcas, growing up, song, courtship, a calf.
No voice, no HUD of any kind, no story gimmick and no closing question (the user rejected all of those). Long shots that
melt into each other (`layers(t)` in `timeline.ts`), a few soft lines of words, a real-instrument score (`reel-score`
skill). Its own `Reel.tsx`, not `WhatIfReel`. `src/kit/lowpoly/ocean.ts` has `whale` (jaw, throat, tail, flippers),
`orca`, `diver`, `krill`, `school`, `jelly`, `clouds`, `seaGrid` (sea from above), `surfaceBelow`, `seaTop`, `shafts`,
`specks`, `bubbles`, `bus`, `boat`, `mouthCave`. Pass the whale `light: t` for sunlight rippling over its back. Shot lengths live
in `LENGTHS` (timeline.ts) and the score's chords in `CHORDS` per shot, so a shot can be added or resized in one place.
At the surface use `surfacing` (sim.ts): the back clipped at the waterline, the rest seen faintly through the water; only
the top ~0.4 m of an adult's back should break the surface. Quick review: render `ocean-bluewhale-look` (one still per shot).
Run vitest from PowerShell: under Git Bash the drive-letter case splits vitest into two copies and every suite fails.
Pass the whale `eye: cam.pos` when its mouth is open (the jaw is one skin thick, and the far side paints through). In
9:16 a whole whale only fits turned well away from side-on (heading about 0.3 across to 0.9 in depth, 25 m or more off).
`export` re-levels the sound and undoes the
small encode: mux `out/music.wav` at +2 dB with `alimiter=limit=0.8:level=false` (its default `level` adds ~2 dB of make-up) and CRF 24 instead.
