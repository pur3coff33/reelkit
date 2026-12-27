# Moto tips: Taglish motorcycle shorts

One folder per film in `films/` (script, cues, scene, sound, post notes), shared code in `lib/`. Register a new film in `index.tsx`.
`films/tambutso` in the working tree is the example of the look below. The finished film was made before it: don't re-render it
or the other finished films (the user, 2026-12-26). Use this in new ones.

Twenty-nine shorts of 2026-12-26 were dropped and their code removed (the user, 2026-12-27: they'll make them again later). Start new ones from a
fresh script, not from the old ones.

## The look for new films

- **About 1:30, dense with visual gags** (the user, 2026-12-27, after watching the thirty shorts of 2026-12-26: "not creative enough and
  fun enough", "too short"). The first fifteen averaged 36 shots, a new picture every 2.4 s; the thirty had 13, one every 4.4 s. Aim for
  30-45 shots, each a joke or a picture that explains. Educational, fun and visually inventive, in that order of checking: all three.
- **No "Follow" ending.** End as the first fifteen did: a "Teka..." or "Hoy!" twist that the opening line answers, so the video loops.
- **Backgrounds: mix them.** The light coloured gradients of the first fifteen (`bg: ["#fff1cf", "#d58f1e"]`, a new colour for most shots)
  are welcome again, beside real places: `places: { shot: "talyer" | "bodega" | "gabi" }` in the film export (`lib/places.ts`; new ones: a
  CC0 Poly Haven photo and a worn surface in `assets/places/`).
- **Natural Taglish, not pure Tagalog** (the user, 2026-12-27, so it "isn't weird"): the way riders and mechanics talk. Motorcycle parts and
  technical words in English (tire, brakes, chain, sidewall, side mirror), Tagalog where riders use it (gulong, preno, vulcanizing).
- **Numbers in English**: "twenty twenty-five", "five thousand pesos", "six millimeters" (2025 in Spanish-style Tagalog was "weird, we never
  say it like that"). Tagalog only for a few things ("dalawa"), clock times ("alas-tres") and sayings ("bente pesos"). `cap` keeps digits.
- **Animals are found, not built.** Goats, horses, carabaos and so on made from primitives "look like AI generated" (the user, 2026-12-27): use a
  real scan or a hand-made textured model with a license that allows it. The rider, the rooster and the other people are liked: leave them.
- **Don't repeat music.** The user found it repetitive: give each film a track no recent film used, and vary the style, not only the title.
- **A street with a time of day.** `hour: "hapon"` gives late-afternoon light and banderitas (`lib/world.ts`).
- **One meme or trend per film, inside the joke**, never as a sticker on top. Look up what's current when planning and keep the source
  in the post notes. `Chat` in `lib/memes.ts` is a phone with a conversation.
- **Meme sounds**: YouTube is fine for finding them (the user, 2026-12-27). What goes in a film needs a license that allows it (CC0, CC BY, a
  YouTube video marked Creative Commons by whoever made the sound) or is our own version: `assets/sound/budots.mp3` (`lib/budots.ts`), or a line
  like "Aray ko po!" read by the narrator as its own script line. A sound somebody owns (TV, film, a song, a person's voice) is the user's call.
  Candidates with licences and credits: `.state/moto/memes/` (`index.html` plays them). BigSoundBank asks AI tools not to download its audio: the
  user fetches those by hand.
- **Pay the joke off.** In tambutso the slipper overtakes, turns back and hits the helmet; the music stops dead on the hit, then the
  line, then the text message. Set-up, hit, silence, reaction.
- Change the mood and the shape from film to film, always comedy first.

## Making one

1. **Script and cues.** `npx tsx apps/moto-tips/lib/draft.ts <film>` gives guessed timing before the voice exists. Then stills:
   `look.sh <film> <name> <scale> <columns> <seconds...>` (seconds of work) and `contact.sh <film>` for the whole film at 2 fps.
   `films/pako` is the example of the current look (52 shots in 1:32); `films/rotonda` has a roundabout at dusk to reuse.
2. **Voice.** One Gemini request for the whole script (ask first), with any meme lines already in it: `lib/voice.ts <film>`. `lib/cut.ts` needs
   word times, so between the two make a mono 16 kHz WAV of `out/<film>/voice/full-raw.wav` and run
   `python src/clip/transcribe.py 16k.wav words.json words.txt large-v3-turbo tl` on it (about 30 s).
3. **Sound.** `lib/sound.ts <film>` writes `mix.wav`. Change only the sound later with `SOUND=1 make.sh <film>`: it keeps the picture.
4. **Sample.** `sample.sh <film> <name> <from-to> [<from-to> ...]` renders pieces at final quality. A whole short takes about 2 minutes, so for a
   new style the whole film can be the sample. The user watches it before the other films are built.
5. **Film**, after the user's yes: `make.sh <film>`. Then look at full-size frames from the MP4 and measure it: -14 LUFS, voice clearly over the music.

## Rendering fast

`lib/fast.ts` (with `lib/fast-page.js`) steps the bundled film in headless Chrome, puts each frame together on the graphics card and pipes it to one
x264 encode. Taking a browser screenshot of every frame was the old bottleneck: the card sat at about 5 %. Measured on this PC (RTX 4060, 20 threads):

| | frames a second |
|---|---|
| Screenshots, one film / five films | 3.3 / about 12 in all |
| `fast.ts`, one film | 16-25 (pako: 2760 frames, 2 min 6 s with bundling and sound) |
| `fast.ts`, three films at once | about 38 in all; five are no faster |

- Several films: `printf '%s\n' a b c | xargs -P 3 -I{} bash apps/moto-tips/make.sh {}`. Set `GPU_SLOTS=1` while the user is playing a game.
- `lock.sh` shares the card and the bundler. Each lock holds its owner's process id, so one left by a stopped job clears itself: don't delete locks
  by hand. `bundle.sh` clears a half-made bundle the same way.
- A change in `lib/` rebuilds every film's bundle, the mini documentaries' too.
- Films with their own `register.tsx` (footage over the 3D) still go by screenshots: `make-shots.sh`, `look-shots.sh`, `contact-shots.sh`.
- `fast.ts` draws the captions and tint itself from the page's HTML. After changing how `lib/Film.tsx` layers things, compare a still from `look.sh`
  with one from `look-shots.sh`.

## Animals

`lib/animals.ts` lists the real models (turtle, horse, goats, dogs, cat, pigs, snail, hens, frog, cow, bull) with size, facing and credit. In the film
export: `animals: ["turtle"]`; in the scene: `w.animal("turtle", "street")` gives `{ root, body, bones, top, long }`, standing on the ground, facing
-x. `films/zoo` isn't a film: it stands each one beside the rooster, to check size and facing. Copy the credit into `post.md`. Rigged models have no
walk of their own: move the bones. There is no carabao yet.

## Check before rendering

- **Things worn or held.** Glasses and the nail floated ahead of the rooster's eyes, and through his head, in the first pako render. Measure the head
  in the scan and look at close stills from the side and the front; `wear()` counts height from the hip.
- **Props shared between shots.** Set rotation, scale and place again in every shot: a wheel tilted in one stayed tilted in the next.
- **Tyres.** Look at every bike's wheels from the side and from behind at full size (`garage.sh`).
- **The frame.** Heads, labels and the thing the joke is about stay inside it, clear of the platform's buttons.
- **Music.** One track no other recent film uses. HappyUkulele has one channel upside down and vanishes in mono: `lib/sound.ts` turns it back, so a
  film's own `sound.ts` must not do it again (done twice, the music vanishes). Check each new track in mono.
- **Voice over music.** The user found the music too loud in one short. Measure the margin through the whole film, not only the overall loudness.
- **Facts.** Fines, memos and limits go out of date. Check them against the current source when the script is written, and put it in `post.md`.
