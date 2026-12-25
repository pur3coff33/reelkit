# Moto tips: Tagalog motorcycle shorts

One folder per film in `films/` (script, cues, scene, sound, post notes), shared code in `lib/`. Register a new film in `index.tsx`.
`films/tambutso` in the working tree is the example of the look below. The finished film was made before it: don't re-render it
or the other finished films (the user, 2026-12-26). Use this in new ones.

## The look for new films

- **No plain gradient behind close-ups.** Give each studio shot a real place: `places: { shot: "talyer" | "bodega" | "gabi" }` in the
  film export (`lib/places.ts`). New places: a CC0 Poly Haven photo and a worn surface in `assets/places/`. Vary them between films.
- **A street with a time of day.** `hour: "hapon"` gives late-afternoon light and banderitas (`lib/world.ts`).
- **One meme or trend per film, inside the joke**, never as a sticker on top. Look up what's current when planning and keep the source
  in the post notes. `Chat` in `lib/memes.ts` is a phone with a conversation.
- **Meme sounds are ours**: `assets/sound/budots.mp3` (made by `lib/budots.ts`) and lines like "Aray ko po!" read by the narrator, as
  their own script line. No rips from YouTube.
- **Pay the joke off.** In tambutso the slipper overtakes, turns back and hits the helmet; the music stops dead on the hit, then the
  line, then the text message. Set-up, hit, silence, reaction.
- Change the mood and the shape from film to film, always comedy first.

## Making one

1. Script and cues, `npx tsx apps/moto-tips/lib/draft.ts <film>` for guessed timing before the voice exists, then stills:
   `look.sh <film> <name> <scale> <columns> <seconds...>` (about 45 s). `films/rotonda` has a roundabout at dusk to reuse.
2. Voice: one Gemini request for the whole script (ask first), then `lib/cut.ts` times it. Put meme lines in the script before this.
3. Sample: `sample.sh <film> <name> <from-to> [<from-to> ...]` renders chosen pieces at final quality, about 10 min for 30 s. Pick
   the hook and the best gag rather than the first 30 s. Check frame edges and cuts at full size.
4. After the user's yes: `make.sh <film>`.
