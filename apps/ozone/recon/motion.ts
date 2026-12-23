// How the clay figures move (the rework, 2026-12-04: "just in code its ok, no need to be perfect"). Each motion is a
// small function of time: joint angles from a few sines, with a per-person seed for phase, speed and size of movement,
// and some secondary motion (the head lagging, the torso turning against the legs, weight shifting) so a crowd doesn't
// move as one. After the joints are set, the body is lowered until its lowest point touches the floor, so feet plant,
// knees kneel and the fallen lie on the floor without any motion having to work out its own height.
import { type Joints, LEG, type Root, ends } from "./figure";

export type Motion = "idle" | "walk" | "dance" | "push" | "fall" | "crawl" | "lie" | "carry" | "kneel" | "dj";
/** `k` 0 … 1 for the one-shot motions (`fall`: standing to down; `dj`: reaching for the microphone, then tapping it).
 *  `variant` picks a dance (0–3), how someone stands (`idle` 0 relaxed, 1 a drink, 2 a hand at the pocket; default
 *  from the seed) or walks (`walk` 0 plain, 1 smoking, 2 laughing, 3 hands in pockets). */
export type Act = { motion: Motion; t: number; seed: number; k?: number; variant?: number };
/** `advance`: metres a second the motion carries the body forward (paths.ts moves people by it); 0 when still. */
export type Posed = { joints: Joints; root: Root; advance: number };

type Raw = { joints: Joints; pitch: number; roll: number; advance: number };
type V3 = [number, number, number];

const TAU = Math.PI * 2;
/** The club's track: a kick every 0.446954 s (134.24 BPM, sound.ts). Dancers move on its beat, half time. */
const BEAT_HZ = 134.24 / 60 / 2;
const clamp = (v: number) => Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));
const smooth = (k: number) => { const c = clamp(k); return c * c * (3 - 2 * c); };
/** A number in 0 … 1 fixed by `seed` and `i`. */
function rnd(seed: number, i: number) {
  const x = Math.sin(seed * 127.1 + i * 311.7) * 43758.5453;
  return x - Math.floor(x);
}
const phase = (seed: number, i = 0) => rnd(seed, 10 + i) * TAU;

/** Cycles a second for a person's walk (or crawl, carry): about 0.9 strides a second, ±12% per person. */
export function cadence(seed: number, motion: "walk" | "crawl" | "carry" = "walk") {
  const base = motion === "walk" ? 0.9 : motion === "crawl" ? 0.55 : 0.7;
  return base * (1 + 0.24 * (rnd(seed, 1) - 0.5));
}
/** How big a person's movements are: ±15%. */
const amp = (seed: number) => 1 + 0.3 * (rnd(seed, 2) - 0.5);

/** Standing the way people stand (the user, 2026-12-04: the figures "look robotic not human"): the weight on one leg,
 *  that hip up and the shoulders tilted against it, the other knee loose, elbows soft; by seed one holds a drink or has
 *  a hand at the pocket. Mirrored by seed so a crowd doesn't all lean one way. */
