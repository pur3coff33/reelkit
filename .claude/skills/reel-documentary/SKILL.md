---
name: reel-documentary
description: Use when making, planning or improving a documentary-style video in reelkit (research first, real photos or footage, narration, reconstructions), when the user names a real event, disaster, mystery or history topic to "document", or when a documentary's story, pictures, voice, sound or music feels flat, generic, stiff, fake or like a list of facts.
---

# reel-documentary

A documentary here is a **story told with evidence**: research first, then a story angle the user picks, then a script
where every claim is sourced, then real pictures treated creatively, a voice the user chose by ear, and sound and music
that serve the story without drawing attention. Worked example: `apps/pinatubo` (kit: `src/kit/doc`).
`src/kit/doc/CLAUDE.md` has the kit's API details; this skill is the method. This skill is the one source for
documentary rules: where another note disagrees, this one wins, and fix the other note.

## Quality first (2026-12-11, after Ozone was dropped)

*Ozone, 1996* took two weeks, passed every test and every measurement, and the user dropped it on first watch: the voice
was "weird, too AI", the sound effects "weird", "and many more". Nobody had heard the real voice and effects until the
18-minute film was finished. So:

- **A finished sample before the whole film.** After the script and the voice pick, build 30–60 s at final quality:
  the final voice, effects, music and picture at full frame rate, from the film's hardest stretch (the event, not the
  title). The user watches it and says yes before anything else is built. Repeat for every new technique.
- **Claude can't hear.** LUFS, pitch spread, stills and silent previews check levels, not quality. The user's ears and
  eyes decide the voice, the sound and the look.
- **Short films first** (3–8 min) until a sample at that standard has passed. Then go longer.
- **Play to what holds up.** Lean on what looks and sounds real (real photos, footage, maps, the real record). Give the
  weakest element (today: CPU-drawn 3D figures with motion written in code) short, covered moments, never long
  silent stretches where it carries the screen alone.
- **The style guide is guidance, never tests.** Tests check facts, sources and timing, not runtime percentages or the
  number of silent holds.

## House style: TrageDiaries (the user's benchmark, studied 2026-12-03)

Read `style-guide.md` once per film. Take the storytelling from it, not its measurements: TrageDiaries' polish comes
from licensed cinematic music and professional animation, which we don't match by copying their proportions.

- **Event first, and the event carries most of the film**, minute by minute, on a few big clock times. Setup is only
  the people and the decisions that set the trap; aftermath and blame short.
- **A chain of decisions by named people:** every beat is someone choosing, then what it caused.
- **Suspense in the narration:** a time-stamped cold open, foreshadowing, reversals, a withheld "But why?", a late twist.
  Few numbers. Sources stay in `sources.ts` and the description, not in the rhythm of the lines.
- **Silence where the picture can carry it**: short holds after key lines; a long silent re-enactment only if the
  sample showed the picture holds up for that long.
- **Pictures:** real footage and photos wherever they exist; maps with routes; reconstructions only where nothing real
  exists, and only in a style the sample passed. Real people as photos with a name card the first time.
- **Little text on screen:** no burned-in captions (an `.srt` for YouTube instead), subtitles only to translate; chapter
  titles, key clock times, first-time name cards and one opening disclaimer. Credits live in the description.
- **Ending:** a short verdict or both sides, rhetorical questions, the memorial.

## The workflow

| # | Step | You make | Gate |
|---|---|---|---|
| 1 | Research | `facts.ts`: sources (primary first) and facts quoted from them, disagreements in `note` | read the sources yourself; never fill numbers from memory |
| 2 | **Story angles** | 2–3 pitches (template below) | **the user picks one** before any script |
| 3 | Script | `script.ts`: lines with `facts`, per-line `speed`, captions with digits | `checkFacts` + number test pass; the user reads it |
| 4 | **Voice pick** | one paragraph of the script, raw, in 2–3 voices | **the user picks by ear** |
| 5 | Media | `media.ts` with rights; `npm run fetch -- <app>` | look at every picture (tile a contact sheet) |
| 6 | **Sample** | 30–60 s of the hardest stretch at final quality | **the user watches and says yes** |
| 7 | Shots | `shots.ts`: beats → shots, one visual idea per shot | `<app>-look` stills read |
| 8 | Voice | the chosen voice reads the final script; `npx tsx apps/<app>/layout.ts` | lines fit; no rushing |
| 9 | Music + sound | `music.ts`: cue sheet, few effects, lightly processed voice | limiter ≤ 3 dB |
| 10 | Render | `render` → `export` (`encode: "doc"`) | −14 LUFS, frames tiled and read |
| 11 | Post | `post.md`: captions, products, what's real vs drawn, sources, credits | every CC BY credit pasted |

## Storytelling

A chronological list of dated facts is not a story ("June 9… June 12… June 15…" was rejected). Pitch each angle as:

- **Question**: what the viewer needs answered, stated in the first line. A hook, not a date.
- **Who we follow**: a person or small group with a decision to make (the scientists, a pilot, a family).
- **Stakes**: what happens if they're wrong, both ways ("too early and no one listens again; too late and thousands die").
- **The turn**: a false climax and/or a twist the research supports (the "big" eruption that wasn't; the typhoon the
  same day; the killer was wet ash on roofs, not the blast).
