// The reconstruction's shots: each is a pose at local time t (s) in a shot `len` long. Shared by every part and the boards.
import { HALL } from "../plan";
import { type Act, walkMoments } from "./motion";
import { CORRIDOR_IN, CRAWL_OUT, FRIENDS, TIMOG_QUEUE, along, queue, type Path } from "./paths";
import { camAt } from "./Recon";
import type { Actor, Pose } from "./scene";
import type { YearsState } from "./years";

const clamp = (v: number) => Math.max(0, Math.min(1, v));
export const ease = (k: number) => { const c = clamp(k); return c * c * (3 - 2 * c); };
const Z = HALL.z1; // the inner door
const rnd = (seed: number, i: number) => { const x = Math.sin(seed * 127.1 + i * 311.7) * 43758.5453; return x - Math.floor(x); };
/** People walking `path` in single file (paths.ts `queue`), walking or standing once they've stopped. */
const line = (n: number, path: Path, t: number, o: { speed: number; spacing: number; seed: number; enter: number }, kit?: Actor["kit"]): Actor[] =>
  queue(n, path, t, o).map((q, i) => ({ at: q.at, face: q.face, act: { motion: q.walking ? "walk" : "idle", t: t + i * 0.37, seed: o.seed * 31 + i } as Act, kit }));
/** A camera behind someone `d` metres along `path`: `back` behind them at `h`, looking `ahead` past them. */
const behind = (path: Path, d: number, back: number, h: number, ahead: number, lookY: number, fov: number): Pose["cam"] => {
  const a = along(path, Math.max(0, d - back)).at, b = along(path, d + ahead).at;
  return { pos: [a[0], h, a[1]], look: [b[0], lookY, b[1]], fov };
};
/** The dead in the corridor, piled near the inner door (AP: "waist-deep near the only exit"), lying every which way. */
const fallen = (n: number, t: number, z0: number, z1: number): Actor[] =>
  Array.from({ length: n }, (_, i) => ({ at: [HALL.x0 + 0.3 + rnd(7, i) * 1.4, z0 + rnd(9, i) * (z1 - z0)] as [number, number], face: rnd(11, i) * Math.PI * 2, act: { motion: "lie", t, seed: 300 + i } as Act, y: 0.035 + (rnd(13, i) < 0.35 ? 0.28 : 0) }));

/** The cold open's five friends (dramatised, unnamed), walking Timog together: the lead `d` metres along FRIENDS, the rest
 *  around them in a loose knot. One smokes (the ember), two laugh now and then, one has his hands in his pockets. At the
 *  doors (past the path's end) they stand, the smoker finishing his cigarette. */
const KNOT: { along: number; side: number; variant: number; ember?: boolean }[] = [
  { along: 0, side: 0.2, variant: 2 }, { along: 0.35, side: -0.55, variant: 0 }, { along: -0.95, side: 0.5, variant: 1, ember: true },
  { along: -1.15, side: -0.3, variant: 3 }, { along: -2.05, side: 0.1, variant: 2 },
];
const FRIENDS_LEN = 31.0 + 1.9;
export const friendsAt = (d: number) => along(FRIENDS, d).at;
/** Seconds into the shot from behind them (trail) when the smoker lights up: his hand's first time at his mouth there,
 *  so the lighter's click and flare land on the drag (recon/hear.ts hears it). Before that shot he hasn't lit it. */
export const LIGHT = (() => {
  for (let t = 1.2; t < 7; t += 0.01) if (walkMoments(t + 2 * 0.37, 502).drag > 0.85) return t;
  return 2;
})();
/** The lighter's flame over the new ember: bright at the strike, gone in 0.7 s. */
const flame = (since: number) => (since >= 0 && since < 0.7 ? 1 - since / 0.7 : 0);
function friends(d: number, t: number, lit = -Infinity): Actor[] {
  return KNOT.map((f, i) => {
    const stop = FRIENDS_LEN - 0.4 - i * 0.35, still = d + f.along > stop, dd = Math.min(d + f.along, stop), p = along(FRIENDS, dd);
    // The knot narrows as they reach the doors.
    const side = f.side * Math.max(0.3, Math.min(1, (FRIENDS_LEN - dd) / 3));
    const at: [number, number] = [p.at[0] + Math.cos(p.face) * side, p.at[1] - Math.sin(p.face) * side];
    const act: Act = still ? { motion: "idle", t: t + i * 0.7, seed: 500 + i, variant: f.variant === 1 ? 1 : 0 } : { motion: "walk", t: t + i * 0.37, seed: 500 + i, variant: f.variant };
    return { at, face: p.face + (still ? (i - 2) * 0.5 : 0), act, ember: f.ember && t >= lit, flare: f.ember ? flame(t - lit) : 0 };
  });
}
/** A hand-held drift, small: the camera as someone watching, not a crane. */
const watcher = (c: Pose["cam"], t: number, a = 1): Pose["cam"] => ({
  ...c,
  pos: [c.pos[0] + a * 0.04 * Math.sin(t * 0.9), c.pos[1] + a * 0.025 * Math.sin(t * 1.3 + 1), c.pos[2] + a * 0.03 * Math.sin(t * 0.7 + 2)],
  look: [c.look[0] + a * 0.05 * Math.sin(t * 0.6 + 3), c.look[1] + a * 0.03 * Math.sin(t * 0.8), c.look[2]],
});

