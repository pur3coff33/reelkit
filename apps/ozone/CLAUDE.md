# Ozone, 1996 (`apps/ozone`): a long-form documentary made in parts

**Closed 2026-12-11, won't upload:** the user dropped the finished cut (voice "too AI", weird effects, more). Lessons are
in the `reel-documentary` skill ("Quality first"). Don't resume unless the user asks.

TrageDiaries-inspired, ~25 min, 16:9, on the Ozone Disco fire (Quezon City, 18 March 1996). The user asked to build it
part by part and join at the end. **`apps/ozone/PROGRESS.md` is the working log: read it first, update it whenever a part
changes state, a decision is made or a source turns up** (the user wants any new session to be able to continue). `parts.ts` holds the order (`ORDER`); each part is a folder `parts/<id>/` with
`script.ts` (lines with `hold` and `sources`), `layout.gen.ts`, `shots.tsx`, `music.ts`. Steps:
`npx tsx apps/ozone/part.ts <id> voice layout music render` (or `all`; `layout --estimate` before any voice), then
`npx tsx apps/ozone/join.ts` (concat with TheOddiFiles' intro after the cold open, CRF 24 `-tune film`, −14 LUFS; the
post notes copied beside it with YouTube chapters from `chapters.ts`; `--no-intro` skips the intro) → `out/ozone-16x9.mp4`. Add a part: its folder,
`ORDER`, and `films.ts`. Line ids are unique across the film.

**The rework (2026-12-04, TrageDiaries' method), then event first (same day):** parts are now `00-open` (slow, eerie,
the night itself), `01-graduation, 02-fifteen, 03-morning, 04-why` (the club's history as the answer), `05-answers,
06-same-room`; dramatised lines carry the `dramatised` source; Birdland and the empty building wait in `retired/` (not typechecked, not in the
film) until their kept lines move. (`shape.test.ts`, which enforced the film's shape as
numbers, was removed 2026-12-11: style is judged on a sample, not by tests.) People are MakeHuman bodies (2026-12-05): `people/build.py` + `people/cast.json` → `out/people/<id>.glb` (portable
Blender in `.state/tools/blender`, ~1 min for all nine; the film can't render without them), posed by `recon/motion.ts`
through our 11 joints (`recon/people.ts` retargets), walking `recon/paths.ts`; a shot places its own people with `cast`
on its Pose. `recon/crowd.ts` draws them: skinned within `NEAR` (4 m) of the camera and for the cast, the rest of the
crowd as instanced limbs (skinning 390 is ~4× slower here). `REMOTION_FIGURES=jointed` draws the old jointed figures
(`recon/figure.ts`). Clothes credits: `MODELS` in credits.ts. The first cut's part renders are in `out/parts/v1/`.

- **Look:** a white clay 3D reconstruction (`recon/scene.ts`, three.js, `--gl angle`; people are grey clay MakeHuman
  bodies, see below; fire as light and smoke, not drawn flames), the drawn plan with every door's swing in red
  (`Boards.tsx`), and the record (2008 PD photo, OSM street map, court quotes as quotations, never facsimiles).
  `ozone-boards` renders one still per look.
- **Layout** (`plan.ts`) is built only from what sources say, each line commented with its source; what no source
  describes is hatched "no record". The 3D model and the plan both read it.
- **Sound** (`sound.ts`): the club's own 90s house track (written in code), muffled through walls outside, dying with
  the power (`powerDown`); cello/piano on VSCO samples; narration compressed and peak-limited per line.
- **House style** (the user's guide, `.claude/skills/reel-documentary/style-guide.md`, adopted 2026-12-03): every part
  is graded with grain and a vignette (`Grade.tsx`, drawn by PartFilm); chapter titles sit over each chapter's first shot
  (`ChapterTitle`), with a cello and bass swell under them (`titleSwell`, sound.ts); the night's clock times, hedged
  where sources differ, are in `clocks.ts` (top right); holds after the key revelations are 2.5–3.5 s.
- **Stills:** `npx tsx apps/ozone/stills.ts 01-club@2.4 ozone-thumb#0` (bundles once) → `out/stills/`. No need to ask (only full renders and the narrator need a yes).
  The thumbnail is `ozone-thumb` (Thumbnail.tsx), three ideas, one per frame.
- **Windows:** `PartFilm.tsx` not `Part.tsx` (it would clash with `part.ts`).
- **Text on screen (the user, 2026-12-03):** no narration captions (join.ts writes an `.srt` instead), no photo tags or
  credit lines (`credits.ts` → post.md's {{CREDITS}}), no corner labels (`Mark` draws nothing), no typed quotes; a
  `Portrait` gets `card` (name + role) only the first time a person appears. `text.test.ts` checks all of it.
- **Typed quotes (being retired by the rework):** make them with `typed()` (`typed.ts`) in the part's `times.ts`; the board shows `typingAt(q, from, t)`
  and `music.ts` calls `typeQuotes(s, [q])`, so each character appears on its own real keystroke. Keep it under ~20
  characters a second (`typed()` refuses faster): anything quicker isn't typing, reveal it silently instead.
- **Cues inside a line** are words, not seconds: `said(L, "e9", "went bankrupt")` (parts.ts) finds them in the take via
  the layout's `phrases` (`src/kit/voice/phrases.ts`: the reader's pauses matched to the script's punctuation). So a new
  take (the narrator, or a re-voiced line) moves every cue by itself; re-run `layout` after any voice step. A cue whose
  words leave the script throws, naming the line.