function idle(t: number, s: number, variant?: number): Raw {
  const a = amp(s), sway = Math.sin(TAU * 0.23 * t + phase(s)), drift = Math.sin(TAU * 0.11 * t + phase(s, 1));
  const m = rnd(s, 8) < 0.5 ? 1 : -1, hand = variant ?? Math.floor(rnd(s, 9) * 3), hip = (0.07 + 0.02 * sway) * a;
  // Bones on the side carrying the weight (W) and the free side (F), as L or R by `m`.
  const W = m > 0 ? "L" : "R", F = m > 0 ? "R" : "L", out = (side: "L" | "R", v: number) => (side === "L" ? v : -v);
  const bendW = -0.2 - 0.25 * rnd(s, 11), bendF = -0.25 - 0.3 * rnd(s, 12);
  const j: Joints = {
    pelvis: [0, 0.05 * drift, m * hip],
    torso: [0.03, 0.08 * drift * a, -m * (hip + 0.05)],
    head: [0.05 * Math.sin(TAU * 0.07 * t + phase(s, 2)), 0.3 * Math.sin(TAU * 0.05 * t + phase(s, 3)) * a, m * 0.07],
    [`thigh${W}`]: [0, 0, -m * hip], [`shin${W}`]: [0.02, 0, 0],
    [`thigh${F}`]: [-0.14, 0, -m * hip + out(F, 0.05)], [`shin${F}`]: [0.3 + 0.05 * sway, 0, 0],
    [`upperArm${W}`]: [0.04 + 0.03 * sway, 0, out(W, 0.1)], [`lowerArm${W}`]: [bendW, 0, 0],
    [`upperArm${F}`]: [0.02 - 0.03 * sway, 0, out(F, 0.12)], [`lowerArm${F}`]: [bendF, 0, 0],
  };
  // 1: a drink held at the waist on the free side. 2: the hand on the weight side at the front pocket.
  if (hand === 1) { j[`upperArm${F}` as const] = [-0.25, 0, out(F, 0.1)]; j[`lowerArm${F}` as const] = [-1.45 + 0.04 * sway, 0, 0]; }
  if (hand === 2) { j[`upperArm${W}` as const] = [0.12, 0, out(W, 0.2)]; j[`lowerArm${W}` as const] = [-0.55, 0, 0]; }
  return { pitch: 0.02, roll: 0.01 * sway * a, advance: 0, joints: j };
}

/** Legs and arms of a walking stride at phase `p` (radians); `swing` scales the arms. */
function stride(p: number, a: number, swing: number): Joints {
  const tl = 0.4 * a * Math.cos(p), tr = -tl;
  return {
    thighL: [tl, 0, 0.02], shinL: [0.1 + 0.75 * Math.max(0, Math.sin(p)), 0, 0],
    thighR: [tr, 0, -0.02], shinR: [0.1 + 0.75 * Math.max(0, -Math.sin(p)), 0, 0],
    upperArmL: [-0.8 * tl * swing, 0, 0.08], lowerArmL: [-0.3 - 0.15 * Math.max(0, -Math.cos(p)), 0, 0],
    upperArmR: [-0.8 * tr * swing, 0, -0.08], lowerArmR: [-0.3 - 0.15 * Math.max(0, Math.cos(p)), 0, 0],
    torso: [0.02, 0.12 * Math.cos(p), 0],
    head: [0.04 * Math.sin(2 * p), -0.1 * Math.cos(p - 0.3), 0],
  };
}

/** For the sound (recon/hear.ts): a walk's footfalls, counted. Each heel lands when its thigh is furthest forward,
 *  at the stride phase 0 (right) and π (left): this counts the half strides begun by `t`, so a footfall is where it
 *  goes up by one. */
export function halfStrides(t: number, seed: number) {
  return Math.floor(2 * (cadence(seed) * t + phase(seed) / TAU));
}
/** How far into a laugh (variant 2: the head thrown back) and a drag (variant 1: the hand at the mouth) a walker is at
 *  `t`, 0 … 1: the same curves the walk below draws. */
export function walkMoments(t: number, seed: number) {
  return {
    laugh: Math.pow(Math.max(0, Math.sin(TAU * t / 4.2 + phase(seed, 5))), 4),
    drag: smooth(Math.pow(Math.max(0, Math.sin(TAU * t / 6.5 + phase(seed, 4))), 3) * 1.6),
  };
}

/** Walking; `variant` 1 smokes (the right hand held up, at the mouth for a drag every few seconds), 2 laughs (the head
 *  thrown back and the shoulders shaking now and then), 3 has the hands in the pockets. */
