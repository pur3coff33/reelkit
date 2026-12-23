# What If? series (`whatif-ai`, `whatif-blackout`, `whatif-gone`)

Three 60 s low-poly "what if" episodes for the user's own channel, drawn from code with no voice: words on screen carry
each story. Built on `src/kit/lowpoly` plus a series kit in `src/kit/whatif/`:

- `city.ts`: a seeded city plan (towers in the core, houses past `houseRing`, `skip` for set-piece blocks) and how it
  looks at time t: `power` (lit windows, street lights), `green` (vines, grass, trees), `ruin`, `restyle`, `lamp`.
  Also traffic (`clear` keeps a rectangle free for a street-level camera) and pavement walkers.
- `Reel.tsx`: the series look every episode shares (badge, FICTIONAL SIMULATION tag, hook, stamps, bottom words, slams,
  closing question with "comment your answer"). An episode is an `Episode` object; its `overlay` adds its own HUD.
- `cinema.tsx` (bloom, grain, grade), `props.ts` (shared set pieces), `score.ts` (the recurring 4-note "what if?"
  motif played under every hook and question, plus shared sound effects).

Pipeline per episode: `music` → `render` → `export`. Review fast with the `<app>-contact` composition (every 15th
frame): render it, then `tile=6x4` the frames. Gotchas found while building: the 9:16 frame is narrow (~29° across at
fov 50), so subjects off to the side fall out of shot; check a set's camera isn't inside a building of the plan; big
faces near the camera can paint over small things behind them (give the big one a positive `zBias`); `glowsFront`
draw over everything, so far city lights behind a foreground subject go in `glowsBehind`.

## Camping episodes (EP 04–08)

`whatif-flood` (flash flood at a river camp), `whatif-balete` (folklore: the kapre), `whatif-summit` (typhoon on a
2,900 m summit), `whatif-lost` (lost after dark), `whatif-lightning` (hilltop strike). Each has its own HUD (river level,
heart rate, wind/temp/feels-like, phone battery, flash-to-bang). Built on two more kit files:

- `camp.ts`: cached height-field terrain (`ground`, culled to the camera), `water` that rises over it, `forest`,
  `grass`, dome tents, campfire, lantern, hikers with packs and headlamps (`camper`; call `setView(cam)` each frame so
  lamps facing away don't glow through heads), shared poses (`SIT_LOG`, `CROUCH`, `HUDDLE`, `stride`), rain, bolts,
  cloud masses, a smoke `wisp`, and env presets.
- `campsound.ts`: thunder, river, flood roar, fire, whistle, heartbeat, static buzz, tent flapping, footsteps.

Gotchas: looking along +z, screen right is −x. Keep trees out of camera spots with a `CLEARINGS` list. Keep cameras
≥ 3 m from headlamps and phones. Night scenes need `ambient` around [60–90] or the low-poly reads as black. Review with
`<app>-contact` tiled `10x3` from every other frame.