- **Human scale**: one thread at eye level (the 20,000 Aeta on the slopes; all but ~20 got out).
- **Ending that reframes**: changes how the start reads ("one mountain cooled the whole planet: in 1991 everyone on
  Earth felt Pinatubo"), not a summary.

Script rules: one number per beat (the picture carries the rest); every hook word sourced too; vary rhythm (a held
silence before the impact, quick through the escape, a long breath at the end). Length is a guide (±20%): give the
story the time it needs.

## Pictures

Treat every photo; a still that only sits there is a missed shot.

| Treatment | Status |
|---|---|
| Slow push/pan to the detail the line is about (`Still`) | built |
| Small photo as a print on dark (`Print`) | built, but plain: prefer the treatments below |
| **Depth parallax**: depth model (transformers.js is installed) splits fore/background, the camera drifts through | to build |
| **Photo pinned to the map** where it was taken; the camera flies in from the pin | to build |
| **Point at the evidence**: circle or box the detail (craters, a date stamp), zoom into it | to build |
| **Then and now**: two or three photos of the same place in a wipe or side by side | to build |
| **Documents**: the source page on screen, the quoted line highlighted as it's spoken | to build |
| **Real footage**: 1–2 short archival clips (NARA, Internet Archive, USGS), `Clip` plays the `use` | built |
| **Match cuts**: the photo's column becomes the diagram's column; map pin dissolves into its photo | to build |
| **Counters**: a number ticks up as it's said | to build |

Build a "to build" treatment into `src/kit/doc` the first time a film needs it, then update this table.

What no camera caught: doc graphics (`MapCard`, `HeightChart`) first. **Never low-poly** ("too cartoonish"). 3D
reconstructions (Ozone's clay rooms, MakeHuman bodies) only in a style a sample passed, in short shots. Label
anything drawn as illustrative in `post.md`.

## Voice

- **The user picks the voice by ear** from 2–3 raw readings of the same paragraph: a Gemini voice (stock or custom),
  ElevenLabs, or a recorded human. Kokoro is for drafts. Never pick by measurement. The Gemini custom voice
  `theoddiefiles` was "weird, too AI" on Ozone: offer it only alongside others.
- **Long natural takes.** Let the narrator read a scene straight through and keep its own pauses; cut takes apart only
  at scene breaks. Cutting lines out of a take and re-spacing them on our timeline breaks the reader's rhythm.
- **Light processing.** Gentle compression (about −22 dBFS, 2:1), a high-pass near 70 Hz, nothing else: no reverb, no
  per-line peak limiting, no top-end cut. Over-processing makes a synthetic voice sound more synthetic.
- **Delivery:** restrained but alive. No blanket mood note ("unhurried and understated" read flat); a pause where a
  sentence turns, a few per minute. Kokoro drafts: speed per line (≈0.82 for the dead, ≈1.08 for urgency), `…` and `—`.
- English narration.

## Music and sound

- **A cue sheet**, never one track looping: one cue per act (drone for the calm, a climbing pulse for the warning, a
  beat of silence before the impact, mournful for the aftermath, a lift for the resolution). Level each by loudness
  capped by its peaks; cross over ~1.2 s, cut hard on the impact; pull the music almost to nothing under the saddest
  line. Master at −18 LUFS (export makes −14). Credit every CC BY track.
- **Few effects, each for something on screen.** Real recordings only, and only where the picture shows the thing
  making the sound and it matters (a door, a siren, the fire). No trailer hits (timpani, bass-drum hits, crashes, reverse
  swells, heartbeats) unless the user asks. No effects placed automatically from movement (a footstep per step), no
  looped crowd laughter. When in doubt, leave it out: silence and the score carry more.
- The user hears the effects in the sample before they go across the film.

## Common mistakes

| Mistake | Fix |
|---|---|
| The user first hears the voice and effects in the finished film (Ozone) | A final-quality sample, approved, before building the rest |
| Voice chosen by pitch measurements; a designed voice nobody auditioned against others | The user picks by ear from 2–3 raw readings |
| Voice squashed: hard compression, per-line limiting, reverb, band cuts | Gentle compression and a high-pass only |
| Many effects, trailer hits, footsteps from the animation | Few effects, each tied to something on screen |
| Style metrics as tests (night ≥ 50%, three 45–75 s silent holds) | Tests for facts and timing only; style is judged on the sample |
| Long silent stretches on 3D figures | Short reconstruction shots; real material carries the long holds |
| Script written before an angle was chosen | Pitch angles, wait for the pick |
| Ten numbers in a minute | Few numbers, each where it hits; the rest in the description |
| A paper-trail film around the event (Ozone v1: the fire was 12% of the runtime) | The event itself gets most of the film |
| Squeezing voice/pauses/shots to hit "60 s" | Length is a guide; let the layout set it |
| Low-poly or cartoon reconstructions | Maps, diagrams, treated photos |
| One music track under everything | Cue sheet per act |
| Plain print-on-black for small photos | Parallax, pin to map, point at the detail |
| Credits listing media the film doesn't show | The app test: every credited item is used |
| Re-recorded voice without re-running layout | `staleLines` makes music refuse; run `layout.ts` |
| Picture found by keyword, never looked at | Contact sheet; the photo must show what the line says |
