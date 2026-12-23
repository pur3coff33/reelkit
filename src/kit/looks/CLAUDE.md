# Looks: paper, box, dots (`src/kit/looks`, demo in `apps/looks`)

Three designs other than low-poly, drawn from code. Each is a `Painter` (`(canvas, seconds) => frame`), so looks can share
a film (`Film.tsx`: scenes that cut or melt, words, no HUD) or one frame (`dotsOver` inside a paper stage).

| Look | Make it with | Good for |
|---|---|---|
| Paper-cut lightbox | `paperLook(stage)`: sheets back to front (`z` 5 far … 1 frame), cut with `paper/cuts.ts` | folklore, history, animal lives |
| World in a box | `boxLook(world)`: `box/things.ts` standing on a slab; the shader is written from the list | "what's inside", disasters in miniature, loops |
| Points of light | `dotsLook(scene)`: groups of points that fly from shape to shape (`dots/forms.ts`) | space, ocean, the body, transformations |
| Paper and light | a paper stage with a `live` layer that calls `dotsOver(scene)` | a paper world, with the supernatural made of light |

New film: copy the nearest scene in `apps/looks/scenes.ts`, make a `Film`, render `<LookFilm film={film} />` from a
composition in `Root.tsx`, and set `gl: "swangle"` in its config if it uses the box. `music: true` plays `out/music.wav`.
Any low-poly model becomes dots with `fromTris(tris)`. See what exists: the `looks-parts-contact` composition. Quick
review: `npx remotion render src/index.ts looks-<paper|box|dots|mix>-contact <dir> --sequence --public-dir apps/looks --gl=swangle`.

- **Paper:** frame coordinates, y down, cut `EDGE` px past the frame. Leave gaps in the crown for the moon: a silhouette
  against it is the thumbnail. Puppets are `parts` on brads (`traveller`). Bring creatures in by moving the sheet, not fading.
- **Box:** units are the slab (4.2 across), y up. A thing's `bound` ball must hold it in every pose, or rays skip it and
  leave holes. A thing's `turn` takes +x towards +z; `held()` finds its lantern. Distances that bend space need scaling
  down (`d * 0.7`). Lamps must stay the same number. It runs on the CPU, about 2 s a frame at `quality` 0.6.
- **Dots:** about 90,000 points. Dot files are big (4× paper): export at CRF 25. For `dotsOver`, darken what's behind first
  (`rgba(9,5,22,0.9)`), or a bright moon washes the light out.
- **Dots, living and psychedelic:** a sampler can carry a `life` (`living()` in forms.ts) that moves and colours its points
  with time; `dots/ideas.ts` has people (`MEDITATOR`, `STANDING`), ship, river, sea, butterfly, eye, tunnel, net, galaxy,
  mandala. `trip` (trip.ts) lays zoom echoes, a kaleidoscope and a colour split over the picture; `vivid: 0.8` keeps colours
  pure where points pile up. Let the kaleidoscope's `mix` reach 0 before changing its `sides`, or it pops. Keep it slow: no flashing.
- **People in dots:** `dots/lives.ts` has more poses (`SEATED`, `CURLED`, `UPPER`), `tableau(pieces)` to stand several
  shapes together (each with its own place, turn, colour; never nest one), `stream` (light between two hearts), `wall`,
  `saltGlass`, boat, net, crown, gown, helmet, rifle, `busWindow`, `water`, `circling` figures and the `egg` (metals, cracks).
  A shape's `life` gets the raw time: don't drift a hue by `t` where its colour has to mean something.
- **Narration helpers:** `src/kit/music/narration.ts` (voice into the mix, music leaning back under it) and
  `src/kit/looks/narration.ts` (captions from the line lengths).
