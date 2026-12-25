# Handoff: Leave the Light On (porchlight): render on the new PC

- Written: 2026-11-26 05:19 | Reason: user request, moving to a PC with a better graphics card
- Project: reelkit repo (was `C:\Users\Anxiaive\Documents\devz\jon-devs\reelkit`) | Branch: main | Remote: github.com/pur3coff33/reelkit (public)
- Status: rendered, encoded and checked 2026-11-26 on the new PC (RTX 4060); the user approved it

## Goal

A 2:00, 9:16, wordless "world in a box" film, `apps/porchlight` ("Leave the Light On"). A boy's dog runs off in a storm
and he never finds it; he leaves the gate light on all his life and, old, switches it off himself. The viewer sees what
he never does: the dog lived just over the hill with a girl, grew old loved, and at 1:24 lifts its head and wags when his
lamp comes on across the hill. The user's words: "i just want this video to be a closure or something to the pets they
lost". Done = `apps/porchlight/out/porchlight-9x16.mp4` plus `porchlight-9x16.md` (post notes), checked.

## State right now

- Done: story, look upgrade (lens/depth of field, bloom, grade, lamp shadows, rich ground, faces, ageing houses), score.
  Verified on the old PC: `npx tsc --noEmit -p .` clean; `npx vitest run apps/porchlight` 8/8 pass (run from PowerShell).
- Done: four comparison stills re-rendered and reviewed (0.3, 82.5, 87.5, 106 s, composition `porchlight-compare`).
- Done: music measured earlier (ebur128, phase, clicks, spectrogram all passed). Only comments in `music.ts` changed since.
- Done: music on the new PC (-16.1 LUFS, true peak -1.4). Stills through `vulkan` match the CPU ones (SSIM about 0.99).
- Done: full render, `GL=vulkan CONC=4 bash apps/porchlight/render.sh`, 6 minutes. 3600 frames, exactly 120 s.
- Done: review from stills every 0.5 s, frame-to-frame changes at all 23 seams (every jump is a planned cut, lightning or a
  window light), no frozen stretches. Not done by Claude: watching it in motion and listening to it.
- Done: final encode, 34 MB (CRF 24, chosen by the user over 57 MB at CRF 20), -14.1 LUFS, true peak -2.1, LRA 5.9.

## Next steps

1. The user approved `apps/porchlight/out/porchlight-9x16.mp4` (2026-11-26); they post it with `porchlight-9x16.md`.
2. To render again after a change: delete `.state/porchlight/parts` and `.state/porchlight/bundle`, then
   `GL=vulkan CONC=4 bash apps/porchlight/render.sh`. Use one `GL` for every piece: the GPU and the CPU put pebbles and
   leaves in slightly different places. Its export step overwrites the final file with a 179 MB one, so encode again:
   `ffmpeg -i out/porchlight-9x16-raw.mp4 -i out/music.wav -map 0:v -map 1:a -vf "scale=in_range=full:out_range=tv,format=yuv420p" -color_range tv -c:v libx264 -preset slow -tune animation -crf 24 -af "volume=2.1dB,alimiter=limit=0.75:level=false" -ar 48000 -ac 2 -c:a aac -b:a 128k -t 120 -movflags +faststart <final>`
   (`export`'s own sound step came out at -13.6 LUFS, peak -1.2. At limit 0.8, AAC overshoots to -0.8.)

## Uncommitted work

`apps/porchlight/localhost.cjs` (new), `apps/porchlight/render.sh` (preloads it) and this file. `package-lock.json` may
show changed too: an older npm drops the `libc` lines. Don't commit that (`npm ci` leaves the file alone).

## Decisions and constraints

- **No death, no grave.** The user objected strongly ("no should be lost no dying pls"). The dog stays alive, never
  found by him; the viewer sees it safe. `grave()` is still defined in `props.ts` but unused.
- The user liked the art style; the look changes 1–6 and 8 were approved via a before/after page. Not built: 7 (clouds
  and sun), 9 (smoother edges), 10 (handmade textures).
- No voice, no words except the title card (117.9–120.6 s). No HUDs or badges of any kind.
- Commit and push only when the user asks. Commits use the GitHub no-reply address, never the user's real email.
- Ask the user which file size they want for the final encode (see CLAUDE.md).

## Learned the hard way

- Run vitest from PowerShell, not Git Bash (drive-letter case splits vitest and every suite fails).
- `--gl=angle` timed out at 33 s on the RTX 4060: Direct3D most likely compiles this shader too slowly. `vulkan` works.
- `ECONNREFUSED ::1:3000` on `music.wav`: Node resolves `localhost` to ::1 but Remotion serves on 127.0.0.1 only. Stills
  don't hit it (no audio). `localhost.cjs` fixes it inside render.sh; other renders with audio need the same preload.
- On CPU, concurrency 4 timed out; use `--concurrency=2 --timeout=240000`.
- `cull: true` (world.ts) gave no measurable speedup on CPU; untested on a GPU.
- Python one-off edit scripts in a bash heredoc broke on long strings; write them to a file and run them.
- The bundle in `.state/porchlight/bundle` goes stale after any code change: delete it before rendering.

## Open questions for the user

- None.

## Resume prompt

"Read apps/porchlight/HANDOFF.md in this repo and continue from Next steps."
