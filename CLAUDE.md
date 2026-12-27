# reelkit

Short promo reels (10–30 s, 9:16) for web apps, plus short films and documentaries for the user's channels: real footage
or drawn graphics, narration, music written in code, captions. Everything runs locally. Each film is written by Claude;
this repo holds the tooling.

## Where the details live

This file holds what every session needs. Each area keeps its own notes in a `CLAUDE.md` in its folder, which loads by
itself when a session reads files there. Read the one for your area before starting.

| Working on | Read |
|---|---|
| Kokoro voices, phoneme markup, the Gemini narrator | `src/kit/voice/CLAUDE.md` |
| File sizes and encoding (CRF tables, dots films) | `src/kit/export/CLAUDE.md` |
| What If? series and the camping episodes | `src/kit/whatif/CLAUDE.md` |
| The blue whale film, `lowpoly/ocean.ts` | `apps/ocean-bluewhale/CLAUDE.md` |
| Looks (paper, box, dots, glow) and their films: middle, strangers, cosmic-egg, underneath | `src/kit/looks/CLAUDE.md` |
| Documentaries (`src/kit/doc`, Pinatubo) | the `reel-documentary` skill, then `src/kit/doc/CLAUDE.md` |
| Ozone, 1996 | `apps/ozone/PROGRESS.md` first (the working log), then `apps/ozone/CLAUDE.md` |
| TheOddiFiles: channel intro, channel art, upload helper | `apps/oddifiles/CLAUDE.md` |
| Motorcycle shorts (Taglish): look, memes, sounds, sample | `apps/moto-tips/CLAUDE.md` |
| Motorcycle mini documentaries (real footage + 3D, up to 3 min): the Sniper | `apps/moto-mini-documentaries/CLAUDE.md` |
| kop.it | `apps/kopit/CLAUDE.md` |
| Hard-surface 3D props, buildings, bridges, SVG blueprints | the `sculta` skill (`sculta-mcp` / `npx sculta-3d`); people stay MakeHuman |

## The pipeline

Each step is `npm run <step> -- <app>` and writes into `apps/<app>/out/` (gitignored).

| Step | What it does | Output |
|---|---|---|
| `seed` | Fills the app with demo data (app-specific, optional) | whatever the app needs |
| `capture` | Brings the app up, runs its shots at phone size (390×844 @2×), records each | `out/clips/<shot>.mp4`, `out/capture.json` |
| `voice` | Kokoro (kokoro-js, CPU) reads `config.voice.lines`, one WAV per line | `out/voice/*.wav`, `out/voice.json` |
| `music` | Runs the app's `music` hook (generated tracks) | `out/music.wav` |
| `beats` | Beat grid from `config.music.bpm/offset`, or detected from the track | `out/beats.json` |
| `render` | Remotion renders the app's composition (app folder = public dir) | `out/<app>-<shape>-raw.mp4` (`9x16`, `16x9`…) |
| `export` | Trims to length, −14 LUFS + limiter; `--extras` adds 1:1, 4:5, GIF (portrait only) | `out/<app>-<shape>.mp4` |
| `reel` | capture → voice → music → beats → render → export | |
| `studio` | Remotion Studio on the app's composition, for tweaking timing live | |
| `fetch` | Documentaries: downloads `media.ts` (photos, footage, music), checks rights | `out/media/`, `out/media.json`, `out/credits.md` |

Flags: `capture --peek` (screenshot + HTML per shot instead of recording: use it to find selectors), `capture --only <shot>`,
`voice --voice <name>` (another Kokoro voice into `out/voice-<name>/` to compare), `voice --narrator <name>` (the Gemini
narrator).

## Ask before a full render or the Gemini narrator

Before a full render (a whole film, `part.ts <id> render`, `npm run render`/`reel`) or any run of the Gemini narrator,
ask the user and wait for a yes. Say what will run and roughly how long it takes. Stills and 2 fps contact previews need
no ask: render them and read them (the user, 2026-12-04). Renders run at Normal priority on all cores, never Idle.

## Narration

- **Kokoro drafts every film.** Feeling comes from the voice, a `speed` per line and punctuation; names espeak gets wrong
  go in as phonemes, `[Timog](/timˈoɡ/)` (details in `src/kit/voice/CLAUDE.md`).