export const R = {
  // ── The cold open, event first (2026-12-04): slow, eerie, calm before the storm. Timog at night, five friends walking
  // to the club (`d`: the lead's metres along FRIENDS), the lamp at x 14 failing. Framings used nowhere else.
  /** High and wide down Timog, the pavement empty, the lamp failing; the friends appear far up the street. */
  timogWide: (t: number, len: number, d: number): Pose => ({ mode: "street", t, flicker: 0.8, open: { street: 0.4 }, cast: friends(d, t, Infinity), cam: camAt([{ at: 0, pos: [2.0, 3.4, -9.0], look: [24, 1.0, -2.0], fov: 38 }, { at: len, pos: [2.6, 2.9, -8.6], look: [24, 1.0, -2.0], fov: 38 }], t) }),
  /** Low behind the friends, following at a distance, like someone watching them. */
  trail: (t: number, len: number, d: number): Pose => {
    void len;
    const a = friendsAt(d - 4.2), b = friendsAt(d + 1);
    return { mode: "street", t, flicker: 0.6, open: { street: 0.4 }, cast: friends(d, t, LIGHT), cam: watcher({ pos: [a[0], 1.35, a[1] - 0.5], look: [b[0], 1.15, b[1]], fov: 44 }, t, 1.4) };
  },
  /** From across the road, wide and still, panning slowly with them under the lamps (the date over it). */
  across: (t: number, len: number, d: number): Pose => { void len; const c = friendsAt(d - 1); return { mode: "street", t, flicker: 0.5, open: { street: 0.4 }, cast: friends(d, t), cam: { pos: [26, 2.4, -14.5], look: [c[0], 1.3, c[1]], fov: 34 } }; },
  /** Beside them at eye level, from the road, moving with them: the smoker's drag, the laughter. */
  beside: (t: number, len: number, d: number): Pose => { void len; const c = friendsAt(d - 0.9); return { mode: "street", t, flicker: 0.3, open: { street: 0.4 }, cast: friends(d, t), cam: watcher({ pos: [c[0] - 0.6, 1.45, -6.4], look: [c[0] - 0.3, 1.25, -1.9], fov: 36 }, t, 0.6) }; },
  /** Low ahead of them, looking back up the street: they come on under the failing lamp, right up to the lens. */
  ahead: (t: number, len: number, d: number): Pose => ({ mode: "street", t, flicker: 1, open: { street: 0.4 }, cast: friends(d, t), cam: camAt([{ at: 0, pos: [9.4, 0.75, -2.3], look: [22, 1.7, -1.9], fov: 40 }, { at: len, pos: [9.2, 0.75, -2.25], look: [22, 1.9, -1.9], fov: 40 }], t) }),
  /** High behind them as they near the club, its doors lit down the street. */
  approach: (t: number, len: number, d: number): Pose => { void len; const a = friendsAt(d - 6.5); return { mode: "street", t, flicker: 0.4, open: { street: 0.6 }, cast: friends(d, t), cam: watcher({ pos: [a[0], 3.4, a[1] - 1.2], look: [3.6, 1.4, -0.4], fov: 40 }, t, 0.8) }; },
  /** "Ozone.": low under the front, looking up, a slow push; the friends at the doors. */
  front: (t: number, len: number, d: number): Pose => ({ mode: "street", t, open: { street: 0.7 }, cast: friends(d, t), cam: camAt([{ at: 0, pos: [7.6, 1.1, -10.0], look: [3.9, 2.6, 0], fov: 40 }, { at: len, pos: [7.0, 1.05, -8.9], look: [3.9, 2.7, 0], fov: 40 }], t) }),
  /** In they go, one after another, through the main doors. */
  friendsIn: (t: number, len: number): Pose => {
    const q = queue(5, CORRIDOR_IN, t + 0.5, { speed: 1.0, spacing: 1.15, seed: 50, enter: 0 });
    const cast: Actor[] = q.map((p, i) => ({ at: p.at, face: p.face, act: { motion: p.walking ? "walk" : "idle", t: t + i * 0.37, seed: 500 + i, variant: KNOT[i].variant === 1 ? 1 : 0 }, ember: KNOT[i].ember }));
    return { mode: "street", t, open: { street: 1.25 }, cast, cam: camAt([{ at: 0, pos: [5.9, 1.5, -4.6], look: [3.3, 1.35, 1.0], fov: 40 }, { at: len, pos: [5.3, 1.5, -3.9], look: [3.3, 1.35, 1.2], fov: 40 }], t) };
  },
  /** At the inner door, from the corridor: they go through into the light and the noise, and the door swings to behind
   *  them (`open`: the door's swing, radians into the room). Nobody looks at it. */
  swing: (t: number, len: number, open: number): Pose => {
    const q = queue(5, CORRIDOR_IN, t + 7.8, { speed: 1.0, spacing: 0.95, seed: 51, enter: 0 });
    const cast: Actor[] = q.map((p, i) => ({ at: p.at, face: p.face, act: { motion: "walk", t: t + i * 0.37, seed: 500 + i, variant: KNOT[i].variant === 3 ? 0 : KNOT[i].variant } }));
    return { mode: "party", t, people: 330, clear: 0.9, lift: 0.15, open: { club: open, street: 0 }, cast, cam: camAt([{ at: 0, pos: [3.85, 1.05, Z - 2.6], look: [3.15, 1.25, Z + 0.6], fov: 44 }, { at: len, pos: [3.8, 1.02, Z - 2.3], look: [3.15, 1.2, Z + 0.6], fov: 44 }], t) };
  },
  /** Inside: eye level among the dancers, drifting. Out from under the side mezzanine (x < 1.8): from x 1.2 its edge
   *  stood as a grey slab down the middle third of the frame (stills 2026-12-04). */
  dancers: (t: number, len: number): Pose => ({ mode: "party", t, people: 390, crowdMotion: "mixed", clear: 2.2, cam: watcher(camAt([{ at: 0, pos: [2.15, 2.1, 9.4], look: [4.8, 1.2, 14.6], fov: 50 }, { at: len, pos: [2.3, 2.1, 10.0], look: [5.0, 1.25, 15.0], fov: 50 }], t), t, 0.5) }),
  /** "Some of them cheered.": low among them, arms up toward the booth, a haze at the ceiling. */
  cheer: (t: number, len: number): Pose => ({ mode: "party", t, people: 390, crowdMotion: "dance", fire: 0.22, smoke: 4.3, clear: 1.1, cam: camAt([{ at: 0, pos: [5.3, 0.95, 11.6], look: [4.0, 2.7, 17.2], fov: 48 }, { at: len, pos: [5.2, 0.95, 12.1], look: [4.0, 2.8, 17.2], fov: 48 }], t) }),
  /** Outside again: the doors shut, the pavement empty, the lamp failing, the music faint through the walls. */
  streetAfter: (t: number, len: number): Pose => ({ mode: "street", t, flicker: 1, open: { street: 0 }, cam: camAt([{ at: 0, pos: [9.8, 1.45, -9.6], look: [3.8, 1.7, 0], fov: 32 }, { at: len, pos: [9.3, 1.45, -9.0], look: [3.8, 1.7, 0], fov: 32 }], t) }),
  // ── Chapter 1, Graduation Night (event first): new framings for what the cold open no longer leaves it.
  /** "Earlier that evening": the club before anyone came, the lights on, the floor empty, a slow drift across it. */
  emptyFloor: (t: number, len: number): Pose => ({ mode: "party", t, people: 0, lift: 0.2, cam: camAt([{ at: 0, pos: [1.6, 1.3, 9.2], look: [5.0, 1.6, 16.5], fov: 48 }, { at: len, pos: [2.6, 1.35, 9.6], look: [5.2, 1.8, 16.8], fov: 48 }], t) }),
  /** The foam around the booth and the cartons overhead, from the side wall, the crowd under it. */
  foam: (t: number, len: number): Pose => ({ mode: "party", t, people: 300, crowdMotion: "mixed", lift: 0.3, clear: 1.6, cam: camAt([{ at: 0, pos: [6.0, 2.3, 12.6], look: [4.0, 2.4, 17.4], fov: 46 }, { at: len, pos: [5.8, 2.35, 13.4], look: [4.0, 2.6, 17.4], fov: 46 }], t) }),
  /** Seventeen friends: a knot of them dancing together, close, at eye level. */
  knot: (t: number, len: number): Pose => ({
    mode: "party", t, people: 300, crowdMotion: "mixed", clear: 1.6,
    cast: Array.from({ length: 7 }, (_, i) => ({ at: [2.3 + (i % 4) * 0.55 + (i > 3 ? 0.25 : 0), 13.4 + (i > 3 ? 0.6 : 0)] as [number, number], face: Math.PI * (0.85 + 0.3 * rnd(61, i)), act: { motion: "dance", t: t + i * 0.3, seed: 600 + i, variant: i % 4 } as Act })),
    cam: camAt([{ at: 0, pos: [4.4, 1.9, 10.2], look: [3.0, 1.2, 13.8], fov: 44 }, { at: len, pos: [4.3, 1.9, 10.6], look: [3.0, 1.25, 13.9], fov: 44 }], t),
  }),

  // ── The cold open (00-open v2): framings used nowhere else in the film.
  /** Low among the dancers, looking up at the DJ booth under the lights; `fire` 0 … 1 from the booth. */
  booth: (t: number, len: number, fire = 0): Pose => ({ mode: "party", t, people: 390, fire, clear: 1.1, cam: camAt([{ at: 0, pos: [3.7, 0.75, 13.2], look: [4.0, 2.7, 17.4], fov: 46 }, { at: len, pos: [3.8, 0.8, 14.0], look: [4.0, 2.9, 17.4], fov: 46 }], t) }),
  /** Straight down on the dancing crowd, the walls cut away under the camera. */
  above: (t: number, len: number): Pose => ({ mode: "party", t, people: 390, cut: 3.2, cam: camAt([{ at: 0, pos: [4.2, 11.5, 12.6], look: [4.2, 0, 13.4], fov: 40 }, { at: len, pos: [4.2, 9.8, 12.8], look: [4.2, 0, 13.4], fov: 40 }], t) }),
  /** The inner door from straight above in the dark: the crowd pressed against it, its swing drawn in red. */
  doorTop: (t: number, len: number, open = 0): Pose => ({ mode: "dark", t, people: 240, flow: 1, smoke: 2.6, fire: 0.6, cut: 2.4, red: ["club"], open: { club: open }, cam: camAt([{ at: 0, pos: [3.3, 9.5, Z + 2.0], look: [3.3, 0, Z + 1.2], fov: 34 }, { at: len, pos: [3.3, 8.0, Z + 1.8], look: [3.3, 0, Z + 1.1], fov: 34 }], t) }),

  /** Timog at night: the front, the main doors a little open. */
  street: (t: number, len: number): Pose => ({ mode: "street", t, open: { street: 0.5 }, cam: camAt([{ at: 0, pos: [6.5, 1.6, -17], look: [4, 3.6, 0], fov: 36 }, { at: len, pos: [4.6, 1.7, -10.5], look: [3.6, 3.1, 0], fov: 36 }], t) }),
  /** The whole building as a white model, walls cut low, the crowd inside. */
  model: (t: number, len: number): Pose => ({ mode: "study", t, cut: 2.4, people: 390, cam: camAt([{ at: 0, pos: [15.5, 13.5, -1.5], look: [4, 0, 10.5], fov: 36 }, { at: len, pos: [14, 12, 0], look: [4, 0, 11], fov: 36 }], t) }),
  /** From just inside the inner door, a little above the heads, across the floor to the booth. */
  party: (t: number, len: number, fire = 0, smoke?: number): Pose => ({ mode: "party", t, people: 390, fire, smoke, clear: 1.5, cam: camAt([{ at: 0, pos: [5.4, 2.3, Z + 1.0], look: [3.8, 1.2, 17.2], fov: 50 }, { at: len, pos: [5.2, 2.35, Z + 1.8], look: [3.9, 1.3, 17.4], fov: 50 }], t) }),
  /** The study of the doors: all three swing into the room people were leaving, and the crowd stands in the swing. */
  arc: (t: number, len: number): Pose => ({ mode: "study", t, cut: 2.4, people: 390, flow: 1, red: ["street", "club", "fire"], open: { club: 0, street: 0, fire: 0 }, cam: camAt([{ at: 0, pos: [8.5, 10, Z + 8.5], look: [3.3, 0, Z + 0.6], fov: 38 }, { at: len, pos: [6.4, 7.2, Z + 5.4], look: [3.3, 0, Z + 0.4], fov: 38 }], t) }),
  /** The jam from above and behind, lit by the fire at their backs, the door shut in front of them. */
  jam: (t: number, len: number): Pose => ({ mode: "dark", t, people: 390, flow: 1, smoke: 2.7, fire: 1, open: { club: 0, street: 0 }, clear: 0.8, cam: camAt([{ at: 0, pos: [6.4, 2.5, Z + 6.4], look: [3.2, 0.9, Z + 0.2], fov: 44 }, { at: len, pos: [5.9, 2.45, Z + 5.4], look: [3.2, 0.9, Z + 0.2], fov: 44 }], t) }),
  /** Closer, through the smoke, to the door with its swing under their feet. */
  crowd: (t: number, len: number): Pose => ({ mode: "dark", t, people: 390, flow: 1, smoke: 2.4, fire: 1, open: { club: 0 }, red: ["club"], clear: 0.9, cam: camAt([{ at: 0, pos: [5.0, 2.3, Z + 4.2], look: [3.2, 0.6, Z + 0.3], fov: 42 }, { at: len, pos: [4.5, 2.2, Z + 3.1], look: [3.2, 0.6, Z + 0.2], fov: 42 }], t) }),
  /** The handle at the height of a hand, seen from the side away from the hinge, so the leaf swings out of the way as the
   *  door comes open (`pull` 0 … 1) and the corridor's cold light falls in. */
  handle: (t: number, len: number, pull: number): Pose => ({ mode: "dark", t, people: 160, flow: 1, smoke: 2.2, fire: 1, open: { club: 0.9 * ease(pull) }, clear: 1.7, cam: camAt([{ at: 0, pos: [4.5, 1.4, Z + 1.9], look: [3.1, 1.0, Z - 0.6], fov: 42 }, { at: len, pos: [4.3, 1.35, Z + 1.5], look: [3.1, 1.0, Z - 0.6], fov: 42 }], t) }),
  /** The floor from the back mezzanine, high, looking down over the heads toward the bar and the inner door. */
  mezz: (t: number, len: number): Pose => ({ mode: "party", t, people: 330, clear: 1.2, cam: camAt([{ at: 0, pos: [4.6, 4.7, 16.9], look: [4.0, 0.4, 10.4], fov: 50 }, { at: len, pos: [4.2, 4.6, 16.5], look: [3.9, 0.4, 10.0], fov: 50 }], t) }),
  /** The reverse: from beside the DJ booth back across the packed floor to the inner door, the only way out. */
  reverse: (t: number, len: number): Pose => ({ mode: "party", t, people: 390, clear: 1.3, cam: camAt([{ at: 0, pos: [5.6, 2.25, 16.0], look: [3.2, 1.3, 7.4], fov: 46 }, { at: len, pos: [5.4, 2.3, 15.4], look: [3.2, 1.3, 7.2], fov: 46 }], t) }),
  /** The inner door alone, close, swinging into the room (`open` 0 … 1), its arc on the floor. */
  door: (t: number, len: number, open: number): Pose => ({ mode: "study", t, cut: 2.4, people: 0, red: ["club"], open: { club: 0.95 * ease(open), street: 0 }, cam: camAt([{ at: 0, pos: [6.8, 3.9, Z + 4.8], look: [3.2, 0.4, Z + 0.4], fov: 40 }, { at: len, pos: [6.3, 3.6, Z + 4.1], look: [3.2, 0.4, Z + 0.4], fov: 40 }], t) }),
  /** The main doors from the pavement, close and shut. */
  shut: (t: number, len: number): Pose => ({ mode: "street", t, open: { street: 0 }, cam: camAt([{ at: 0, pos: [4.6, 1.5, -3.6], look: [3.3, 1.5, 0], fov: 40 }, { at: len, pos: [4.3, 1.5, -2.9], look: [3.3, 1.5, 0], fov: 40 }], t) }),
  /** Down the corridor from the street side as the doors open: the fire's light at the far end. */
  rush: (t: number, len: number): Pose => ({ mode: "dark", t, people: 120, flow: 1, smoke: 2.0, fire: 1, open: { club: 1, street: 1 }, clear: 0.6, cam: camAt([{ at: 0, pos: [3.3, 1.5, 0.5], look: [3.3, 1.3, 9], fov: 52 }, { at: len, pos: [3.3, 1.45, 1.3], look: [3.3, 1.3, 9], fov: 52 }], t) }),
  /** The morning after: from inside the blackened room, through the inner door and down the corridor to the street doors
   *  standing open, the daylight coming up (`dawn` 0 … 1) as the camera creeps toward the door. Nobody in it. */
  after: (t: number, len: number, dawn: number): Pose => ({ mode: "after", t, dawn, people: 0, open: { club: 1.25, street: 1.35 }, cam: camAt([{ at: 0, pos: [4.2, 1.9, 13.6], look: [3.3, 1.2, 0], fov: 46 }, { at: len, pos: [3.85, 1.7, 10.6], look: [3.3, 1.2, 0], fov: 46 }], t) }),
  /** What was found, laid out on a long table: low along it from the near end, drifting toward the far end. */
  table: (t: number, len: number): Pose => ({ mode: "table", t, cam: camAt([{ at: 0, pos: [3.3, 1.12, -1.05], look: [0.6, 0.78, 0.05], fov: 34 }, { at: len, pos: [2.2, 1.08, -1.0], look: [-0.6, 0.78, 0.05], fov: 34 }], t) }),
  /** The same table with everything gone but one pair of shoes, close, the camera barely moving. */
  alone: (t: number, len: number): Pose => ({ mode: "table", t, alone: true, cam: camAt([{ at: 0, pos: [3.55, 1.08, -0.62], look: [2.72, 0.8, 0.02], fov: 30 }, { at: len, pos: [3.4, 1.03, -0.52], look: [2.74, 0.8, 0.02], fov: 30 }], t) }),
  /** The empty room toward the DJ booth, the first of the fire lighting the foam and the cartons overhead. */
  materials: (t: number, len: number, fire = 0.35): Pose => ({ mode: fire > 0 ? "fire" : "party", t, people: 0, fire, lift: fire > 0 ? 0 : 0.45, cam: camAt([{ at: 0, pos: [5.8, 1.6, 10.4], look: [3.9, 4.3, 17.3], fov: 54 }, { at: len, pos: [5.5, 1.7, 11.4], look: [3.9, 4.4, 17.4], fov: 54 }], t) }),
  /** Across Timog at night, the club's front through the years after the fire (chapter 7): `yr` says what the years have
   *  done, `from`/`to` frame the shot (camera keys at 0 and `len`). */
  years: (t: number, len: number, yr: YearsState, from: Frame, to: Frame = from): Pose => ({ mode: "years", t, yr, cam: camAt([{ at: 0, ...from }, { at: len, ...to }], t) }),

  // ── The rework (2026-12-04): people who move. Each of these is used in one chapter.
  /** Ch 1: the neighbour's new building going up against the wall the fire exit is in (`k` 0 … 1), the exit in red. */
  nextDoor: (t: number, len: number, k: number): Pose => ({ mode: "study", t, cut: 2.4, people: 0, next: ease(k), red: ["fire"], open: { fire: 0 }, cam: camAt([{ at: 0, pos: [9.6, 7.4, 8.6], look: [0.6, 1.2, 15.8], fov: 40 }, { at: len, pos: [9.0, 6.6, 10.2], look: [0.4, 1.4, 15.8], fov: 40 }], t) }),
  /** Ch 1: the white model with `n` people on its floor (35 the paper allowed; 390 that night). */
  capacity: (t: number, len: number, n: number): Pose => ({ mode: "study", t, cut: 2.4, people: n, crowdMotion: "idle", cam: camAt([{ at: 0, pos: [13.5, 11.5, 2.5], look: [4, 0, 11.5], fov: 36 }, { at: len, pos: [12.2, 10.6, 4.0], look: [4, 0, 11.8], fov: 36 }], t) }),
  /** Ch 1: the one way in, empty, from above the street doors down the corridor to the inner door. */
  wayIn: (t: number, len: number): Pose => ({ mode: "study", t, cut: 2.4, people: 0, red: ["street", "club"], open: { street: 0, club: 0 }, cam: camAt([{ at: 0, pos: [3.3, 7.0, -1.0], look: [3.3, 0, 5.0], fov: 40 }, { at: len, pos: [3.3, 6.4, -0.4], look: [3.3, 0, 6.2], fov: 40 }], t) }),
  /** Ch 2: Timog at night, people walking along the pavement to the main doors. */
  timog: (t: number, len: number): Pose => ({ mode: "street", t, open: { street: 0.6 }, cast: line(16, TIMOG_QUEUE, t + 6, { speed: 1.05, spacing: 0.9, seed: 3, enter: 0 }), cam: camAt([{ at: 0, pos: [11.5, 1.7, -9.5], look: [4.5, 1.4, -0.5], fov: 38 }, { at: len, pos: [9.6, 1.6, -7.8], look: [4.0, 1.4, -0.4], fov: 38 }], t) }),
  /** Ch 2: at the main doors, people going in out of the street. */
  doorsIn: (t: number, len: number): Pose => ({ mode: "street", t, open: { street: 1.2 }, cast: line(9, CORRIDOR_IN, t + 3, { speed: 1.0, spacing: 1.2, seed: 5, enter: 0 }), cam: camAt([{ at: 0, pos: [6.4, 1.55, -5.2], look: [3.3, 1.3, 1.0], fov: 40 }, { at: len, pos: [5.6, 1.55, -4.2], look: [3.3, 1.3, 1.2], fov: 40 }], t) }),
  /** Ch 2: behind Sherilyn down the corridor, past the desk, through the inner door and onto the floor. */
  followIn: (t: number, len: number): Pose => {
    const o = { speed: 0.95, spacing: 2.3, seed: 8, enter: 0 }, q = line(5, CORRIDOR_IN, t + 9.5, o), d = Math.max(0, (t + 9.5) * o.speed - 4 * o.spacing * 1.06);
    void len;
    // Both doors held open: at the default (0.35 rad) the camera and the people walked through shut leaves, and between
    // them she showed only in a slit (stills 2026-12-04).
    return { mode: "party", t, people: 330, clear: 1.2, lift: 0.25, open: { street: 1.25, club: 1.25 }, cast: q, cam: behind(CORRIDOR_IN, d, 2.8, 1.85, 3.5, 1.3, 52) };
  },
  /** Ch 2: the small lobby where you paid, from high in the corner by the main doors: people going past the desk to the inner door. */
  lobby: (t: number, len: number): Pose => ({ mode: "party", t, people: 330, clear: 1.0, lift: 0.25, cast: line(6, CORRIDOR_IN, t + 4, { speed: 0.9, spacing: 1.5, seed: 12, enter: 0 }), cam: camAt([{ at: 0, pos: [2.45, 2.35, 0.25], look: [3.5, 1.1, 6.8], fov: 50 }, { at: len, pos: [2.5, 2.3, 0.7], look: [3.5, 1.1, 7.2], fov: 50 }], t) }),
  /** Ch 2: the floor filling (`k` 0 … 1), from the back mezzanine. */
  filling: (t: number, len: number, k: number): Pose => ({ mode: "party", t, people: Math.round(70 + 320 * ease(k)), crowdMotion: "mixed", cam: camAt([{ at: 0, pos: [4.6, 4.7, 16.9], look: [4.0, 0.4, 10.4], fov: 50 }, { at: len, pos: [4.3, 4.6, 16.6], look: [3.9, 0.4, 10.0], fov: 50 }], t) }),
  /** Ch 2, the first silence: the party at its height, the camera slowly through the dancers to the booth, the DJ playing. */
  throughCrowd: (t: number, len: number): Pose => ({
    mode: "party", t, people: 390, crowdMotion: "dance", clear: 1.6,
    cast: [{ at: [4.0, 17.3], face: Math.PI, act: { motion: "dj", t, seed: 77, k: 0 }, y: 0.48 }],
    cam: camAt([
      { at: 0, pos: [3.4, 2.0, Z + 0.9], look: [3.9, 1.4, 13.0], fov: 50 },
      { at: len * 0.35, pos: [3.7, 2.0, 10.6], look: [4.6, 1.5, 14.6], fov: 48 },
      { at: len * 0.7, pos: [4.4, 1.95, 13.0], look: [3.6, 1.6, 16.6], fov: 46 },
      { at: len, pos: [4.1, 2.0, 15.2], look: [4.0, 2.2, 17.6], fov: 44 },
    ], t),
  }),
  /** Ch 3: the DJ at the booth reaching for the microphone (`k` 0 … 0.6) and tapping it (0.6 … 1); a little smoke. */
  djMic: (t: number, len: number, k: number, fire = 0.2, smoke = 4.4): Pose => ({ mode: "party", t, people: 390, crowdMotion: "mixed", fire, smoke, clear: 1.0, cast: [{ at: [4.0, 17.3], face: Math.PI, act: { motion: "dj", t, seed: 77, k }, y: 0.48 }], cam: camAt([{ at: 0, pos: [3.1, 1.9, 15.1], look: [4.0, 1.9, 17.6], fov: 38 }, { at: len, pos: [3.25, 1.95, 15.5], look: [4.0, 1.95, 17.6], fov: 38 }], t) }), // left of the deck post at x 4.2
  /** Ch 3: from above in the dark, the whole floor turning to the one door (`flow` 0 … 1). */
  rushAbove: (t: number, len: number, flow: number, fire = 0.8): Pose => ({ mode: "dark", t, people: 390, flow, lift: 0.08, crowdMotion: flow > 0.35 ? "push" : "idle", smoke: 2.8, fire, cut: 3.2, cam: camAt([{ at: 0, pos: [3.9, 12.0, 13.6], look: [3.9, 0, 10.8], fov: 42 }, { at: len, pos: [3.9, 11.0, 12.6], look: [3.9, 0, 9.8], fov: 42 }], t) }), // straight along z: the door at the top of the frame
  /** Ch 3: in the crush at eye level, everyone pushing toward the door, the camera swaying with them. */
  inCrush: (t: number, len: number): Pose => {
    const sway = (f: number, a: number, ph: number) => a * Math.sin(t * f + ph) + 0.4 * a * Math.sin(t * f * 2.3 + ph);
    const c = camAt([{ at: 0, pos: [3.9, 1.85, Z + 2.7], look: [3.3, 1.3, Z], fov: 50 }, { at: len, pos: [3.7, 1.8, Z + 2.2], look: [3.3, 1.25, Z], fov: 50 }], t);
    return { mode: "dark", t, people: 390, flow: 1, crowdMotion: "push", smoke: 2.2, fire: 1, open: { club: 0 }, clear: 0.85, cam: { ...c, pos: [c.pos[0] + sway(1.7, 0.05, 0), c.pos[1] + sway(2.1, 0.03, 1), c.pos[2] + sway(1.3, 0.04, 2)] } };
  },
  /** Ch 3: outside, two guards holding the main doors shut. */
  guards: (t: number, len: number): Pose => ({
    mode: "street", t, open: { street: 0 },
    cast: [{ at: [2.95, -0.42], face: 0, act: { motion: "push", t, seed: 41 }, kit: "guard" }, { at: [3.65, -0.42], face: 0.05, act: { motion: "push", t, seed: 43 }, kit: "guard" }],
    cam: camAt([{ at: 0, pos: [6.2, 1.55, -4.6], look: [3.3, 1.2, 0], fov: 40 }, { at: len, pos: [5.5, 1.55, -3.8], look: [3.3, 1.2, 0], fov: 40 }], t),
  }),
  /** Ch 3: the fire coming down the corridor as the doors open: the people in it knocked down (`k` 0 … 1), from the street end. */
  backdraft: (t: number, len: number, k: number): Pose => ({
    mode: "dark", t, people: 0, fire: 1, smoke: 1.7, open: { club: 1, street: 1 }, clear: 0,
    cast: Array.from({ length: 9 }, (_, i) => {
      const p = along(CORRIDOR_IN, 3.0 + i * 0.55);
      return { at: [p.at[0] + (rnd(21, i) - 0.5) * 0.9, p.at[1]] as [number, number], face: Math.PI + (rnd(23, i) - 0.5) * 0.5, act: { motion: "fall", t, seed: 200 + i, k: Math.max(0, Math.min(1, (k - (8 - i) * 0.05) / 0.4)) } as Act };
    }),
    cam: camAt([{ at: 0, pos: [3.3, 1.5, -1.4], look: [3.3, 1.2, 8], fov: 50 }, { at: len, pos: [3.3, 1.45, -0.8], look: [3.3, 1.1, 8], fov: 50 }], t),
  }),
  /** Ch 3: in the hallway after the hit: the people in it down, the light of the fire at the inner door. */
  hallway: (t: number, len: number): Pose => ({
    mode: "dark", t, people: 0, fire: 1, smoke: 1.4, open: { club: 1, street: 1 },
    cast: Array.from({ length: 9 }, (_, i) => { const p = along(CORRIDOR_IN, 3.0 + i * 0.55); return { at: [p.at[0] + (rnd(21, i) - 0.5) * 0.9, p.at[1]] as [number, number], face: Math.PI + (rnd(23, i) - 0.5) * 0.5, act: { motion: "fall", t, seed: 200 + i, k: 1 } as Act }; }),
    cam: camAt([{ at: 0, pos: [3.0, 0.7, 7.6], look: [3.4, 0.4, 0], fov: 46 }, { at: len, pos: [3.0, 0.68, 7.1], look: [3.4, 0.4, 0], fov: 46 }], t),
  }),
  /** Ch 3: Sherilyn crawling out along the corridor, low, behind her; the fallen around her. */
  crawl: (t: number, len: number): Pose => {
    void len;
    const d = 2.0 + 0.34 * t, me = along(CRAWL_OUT, d);
    return {
      mode: "dark", t, people: 0, fire: 0.9, smoke: 1.1, open: { club: 1, street: 1 },
      cast: [{ at: me.at, face: me.face, act: { motion: "crawl", t, seed: 99 } }, ...fallen(7, t, 2.2, 6.6).filter((a) => Math.hypot(a.at[0] - me.at[0], a.at[1] - me.at[1]) > 0.7)],
      cam: behind(CRAWL_OUT, d, 1.5, 0.62, 2.2, 0.25, 50),
    };
  },
  /** Ch 3: the corridor afterwards, from the street end, far: the dead lying in the smoke. Never close. */
  corridorAfter: (t: number, len: number): Pose => ({ mode: "dark", t, people: 0, fire: 0.45, smoke: 1.2, open: { club: 1, street: 1 }, cast: fallen(30, t, 3.2, 6.9), cam: camAt([{ at: 0, pos: [3.3, 1.5, -0.8], look: [3.3, 0.5, 6.6], fov: 40 }, { at: len, pos: [3.3, 1.45, -0.4], look: [3.3, 0.5, 6.6], fov: 40 }], t) }),
  /** Ch 3: the empty floor filling with smoke (`smoke`: the layer's foot, m), the fire at the booth, from the mezzanine. */
  smokeFills: (t: number, len: number, smoke: number): Pose => ({ mode: "fire", t, people: 0, fire: 0.85, smoke, cam: camAt([{ at: 0, pos: [1.2, 4.6, 9.4], look: [4.6, 1.0, 15.4], fov: 48 }, { at: len, pos: [1.3, 4.5, 10.2], look: [4.6, 1.0, 15.6], fov: 48 }], t) }),
  /** Ch 3: low across the empty floor to the booth, the smoke coming down (`smoke`: the layer's foot, m). */
  smokeLow: (t: number, len: number, smoke: number): Pose => ({ mode: "fire", t, people: 0, fire: 0.7, smoke, cam: camAt([{ at: 0, pos: [5.5, 1.0, 8.6], look: [3.8, 1.6, 17.0], fov: 50 }, { at: len, pos: [5.3, 0.95, 9.4], look: [3.8, 1.5, 17.0], fov: 50 }], t) }),
  /** Ch 4: firefighters kneeling at the inner door among the dead, the smoke lifting, from inside the room. */
  firefighters: (t: number, len: number): Pose => ({
    mode: "dark", t, people: 0, fire: 0, smoke: 3.2, open: { club: 1.2, street: 1 },
    cast: [
      ...fallen(14, t, Z + 0.6, Z + 3.2).map((a) => ({ ...a, at: [a.at[0] + 0.3, a.at[1]] as [number, number] })),
      ...[[2.7, Z + 1.4, 2.6], [3.9, Z + 1.0, 3.6], [3.2, Z + 2.6, 0.4], [4.3, Z + 2.2, 4.1]].map(([x, z, f], i) => ({ at: [x, z] as [number, number], face: f, act: { motion: "kneel", t, seed: 500 + i } as Act, kit: "firefighter" as const })),
      ...line(2, [[3.3, 1.5], [3.3, Z + 0.4]], t, { speed: 0.8, spacing: 1.6, seed: 52, enter: 0 }, "firefighter"),
    ],
    cam: camAt([{ at: 0, pos: [5.4, 1.75, Z + 5.2], look: [3.3, 0.5, Z + 1.0], fov: 42 }, { at: len, pos: [5.0, 1.7, Z + 4.5], look: [3.3, 0.5, Z + 1.0], fov: 42 }], t),
  }),
  /** Ch 4: two firefighters carrying one of the dead out of the main doors to the street, before dawn, from across Timog. */
  carryOut: (t: number, len: number): Pose => {
    const out: Path = [[3.3, 2.0], [3.3, -2.6], [7.5, -3.4]], d = 0.62 * t, a = along(out, d), b = along(out, Math.max(0, d - 1.5)), m = along(out, Math.max(0, d - 0.75));
    return {
      mode: "street", t, open: { street: 1.3 },
      cast: [
        { at: a.at, face: a.face, act: { motion: "carry", t, seed: 61 }, kit: "firefighter" },
        { at: b.at, face: b.face, act: { motion: "carry", t: t + 0.3, seed: 62 }, kit: "firefighter" },
        { at: m.at, face: m.face + Math.PI / 2, act: { motion: "lie", t, seed: 63 }, y: 0.78 },
      ],
      cam: camAt([{ at: 0, pos: [8.6, 1.6, -10.5], look: [4.2, 1.0, -1.6], fov: 36 }, { at: len, pos: [8.0, 1.6, -9.6], look: [4.6, 1.0, -2.0], fov: 36 }], t),
    };
  },
  /** Ch 4: the guard alone at the open main doors as it gets light, from across the street. */
  guardAlone: (t: number, len: number): Pose => ({ mode: "street", t, open: { street: 1.3 }, cast: [{ at: [4.55, -0.7], face: Math.PI * 0.92, act: { motion: "idle", t, seed: 71 }, kit: "guard" }], cam: camAt([{ at: 0, pos: [6.6, 1.5, -8.8], look: [4.2, 1.2, 0], fov: 32 }, { at: len, pos: [6.2, 1.5, -7.9], look: [4.2, 1.2, 0], fov: 32 }], t) }),
  /** Ch 4, the third silence: the table from above, slowly along it. */
  tableHigh: (t: number, len: number): Pose => ({ mode: "table", t, cam: camAt([{ at: 0, pos: [3.4, 2.6, -0.9], look: [1.2, 0.78, 0.05], fov: 36 }, { at: len, pos: [1.0, 2.5, -0.9], look: [-1.0, 0.78, 0.05], fov: 36 }], t) }),
  /** Ch 6: "If someone had inspected the building…": the white model from straight above, every door in red, turning slowly. */
  inspect: (t: number, len: number): Pose => {
    const a = 0.15 * (t / Math.max(1, len)) - 0.08;
    return { mode: "study", t, cut: 2.4, people: 0, red: ["street", "club", "fire"], open: { street: 0, club: 0, fire: 0 }, cam: { pos: [4 + 0.5 * Math.sin(a), 22 - 1.5 * (t / Math.max(1, len)), 10 - 0.5 * Math.cos(a)], look: [4, 0, 10], fov: 44 } };
  },
  /** The film's last shot: the empty dance floor, the party lights still turning, looking back at the inner door at eye
   *  height, its swing drawn in red on the floor; `open` 0 … 1 swings it into the room, towards the camera. */
  last: (t: number, len: number, open: number): Pose => ({ mode: "party", t, people: 0, red: ["club"], open: { club: 0.95 * ease(open), street: 0 }, cam: camAt([{ at: 0, pos: [4.6, 1.6, Z + 6.2], look: [3.3, 1.15, Z], fov: 46 }, { at: len, pos: [4.0, 1.55, Z + 4.0], look: [3.3, 1.1, Z], fov: 46 }], t) }),
};

