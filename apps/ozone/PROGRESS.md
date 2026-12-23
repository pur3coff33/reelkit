# Ozone, 1996: progress

> **2026-12-11: closed, won't upload.** The final rework (`out/ozone-16x9.mp4`, 18:13) was finished and checked; the
> user watched it and doesn't like the quality. Don't resume this film unless the user asks. (Its audio was re-mastered
> at 03:57, after that: −14.2 LUFS, true peak −1.1 dB; join.ts now does two-pass gain + limiter, `--audio-only`, `--wav`.)

The working log for the Ozone Disco fire documentary. **Read this first when picking the film up in a new session**, then
`apps/ozone/CLAUDE.md` for how the code works. Update it whenever a part changes state, a decision is made,
or a source is found. Newest entries at the top of each list.

## The film

- Long-form documentary (~25 min, 16:9), TrageDiaries-inspired: reconstructions plus the real record, told in chapters.
- English narration, Kokoro `bm_fable` while the script changes. **The final narrator is `theoddiefiles`: the "deep"
  Gemini voice (`voice_k01ub2bchiw5`, a 25-year-old Filipino man, Tagalog and English, a hint of British; picked
  2026-12-02).** Order agreed with the user: fact fixes → script final → `npx tsx apps/ozone/narrate.ts --go --final`
  (all parts, up to eight lines a request: about 30 requests, one day's quota) → `part.ts <id> layout music` → 2 fps
  previews → one full render → join. Direction is restrained: the directed read (CAPITALS, breaths, mood notes) was "too
  performative"; the cold open keeps two short pauses (`narration` in its script.ts). The other parts get the same light
  touch once their scripts are final (see src/kit/voice/CLAUDE.md).
- Spine: "the door that opened inward". Thread: survivor Jhunie Mallari. Back half: the paper trail. Ends on the
  Crans-Montana bar fire (1 January 2026).
- Built **part by part, joined at the end** (the user's call, 2026-11-27).

## Look, sound, rules (agreed)

- Three kinds of picture: a white clay 3D reconstruction (grey figures, never faces; fire as light and smoke), the drawn
  plan with every door's swing in red, and the real record (2008 PD photo, OSM map, court quotes shown as quotations).
- Every drawn or rebuilt picture carries its mark ("Reconstruction", "Illustration"); the layout is labelled illustrative.
- Score: the club's own 90s house track (written in code) that dies with the power; cello and piano; silence at the door.
- No low-poly, no screams, no bodies, no recreated flames on people.
- Every narration line names its sources (`sources.ts`); digits in captions, words in the voice.

## Parts

| # | Part | Chapter | Status | Length |
|---|---|---|---|---|
| 0 | `00-open` | Cold open + title | fixed 2026-12-02; awaiting narrator + final render | 44 s |
| 1 | `01-birdland` | Birdland | fixed 2026-12-02; awaiting narrator + final render | 2:03 |
| 2 | `02-paper` | The Paper | fixed 2026-12-02; awaiting narrator + final render | 1:45 |
| 3 | `03-graduation` | Graduation Night | fixed 2026-12-02; awaiting narrator + final render | 1:04 |
| 4 | `04-fifteen` | Fifteen Seconds | fixed 2026-12-02; awaiting narrator + final render | 2:14 |
| 5 | `05-morning` | Morning on Timog | fixed 2026-12-02; awaiting narrator + final render | 1:41 |
| 6 | `06-eighteen` | Eighteen Years | fixed 2026-12-02; awaiting narrator + final render | 2:52 |
| 7 | `07-empty` | The Empty Building | fixed 2026-12-02; awaiting narrator + final render | 2:10 |
| 8 | `08-same-room` | The Same Room | fixed 2026-12-02; awaiting narrator + final render | 2:44 |

Plan per chapter (from the pitch the user approved):

1. **Birdland**: the jazz club (1978), Birdland (1986), Westwood and the "lucky" name (1990), the refit (1991–92),
   the students, the scout memorial, room for 35.
2. **The Paper**: approved for 35; the blocked fire exit; the inward door "for good feng shui… bring the money in";
   the 1995 inspection certificate; everything that will kill them, set up before the night.
3. **Graduation Night**: Monday 18 March, the 50%-off graduation promo, packed by 8–9 pm; Jhunie with her cousin and
   friends; Sherilyn Bruan (18) at the semi-circular bar; the room as a map.
4. **Fifteen Seconds**: the spark, the smoke taken for an effect, the dead mic, the dark, the crush at the door, the
   guards, the backdraft, Jhunie pulls. Science: smoke layer, CO, cyanide.
5. **Morning on Timog** (as made): two hours to put out; firefighters separating the dead by hand, sips of gin; six
   hours to bring everyone out; 50 to East Avenue, the rest across the city; 16 named; shoes, makeup kits, jewelry laid
   out; Erlinda Mandap and her daughter's shoes; the door guard whose son, a waiter, was known only by his shoes; Ramos
   names the faults (the inward doors); inspections ordered; the vigil. Bruan at De los Santos was dropped (not
   re-checked in Esquire). **The owner's reply ("a fire safety certificate", AP 19 March) is left for ch 6 to open on.**
6. **Eighteen Years** (as made): the owner's certificate (AP); Ombudsman graft charges (June 1997); the 2001 verdict on
   Ocampo and Ng (four years, more than P25 million each, "too light", Philstar editorial); Westwood bankrupt, about
   P4 million insurance shared, at most P20,000 a life, P2,000 for an ear, Jhunie's P13,000 against almost half a million
   (GMA 2026); 12 officials cleared of reckless imprudence (2007); the 2014 graft verdict, nine names, "slapdash", six to ten
   years; four acquitted incl. Alfredo Chua (the "good luck" name, ch 1); by 2014 retired, not locatable, de Llamas QC's
   building official (Philstar 2014); affirmed April 2015; Jhunie 2026: "Walang nakulong"; "We found no record that anyone
   convicted over Ozone ever went to prison"; ends on "Nasaan ang hustisya sa Pilipinas?"
7. **The Empty Building** (as made): the building stands 19 more years; a makeshift memorial (photos of the dead, flowers,
   notes) gone by 2014; no one rents it, "some said it was haunted", "a quiet, eerie monument" (Korina Sanchez, Freeman
   2014); no marker, while the Scout memorial outside carries Mayor Belmonte's plaque for lives "nipped in their prime"; torn
   down in 2015; in 2016 a GoodAh!!! ("Open 25 Hours"), whose co-owner Boy Abunda went alone to ask the dead's forgiveness
   ("Tabi-tabi, patawad, at sana'y basbasan ninyo kami"); "the company had nothing to do with Ozone… someone asked to be
   forgiven"; 2026: almost all the foundation's officers have died, "Kami-kami na lang ang andito" (Jhunie, GMA); no marker
   today. **Dropped for lack of a readable source:** the ghost-story TV crew (Manila Bulletin 2020, 403), candles on the
   pavement (Rappler 2015), "a week before the anniversary" (Wikipedia's citation predates the demolition).
8. **The Same Room** (as made): New Year's 2026 at Le Constellation (sparklers, foam ceiling alight in 68 s, 132 in a
   basement allowed 100, an exit blocked with a bar stool, narrowed stairs, the only open door at the top "opened inward"
   (the cold open's words), 41 dead, half under 18, 34 at the foot of the stairs); the two rooms side by side; no
   inspection since 2019; Switzerland's charges and fireworks ban; the Philippine Fire Code of 2008 (typed, with the
   typewriter); "the door was against the rules at Ozone, too"; Bunye's column; "Now you have."; "find the way out… look at
   which way the door opens"; "162 people went out on a Monday night… and never came home"; in memory (162 and 41). Music
   mirrors the cold open (the party cut on "It opened inward", the A chord, the title's falling figure at the end).

## How to continue

```
npx tsx apps/ozone/part.ts <id> layout --estimate   # before any voice, so the composition can load
npx tsx apps/ozone/part.ts <id> voice layout music render
npx tsx apps/ozone/join.ts                         # all parts in ORDER → out/ozone-16x9.mp4
```

A new part needs: `parts/<id>/script.ts`, `shots.tsx`, `music.ts` (copy the nearest part), an entry in `ORDER`
(`parts.ts`) and in `films.ts`. Check names with `npx tsx apps/ozone/say.ts "Name"`; write them as `[Name](/ipa/)`.
Review: render `ozone-boards` (one still per look) or tile frames from `out/parts/<id>.mp4`.

## Sources

Read (ids in `sources.ts`): AP 19 Mar 1996; Wikipedia; FlipScience 2021/2026; GMA (Jhunie Mallari) 2026; Urban Roamer
2014 and 2025; Philstar 2009, 2010, 2014; Inquirer 2014 (feng shui door, where's the money, what went before);
Esquire 2017 (Sherilyn Bruan); Court of Appeals, Chua v. Pua, 2005 (Internet Archive PDF); Commons 2008 photo; OSM;
scout memorial (Wikipedia, Inquirer).

Blocked or not found yet:
- The Sandiganbayan 2014 decision and any Supreme Court appeal (decides whether anyone served time).
- ABS-CBN "Last Look: Ozone Disco" (2015): the page is gone; the Internet Archive copy needs a fetch permission.
- Rappler knowledge base (redirect loop). NYT and LA Times 1996 (not tried in Chrome yet).
- Claude in Chrome works for sites that block automated fetches (Inquirer, Esquire): the user allowed it; close its
  tabs when done.

## Real images

The user wants more real images (2026-11-28). In `assets/` (credit on screen and in post notes):
- `ozone-2008.jpg`: the building, May 2008 (Anyo Niminus, public domain): the only free photo of the club itself.
- `scout-circle-2009.jpg`: the memorial roundabout from above (Richmond Chi, CC BY-SA 4.0).
- `scout-monument.jpg`: the monument, bronze scouts round its base (Anonymous742621, CC BY-SA 4.0).
- `scout-plaque-2016.jpg`: the dedication plaque, the 1963 crash line ringed (Judgefloro, public domain).

Found, not used yet (Commons, CC BY-SA 4.0 unless noted): `Timog Avenue, Q.C., Nov 2026.jpg` (night, portrait);
`Tomas Morato - 11th World Scout Jamboree Memorial Rotonda, Q.C., Oct 2026 (1–3)`; `Tomas Morato Avenue, Q.C.,
Oct 2026 (1)`; `Tomas Morato Avenue.jpg` (2015, CC BY-SA 3.0); 25 more Judgefloro photos of the memorial (public domain).
Commons geosearch within 250 m of the site finds nothing else. 1996 press photos and TV footage (AP, Inquirer, ABS-CBN,
GMA) are copyrighted. **The user approved fair use (2026-11-28, "yes")**: sparingly, short, muted, credited, each tied to
what the line says. Also in assets: `qc-hall-2021.jpg` (Quezon City Hall, patrickroque01, CC BY-SA 4.0, chapter 2).

Fair-use candidates found (not downloaded yet; downloading needs the user's OK per file):
- AP, March 1996, via BBC News 2014 (976 px): the gutted building from a rooftop (`_79144659_ap96032003023.jpg`);
  President Ramos at the scene (`_79144658_ap9603200933.jpg`); a candlelight vigil (`_79144657_ap9603260531.jpg`).
  For chapter 5.
- AFP, March 1996, via INQUIRER.net 2019 (660×506, `pop.inquirer.net/files/2019/03/Ozone-disco-660x506.jpg`):
  investigators at the club's doorway sorting what was left. For chapter 5 (the shoes).
- Philstar's "On this day" posts carry an AP interior photo but with title cards burned in: unusable as is.
- Rappler 2015: candles on the pavement, survivors (for chapter 7). News5/ABS-CBN/GMA video on YouTube (not used:
  downloading from YouTube is against its terms). Photo shots use
`Photo` (Boards.tsx): a slow move over the real picture, `box` to ring the evidence.

## Open questions

- Did anyone actually serve prison time? (Jhunie, 2026: "Walang nakulong".) Needs the court record.
- Start time: 11:35 (Wikipedia), 11:45 (FlipScience), "shortly after midnight" (AP), "about 11:30" (Urban Roamer).
- Death toll: 162 (trial court) vs 161 (Court of Appeals 2005) vs 160. The film says 162.
- Doors: two (FlipScience, Bruan) vs three (Jhunie Mallari, Nelson Tomenio). The plan draws two plus the reception desk.
- Birds opened 1978 (Philstar) or 1979 (Ocampo's testimony). Wikipedia names another owner of Birdland.
- Was Serafin Pua ever charged? The 2014 convictions name Ocampo and Ng; the acquitted include Alfredo Chua.
- 50 m² floor area (FlipScience) doesn't fit 390 people; not used.

## Next session: start here

### Finishing for TheOddiFiles (2026-12-02): where it stands

The user: "finish the ozone". Order (agreed): fact fixes → script final → narrator → layout + music → 2 fps previews →
ONE full render → join with the intro. Plan and spec (local): `docs/superpowers/plans/2026-12-01-oddifiles-ozone-launch.md`,
`docs/superpowers/specs/2026-12-01-oddifiles-ozone-launch-design.md`; ledger `.superpowers/sdd/2026-12-01-oddifiles-ozone-launch/progress.md`.

**Done (2026-12-02):**
- **Every fix from the 2026-12-01 fact check** (items 1–17), tests in `script.test.ts`. Plus, from the "could add" leads:
  Fire Prevention Month (g1a, FlipScience) and the engineer still at large (e20a, Renato Diaz, Inquirer 20 Nov 2014).
  Ch 4 keeps Jhunie's order (crush before the dark; bend, fire, then the pull: f6, f9, f16). CO line now rests on
  University of Utah Health 2018 (`utah2018`). "Renato" Rivera Jr. kept (Philstar and Gulf News; Inquirer: Donato).
- **Picture notes:** ch 6 the Sandiganbayan in a real photo (SJasminum 2023, CC BY-SA 4.0, depth recipe, look A) at e15;
  the money scene rebuilt (₱150,000 ordered per life, stamped bankrupt, emptied; ₱20,000 paid beside it); VerdictCard
  says "Fine, each" and shows the damages; Roster: Mamaid and de Llamas still at City Hall, Diaz's warrant. Ch 7 y8 from
  a new low oblique angle (`ACROSS.oblique`). Ch 5 corridor lightens sooner; a dark floor under the captions on the shoe
  table. Ch 4 AFP doorway captioned (shoes and belongings). Kept on purpose: ch 4's crawl on black.
- **Cues follow the take:** `said(L, id, words)` replaces every hand-measured offset (src/kit/voice/phrases.ts).
- **Join** puts the channel intro after the cold open and writes YouTube chapters into the `.md` (`chapters.ts`).
- **post.md:** corrected sources, new notes (the fine, names, smoke), every CC BY sound credited, AI narrator disclosed,
  the "Upload helper (paste into Claude in Chrome)" section. Template: `apps/oddifiles/upload-prompt.md`.
- **Channel art:** `apps/oddifiles/out/oddi-profile.png`, `oddi-cover.png` (Brand.tsx).

**Review 2026-12-03** (the user: music doesn't transition smoothly; improve chapter transitions; the channel intro is
too basic, wants dramatic camera shots of the 3D). Measured on the rendered parts and previews:
- Every seam is a stop-start: each part's master fades its own music out (`fade: 1.2`), dips to black, then a 4–4.5 s
  `ChapterCard` on plain black with one low note and near silence, then the next score starts cold. 8 times in the film
  (~36 s of black cards). Same "dip to black" the user rejected on Seven Plates.
- Intro (6 s): flat line map, three small windows, typed name. No camera, no depth.
- Long single boards: ch 6 roster ~30 s and ~2:50 of flat boards with almost no 3D; ch 8 side-by-side table ~25 s and
  the section diagram ~25 s.
- The user said yes to all (2026-12-03). **Done (code + score-only mixes, nothing rendered):**
  - Inaudible bass: `F0`, `Bb0`, `G0`, `A0` notes (22–29 Hz, under the master's 30 Hz cut) in ch 5–8 were the holes in
    the "bass alone" passages; raised an octave. Test in `sound.test.ts` (octave 0 forbidden).
  - Ch 1: 11.7 s of digital silence under the memorial map and plan (b14→b15) now holds A2/A1 quietly.
  - Ring-over: `RING` (3 s), `partSession`, `finish` in sound.ts; every score's last chord runs 3 s past its picture. Club
    track → club track seams (2→3, 3→4) fade the outgoing take by the picture's end instead (two takes would flam).
  - `join.ts` + `joinGraph.ts`: 1 s dissolves between all pieces, sound from each part's music.wav placed at its start
    (the ring overlaps the next), 3 s of black at the end, refuses a music.wav that doesn't match its render.
    Smoke-tested on dummy clips. `chapters()` takes the overlap.
  - Chapter cards gone: `ChapterTitle` (Boards.tsx) drawn by PartFilm over each chapter's first shot, which now starts
    at 0; the end-of-chapter fades to black removed in 01–07 (00 and 08 keep theirs).
  - Vitest is broken in this environment since 2026-12-03 01:39 (every file: "Cannot read properties of undefined
    (reading 'config')", even untouched ones); checks were run with tsx instead. Typecheck clean.
- **Still to do:** see "Style guide adopted" below.
- Measured against the user's style guide (TrageDiaries/LEMMiNO, pasted 2026-12-03): Kokoro speaks at 162 wpm (guide
  130–145), holds median 1 s (guide 2–4 s after revelations; 16 of 155 are ≥ 2 s). No clock-time markers through the
  night. No grain or fog in the grade. Thumbnail not made.
- **Style guide adopted (the user, 2026-12-03: "yes to all", and likes its workflow).** Saved as
  `.claude/skills/reel-documentary/style-guide.md` + a "House style" section in that skill. Done (nothing rendered but
  stills):
  - Stills of the 8 chapter openings: titles read over 2, 4, 5, 7, 8. Fixed: ch 1 (the "May 2008" heading now waits for
    the title to leave), ch 3 (the calendar starts aside and dollies in: `DateCard aside`), ch 6 (the ribbon fades in
    after the title). Re-checked in stills.
  - Grade: `Grade.tsx` (grain, vignette) over every part.
  - Holds: 27 lines after key revelations now 2.5–3.5 s (k7 k8 k12 p3 p7 p9 p13 g8 g10 f4 f5 f12 f15 f17 f21 m4 m9 m11
    e11 e24 y6 y8 y16 z7 z8 z9 z21). Layouts re-run on the Kokoro takes: 00 57.7, 01 124.8, 02 101.0, 03 69.5, 04 142.5,
    05 102.9, 06 189.6, 07 132.2, 08 171.2 s (about 18:12 before the intro).
  - Clock times: `clocks.ts` (ch 3 8–9 PM, near midnight; ch 4 ≈ 11:35 PM, hedged; ch 5 ≈ 2 AM, afternoon; ch 8 1:26 AM,
    +68 s), drawn top right by PartFilm (`ClockStamp`).
  - Music under titles: `titleSwell` in 05–08, ch 4's club track from 0.4 s (carries ch 3's through the dissolve). Score
    alone under the titles now 1.6–3 dB above the rest of each chapter (was ~5 dB below in 4–8).
  - Braams toned down: no swell into the lights-out (ch 4); the booms in ch 0 and 4 quieter and low-passed; timpani 0.6.
  - Narrator: `style: "unhurried and understated"` on theoddiefiles (narrators.ts). Audition 2–3 lines on lite and
    measure wpm (target 130–145) before the film is read.
  - Thumbnail: `ozone-thumb` (Thumbnail.tsx), three ideas: the front at night (OZONE / 1996), the candles (162), the
    inner door in red (IT OPENED INWARD). The door works; 0 and 1 re-framed and night-graded, not yet re-rendered.
  - The OddiFiles intro rebuilt (9.5 s): clay islands (`apps/oddifiles/islands.ts`), pins rise with typed labels, dive
    into the Ozone pin, Ozone's night street then the section model with red doors, back to the islands, name + stamp.
    New music (no timpani, swells or booms; the club through the walls). Code only: not rendered yet.
  - `apps/ozone/stills.ts` renders stills with one bundle.
- **Long single boards (2026-12-03, evening), code only:** a slow camera (`view`, `camStyle` in Boards.tsx, keys with
  `camBetween`) on `Roster`, `ConstellationSection` and `SameRoom`. Ch 6 roster's second visit (e18→e20a, 29 s): wide on
  the terms → the acquitted and Chua → the names with their statuses → close on Diaz's warrant (3.2 s blends). Ch 8
  section (z2→z8, 33 s; z9): close on the sparklers → out for the 68 s clock → the basement → the blocked exit → the
  stairs and the door in one frame → close on the inward door; for the 34, the stairs' foot. Ch 8 table (z10→z13, 23 s):
  down a row as each is said, then over to Le Constellation for "its last inspection" (`E.inspected`). Clock, place and
  marks stay fixed. Not seen yet: needs stills (ch 6 @ ~124, 129, 137, 148 s; ch 8 @ ~15, 25, 33, 38, 44, 55, 66, 78 s).
- **Next:** (needs the user's yes) stills of the new camera moves; intro stills, then the intro render (`make.ts`);
  thumbnail re-render; then the narrator (lite audition for pace first), previews, one full render.

**Next** (ask the user before every render, previews and stills included: root CLAUDE.md, 2026-12-02):
1. Review the 2 fps Kokoro previews (`out/previews/<id>-preview.mp4`, made 2026-12-02 morning) and fix what's off.
2. **16:00 PH (main quota resets):** the narrator, one chapter a request, cold open first, check it, then the rest:
   `npx tsx apps/ozone/narrate.ts --model main --groups "k1-k12"` (dry run) → `--go`; then
   `--groups "b0-b15;p1-p14;g1-g10;f1-f21;m1-m15;e1-e25;y1-y17;z1-z23" --go --final`. ~9 requests, ~$0.44.
3. Per part: `part.ts <id> layout music`; 2 fps previews again (sync check).
4. One full render per part (`part.ts <id> render`, concurrency 1, Idle, cores 4–5): about a day.
5. `npx tsx apps/ozone/join.ts` → check length (parts + 6 s), −14 LUFS, the chapters in `ozone-16x9.md`.

**Open leads (not in the film):** Belmonte's 2008 door ordinance (needs a source), the Manor Hotel link, the Fire Code's
yearly inspections (RA 9514 Sec. 11.2(a)(1)), "the worst fire in Philippine history", Jhunie's age (16 or 17).

### Before the review (2026-12-01)

**All nine parts (00–08) are made.** Join with `npx tsx apps/ozone/join.ts` → `out/ozone-16x9.mp4`
(+ `ozone-16x9.md`). The user still has to review the whole film (1–8 have had no feedback) and the typewriter. Then apply
their notes per chapter and re-join. The chapter 8 parallels, all sourced:

| | Ozone, 18 March 1996 | Le Constellation, 1 January 2026 |
|---|---|---|
| who | students, graduation promo | young, New Year's; half the dead under 18 (14–39) |
| crowd | 390 in a room approved for 35 | 132 in a basement allowed 100 (164 in all); advertised up to 400 |
| ceiling | foam and egg cartons | acoustic foam, DIY; ceiling fully alight in 68 s |
| way out | one door, opening inward | one usable route: the stairs (narrowed 3 m → 1 m), then the conservatory door, opening inward |
| fire exit | blocked by the building next door | blocked by a bar stool / locked |
| the door | backdraft when it opened | a 'whoosh' as the ground-floor door opened |
| the dead | piled waist-deep in the corridor | 34 found at the bottom of the stairs |
| papers | permits without inspection ('slapdash') | not inspected since 2019, required yearly; 2018–19 faults never fixed |
| after | 18 years of courts; no record of prison | owners charged (max 4½ years), 9 under investigation incl. the mayor, bail CHF 200,000 |
| law | Fire Code rewritten in 2008 (RA 9514: locking exits, overcrowding, permits without an FSIC: up to 6 years) | indoor pyrotechnics banned in the town within a week, nationwide within three months |

Also: a Filipino-Italian among the injured; Bunye (Jan 2026): "Many young people today have never heard of Ozone."
Photos (CC BY-SA 4.0 / CC BY 4.0): the bar under tents the day after; its snowed-over sign; the memorial tent of candles
in the snow (pairs with ch 7's candles); the mourning ceremony; the town's pyrotechnics ban notice. Manila Bulletin's
pages sit behind a bot check (not passable); Bunye's column is mirrored on SunStar.

### Typed quotes and the typewriter (2026-12-01)

The user asked for a realistic keyboard sound. The keys were a synthesized click at random intervals. Now every quote typed
on paper (`QuoteBoard`, and ch 2's waiter `NewsClip`) types in a typist's rhythm (`src/kit/doc/typist.ts`: quick inside
words, pauses at spaces and punctuation) and a real keystroke lands on each character (`src/kit/music/typewriter.ts`:
"Smith-Corona Prestige Auto 12 typing", lonemonk, **CC BY 3.0, credit in post.md**, cut into 32 clean keystrokes, the
motor clutch's click kept ahead of each strike; spaces duller). A part's `times.ts` makes each quote with `typed()`
(`typed.ts`); shots pass `typing={typingAt(q, from, t)}`, music calls `typeQuotes(s, [q])` (sound.ts, stem −27 LUFS).
Re-rendered: ch 1 (good luck), ch 2 (feng shui, the charges), ch 5 (the guard's son), ch 6 (slapdash). The other
`NewsClip`s (ch 3, 5, 6) still reveal silently: they type far faster than anyone could. If the user meant a computer
keyboard, CC0 IBM Model M recordings are on Commons (`Typing - Model M 1986.ogg`).

### Credits to carry into post.md

- Typewriter sound: "Smith-Corona Prestige Auto 12 typing" by lonemonk, CC BY 3.0, Wikimedia Commons.
- Scout memorial plaque photo: KisekiLacroix, 2014, CC BY-SA 3.0 (ch 7). Boy Abunda: CHED Region 1, 2018, public domain.

### Before chapter 6 (kept for reference)

1. Parts 00–05 are rendered and joined (`out/ozone-16x9.mp4`). Ask the user to review chapters 1–5.
2. Then chapter 6 (Eighteen Years): open on the owner's "we had a certificate" (AP, 19 March 1996: Ocampo denied blame,
   the disco "had a fire safety certificate from the Bureau of Fire Protection"). Sources for the verdicts are in
   `sources.ts` (gma2014, gma2015, sunstar2014, philstar2007, inqmoney, wiki2001). Still open: did anyone serve time.

## Log

- 2026-12-03 (night): **The film is finished:** `out/ozone-16x9.mp4`, 19:13, −14.7 LUFS, true peak −0.6 dBFS, 197 MB,
  chapters in `ozone-16x9.md`, the new 3D clay intro after the cold open. Stops on the way: a font-load timeout
  (`part.ts` render now passes `--timeout 120000`) and ch 8's clock cue (`clocks.ts`: "seconds later", the take says
  "Sixty-eight"). The intro's Ozone clip moved to the dance floor (03-graduation @ 42.2 s, `apps/oddifiles/cases.ts`).

- 2026-12-03 (evening): **The narrator read the film** on main (`theoddiefiles`, deep voice): 9 requests, one per chapter,
  all cut cleanly, `--final` (every part's voice.json now points at it). Speech alone 127–166 wpm (ch 4 fastest), p9
  flagged quick (1.3 s, 2.6 s hold after): kept. Layout + music re-run: 00 58.0, 01 133.2, 02 108.0, 03 72.0, 04 141.1,
  05 101.8, 06 198.1, 07 147.2, 08 189.6 s (≈ 19:09 before the intro); −18 LUFS each, ch 7 limiter 3.3 dB. **The user:
  "no need for the preview"**: straight to the full render. Running in the background: parts 00–08, then
  `apps/oddifiles/make.ts` (the intro cuts its Ozone clip from 03-graduation.mp4 at 34.2 s: check that frame still shows
  the dance floor), then `join.ts`. Log: `out/render-2026-12-03.log`.

- 2026-12-03 (evening): slow cameras on the long boards in ch 6 (roster) and ch 8 (section, table); see "Long single
  boards". Nothing rendered.

- 2026-12-02 (morning): All 17 fact-check fixes and the picture notes applied (see "Next session"); `said()` cues;
  join with the intro and chapters; post.md upload helper; channel art. Kokoro re-voiced 01–04, 06–08; 2 fps previews of
  all parts rendering. The narrator waits for the main quota (16:00 PH).

- 2026-12-01 (evening): Reviewed and fact-checked the joined film (17:16) at the user's request. Read every script and
  tiled one frame every 4 s. Re-read FlipScience, GMA 2026, Philstar 2010, Inquirer 2014 (two pieces), both Wikipedia
  articles, RA 9514 and Bunye in Chrome. Six must-fixes, eleven smaller ones and new leads are in "Next session: start
  here". Nothing changed in the film yet.

- 2026-12-01 (later): Chrome connected. Chapter 7 revised and rendered (2:10): ABS-CBN "Last Look" (17 February 2015, via
  the Internet Archive: shops came and went at the front, the club behind abandoned, the land sold and cleared) and
  Rappler (21 March 2015: demolished a week before the 19th anniversary; survivors with candles on 18 March 2015) added;
  new beats: three shops lighting up at the front (`tenant`), candles at the foot of the hoarding (`candles`, the
  `vigil` framing). Manila Bulletin stays behind a bot check (not passed); the ghost-story TV crew is still out.
  Chapter 8 (08-same-room, 2:44) researched, written, voiced, scored, rendered: `BoardsSame.tsx` (ConstellationSection,
  SameRoom, InMemory), `R.last` (the empty dance floor, the inner door's red swing, opening into the room), the ch 6
  ribbon once more (1996 → 2008 → 2026), the Fire Code typed. `post.md` written for the whole film; `join.ts` now copies it
  beside `out/ozone-16x9.mp4`. Test added: `script.test.ts` (sources exist, ids unique, no digits in the voice).

- 2026-12-01: The typewriter (see "Typed quotes"), ch 1, 2, 5, 6 re-rendered. Chapter 7 (07-empty, 1:59) researched,
  written, voiced, scored, rendered:
  - New sources: Korina Sanchez, The Freeman, 5 March 2014 (`sanchez2014`); the Scout memorial's Belmonte plaque, photo
    2014 (`plaque2014`); PEP.ph, 13 October 2016 (`pep2016`: GoodAh!!! on the site, Abunda speaking to the spirits);
    Philstar 15 May 2016 headline (`philstar2016`: "Open 25 Hours"); FlipScience 2026 now quoted on the memorial and the
    2015 demolition; Urban Roamer 2014 ("decrepit and abandoned… no marker"); GMA 2026 (the foundation's officers, "only us
    left"). Wikipedia's demolition line cites ABS-CBN's "Last Look" of 17 February 2015, which predates it.
  - Blocked: web.archive.org can't be fetched here; Manila Bulletin and Rappler return 403; Claude in Chrome wasn't
    connected. No free photo of the site today (the Oct 2026 Commons photos of the circle don't show it).
  - New picture: `R.years` (recon/years.ts, its own scene): across Timog at night, the shuttered front of the 2008 photo;
    the memorial going up on the shutter (blank photo frames, never faces; notes; flowers) and down, paper scraps left;
    weathering; the hoarding, the building coming down in dust; a new lit shop (illustrative); grey figures on the
    pavement fading one by one. Framings in `ACROSS` (poses.ts). Boards: `YearStamp`, `Prayer` (the Tagalog phrases lit in
    turn, the translation in the captions). Real photos: the Belmonte plaque, Boy Abunda.
  - Sound: night traffic under the street shots; a piano note per year on the counter; the club's track muffled for a few
    seconds on "haunted"; the falling figure at the plaque (ch 1's scouts) and at the end, a step short of home; silence
    under "nothing"; distant demolition; the shop's hum.

- 2026-12-01: Chapter 6 (06-eighteen, 2:52) researched, written, voiced, scored, rendered; joined 00–06: 12:22, −14.3 LUFS:
  - New sources: Philstar editorial 18 March 2001 (`philstar2001`: four years, P25 million each, "too light"); Philstar
    21 November 2014, Punongbayan (`philstar2014`: the nine names, the four acquitted, Macapugay retired, de Llamas QC's
    building official, the rest "retired or could no longer be located"; the 2001 and 2007 dates); GMA News 22 May 2026,
    Jamil Santos (`gma2026`: Jhunie: "'Di ba sinabi nila nanalo kami? Walang nangyari. Walang nakulong", the P13,000
    insurance against almost half a million spent, "Nasaan ang hustisya sa Pilipinas?"). The GMA text uses only
    gender-neutral Filipino forms; the film keeps Jhunie without pronouns.
  - **Did anyone serve time?** Still no record either way. No Supreme Court decision on the Ozone graft case found
    (G.R. 247563, 2023, which acquits a Macapugay, is a different graft case: a C-3 road warehouse). The film says "We found
    no record", as our own finding. Rappler, Inquirer 652030, Manila Standard, Coconuts block fetches (403/TLS).
  - New boards (Boards.tsx, chapter 6): `YearsRibbon` (thirty years from the fire, a gliding camera, cards on their day,
    a bracket, prison terms drawn hollow to scale with "served: no record found"), `VerdictCard` (2001), `MoneyScale`
    (pesos as squares by area, a camera that dives to find P20,000 and P2,000), `Roster` (2014: nine guilty, four
    acquitted, statuses), `SaidBeside` (words in Filipino beside a photo, right side), `Asked` (the closing question).
    The ribbon is the chapter's spine, visited four times, further along each time.

- 2026-12-01: Chapter 4 render finished. Chapter 5 (05-morning, 1:41) researched, written, voiced, scored, rendered:
  - New sources: AP 19 March 1996 read in full (fire out about two hours later; firefighters separating the dead with bare
    hands and stopping for "sips of gin"; 16 identified; shoes, makeup kits, jewelry laid out; Erlinda Mandap, 45, found
    only her daughter's shoes; door guard Remy Menguis "I could not do anything", son Russel among the dead; Ramos "terrible
    tragedy", inspections ordered; Ocampo's certificate). Manila Bulletin reports reposted to soc.culture.filipino on
    22 March 1996 (`mb1996`: six hours to retrieve the bodies; 50 to East Avenue Medical Center; the guard "Remy Mendez,
    38", his son a waiter "only recognized through his shoes"; Ramos's afternoon inspection naming the lone exit, no exit
    lights and inward doors; state of calamity). The Bulletin's counts differ between its articles; police said "under
    control an hour later". Reuters' video record now redirects (not read). Inquirer "In retrospect" and "What Went
    Before" (691244) return 403 to fetches: try Chrome.
  - New picture: `R.after` (the room blackened, from inside down the corridor, daylight coming up: `mode: "after"`,
    `dawn`), `R.table` / `R.alone` (a long table of clay shoes, makeup kits and jewelry on black; then one pair left:
    `mode: "table"`, its own small scene in scene.ts), `HospitalMap` (Metro Manila's main roads from OSM, `city.gen.ts`,
    hospitals located with Nominatim; regenerate with scratchpad `osm/city2ts.mjs`), `SaidOver` (words set beside a
    real photo). Real pictures: AP rooftop, AP Ramos, AP vigil (fair use, credited on screen). The AFP doorway stays
    only at the end of ch 4.
  - The guard isn't named in the narration (Menguis vs Mendez).
  - Joined 00–05: the film so far is 9:30, −14.3 LUFS, peak −1.1 dBFS.

- 2026-11-28: The user: "review each chapter and apply improvements for people, its ok to show a picture of them …
  avoid repetitive scenes … it shows were lazy". Done across 00–04 (render running when the user paused):
  - Faces: Birdland's players as a portrait wall (Commons: Velasquez, Alcasid, Valenciano, Rivera, Padilla, Ritenour,
    Benoit, Lewis; Janno Gibbs has no free photo); Sherilyn Bruan (2015 'SCARvivors' portrait, fair use) in ch 3 and,
    cropped to her face with her words, in ch 4; Jhunie Mallari at the site (Rappler 2015) in ch 3 and in the GMA
    'i-Listen' interview (2026) in ch 4. No photo found of Pua, Ocampo, Ng or Chua. All in `assets/people/`.
  - **Jhunie Mallari is a man** (photos, "Kuya Jhunie"); the script had "she". Lines now name Jhunie, no pronouns.
  - Repeats removed: the street shot now only opens ch 0 (ch 2 ends on the traced front titled "Ozone"; ch 3 opens on a
    March 1996 calendar; ch 4's guards are a close shot of the shut doors, `R.shut`); the dance floor has four angles
    (ch 0 the white model, ch 1 from the mezzanine `R.mezz`, ch 3 from the DJ booth back to the door `R.reverse`, ch 4
    the original); the 35→390 count is only in ch 3 (ch 0 shows `Numbers`, 390 against 35); the plan's crowd-flow
    only in ch 0 (ch 4 has `DoorDiagram`); `R.arc` only in ch 0 (ch 2 has `R.door`, the inner door alone); ch 4 uses
    the section once (the gases are `GasCard`, the backdraft is `R.rush` down the corridor); news quotes are
    `NewsClip` (UPI, Inquirer), court quotes stay `QuoteBoard`, survivors speak beside their photo (`Portrait`);
    the materials shot is lit by the first fire (`R.materials`), cartons visible.
  - Chapter 4 finished: f1–f21 (2:14): the inward door ("even ten people pushing"), Jhunie pulls, the guards held the
    doors (some reports), the backdraft, Bruan's words, the crawl, Jhunie through three doors (46%), foam and egg
    cartons, CO and HCN (FlipScience), the corridor "piled waist-deep" over the AFP doorway photo. DJ not named
    (Marvin/Mervyn Reyes disagree).
- 2026-11-28: The user approved fair use for 1996 press images. Chapters 2 and 3 written, voiced, scored, rendered:
  02-paper (1:45: City Hall photo, the papers stamped as they're named, the plan's size, the exit built over and where
  it may have led, the doors in 3D, the waiter's words, the court's checklist, the 1995 certificate and the charge's
  words, the owner's certificate "claimed", every paper stamped); 03-graduation (1:04: the date on Timog, UPI's words
  on the 50% promotion, Bruan's walk in drawn on the plan with the track opening up as she passes the inner door, the
  floor, Jhunie's knot of friends with seventeen dimming, the count from 35 to 390). New boards: `PaperStack`,
  `Checklist`, `PlanStudy`; `QuoteBoard` takes a `kicker`; the plan's title block moved to the top right (off the
  captions) and the fire exit's label is now "to the building next door" (sources differ on kitchen vs restroom).
  **Chapter 4 must change:** f7 introduces Jhunie again ("had just finished high school… cousin… friends"); chapter 3
  now does that.
  Research (2014–15 verdict, GMA/SunStar/Philstar/UPI/AP): seven QC engineering officials + Ocampo and Ng convicted of
  graft 20 Nov 2014, 6–10 years, affirmed April 2015; Macapugay acquitted 2007 of reckless imprudence (a different case);
  DJ Marvin Reyes (AP); Ramos called it a "terrible tragedy" and ordered inspections; Erlinda Mandap found only her
  daughter's shoes (AP). Still unknown: whether anyone served time.
- 2026-11-28: v2 joined: the film so far is 3:36, −14.3 LUFS, peak −1.3. The user: "chapter 1 needs further improvement as well. we can start with 2 and 3 after". Self-review found
  a date list over 36 s of one static drawing. v2: new opening line b0 over the real 2008 photo ("Shuttered… with no
  name on it", which sets up the chapter's theme of names); the elevation is now traced from the photo, its lines drawn
  over it before the photo fades (`NamesBoard` photo/draw); Birdland's lit sign with the performers going up on it and a
  150 turned-away counter, its bulbs dying circuit by circuit on "the jazz stopped" with clicks and a mains hum that
  cuts (`MarqueeBoard`, `marquee.ts` shared by picture and sound); Westwood as a board table from above, a chair per name,
  Chua's chair empty and red, Pua off the table at the end of a dashed line (`BoardTable`, replaces `CompanyBoard`).
  Then the user: "i think we need more real images". The memorial line is now real photos (the roundabout from above,
  the bronze scouts, the plaque with its 1963 line ringed) before the lit map. See "Real images".
- 2026-11-28: 01-birdland rendered (1:55) and joined: the film so far is 3:28 (00 + 01 + 04 opening), −14.3 LUFS.
  Polish waiting for the next render of 01: the court reference on the company board moved off the captions.
- 2026-11-28: Claude in Chrome connected: read the Inquirer and Esquire pieces. Court of Appeals 2005 decision found
  (ownership, the "good luck" name). Chapter 1 scripted around it. Reception desk added to the plan. PROGRESS.md started.
- 2026-11-27: Mock (look, voice, score) approved for fixes; fixed figures, street shot, last shot, sourced layout, name
  pronunciation (`[Name](/ipa/)` in the voice step). Restructured into parts; 00-open and 04-fifteen rendered and
  joined (1:33, −14.5 LUFS).
- 2026-11-27: Research, three story angles; the user chose long-form, TrageDiaries-inspired, all angles as chapters.

## Rework (2026-12-04): TrageDiaries method

Spec `docs/superpowers/specs/2026-12-04-ozone-rework-design.md`, plan `docs/superpowers/plans/2026-12-04-ozone-rework.md`,
ledger `.superpowers/sdd/2026-12-04-ozone-rework/progress.md` (all local). First cut kept as `out/ozone-16x9-v1.mp4`.

- Task 1: `npm test` works again (`src/test.mjs` starts vitest from the "C:\" spelling; a "c:\" shell loaded vitest
  twice). Use `npm test -- <files>`, not bare `npx vitest`. Suite 445/445.

### Rework: source checks (Task 2)

- **Permits:** who = the city engineering office; the papers (philstar2007) point to an assistant city engineer as the one
  who approved them. Wording allowed: "City engineering officials approved two building permits and a certificate of
  occupancy despite faults in the design and in the electrical and safety systems" (gma2014), "despite non-compliance
  with the building code" (sunstar2014); the court: "There can never be a slapdash approval…" (gma2014). The line
  "without the inspections the law required" rests on gma2014 + gma2015 (as e17 does now).
- **Carry:** mb1996: "It took six hours for government personnel and volunteers to retrieve the victims' bodies". A
  shot of rescuers carrying a still figure out is supported; carrying *survivors* is not shown. Firefighters separating
  the dead by hand: ap.
- **Guards:** esquire (Sherilyn: guards kept the door to the outside shut), flip, wiki. Keep "some reports say".
- **DJ microphone:** flip ("the DJ's microphone stopped working"; ~15 s to the power failing).
- Tasks 3–7 (2026-12-04): text off the screen (text.test), `.srt` from the join (srt.ts), jointed figures + 10 motions
  (figure.ts, motion.ts; 3.6 ms to pose 390 a frame), paths (paths.ts), the scene draws them (`cast`, `crowdMotion`),
  new part order (folders moved; `retired/` for Birdland and the empty building; v1 renders in `out/parts/v1/`).
  shape.test.ts red until the chapters are rewritten. Next: one stills ask (text + moving figures, timed), then the
  chapters (Tasks 8–13).
- Task 6 stills read (2026-12-04): line-up and moving crowds read; text clean. The rush shot (03-fifteen@63) is too dark:
  fix with ch 3's shots.
- **Scripts rewritten (Tasks 8–13, step 1–3, 2026-12-04):** all seven `script.ts` files follow the spec's beat sheet.
  Estimated 20:14 before the intro, the night 50.7% (≥ 50% in shape.test). Silent holds: g10 65 s (party), f12 75 s
  (after "and the fire came with it"), m14 55 s (after Ramos). Payoffs: luck (b10 → e19), foam (f18 in ch 1 → f18b/f20
  in ch 3), "It opened inward" (k7 → f9c → z7). Retired lines brought back: b1/b6/b9/b10/b12 (ch 1), y7/y8/y15/y16
  (ch 6), y9–y13 (ch 5). New: k0, g3a, g5a, g5b, g7a, f9a–f9c, f18b, h1 (haunted: sanchez2014 + abscbn2015), r1, r2.
  Left out to keep numbers few: the ₱25 m fine, 46%, ages, 34 at the stairs, the Fire Code, Swiss aftermath, the ear,
  Diaz, Bunye's column. Kokoro drafts done: 16:59 before the intro (open 1:03, club 2:10, graduation 2:34, fifteen 3:46, morning 2:31,
  answers 2:36, same room 2:19), night 52%. `out/script-rework.md` is with the user (Task 14) before any
  picture work. Old shots still reference removed line ids: each chapter's shots are rebuilt after the user's read.
- **Pictures and sound rebuilt (2026-12-04):** every part's `times.ts`, `shots.tsx`, `music.ts` rewritten for the new
  lines; 21 new poses (moving people: the queue on Timog, following Sherilyn in, the DJ's dead mic, the crush, the
  guards, the backdraft, the crawl, the firefighters, the carry), the neighbour's building (`next` in scene.ts), the
  opening line (`Disclaimer`). Tests 58/58 incl. shape.test. Next: stills of the new shots (ask), fixes, narrator.
- **Stills read (2026-12-04, 51 stills, `out/sheets/rework-1..6.png`):** ch 4–6 fine. Fixed in code (tests 58/58):
  wayIn (camera was looking through the awning: now above it), materials before the fire (`lift`, new Pose fill
  light), followIn (further back and higher, the reception light on in party mode), lobby (high corner by the main
  doors, off the walkers' path), throughCrowd (`clear` 1.6, camera 2 m), the "Near midnight" clock now off before the
  silence, djMic (fire 0.1–0.25: was blown out), rushAbove (smoke sheets above a `cut` are hidden: from above they made
  it black), inCrush (over the heads), backdraft/hallway (the fallen start inside the corridor, not on the street at
  the lens), smokeLow (camera was inside the bar), corridorAfter (at the threshold: the front wall filled the frame),
  the disclaimer 28 px. Kept: the cold open's purple party light. Re-rendered (the user: "show me the stills"): all 14 read right (`out/sheets/fix1-a/b.png`); then djMic moved left of the
  deck post at x 4.2 (it hid the DJ) and rushAbove straightened along z (`fix2.png`). Next: narrator (Gemini).
- **People redrawn (2026-12-04, mock, not in the film yet):** the user liked mannequins but not the capsule figure
  ("too capsuly or roundy"). `recon/mannequin.ts`: one continuous body (a distance field of flattened ellipsoids,
  rounded boxes and tapered limbs, blended only where bones meet), meshed in a spread pose so hands and thighs never
  bridge, skinned on the CPU to figure.ts's rig (every motion works). Sloped shoulders, jaw and chin, flat hands, shaped
  feet. 16.5k verts close up (2.7 s to build once, ~1 ms to pose), 7.3k for crowds. Mock `ozone-figure-mock` #0
  (old vs new, four motions) and #1 (crowd in party light) look clean: no strings, no pinholes. Waiting on the user's
  verdict; if yes, the scene swaps its instanced bones for skinned bodies (coarse mesh far off, helmet/coat kits).
- **People, round 2 (2026-12-04):** the user: the smooth mannequins "look robotic not human". Now dressed and varied
  (`Look`: man/woman build, tee/long/tank, jeans/skirt, short/buzz/long/pony/bob hair, shoes; clothes are the body grown
  ~1 cm and cut at a hem, each a shade of clay via vertex colours), ears, brow, nose and chin (still no eyes or mouth),
  heights ±3% and women 6% shorter. motion.ts: idle stands on one leg (hips and shoulders tilted, free knee loose,
  soft elbows; some hold a drink or have a hand at the pocket), dancers' elbows bent and arms out of step, hips sway.
  Motion tests 7/7. Mock stills not rendered yet (waiting on a yes).
- **People, round 3 (2026-12-04):** the user: "no need to be dressed. can we generate more mannequin designs so i can
  select". Clothes and hair dropped. `Look` = man/woman × `Build`: A smooth, B sculpted (chest and ab planes,
  collarbones, biceps, thigh and calf muscles), C fashion (slim, long neck, small head, no ears), D everyman (belly,
  soft shoulders, thicker neck). Design sheet `ozone-figure-mock` #0 (A–D, man + woman), #1 (heads and shoulders),
  #2 (finishes: grey clay, white gloss, terracotta, graphite). Raised dance arms twist so elbows bend toward the head.
  Meshes clean (≤ 14 flipped triangles standing or walking). Waiting on a yes to render, then the user's pick.
  Rendered and read (2026-12-04, `out/stills/ozone-figure-mock-0..2.png`). Flaws to fix in whichever is picked: brow reads as a visor and the nose shadow as an open mouth, knee bumps, arms hang too far from the body (most on the women), a ring at the elbow, B's abs read as a plate. Waiting on the pick.
- **People, round 4 (2026-12-04):** the user: all four designs "look too ai". Proposed artist-made bodies instead of code-drawn ones; the user asked to see MakeHuman (CC0 exports, realistic, sliders for age/sex/weight/muscle) and Quaternius (CC0, free set = two muscular game-style bodies) first. Reference sheet in the session scratchpad (`refs/people-sources.png`). Mixamo (mocap, needs the user's Adobe login) and hiding the bodies also offered.
- **People, round 5: MakeHuman (2026-12-04):** the user: MakeHuman's grey bodies "perfect", asked for distinct characters (soldier etc.) in a mock. Built: portable Blender 4.5 + MPFB 2.0.18 in `.state/tools/blender`, asset packs installed (`people/install_packs.py`), `people/build.py` + `people/cast.json` (9 characters: bare body, soldier, rescuer, guard, DJ, two clubgoers, student, older man; game_engine rig, clay material, hair alpha only) → `out/people/*.glb` in ~30 s. `recon/people.ts` loads them and retargets our 11-bone motions onto their rig. Mock: `ozone-figure-mock` (FigureMock.tsx, frames 0 stand / 1 move / 2 crowd). Fixed: non-default sliders exported the default body under clothes fitted to the shaped one (now `TargetService.bake_targets` before baking; build.py refuses leftover shape keys); hair was dark patches (now clay-grey keeping alpha); bare body removed from the crowd. Licences: base + hats02/pants01/shirts01 CC0; hats03, pants02, shirts03, suits03, equipment03 CC-BY → credit in post.md. Open: the user's verdict on the re-rendered mock; MakeHuman people have faces (the film's rule was "never faces"); crowd performance (~390 people) when swapped into scene.ts.
- **People, round 6: low detail (2026-12-04):** the user: the MakeHuman people "are better but they don't need a very high detailed look". build.py now uses MakeHuman's low-poly body proxy (male1591 / female1605, ~1.3k verts, CC0) in place of the 13k base mesh, decimates every garment to ≤1,200 verts and smooths its folds (`plainer`), hair texture 128 px (soft clumps). Busy clothes swapped: soldier without the pouch vest, rescuer in plain coveralls, clubber woman in a tank top, not the ruffled disco top. All nine .glb 5 MB (was 19 MB). Mock not re-rendered yet (waiting on a yes). Re-rendered 2026-12-04 (`out/stills/ozone-figure-mock-0..2.png`): reads as plain people, crowd
  fine in party light. Flaws from the decimation: gaps at hems (white bands at the DJ's and student's waists, dark rims at
  necklines and cuffs), clothes thin where they meet skin. Waiting on the user's verdict.
- **People, round 7: fixed (2026-12-05, the user: "fix"):** build.py keeps every garment's open edges (hems, collars,
  cuffs) where MakeHuman fitted them (decimate and smooth only touch inner vertices), and lifts each garment off the skin
  (7 mm, +4 mm per later layer). Skin masks stay baked: removing them let the body poke through coarse garments, and
  forcing normals outward broke double-layered clothes (tried, reverted). Two outfits that cut down badly swapped:
  soldier's cargo trousers (211 verts, spiky) → straight-leg jeans; rescuer's coveralls (17.9k verts, jagged at 1.2k) →
  casual suit. Mock re-rendered: all nine clean.
- **People in the film (2026-12-05, the user: "yes"):** `recon/crowd.ts`; Recon waits for the .glb files. Crowd kinds:
  clubber woman/man, student; firefighter = soldier body (helmet), guard, DJ; firefighters and guards darker clay.
  Densest shot (00-open dancers, 390) per frame: old figures 1.8 s, all skinned 7.8 s, limbs past 4 m **6 s**. A
  1.2k-vertex far copy shattered the clothes (dropped); limbs tore cloth at joints until boundary triangles went in both
  limbs. Expect the full render to take longer than the first cut's ~1 day (maybe ~2 days; crowd shots ~3×). Credits:
  six CC BY clothes (Elvaerwyn, punkduck, DredNicolson, Mindfront) as `MODELS` in credits.ts. Stills read: cold open
  walk, dancers, cheer, reverse all clean. MakeHuman people have faces (the old "never faces" rule): the user chose them.

### Event first (2026-12-04)

The user: "focus on the events first, no facts yet as it's boring, hook the viewers first of the event; it's OK to add
stuff to make the story more interesting"; then "start slow… similar to TrageDiaries"; then "a group of friends slowly
walking to the bar, smoking, laughing… a little bit eerie… calm before the storm". Picked approach A (night, then why).
Design: `docs/superpowers/specs/2026-12-04-ozone-event-first-design.md` (local).

- **Done:** folders renamed (02→01-graduation, 03→02-fifteen, 04→03-morning, 01-club→04-why, out/parts too); ORDER;
  new cold open (o0–o12, 18 s of picture first, only the date and the toll as numbers); ch 1 opens "Earlier that
  evening." and now plants the foam (f18) and the blocked fire exit (p5); ch 4 "But Why?" opens on three questions
  (w1–w4), p4 and p14 cut; `dramatised` source for invented lines; style guide §8 rewritten (dramatised detail allowed,
  event first); shape.test + script.test updated, 60/60. Kokoro drafts: open 1:53, graduation 2:49, why 2:03; film
  17:58, the night 61%. Script for the user: `out/script-event-first.md`.
- **Next:** the user reads the script → shots and music for 00-open (Timog walk, the friends, eerie camera and sound),
  01-graduation (no repeat of the open's street shots; linger on foam, exit, inward doors) and 04-why (records and the
  plan, no re-enactment repeats); then people (MakeHuman, verdict pending) → stills ask.
- Shots/music of 00-open still point at the old k-lines (k0–k12); rebuild before any stills.
- **Pictures and sound built (2026-12-04, the user: "go build the pictures"):** cold open rebuilt: 15 shots (timogWide,
  trail, across, beside, ahead, approach, front, friendsIn, swing, dancers, above, booth + smoke, cheer, streetAfter,
  title); five unnamed friends walking Timog (`friends()` in poses.ts on `FRIENDS` in paths.ts; walk variants 1 smoking,
  2 laughing, 3 hands in pockets in motion.ts, tested); a cigarette ember (`Actor.ember`) and the lamp at x 14 failing
  (`Pose.flicker`) in scene.ts. Ch 1: emptyFloor, lobby, Sherilyn, followIn, mezz, foam (new), nextDoor (moved from
  ch 4), reverse, filling, Jhunie's portrait + card (moved from the old open), wayIn (moved), knot (new), model, silence.
  Ch 4: PlanBoard (no counters) under the questions, then the history; no night re-enactments. Sound: open = night
  street + an unresolved drone (A/B♭) + far piano, the club's track through the walls from o4, open inside, muffled again
  outside, title figure; ch 1 starts on an empty-room sound check, building site under p5; ch 4 opens on the track far
  off. Tests 62/62. Real footsteps/laughter/lighter/traffic being sourced (Commons) for the walk.
- **Next:** stills ask (new shots), then the walk's foley, then people (MakeHuman verdict pending).
- **Stills of the new shots (2026-12-04, yes given):** 40 rendered (`out/stills/00-open@*`, `01-graduation@*`,
  `04-why@*`; contact sheets in the session scratchpad). Most read well (the walk, the doors, the plan, the model). Fixed:
  04-why's paper stack was ~5 s of bare board before the first stamp (permits now slide in on "built" / "renovated",
  `arrive` in times.ts); 00-open `dancers` camera moved out from under the side mezzanine (its edge was a grey slab down
  the middle third). `followIn` walked through shut doors (default 0.35 rad), so she showed only in a slit: both
  doors now held open (1.25). All three fixes re-rendered and checked. The capsule figures in the close crowd shots
  (cheer, reverse, the silence) are what the MakeHuman swap is for. Tests 62/62.
- **The walk's foley (2026-12-05, "ok go"):** the five friends are heard as the picture shows them. `recon/hear.ts`
  `listen()` steps through the shots' poses: every footfall (heel strike from the walk cycle, `halfStrides`), each
  laugh's onset (`walkMoments`, shared with the motion) and the cigarette lit (`LIGHT` in poses.ts, when the smoker's
  hand comes up; the ember flares for 0.7 s), each as loud as the person is near the camera (1.5/dist) and panned to
  where they stand. `peopleFoley()` (sound.ts) plays real takes: Kenney concrete footsteps (CC0, `assets/sfx/`), Commons
  "Small group laughter" (CC BY 3.0, at most one every 6 s) and "Cheap cigarette lighter" (PD); new `people` stem in
  00-open's music.ts (-29 LUFS, small hall). Shots' poses moved to `parts/00-open/walk.ts` so shots and sound share them.
  No separate traffic: the Cebu night soundscape already carries the street, and Commons had no clean pass-by.
  Credits added to post.md. Listen: `out/test-walk-sound-10-32s.mp3` (open 10–32 s, full mix). Tests 98/98, tsc clean.
- **Next:** the user listens; optional 22 s test clip render of the walk with sound (needs a yes); the user's read of
  `out/script-event-first.md`; then the Gemini narrator (yes) and one full render (yes; ~2 days now with the people).
- **Narrator read the whole film (2026-12-05, the user: build the narrator first, then render part by part):** clear
  voice (`theoddiefiles`), main model, 7 requests: 00-open alone, then one per chapter
  (`g0-g10;f1-f21;m1-m15;w1-p13;e1-y13;z1-z23`), all cut cleanly, `--final` on every part. Pace flags only: m10 and z3
  quick (4.5 and 5.3 words/s, endings not clipped), y12 slow (1.4). Layout + music re-run for all seven: open 1:50,
  graduation 3:00, fifteen 3:52, morning 2:26, why 2:04, answers 2:42, same room 2:14 = ~18:08. Tests 62/62.
- **Rendering part by part** (one render each, no previews): 00-open done 2026-12-05 in 2 h 31 min (`out/parts/00-open.mp4`,
  1:49.85, -18.1 LUFS, 91 MB; frames read: all fine). 01-graduation done in 6 h 45 min (3:00.50, -18.1
  LUFS, 226 MB; frames fine; crowd shots are the slow ones, ~135 s of render per film second). 02-fifteen rendering
  (log `out/parts/02-fifteen-render.log`); 02–06 (~13:18) maybe ~24–30 h.
- **2026-12-10, the user: "continue ozone… no need to ask… just finish it".** The Dec 5 render of 02-fifteen had died at
  frame 1270/6960 (log kept as `out/parts/02-fifteen-render-killed-2026-12-05.log`). Restarted as a detached job,
  `out/render-rest.ps1` (pwsh, minimized window): renders 02→06 one at a time, skipping any part whose mp4 exists (so
  just run it again after a crash), then `join.ts`; state in `out/parts/render-rest.status` (DONE-OK / DONE-FAIL).
  Channel intro: its Ozone clip now comes from the new render (01-graduation @ 135 s, the silent party); `make.ts` copies
  ozone's `out/people/*.glb` into oddifiles' public dir (the dives draw the clay scene, which waits for the people) and
  renders with `--concurrency 1 --timeout 120000` (the 390-person frame timed out at 33 s). Old intro kept as
  `oddi-intro-16x9-v1.mp4`. post.md brought in line with the rework (event-first summary, dramatised details disclosed,
  MakeHuman people, Diaz/Bunye/Fire Code dropped). Tests 68/68.
- **2026-12-10 12:25: all parts rendered** (02 6 h 21 min, 03 1 h, 04 1 h 55 min, 05 45 min, 06 49 min; far quicker
  than feared). Frames read on contact sheets: all fine, except the mourners on the pavement in 05/06, still the old
  capsule figures (`recon/years.ts` built its own; missed in the Dec 5 swap). Now MakeHuman people (`MOURNERS` +
  `personModel` in crowd.ts; standing idle, each fading on its own), stills `05-answers@24`, `06-same-room@90` read
  right. Old 05/06 renders kept in `out/parts/capsule-mourners/`; 05 and 06 re-rendering, then the join.
- **Join fix:** the join had never run since `srt.ts` came in (Dec 4): it imported films.ts (shots → React → font
  files) and `wordTimes` from Captions.tsx, which tsx can't load (`.woff2`). `wordTimes` now lives in
  `src/kit/remotion/wordTimes.ts` (Captions re-exports it) and srt.ts reads the scripts and layouts directly. Tests
  216/216 (ozone, oddifiles, doc, looks).
- **2026-12-11 01:42:** the 05/06 re-render died at frame 406 on 12-10 (an interrupted session took its child processes
  with it). Relaunched outside the session: `Invoke-CimMethod Win32_Process -MethodName Create` with pwsh's real path
  (`(Get-Process -Id $PID).Path`; the WindowsApps alias fails with return 8). Use that for any long render.