- **The user picks the final voice by ear** (2026-12-11, after Ozone's Gemini voice was "weird, too AI"): play them
  the same paragraph, raw and unprocessed, in 2–3 voices (a Gemini stock or custom voice, ElevenLabs, a recorded human)
  and use the one they choose. Measurements such as pitch spread never choose a voice. The Gemini narrator
  `theoddiefiles` is one candidate, not the default.
- The final voice reads a film once its script is final (never while it changes), in long natural takes, processed
  lightly: gentle compression, no reverb, no band cuts. Never render a film twice (Kokoro, then the final voice): a
  full render takes about a day on this PC.
- Keep the narrator restrained but alive: a pause where a sentence turns, not CAPITALS and mood notes on every line
  ("too performative"), and not a blanket "understated" note either (it read flat).

## A finished sample before the whole film

Before building a whole film, and whenever a new technique comes in (a voice, a kind of effect, a kind of shot), make
30–60 s at final quality: the final voice, effects, music and picture at full frame rate. The user watches it and says
yes before the rest is built. Claude can't hear: measurements (LUFS, pitch, stills, silent previews) check levels, not
whether it sounds real or looks good. "Just finish it" never skips this gate. Ozone (2026-12-11) is why: the user first
heard its voice and effects in the finished 18-minute film, and dropped it.

Keep films short (3–8 min) until a sample of that kind of film has passed: a long film multiplies every weakness.

## Rules are guidance, not tests

Tests check facts, sources, timing and files. They never enforce style (runtime percentages, how many silent holds):
a film that passes its style tests can still be bad. When feedback adds a rule, remove or update the rules it
contradicts in the same change.
- `GEMINI_API_KEY` lives in `reelkit/.env`. The user fills it in themselves: never ask for it or write it.

## Video length is a guide, not a target

When the user asks for "a 1 min video" (or any length), it's approximate: a bit shorter or longer is fine (±20% without
asking). Never cut sourced detail, speed up the voice, squeeze the pauses or shorten shots just to land on an exact
number (the user, 2026-11-27, after the Pinatubo narration was rushed to hit 59.96 s). Let the layout set the length:
derive the composition's duration from it (`seconds: Math.ceil(LAYOUT.seconds)` in `apps/pinatubo/reel.config.ts`).

## Post notes with every video (don't skip)

Every finished video gets a Markdown file next to it with the same name (`out/<app>-9x16.mp4` → `out/<app>-9x16.md`).
Write the source as `apps/<app>/post.md` (kept in git); `export` copies it next to the video. Videos muxed by hand
(whale, strangers, cosmic egg, middle) need the copy made by hand too. It holds:

- **Captions:** 3–5 options, one short sentence each, ready to paste. A hook or a question, not a summary.
- **Affiliate products:** 4–6 real kinds of product the video's viewers would want (books, kits, gear), each with a
  one-line reason it fits and search terms to find it on Shopee, Lazada or Amazon. Never make up links, prices or
  product names that don't exist; the user adds their own affiliate links.
- **Notes:** anything the post text should disclose (a simulation, a dramatised fact) and where facts came from.

`caption.txt` is separate: it's what `npm run post` sends to Facebook.

## Keeping files small

`render` encodes near-lossless (CRF 16). For the finished file, re-encode with H.264 at CRF 24 (`-tune animation` for flat
graphics, `-tune film` for footage), keep 1080×1920, and skip HEVC and AV1. Points-of-light films compress far worse: ask
the user which size they want. Measurements and exact commands: `src/kit/export/CLAUDE.md`.

## Layout