function walk(t: number, s: number, variant = 0): Raw {
  const f = cadence(s), p = TAU * f * t + phase(s);
  const j = stride(p, amp(s), variant === 3 ? 0.15 : 1);
  let pitch = 0.06;
  if (variant === 1) {
    const g = walkMoments(t, s).drag;
    j.upperArmR = [-0.2 - 0.8 * g, 0.6 * g, -0.12 + 1.02 * g];
    j.lowerArmR = [-1.15 - 1.1 * g, 0, 0];
    j.head = [j.head![0] + 0.1 * g, j.head![1] * (1 - g), 0];
  }
  if (variant === 2) {
    const b = walkMoments(t, s).laugh, shake = 0.05 * b * Math.sin(TAU * 5 * t);
    j.head = [j.head![0] - 0.5 * b + shake, j.head![1], 0];
    j.torso = [j.torso![0] - 0.14 * b + shake * 0.6, j.torso![1], 0];
    pitch -= 0.04 * b;
  }
  if (variant === 3) {
    j.upperArmL = [0.05, 0, 0.16]; j.lowerArmL = [-0.35, 0, 0];
    j.upperArmR = [0.05, 0, -0.16]; j.lowerArmR = [-0.35, 0, 0];
  }
  return { pitch, roll: 0.03 * Math.sin(p), advance: 1.35 * f, joints: j };
}

function carry(t: number, s: number): Raw {
  const f = cadence(s, "carry"), p = TAU * f * t + phase(s), j = stride(p, 0.7, 0);
  return {
    pitch: -0.06, roll: 0.02 * Math.sin(p), advance: 1.0 * f,
    joints: { ...j, upperArmL: [-0.8, 0, 0.06], lowerArmL: [-0.75, 0, 0], upperArmR: [-0.8, 0, -0.06], lowerArmR: [-0.75, 0, 0], head: [0.15, 0, 0] },
  };
}

function dance(t: number, s: number, variant?: number): Raw {
  const v = variant ?? Math.floor(rnd(s, 7) * 4), a = amp(s), p = TAU * BEAT_HZ * t + 0.6 * phase(s);
  // Elbows always soft and the two arms a little out of step (w2), hips swaying over the bar (h) with the shoulders
  // against them, the knees taking turns: straight arms pumping together read as machines.
  const b = 0.5 * (1 - Math.cos(p)) * a, w = Math.sin(p), w2 = Math.sin(p + 1.1), h = Math.sin(p / 2);
  const legs: Joints = {
    thighL: [-0.25 * b * (0.7 + 0.3 * h), 0, 0.06 - 0.06 * h], shinL: [0.5 * b * (0.7 + 0.3 * h), 0, 0],
    thighR: [-0.25 * b * (0.7 - 0.3 * h), 0, -0.06 - 0.06 * h], shinR: [0.5 * b * (0.7 - 0.3 * h), 0, 0],
  };
  const arms: Joints[] = [
    // A raised arm is twisted about itself (y) so the elbow bends toward the head, seen from the front, not at the lens.
    { upperArmL: [-0.35, -1.15, 2.15 + 0.25 * w], lowerArmL: [-0.95 - 0.3 * w2, 0, 0], upperArmR: [-0.3, 1.15, -(1.95 - 0.25 * w2)], lowerArmR: [-1.15 + 0.3 * w, 0, 0] },
    { upperArmL: [-0.5 + 0.3 * w, 0, 0.45], lowerArmL: [-1.55 + 0.15 * w2, 0, 0], upperArmR: [-0.45 - 0.3 * w2, 0, -0.4], lowerArmR: [-1.45 - 0.15 * w, 0, 0] },
    { upperArmL: [-0.45, -1.15, 2.3 + 0.2 * w], lowerArmL: [-0.7 - 0.4 * Math.max(0, w2), 0, 0], upperArmR: [-0.3 + 0.2 * w, 0, -0.2], lowerArmR: [-1.25, 0, 0] },
    { upperArmL: [-0.8 + 0.35 * w, 0, 0.25], lowerArmL: [-1.25, 0, 0], upperArmR: [-0.8 - 0.35 * w2, 0, -0.25], lowerArmR: [-1.1, 0, 0] },
  ];
  return {
    pitch: 0.04 + 0.04 * b, roll: 0.07 * h, advance: 0,
    joints: {
      ...legs, ...arms[((v % 4) + 4) % 4],
      torso: [0.02 * w, 0.2 * h, -0.11 * h], head: [0.12 * w, 0.1 * Math.sin(p / 2 - 0.4), 0.08 * Math.sin(p / 2 + 0.5)], pelvis: [0, -0.1 * h, 0],
    },
  };
}

