# Keeping files small

`render` encodes near-lossless (`--crf 16`) and `export` copies that video as is, so finished files come out bigger than
they need to be: 7.8 MB for the 62 s callmask reel. Re-encode the video and shrink the audio to keep it small:

- **Video:** `-c:v libx264 -preset slow -tune animation -crf 24 -pix_fmt yuv420p`. `-tune animation` suits flat drawn
  graphics; use `-tune film` for reels that are mostly app footage. `-preset slow` costs encode time, not quality.
- **Audio:** a voice-only reel goes mono, `-ac 1 -b:a 96k`. With music, keep stereo at `-b:a 128k`.
- **Keep 1080×1920.** Reels and Shorts expect it. Dropping to 720×1280 roughly halves the file again but softens text;
  only do it for files shared internally (chat, email).
- **Skip HEVC and AV1.** They're smaller, but some browsers, chat previews and older players can't play them.

Measured on callmask (62 s, 1080×1920, flat graphics, mono 96k voice). Similarity to the render (SSIM) is out of 1:

| Video | Size | SSIM |
|---|---|---|
| copied from render (CRF 16) | 6.6 MB | 1 |
| CRF 22 | 3.6 MB | 0.9988 |
| **CRF 24** (recommended) | **3.1 MB** | 0.9985 |
| CRF 26 | 2.7 MB | 0.9980 |

Wired into `export` only for apps with `encode: "doc"` (CRF 24, `-tune film`, AAC 192k); the rest still copy the
render's video and write 256k stereo audio.

**Points-of-light films are a different case: pick the size, not just the CRF.** Tens of thousands of moving dots are
about the hardest thing to compress: the same CRF gives 5–10× the bitrate of flat graphics, and calm scenes are no
smaller than busy ones. Measured on `middle` (4:10, 1080×1920; `-preset slower -tune film -aq-mode 3`, which gives
near-black more bits so dark films don't band):

| CRF | Bitrate | 4:10 file | SSIM | Looks |
|---|---|---|---|---|
| 19 | ~55 Mbps | ~1.7 GB | 0.98 | identical |
| 23 | ~28 Mbps | ~900 MB | 0.96 | identical |
| 26 | ~18 Mbps | ~560 MB | 0.93 | identical to the eye |
| **29** | **~10.5 Mbps** | **~330 MB** | 0.90 | slightly soft when zoomed (used for `middle`) |
| 32 | ~6 Mbps | ~180 MB | 0.87 | visibly blurry |

The user wanted better quality than CRF 25 but found the large files too big (2026-11-25): ask which size they want,
and keep the near-lossless render so a re-encode is all it takes. AAC 192k stereo with music. The raw render's video is
full range (`yuvj420p`): encode with `-vf "scale=in_range=full:out_range=tv,format=yuv420p" -color_range tv`.