```
src/cli.ts              the steps
src/Root.tsx            registers every app's composition (add new apps here)
src/kit/                app-agnostic
  config.ts             ReelConfig and AppModule: what an app provides
  capture/record.ts     phone context, CDP screencast recording, tap ripple, eased scroll, `keep()` for data
  voice/kokoro.ts       lines → WAVs + durations
  voice/gemini.ts       the API narrator (narrators.ts): paced, cached, resumable
  music/synth.ts        kick, clap, hat, bass, chord, pluck, riser, impact, Mix (duck, reverb, finish), WAV writer
  music/studio.ts       new scores: stems of real instruments, loose playing, hall, LUFS levels, limiter (skill: reel-score)
  music/sfx.ts          cinematic effects: whoosh (pans past), swell (reversed tail into a cut), boom, shimmer, stutter, blast
  music/sampler.ts      real instruments from WAVs (VSCO 2 CE, CC0, fetched into .state/samples), hall reverb
  music/typewriter.ts   real typewriter keystrokes (Smith-Corona, CC BY 3.0: credit it), one per character on doc/typist.ts times
  beats/beats.ts        grid, snap, tempo/phase detection
  remotion/             base (font, beatFrame, loadReelData), motion (slam/pop/ease), KineticText, PhoneFrame,
                        NoteCard, Captions (word pops, *starred* words highlighted), AudioMix (music ducks under voice),
                        EndCard (wordmark with a leaf, tagline, URL pill), Plant (kop.it-style, can grow and bloom)
  looks/                paper-cut, world in a box and points of light (src/kit/looks/CLAUDE.md)
  render.ts, export/    Remotion CLI and ffmpeg (ffmpeg-static, nothing to install)
apps/<app>/             one folder per app (see kopit for a full example)
  app.ts                the AppModule: config + seed/serve/beforeCapture/afterCapture/shots/music hooks
  reel.config.ts        URL, tagline, voice lines (each on a beat), music, theme colours
  timeline.ts           scenes and cues in beats (the music and the video both read it)
  capture.ts            shots: { name, path, prepare?, act, after? }
  music.ts              the arrangement, using src/kit/music/synth
  Reel.tsx              the composition
  assets/               anything kept in git that the composition reads
.state/<app>/           app state for capture (gitignored, outside the app folder: the app folder is copied into renders)
```

## Making a reel for a new app

1. **Talk it through first**: what the app is, who the reel is for, the one feature to headline, the look. Write a
   storyboard on a beat grid: 10 s at 120 BPM is 20 beats (a beat = 15 frames at 30 fps).
2. `apps/<app>/reel.config.ts`: copy kopit's and change it. Voice lines are short (10 s holds ~25 words) and each
   starts on a beat; spell brand names the way they should sound in `text`, the real way in `caption`.
3. `apps/<app>/timeline.ts`: scenes `{from, to}` and cues in beats.
4. `apps/<app>/app.ts` with `serve` (bring the app up, resolve its URL), optional `seed`, `beforeCapture` (log in, set
   localStorage with `context.addInitScript`, fix the clock with `page.clock.install`), `afterCapture` (undo what shots
   saved), and `shots`.
5. Shots: `npm run capture -- <app> --peek`, read the screenshots and `out/clips/<shot>.html` for selectors, then write
   `act` with `h.tap(selector)`, `h.wait(ms)`, `h.scroll(px, ms)`. Pass `page.evaluate` a **string**, not a function:
   tsx wraps named functions in a `__name` helper that doesn't exist in the page.
6. Music: write `apps/<app>/music.ts` on the same grid (see kopit's: hits on cues, riser into the groove, plucks for
   ticks), or drop a licensed track into `assets/` and set `music: { file: "assets/x.mp3" }` without `generated`.
