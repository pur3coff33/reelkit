# Documentaries (`src/kit/doc`, first film `apps/pinatubo`)

Research first: real photos and footage, quiet graphics (maps and diagrams) for what no camera caught, narration in
a voice the user picked by ear (Kokoro for drafts). YouTube documentaries get an `.srt`, not burned-in captions
(`DocCaptions` is for short vertical reels). Landscape works: file names follow the frame (`pinatubo-16x9.mp4`).

**The method (story angles first, a finished sample before the whole film, picture treatments, voice, sound, common
mistakes) is the `reel-documentary` skill (`.claude/skills/reel-documentary/SKILL.md`): follow it for every
documentary; where this file disagrees, the skill wins.** Below are the kit details.

Pipeline: research → `facts.ts` → `script.ts` → `media.ts` → `npm run fetch -- <app>` → `voice` →
`npx tsx apps/<app>/layout.ts` → `music` → `render` → `export` (`encode: "doc"` re-encodes at CRF 24, `-tune film`).
Review with `<app>-look` (one still per shot).

- **Facts** (`facts.ts` in the kit): every voice line and on-screen text names fact ids; every fact names a source.
  The app's test runs `checkFacts` and checks every number in a caption is in its facts. Captions carry digits,
  voice `text` spells them.
- **Media** (`media.ts`): each item has its licence, credit and `rights: "free" | "fair-use"`. Fair use needs a reason;
  fair-use video ≤ 5 s and muted; fair-use audio is refused. `fetch` resolves Commons file pages through the API,
  trusts the URL's extension when a server says `octet-stream`, refuses HTML, retries 429s, skips files it already has,
  and writes `out/media.json` and `out/credits.md`. Look at every picture before using it (tile a contact sheet).
  Wikimedia rate-limits bursts hard (one 429 asked for 600 s).
- **Components**: `Still` (slow push-in, archival grade), `Print` (photos too small to fill 1080p, ≤ 2×), `Clip`
  (plays the media entry's `use`; DocFilm puts every shot in its own Sequence), `MapCard` (pins, evacuation circles in
  km, a drawn track with a moving typhoon `storm` mark, a spreading ash `plume`; pass finer `rings` for a close view),
  `HeightChart` (to-scale altitude: the mountain a sliver, a column rising past marked heights, a counter), `DateLine`,
  `DocCaptions`, `Title` (with a `note`: "Sources in the description"), `DocFilm`. Call `loadDocFonts()` inside the
  component (DocFilm does): fonts loaded in calculateMetadata don't reach render tabs. In `-look` stills each shot is
  `Freeze`d at its own moment (a Sequence would never reach it in a 15-frame composition).
- **No low-poly in documentaries.** The user found the low-poly reconstructions "too cartoonish" for this kind of
  video. Show what no camera caught with doc graphics instead (maps, diagrams, treated real photos).
- **Timing** (`timing.ts`): a film is beats (lines told over shots); `layOut` stretches shots to the voice, catches
  broken beats, and fails past a generous ceiling (length is a guide: see above). `staleLines` makes `music.ts` refuse
  when the voice was re-recorded without re-running `layout.ts`. Kokoro reads about 2.2 words a second at speed 1.
- **Kokoro drafts.** No emotion setting, so: a speed per line (≈0.82 for the dead, ≈1.08 for urgency), `…` and `—`
  for pauses, short lines on their own ("Hundreds died."). The final voice is the user's pick by ear (the skill's
  Voice section), never chosen by pitch-spread measurements. Compress the narration gently (about −22 dBFS, 2:1, no
  reverb) and master at −18 LUFS: speech peaks need the headroom, and export brings the file to −14.
- **Music: a cue sheet, not one track.** Cut several royalty-free cues to the story's acts (a drone for the calm, a
  climbing pulse for the warning, a climax on the impact after a beat of silence, mournful for the aftermath, a lift
  for the resolution). Level each cue by loudness but cap it by its own peaks (a climax's drums otherwise make the
  limiter flatten the impact), cross them over ~1.2 s, cut hard on the impact, and pull the music almost to nothing
  under the saddest line. FreePD has closed; Incompetech (Kevin MacLeod, CC BY 4.0, credit every track) serves direct
  mp3s. Effects: few, real recordings (`music/foley`), each for something on screen; no trailer hits.
