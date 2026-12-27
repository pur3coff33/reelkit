# Moto mini documentaries: the history of a bike, real footage and 3D (Taglish, 9:16)

Split from `apps/moto-tips` on 2026-12-27 (the user): those are comedy shorts, these tell a true story. The bikes, props, camera, voice cutting and
sound mixing are still `apps/moto-tips/lib`; here are the films and their scripts. First film: `films/sniper` (2:02, 64 shots, 30 clips). Copy its shape, not its story: each film has its own thread, joke and music.
Five more films (raider, click, pantra, aerox, winner) were made by one agent each from `BRIEF.md`, side by side: that works, two to five at once. Each agent owns its folder; look at every finished film yourself.

## What the user asked for

- **Mini documentary, up to 3 minutes.** Dense but told as one story, with a joke in it. No "Follow" ending; the last picture is the first one.
- **Real B-roll of every version**, so viewers see the actual bike, mixed with 3D for what a camera can't show (inside the engine).
- **An on-screen credit on every outside photo and clip** while it shows, with the uploader, the year and the licence; all again in `post.md`.
- **Taglish**: numbers, years and parts in English ("twenty fifteen", "fuel injection", "two points"). Pure Tagalog numbers sound weird.
- 2–3 research agents at once are fine. Ask before the narrator and before the whole render.

## The shape that worked

One question carries it: something inside never changed. Planted at 0:05 ("? mm"), nudged at 0:44 ("Tandaan mo 'yan"), asked at 1:34, answered at
1:44, turned into a joke about us at 1:55. Each version gets a year plate, one or two real clips and one 3D shot of what changed. A true race in
the middle (two points ahead, 16th, the rival out) keeps it from being a list. Music has acts too, and stops completely before a result.

## Steps (`N=apps/moto-mini-documentaries`)

1. **Research**: facts from the maker's own archived pages (Wayback), launches from motoring press. Gemini Helium can't open pages: its answers are leads.
2. **Footage**: YouTube search with `&sp=EgIwAQ%3D%3D` lists only Creative Commons. Yamaha Motor Philippines uploads under CC BY. Check each licence:
   `python -m yt_dlp --skip-download --print "%(license)s | %(upload_date)s | %(title)s" <url>` (yt-dlp isn't on Git Bash's path; add
   `--js-runtimes node --remote-components ejs:github --ffmpeg-location node_modules/ffmpeg-static/ffmpeg.exe`). Only the parts needed:
   `--download-sections "*95-150"`, into `.state/yt/hq/<clip>/v.mp4`.
3. **Look before cutting**: a timed sheet per clip (`fps=1,drawtext=…%{pts}…,tile`), then a 4–6 a second strip round each cut. Then `films/<film>/broll.sh`
   (numbered JPGs, `ONLY=a,b` for some) and tile the first, middle and last picture of every clip: neighbouring shots leak in at both ends.
4. **Script**, then `APP=$N npx tsx apps/moto-tips/lib/draft.ts <film>` guesses the timing, so the picture can be built and looked at before the voice is paid for. **Voice**: `bash $N/voice.sh <film>` (needs the
   user's yes, noted in `out/<film>/voice/APPROVED`) does the request, the recognizer, years as words, `snap.py`, `cut.ts` and `tighten.py`; `voice.sh <film> again` is a new take and keeps the old one. Then
   `python $N/lib/voicecheck.py <film>`, and read `words.txt` against the script. `cues.ts` hangs every shot on a phrase, never on seconds.
5. **Picture**: `scene.ts` (3D) under `overlay.tsx` (footage, credits, plates, labels, captions), joined by `register.tsx`. `bash $N/look.sh <film> all 0.2 11 <times>`
   draws one still of each shot, 64 in 27 s. Read them again larger after fixes. Stills don't show a shot that
   stands still or opens black: run `freezedetect` and `blackdetect` on the finished film (the scoreboard and the version grid needed a slow push).
6. **Sound**: `score.ts`, then `APP=$N npx tsx apps/moto-tips/lib/sound.ts <film>`; `ONLY=voice` and `ONLY=rest` to compare. The voice led the rest by 8 LU.
7. `bash $N/check.sh <film>` after the render: stillness, black, loudness, and two sheets of every cut (read them).
   `bash $N/make.sh <film>` (or `<film> sample 40-75`). Changed a shot? Delete only its chunks (5 s each) in `out/<film>/parts-final` and run it again.

## Learned the hard way

- **Name what is in the picture, not what the line says.** The blue bike in the 2024 film is the plain 155; the 155R is the black one. Check each label against the clip's title.
- **A number on screen is a claim.** The position counter first ran from P1 to P16, as if he had led; now it spins and lands.
- Every screen with outside footage carries a credit, grids and split screens too.
- **Footage from another year** can stand in (nobody released the 2019 race), if the credit shows its year and the notes say who is not in it.
- **Clips are short** (0.6–1.5 s a shot in adverts). `Clip` slows one down to fill its shot and never freezes; below about half speed it stutters, so use two clips.
- 24 fps footage drawn one picture a frame at 30 fps runs at 0.8 speed without judder.
- Low-resolution or wide footage: a square or 4:3 crop over its own blur (`framed`), not a 9:16 crop blown up. Labels go under the credit (y 330), not on it.
- **three 0.187 silently drops a Shape's hole made with `absarc`** (the brake disc came out solid). Make holes point by point (`hole` in `scene.ts`).
- Very short clicks peak 10–15 dB over the level `f()` sets, because it measures 100 ms. Set ticks lower and look at `mix-rest.wav`'s peaks.
- `npx remotion bundle` refuses a folder without `index.html`: never delete that file first.
- `apps/moto-tips/lib/fast.ts` (straight from the graphics card, far quicker) draws two canvases and the captions, not an overlay of footage: these films go by
  screenshots, 25 pieces in about 4 min for 2:02. Teaching it the overlay is the way to make them faster.
- Rendering is held back by the processor, not the graphics card (RTX 4060 at 0–7 %, i5-14500 at 79 %, over ten seconds): Chrome composes and photographs each frame.
- **`cut.ts` clips the loudest syllables and leaves breaths at line edges.** `lib/tighten.py` fixes both and keeps the narrator's pauses (only dead air over 0.9 s goes). `lib/declip.py` repaired the first films without a new take or redraw.
- **YouTube blocks downloads for some hours after many in a row** ("confirm you're not a bot"). Fetch one at a time, with pauses, before anything else. When blocked: Commons, the Internet Archive, wait. Never cookies or a sign-in.
- **Foreign twins** (Satria for the Raider, Thai Aerox, Cambodian Click) can stand in when the screen says so.
- Several versions in a row on one drawn bike in new colours look like nothing changed: find photos, or bring the years in on one shot.
- `w.another()` loses the wheels of bikes whose wheels sit deeper in the model (Raider, Click): make a second `w.motor()`.
- **A free licence covers the video, not the people in it.** No recognisable children (a school graduation clip came out of Pantra); drivers and riders only as what they are seen doing.