7. `apps/<app>/Reel.tsx` using the kit components, then register it in `src/Root.tsx` (`calculateMetadata` loads the
   pipeline's JSON with `loadReelData`). Inside a `<Sequence>`, `useCurrentFrame()` counts from the sequence's start:
   pass scene-relative frames to components there.
8. `npm run reel -- <app>`. Review by pulling frames: `ffmpeg -i out/<app>-9x16.mp4 -vf "select=…,tile=6x2"` and reading
   the image. Check the length (≤ the config's seconds) and loudness (`-af ebur128=peak=true`).

## Clips from long videos (`npm run clip`)

Cuts a podcast, stream or hearing into 9:16 shorts (about a minute) with word-by-word captions. Separate from the reel
pipeline: a clip project is `clips/<name>/`, not an app. `clips.json` and the post notes `<id>.md` are kept in git;
`source/` (the video), `work/` (audio, transcript, frames, .ass) and `out/` are gitignored. Code in `src/clip/`.

One-time setup (Python 3.10+): `python -m pip install --user -r src/clip/requirements.txt` (yt-dlp, faster-whisper).
`REELKIT_PYTHON` overrides the interpreter. The first transcribe downloads the Whisper model (~1.6 GB, cached).
**Flags as `key=value`** (`lang=tl`, `from=10:37`): Windows PowerShell drops the `--` in `npm run clip -- …`, and npm
then eats `--lang`-style flags (it warns "Unknown cli config"). The same is true of the reel steps' flags.

| Step | What it does |
|---|---|
| `fetch <name> <url>` | yt-dlp download to `source/video.mp4` (+ `about.json`: title, channel). `--section 1:02:00-1:20:00` grabs part of a long stream; transcript times then count from the part's start. `--max-height 720` |
| `transcribe <name>` | faster-whisper large-v3-turbo on the CPU, word timestamps → `work/transcript.txt` (read this) and `.json`. `--lang tl` beats auto-detect for Filipino; `--model` |
| `prep <name> <url>` | fetch + transcribe + an overview sheet |
| `sheet <name>` | 4×6 contact sheet stamped with source times → `work/frames/`. `--from 10:37 --to 11:38` to look at one clip |
| `frame <name> <time>` | one full frame plus a copy with a labelled 100 px grid: read it to measure panel regions |
| `render <name> [id…]` | renders `clips.json` → `out/<id>-9x16.mp4`, copies `<id>.md` next to it |

How to make clips (Claude does steps 2–4):

1. **Rights first.** Ask whose video it is. The user's own, or one they have permission to clip, can be posted. Anyone
   else's (a news network, another streamer) is a private test at most: say so in the credit line and the post notes.
2. **Pick moments** from `transcript.txt`: a clip has to stand on its own: a hook in the first 3 s, one complete
   exchange or thought, a strong last line. 30–60 s. Don't cut a quote so it says something the speaker didn't mean.
3. **Look at the picture**: `sheet --from --to` over each pick. Broadcasts often switch layouts (full camera vs. a
   split with slides); choose panels that hold for the whole clip, measured with `frame`.
4. **Write `clips.json`**: `{credit, fixes, clips: [{id, start, end, panels?, title?, credit?, fixes?, captions?}]}`
   (types in `src/clip/config.ts`). Panels are source rectangles stacked top to bottom at full width: none = the whole
   frame over a blurred copy; one 16:9 region = a camera cut out of a split screen; one ~9:16 region (`h/w ≈ 1.78`)
   fills the screen (one speaker); two = facecam over gameplay. Title and captions move over the video when there's no
   room beside it and stay out of the platform UI zones.
5. **Fix captions**: render, pull frames, read the `.ass`, and put Whisper's mistakes in `fixes` (whole words,
   trailing punctuation kept; `""` drops a word; `"…"` marks one nobody can make out rather than guessing).
6. Post notes `<id>.md` as for reels. Review like a reel: frames tiled from `out/<id>-9x16.mp4`.

Gotchas: look for the creator's own burned-in subtitles in the sheets (vlogs often subtitle hard-to-hear guests).
They're the truth where Whisper guesses: fix the captions to agree, or mark the words "…", and keep them in the panel.
For handheld 16:9 vlogs, a centred 4:3 panel (x 240–1680 of 1920) keeps two-shots and talking heads and is a third
bigger than the whole frame. `render` measures each clip's loudness first (two-pass loudnorm): one pass missed by 2 LU
on speech with long pauses. Faster-whisper's own audio decoder breaks with some PyAV versions, so `transcribe.py` reads a WAV made by
ffmpeg. Don't run Python with `-I` here: it hides the `--user` packages. A Twitch VOD expires (often after about a week).
Not built yet: crops that change mid-clip (speaker switches), chat-spike highlight finding for streams.

## Rules of the look

Punchy and graphic, never cartoonish: big heavy type, cuts on beats, no pause over ~0.5 s, no mascots. Keep captions
and key text out of the platform UI zones (top ~250 px, bottom ~350 px of 1920). Real footage only; AI copy shown in an
ad must be what the app's AI actually wrote (kopit marks a fallback as a "sample note").