/** A camera framing for `R.years`. */
export type Frame = { pos: [number, number, number]; look: [number, number, number]; fov: number };
/** Framings of the front across the street. */
export const ACROSS = {
  /** The whole front and its neighbours, from the far kerb. */
  wide: { pos: [4.4, 1.6, -13], look: [4, 3.4, 0], fov: 38 } as Frame,
  wideIn: { pos: [4.25, 1.6, -11.2], look: [4, 3.2, 0], fov: 38 } as Frame,
  /** The shutter, close. */
  near: { pos: [4.3, 1.5, -6.5], look: [4, 1.6, 0], fov: 40 } as Frame,
  close: { pos: [4.1, 1.5, -3.6], look: [4, 1.55, 0], fov: 40 } as Frame,
  /** Higher, from down the street: the building coming down behind its hoarding. */
  high: { pos: [7.5, 4.6, -15], look: [3.6, 3.0, 0], fov: 38 } as Frame,
  highIn: { pos: [6.8, 4.2, -13.2], look: [3.7, 2.8, 0], fov: 38 } as Frame,
  /** Low, at the new front. */
  low: { pos: [2.6, 0.9, -9.5], look: [4, 2.3, 0], fov: 40 } as Frame,
  lowIn: { pos: [3.0, 0.95, -8.2], look: [4, 2.2, 0], fov: 40 } as Frame,
  /** Behind the people on the pavement. */
  behind: { pos: [4.7, 1.6, -8.8], look: [4, 1.4, 0], fov: 42 } as Frame,
  behindIn: { pos: [4.5, 1.55, -7.9], look: [4, 1.4, 0], fov: 42 } as Frame,
  /** Above and behind the people, looking down at the candles by the hoarding. */
  vigil: { pos: [5.9, 2.8, -10.2], look: [4, 0.5, -2.4], fov: 40 } as Frame,
  vigilIn: { pos: [5.5, 2.55, -9.2], look: [4, 0.5, -2.4], fov: 40 } as Frame,
  /** From up the street, low and oblique (the way to the Scout circle): ch 7's "For the 162, nothing." */
  oblique: { pos: [9.2, 1.25, -8.6], look: [3.7, 2.4, 0], fov: 36 } as Frame,
  obliqueIn: { pos: [8.5, 1.25, -7.6], look: [3.7, 2.4, 0], fov: 36 } as Frame,
  /** Pulling away down the street. */
  far: { pos: [5.2, 2.4, -18], look: [4, 2.6, 0], fov: 40 } as Frame,
};