function push(t: number, s: number): Raw {
  const q = Math.max(0, Math.sin(TAU * 0.7 * t + phase(s))) ** 2, a = amp(s);
  return {
    pitch: 0.22 + 0.1 * q * a, roll: 0.05 * Math.sin(TAU * 0.37 * t + phase(s, 1)), advance: 0,
    joints: {
      torso: [0.05, 0.08 * Math.sin(TAU * 0.29 * t + phase(s, 2)), 0],
      head: [-0.25, 0.15 * Math.sin(TAU * 0.4 * t + phase(s, 3)), 0],
      upperArmL: [-1.3 - 0.15 * q, 0, 0.15], lowerArmL: [-0.35 + 0.2 * q, 0, 0],
      upperArmR: [-1.3 - 0.15 * q, 0, -0.15], lowerArmR: [-0.35 + 0.2 * q, 0, 0],
      thighL: [-0.35, 0, 0.04], shinL: [0.35, 0, 0],
      thighR: [0.35, 0, -0.04], shinR: [0.1, 0, 0],
    },
  };
}

/** Down on the floor, face down, still: arms ahead or at the sides, the head turned, by seed. */
function lie(_t: number, s: number): Raw {
  const ahead = rnd(s, 3) < 0.5, turn = rnd(s, 4) < 0.5 ? 1 : -1, spread = 0.1 + 0.2 * rnd(s, 5);
  return {
    pitch: Math.PI / 2, roll: 0.08 * turn, advance: 0,
    joints: {
      head: [-0.3, 1.2 * turn, 0],
      upperArmL: ahead ? [-2.9, 0, 0.3] : [0.15, 0, 0.18], lowerArmL: [ahead ? -0.3 : -0.1, 0, 0],
      upperArmR: ahead ? [-2.8, 0, -0.25] : [0.1, 0, -0.15], lowerArmR: [ahead ? -0.5 : -0.1, 0, 0],
      thighL: [0, 0, spread], shinL: [0.25 * rnd(s, 6), 0, 0],
      thighR: [0, 0, -spread], shinR: [0.1, 0, 0],
    },
  };
}

function fall(t: number, s: number, k: number): Raw {
  const e = smooth(k), bump = Math.sin(Math.PI * e), r = mix(push(t, s), lie(t, s), e);
  // On the way down the knees buckle and the arms go out to break the fall.
  const add = (b: keyof Joints, d: V3) => { const j = r.joints[b] ?? [0, 0, 0]; r.joints[b] = [j[0] + d[0] * bump, j[1] + d[1] * bump, j[2] + d[2] * bump]; };
  add("thighL", [-0.6, 0, 0]);
  add("thighR", [-0.5, 0, 0]);
  add("shinL", [0.9, 0, 0]);
  add("shinR", [0.8, 0, 0]);
  add("upperArmL", [-0.4, 0, 0.3]);
  add("upperArmR", [-0.4, 0, -0.3]);
  r.advance = 0;
  return r;
}

function crawl(t: number, s: number): Raw {
  const f = cadence(s, "crawl"), p = TAU * f * t + phase(s), c = Math.cos(p), lift = (x: number) => Math.max(0, Math.sin(x));
  return {
    pitch: 1.25 + 0.03 * Math.sin(2 * p), roll: 0.04 * Math.sin(p), advance: 0.55 * f,
    joints: {
      head: [-0.6, 0.1 * Math.sin(p - 0.5), 0],
      thighL: [-1.25 + 0.22 * c, 0, 0.05], shinL: [1.5 + 0.2 * lift(p), 0, 0],
      thighR: [-1.25 - 0.22 * c, 0, -0.05], shinR: [1.5 + 0.2 * lift(p + Math.PI), 0, 0],
      upperArmL: [-1.25 - 0.25 * c, 0, 0.05], lowerArmL: [-0.5 * lift(p + Math.PI), 0, 0],
      upperArmR: [-1.25 + 0.25 * c, 0, -0.05], lowerArmR: [-0.5 * lift(p), 0, 0],
    },
  };
}