- **Creative, never generic (the user's rule for every film).** A lone figure standing in the middle of black, rainbow
  gradients, empty frames and literal props were rejected as "too generic". Each shot needs one visual idea that carries the
  line's meaning: a world drawn inside a head, a face dissolving into the current, two profiles whose gap is a vessel of
  light (Rubin's vase), an egg engraved like gold leaf. Fill the frame, give each part its own palette and treatment, and
  mock stills of two or three directions before rendering anything long.
- **Glow** (`src/kit/looks/glow.ts`): points of light that add up in one buffer (`Light`). `dot`, `stream` (dots carried
  by a curl-noise current, coloured along `Stops`), `along` (dots laid on a line like engraving), `draw` (light covers the
  ground under it, so gold on blue stays gold). Shapes: `headAt` (a head in profile, mirrorable), `egg`, `crackLine`,
  `maskOf`/`seeds` (fill or edge any outline), `shard` (stained-glass cells and their seams). Palettes `EMBER`,
  `SEA_GLASS`, `GOLD`, `COLD`, `WARM`. See `cosmic-egg-mix` (points of light, one treatment per part) and
  `cosmic-egg-mocks` (the same ideas as gold engraving, smoke and stained glass). For films: `Light.frame(t)` reuses one
  buffer and streams flow with t; `Form` + `Place` put a head or egg anywhere (worked out once, `glass()` gives its
  shards, mirrored people share them); inside a frame use `chance(i)`, never rng, or points jitter. About 1.5 s a frame.
- **The Cosmic Egg** (`apps/cosmic-egg`, 5:00): the picture is `shots.ts`, one glow painter per line, melting into
  each other (render about an hour). Voice → `npx tsx apps/cosmic-egg/layout.ts` (times every line from the
  voice and writes `layout.gen.ts`; parts on bar lines) → music → render. Don't render while music.wav is being written.
- **Transitions in dots: explosions are wanted again** (the user on `your-green`, 2026-12-15: "i like the old way how we
  transition like explosion of the particles"; on `middle`, 2026-11-26, they had rejected them). For glow films copy
  `apps/your-green/burst.ts`: it writes down the points of both shots, throws them out past the camera and lands them in
  the new picture, paired by direction so colours fly out in rays instead of mixing to grey. Keep a continuous flight
  where the story is one move (out of a head, into a pupil). For a gentle merge instead, use
  `flowStep` (blast.ts: points drift on soft curves, both shapes on screen for a few seconds) with `match: true` on the
  group (scene.ts: each shape's points are ordered along a Hilbert curve, so a point goes to the same part of the next
  shape and the old shape visibly reshapes into the new one). Without `match`, the halfway frame is a shapeless cloud.
- **Voice line ids must differ by more than case.** On Windows `a1.wav` and `A1.wav` are one file: the later line
  silently overwrote the earlier one's recording in `middle`. The voice step now refuses such ids. Kokoro leaves ~0.28 s of
  silence before each line; `voice.json` records it as `lead`, and captions should start after it.
- **`middle`** ("The Middle of Everything", 2:00, 13 scenes): `timeline.ts` (script) → voice → `npx tsx apps/middle/layout.ts`
  → music → render → mux by hand at CRF 29 → copy `post.md`. It loops (`loop.test.ts`). Review stills: `middle-review`.
- **Narrated dots film:** `apps/strangers` ("Made of Strangers", 2:00, one crowd of points through 12 shapes). Its
  `music.ts` bakes the voice, score and ducking into `music.wav`: run voice → music → render, then mux by hand as for the whale.

- **`underneath`** ("The Forest Underneath", ~2:03, 11 scenes, fungal networks): built on `middle`'s structure, with
  `shapes/grow.ts` (branching twigs with growth timing: threads, roots, trees, arbuscules). The length comes from the
  voice (`LAYOUT.total`, at least 120 s). voice → `npx tsx apps/underneath/layout.ts` → music → render → mux by hand →
  copy `post.md`. Mocks: `underneath-mocks`; merges: `underneath-review`. Kokoro says "fungi" as "fung-ee": lines mark
  it `[fungi](/fˈʌŋɡaɪ/)`.
- **`your-green`** ("Your Green", 1:47, the inverted spectrum; the first film in the Gemini "clear" voice since Ozone): glow
  shots in `shots.ts`, explosions in `burst.ts`, a forest to fly through in `trees.ts`, a leaf with real venation in
  `leaf.ts`. About 0.2 s a frame. Own entry for stills: `apps/your-green/index.tsx` (`-contact`, `-bursts`, `-preview`).
  voice → `npx tsx apps/your-green/layout.ts` → music → render → mux by hand at CRF 26 → copy `post.md`. The stare
  (15 s of red drifting to pink, then neutral grey) leaves a green afterimage: nothing in the grey part may be tinted,
  and there are no captions while the viewer stares.
- **Check a Gemini read by transcribing it** (Whisper through `@huggingface/transformers`): the cutter once put the end of
  one line at the start of the next, which no length or pace check showed.
- **People need a better model next time** (the user, after `your-green`, 2026-12-15): the drawn `HEAD_FORM` and
  `CHILD_FORM` profiles are flat outlines. Try points sampled from MakeHuman bodies (`apps/ozone/people`, which they
  called "perfect"), and get stills and a short moving test approved first.
