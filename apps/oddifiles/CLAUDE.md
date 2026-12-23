# TheOddiFiles (`apps/oddifiles`): the channel

The user's YouTube channel for Philippine documentaries (Ozone, 1996 is its first upload). This folder holds what every
film on it shares.

- **Cases** (`cases.ts`): each film is a case, a pin on the map with a second of its own drawn footage (never fair-use
  press photos: fair use covers those only inside the film that comments on them). Add a film: one line in `CASES`, then
  `npx tsx apps/oddifiles/make.ts` re-cuts the clips (`clips.ts`) and re-makes the intro.
- **The intro** (`Intro.tsx`, `islands.ts` + `IslandView.tsx`, `music.ts`, `make.ts` → `out/oddi-intro-16x9.mp4`):
  9.5 s in the house style (slow dollies, dissolves, no braams). The Philippines as a clay model on a dark sea in one low
  light (`islands.ts`, three.js, the same clay as Ozone's reconstruction); a red pin rises per case with its year and name
  typed; the camera pushes down into the `FOCUS` case's pin (`cases.ts`) and dissolves into that film's own shots
  (`DIVES` in Intro.tsx: Ozone's night street and section model; a film without its own model shows its clip); back to
  the islands from high above, the name typed on the real typewriter, the stamp. Timings: `INTRO` in cases.ts. Mastered at −15 LUFS (−14 needed
  too much limiting); the film's join brings everything to −14. It goes **after the hook, never at 0:00**.
- **Into a film:** Ozone's `join.ts` puts it after the cold open itself. Any other finished video:
  `npx tsx apps/oddifiles/prepend.ts <video> --at <seconds>` (matches the video's size, rate and channels).
- **Channel art** (`Brand.tsx`): `oddi-profile` (800×800, one mark: a red pin on the islands, no text; check it at 98 px
  in a circle) and `oddi-cover` (2560×1440; name, stamp and pins inside the safe area x 507–2053, y 508–931).
  `npx remotion still src/index.ts oddi-profile apps/oddifiles/out/oddi-profile.png --public-dir apps/oddifiles` (same for
  `oddi-cover`).
- **Upload helper** (`upload-prompt.md`): the template a film's `post.md` copies into its "Upload helper (paste into
  Claude in Chrome)" section. `{{CHAPTERS}}` is filled by the join from the parts' real lengths (Ozone: `chapters.ts`).
  The user uploads and publishes; Claude in Chrome never clicks Publish, Schedule or Save.
- **Narrator:** `theoddiefiles` (Gemini custom voice), only once a script is final: `src/kit/voice/CLAUDE.md`.