function kneel(t: number, s: number): Raw {
  const breathe = Math.sin(TAU * 0.2 * t + phase(s)), face = rnd(s, 3) < 0.5;
  return {
    pitch: 0.35 + 0.02 * breathe, roll: 0.03 * (rnd(s, 4) - 0.5), advance: 0,
    joints: {
      torso: [0.15 + 0.02 * breathe, 0, 0], head: [0.45, 0.1 * (rnd(s, 5) - 0.5), 0],
      thighL: [-0.05, 0, 0.1], shinL: [1.55, 0, 0], thighR: [-0.05, 0, -0.1], shinR: [1.55, 0, 0],
      upperArmL: face ? [-0.6, 0, 0.1] : [-0.3, 0, 0.05], lowerArmL: [face ? -1.4 : -0.6, 0, 0],
      upperArmR: face ? [-0.6, 0, -0.1] : [-0.3, 0, -0.05], lowerArmR: [face ? -1.4 : -0.6, 0, 0],
    },
  };
}

/** The DJ at the booth: one hand on the deck, the other reaching up for the microphone as `k` goes 0 … 0.6, then
 *  tapping it. */
function dj(t: number, s: number, k: number): Raw {
  const base = idle(t, s), e = smooth(k / 0.6), tap = 0.12 * Math.max(0, Math.sin(TAU * 3 * t)) * clamp((k - 0.6) / 0.1);
  return {
    ...base, pitch: 0.08,
    joints: {
      ...base.joints,
      head: [0.25 * (1 - e), 0, 0],
      upperArmL: [-0.6, 0, 0.1], lowerArmL: [-0.9, 0, 0],
      upperArmR: [0.05 - 1.3 * e, 0, -0.1], lowerArmR: [-0.18 - 1.2 * e + tap, 0, 0],
    },
  };
}

function raw(a: Act): Raw {
  const t = Number.isFinite(a.t) ? a.t : 0, s = Number.isFinite(a.seed) ? a.seed : 0, k = a.k ?? 0;
  switch (a.motion) {
    case "idle": return idle(t, s, a.variant);
    case "walk": return walk(t, s, a.variant);
    case "dance": return dance(t, s, a.variant);
    case "push": return push(t, s);
    case "fall": return fall(t, s, k);
    case "crawl": return crawl(t, s);
    case "lie": return lie(t, s);
    case "carry": return carry(t, s);
    case "kneel": return kneel(t, s);
    case "dj": return dj(t, s, k);
  }
}

function mix(a: Raw, b: Raw, w: number): Raw {
  const bones = new Set([...Object.keys(a.joints), ...Object.keys(b.joints)]) as Set<keyof Joints>;
  const joints: Joints = {};
  for (const n of bones) {
    const x = a.joints[n] ?? [0, 0, 0], y = b.joints[n] ?? [0, 0, 0];
    joints[n] = [x[0] + (y[0] - x[0]) * w, x[1] + (y[1] - x[1]) * w, x[2] + (y[2] - x[2]) * w];
  }
  return { joints, pitch: a.pitch + (b.pitch - a.pitch) * w, roll: a.roll + (b.roll - a.roll) * w, advance: a.advance + (b.advance - a.advance) * w };
}

/** Lowers the body until its lowest point (soles, knees, hands, head, hips) rests on the floor. */
function ground(r: Raw): Posed {
  const e = ends(r.joints, { y: LEG, pitch: r.pitch, roll: r.roll });
  const low = Math.min(e.footL.y, e.footR.y, e.kneeL.y - 0.03, e.kneeR.y - 0.03, e.handL.y, e.handR.y, e.head.y - 0.1, e.pelvis.y - 0.1);
  return { joints: r.joints, root: { y: LEG - low, pitch: r.pitch, roll: r.roll }, advance: r.advance };
}

export const pose = (a: Act): Posed => ground(raw(a));
/** `a` turning into `b` as `w` goes 0 … 1. */
export const blend = (a: Act, b: Act, w: number): Posed => ground(mix(raw(a), raw(b), clamp(w)));
