// "Every Morning", the picture. Every frame is drawn here in Node (no browser): people as separate points of light
// (people/look.ts), seen by a camera that moves without cutting where it can.
//   npx tsx apps/every-morning/film.ts prep                 the people, cut down to the points the film needs (out/cast/)
//   npx tsx apps/every-morning/film.ts stills 0.5,3.2,…     single frames → out/stills/
//   npx tsx apps/every-morning/film.ts frames [step]        every step-th frame → out/frames/ (1: the real thing)
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { H, W, clamp01, lerp, smooth } from "../../src/kit/looks/core";
import { Light, perlin } from "../../src/kit/looks/glow";
import { parseWav } from "../../src/kit/music/sampler";
import { type Cloud, GROUND, S, type Seen, type Shot, type V, apart, cloud, depths, picture, project, save, shine } from "./people/look";
import { CHILD, SECONDS, at, end } from "./timeline";

const FPS = 30, OUT = "apps/every-morning/out/", CASTDIR = `${OUT}cast/`, WORKERS = 5;
/** Metres between dots: in a wide shot, and filled in for a close one. */
const COARSE = 0.0031, FINE = 0.0015;
const noise = perlin(21), hash = (i: number, k: number) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };

// ── The people ───────────────────────────────────────────────────────────────────────────────────────
type Kind = "dots" | "solid" | "dark";
type Person = Record<Kind, Cloud> & { coarse: number; joints: Record<string, V>; moves: Record<string, Record<Kind, Float32Array>> };
const KINDS: Kind[] = ["dots", "solid", "dark"];
/** Who's in it, and the other faces each of them can make. `spread`: the face the dots are spaced on (lids closed, so they cover). */
const PEOPLE: { id: string; faces: string[]; spread?: string; far?: boolean }[] = [
  { id: "mother", faces: ["asleep", "smile"], spread: "asleep" },
  { id: "child", faces: ["asleep", "open"], spread: "asleep" },
  { id: "child-rest", faces: ["asleep", "open"], spread: "asleep" },
  { id: "mother-holding", faces: [], far: true },
  { id: "stranger-a", faces: [], far: true },
  { id: "stranger-b", faces: [], far: true },
  { id: "stranger-c", faces: [], far: true },
];

/** The child's fringe, cut straight above the brows: as modelled it hides an eye. */
function fringe(c: Cloud) {
  const eyes: V[] = [];
  for (let i = 0; i < c.n; i++) if (c.p[i * S + 9] === 1) eyes.push([c.p[i * S], c.p[i * S + 1], c.p[i * S + 2]]);
  const mid = [0, 1, 2].map((j) => eyes.reduce((a, e) => a + e[j], 0) / eyes.length), h = c.joints.head;
  // The head's own directions: forward from its joint to the eyes, level across them.
  const f = [mid[0] - h[0], 0, mid[2] - h[2]], l = Math.hypot(f[0], f[2]), fx = f[0] / l, fz = f[2] / l;
  return (i: number) => {
    const k = i * S, x = c.p[k] - mid[0], y = c.p[k + 1] - mid[1], z = c.p[k + 2] - mid[2], ahead = x * fx + z * fz, side = x * fz - z * fx;
    return c.p[k + 9] === 3 && ahead > -0.045 && Math.abs(side) < 0.058 && y < 0.03 + 0.005 * noise(side * 160, 3);
  };
}

function prep() {
  mkdirSync(CASTDIR, { recursive: true });
  for (const { id, faces, spread, far } of PEOPLE) {
    const c = cloud(id), on = spread ? cloud(`${id}-${spread}`) : c, cut = id.startsWith("child") ? fringe(c) : undefined;
    const rough = apart(on, COARSE, 0.5, [], cut), dots = far ? rough : apart(on, FINE, 0.5, rough, cut);
    const solid: number[] = [], dark: number[] = [];
    for (let i = 0; i < c.n; i++) {
      if (cut?.(i)) continue;
      if (c.p[i * S + 9] === 2) { if (i % 2 === 0) dark.push(i); } else if (i % (far ? 5 : 12) === 0) solid.push(i);
    }
    const sets: Record<Kind, ArrayLike<number>> = { dots, solid, dark };
    for (const kind of KINDS) {
      const idx = sets[kind], out = new Float32Array(idx.length * S);
      for (let j = 0; j < idx.length; j++) out.set(c.p.subarray(idx[j] * S, idx[j] * S + S), j * S);
      writeFileSync(`${CASTDIR}${id}-${kind}.bin`, Buffer.from(out.buffer));
    }
    for (const face of faces) {
      const f = face === spread ? on : cloud(`${id}-${face}`);
      for (const kind of KINDS) {
        const idx = sets[kind], moved: number[] = [];
        for (let j = 0; j < idx.length; j++) {
          const k = idx[j] * S, dx = f.p[k] - c.p[k], dy = f.p[k + 1] - c.p[k + 1], dz = f.p[k + 2] - c.p[k + 2];
          if (Math.hypot(dx, dy, dz) > 2e-5) moved.push(j, dx, dy, dz);
        }
        writeFileSync(`${CASTDIR}${id}-${face}-${kind}.bin`, Buffer.from(Float32Array.from(moved).buffer));
      }
    }
    writeFileSync(`${CASTDIR}${id}.json`, JSON.stringify({ coarse: rough.length, joints: c.joints }));
    console.log(id, "dots", dots.length, `(${rough.length} from afar)`, "solid", solid.length, "dark", dark.length);
  }
}
const floats = (f: string) => { const b = readFileSync(f); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
const people: Record<string, Person> = {};
function person(id: string): Person {
  return (people[id] ??= (() => {
    const { coarse, joints } = JSON.parse(readFileSync(`${CASTDIR}${id}.json`, "utf8")) as { coarse: number; joints: Record<string, V> };
    const load = (kind: Kind): Cloud => { const p = floats(`${CASTDIR}${id}-${kind}.bin`); return { p, n: p.length / S, joints }; };
    const faces = PEOPLE.find((x) => x.id === id)!.faces;
    return { dots: load("dots"), solid: load("solid"), dark: load("dark"), coarse, joints, moves: Object.fromEntries(faces.map((f) => [f, Object.fromEntries(KINDS.map((k) => [k, floats(`${CASTDIR}${id}-${f}-${k}.bin`)])) as Record<Kind, Float32Array>])) };
  })());
}
function posed(who: Person, kind: Kind, face: Record<string, number>): Cloud {
  const on = Object.entries(face).filter(([, k]) => k > 0.001);
  if (!on.length) return who[kind];
  const p = who[kind].p.slice();
  for (const [name, k] of on) {
    const m = who.moves[name][kind];
    for (let j = 0; j < m.length; j += 4) {
      const o = m[j] * S;
      p[o] += m[j + 1] * k;
      p[o + 1] += m[j + 2] * k;
      // A lid goes round the eye, not through it.
      p[o + 2] += m[j + 3] * k + (name === "asleep" ? Math.sin(Math.PI * k) * Math.min(0.0035, 0.3 * Math.hypot(m[j + 1], m[j + 2], m[j + 3])) : 0);
    }
  }
  return { ...who[kind], p };
}

// ── Drawing ──────────────────────────────────────────────────────────────────────────────────────────
/** Where a dot is now, and how bright: from where it would sit on the body. Null: not there. */
type Fate = (i: number, x: number, y: number, p: Float32Array, k: number) => { x: number; y: number; w: number; tail?: [number, number][] } | null;
type Figure = { who: string; face?: Record<string, number>; move?: V; turn?: number; T: number; shift?: number; light?: number; brows?: number; calm?: number; share?: number; tint?: [V, number]; fate?: Fate };
const ease = (a: number, b: number, t: number) => smooth(a, b, t);

/** The first `share` of someone's points: they're in no order, so it's the same person from further off. */
const some = (c: Cloud, share = 1): Cloud => (share >= 1 ? c : { ...c, n: Math.floor(c.n * share), p: c.p.subarray(0, Math.floor(c.n * share) * S) });
/** One set of people under one camera. Returns the depth picture, so a background can stay behind them. */
function stage(L: Light, v: Shot, figures: Figure[], o: { floor?: [number, number]; light?: number; glow?: (x: number, y: number) => number } = {}) {
  const near = smooth(1500, 3300, v.s), spacing = lerp(COARSE * v.s, Math.min(8, FINE * v.s), near), big = Math.min(1.25, 0.45 + (0.55 * spacing) / 7);
  const seen = figures.map((f) => { const who = person(f.who); return { f, who, solid: project(some(posed(who, "solid", f.face ?? {}), f.share), v, f.move, f.turn) }; });
  const zb = depths(seen.map((s) => s.solid), v.s > 2000 ? 3 : 2), ink = new Float32Array(W * H);
  for (const { f, who } of seen) {
    if ((f.share ?? 1) < 0.2) continue;
    const d = project(posed(who, "dark", f.face ?? {}), v, f.move, f.turn);
    for (let i = 0; i < d.x.length; i++) {
      const x = Math.round(d.x[i]), y = Math.round(d.y[i]);
      if (x >= 0 && y >= 0 && x < W && y < H && d.z[i] > zb[y * W + x] - 0.006) ink[y * W + x] += d.c.p[i * S + 10] * v.s * v.s * 3 * (f.brows ?? 1);
    }
  }
  for (const { f, who } of seen) {
    const s: Seen = project((f.share ?? 1) < 1 ? some(who.dots, (f.share! * who.coarse) / who.dots.n) : posed(who, "dots", f.face ?? {}), v, f.move, f.turn), p = s.c.p, rest = who.dots.p, count = Math.floor((near > 0.01 ? s.c.n : who.coarse) * (f.share ?? 1));
    for (let i = 0; i < count; i++) {
      const x = s.x[i], y = s.y[i], X = Math.round(x), Y = Math.round(y), k = i * S, hair = p[k + 9] === 3;
      if (X < 0 || Y < 0 || X >= W || Y >= H || s.z[i] < zb[Y * W + X] - (hair ? 0.012 : 0.005)) continue;
      const nn: V = [s.nx[i], s.ny[i], s.nz[i]];
      if (hair && nn[2] < 0) { nn[0] *= -1; nn[1] *= -1; nn[2] *= -1; }
      if (nn[2] < -0.15) continue;
      const [hue, lit] = shine(rest, k, nn, f.T, ink[Y * W + X], f.shift ?? 0, f.calm ?? 0), star = hash(i, 5) > 0.985 ? 2.2 : 1;
      const c: V = f.tint ? [lerp(hue[0], f.tint[0][0], f.tint[1]), lerp(hue[1], f.tint[0][1], f.tint[1]), lerp(hue[2], f.tint[0][2], f.tint[1])] : hue;
      const low = o.floor ? 1 - smooth(o.floor[0], o.floor[1], y) : 1, extra = o.glow ? o.glow(x, y) : 0;
      let w = star * (0.06 + 2.5 * lit) * (f.light ?? 1) * (o.light ?? 1) * low * (i < who.coarse ? 1 : near) + extra;
      if (w < 0.004) continue;
      const size = (0.9 + 1.1 * Math.min(1, lit + extra * 0.3)) * (star > 1 ? 1.35 : 1) * big;
      const at = f.fate ? f.fate(i, x, y, rest, k) : undefined;
      if (at === null) continue;
      if (at) {
        w *= at.w;
        at.tail?.forEach(([a, b], q) => L.dot(a, b, c, (w + 0.15 * at.w) * (0.6 - 0.17 * q), size * 0.85));
        L.dot(at.x, at.y, c, w + (at.tail ? 0.2 * at.w : 0), size);
      } else L.dot(x, y, c, w, size);
    }
  }
  return zb;
}
/** Carried `steps` along the current with a wind. */
function drift(L: Light, x: number, y: number, steps: number, wx: number, wy: number): [number, number] {
  for (let q = 0; q < steps; q++) {
    const [vx, vy] = L.flow(x, y), sp = 1.5 / Math.max(0.3, Math.hypot(vx + wx, vy + wy));
    x += (vx + wx) * sp;
    y += (vy + wy) * sp;
  }
  return [x, y];
}
const open = (zb: Float32Array | null, x: number, y: number) => { const X = Math.round(x), Y = Math.round(y); return !zb || X < 0 || Y < 0 || X >= W || Y >= H || zb[Y * W + X] < -1e8; };
/** Small lights far behind: dust by day, a night light's stars in the bedroom. */
function dust(L: Light, zb: Float32Array | null, t: number, seed: number, n: number, c: V, w: number) {
  for (let i = 0; i < n; i++) {
    const d = 0.3 + hash(i, seed), x = (((hash(i, seed + 1) * (W + 80) + t * 9 * d) % (W + 80)) + W + 80) % (W + 80) - 40, y = hash(i, seed + 2) * H - t * 4 * d + 30 * Math.sin(t * 0.3 + i);
    if (open(zb, x, y)) L.dot(x, y, c, w * d * (0.6 + 0.4 * Math.sin(t * (0.8 + d) + i * 2.1)), 0.9 + 1.2 * d);
  }
}
/** Home: a house in dotted lines with one lit window. */
function house(L: Light, zb: Float32Array | null, cx: number, t: number, w: number) {
  if (w <= 0) return;
  const keep = (x: number, y: number) => open(zb, x, y), c: V = [1, 0.62, 0.3], l = cx - 215, r = cx + 215, top = 640, b = 1330;
  L.along([[l, b], [l, top], [cx, 430], [r, top], [r, b]], 9, c, 0.5 * w, 1.5, keep);
  L.along([[l - 45, top + 42], [cx, 388], [r + 45, top + 42]], 9, c, 0.5 * w, 1.5, keep);
  for (const [x, y] of [[l + 62, 800], [r - 62, 800]] as const)
    for (let a = -30; a <= 30; a += 10) for (let d = -42; d <= 42; d += 10) if (keep(x + a, y + d) && Math.abs(a) > 4 && Math.abs(d) > 4) L.dot(x + a, y + d, [1, 0.8, 0.45], w * (0.4 + 0.12 * Math.sin(t * 2 + a + d)), 1.7);
}
/** Work: a city of lit windows. */
function city(L: Light, zb: Float32Array | null, cx: number, t: number, w: number, zoom = 1) {
  if (w <= 0) return;
  const TOWERS = [[-235, 120, 640], [-118, 96, 470], [-10, 118, 560], [112, 92, 410], [212, 110, 600]], c: V = [0.3, 0.65, 1];
  TOWERS.forEach(([x, wide, top], q) => {
    const X = cx + (x - wide / 2) * zoom, R = X + wide * zoom, Y = 860 + (top - 860) * zoom, keep = (a: number, b: number) => open(zb, a, b);
    L.along([[X, 1380], [X, Y], [R, Y], [R, 1380]], 9, c, 0.4 * w, 1.3, keep);
    for (let a = X + 16 * zoom, i = 0; a < R - 8; a += 19 * zoom, i++) for (let b = Y + 24 * zoom, j = 0; b < 1360; b += 25 * zoom, j++)
      if (hash(i * 31 + j, q) > 0.45 && keep(a, b)) L.dot(a, b, hash(i + j * 17, q + 9) > 0.8 ? [1, 0.8, 0.5] : c, w * (0.3 + 0.25 * hash(i * 7 + j, 3)) * (hash(i + j, 4) > 0.95 ? 0.6 + 0.4 * Math.sin(t * 3 + i) : 1), 1.7);
  });
}

// ── The shots ────────────────────────────────────────────────────────────────────────────────────────
/** She goes (the burst); the copy is read off her and built; she's erased. */
const GO = end("a1") - 0.05, READ = at("a3") - 0.1, READ_FOR = 1.45, CARRY = 0.8, ERASE = at("a3", 0.58), WAKE = at("b1") + 0.25, ZOOM = [at("b1") - 0.75, at("b1") + 0.75], OUT_AGAIN = [at("b2") - 0.25, at("b2") + 0.95], CHILD_CUT = at("b3") - 0.1, MOTHER_CUT = at("c2") - 0.12;
/** Pulling back from her to all of them; they go; the child asks; the promise; the bed; she falls asleep and comes apart; morning. */
const PULL = end("c3") + 0.35, LOST = at("c4", 0.68), ASK_CUT = at("d1") - 0.35, PROMISE = at("e1") - 0.45, BED = at("f1") - 0.35, TIRED = end("f1") + 0.35, LEAVE = end("g1") + 0.25, GATHER = at("g2", 0.15), OPEN = end("g2") + 0.2;
export const CUES = { GO, READ, READ_FOR, CARRY, ERASE, WAKE, CHILD_CUT, MOTHER_CUT, PULL, LOST, ASK_CUT, PROMISE, BED, TIRED, LEAVE, GATHER, OPEN };
const APART = 0.285; // metres either side of the middle
const blink = (t: number, at: number) => ease(at, at + 0.1, t) * (1 - ease(at + 0.14, at + 0.32, t));

/** How open the child's mouth is while she speaks, from how loud she is. */
const loud: Record<string, number[]> = {};
function mouth(t: number) {
  const id = CHILD.find((l) => t > at(l) - 0.1 && t < end(l) + 0.2);
  if (!id) return 0;
  loud[id] ??= (() => {
    const w = parseWav(readFileSync(`${OUT}voice-leda/${id}.wav`)), x = w.channels[0], n = Math.round(w.rate / FPS), out: number[] = [];
    for (let i = 0; i < x.length; i += n) { let s = 0; for (let j = i; j < Math.min(x.length, i + n); j++) s += x[j] ** 2; out.push(Math.sqrt(s / n)); }
    const top = Math.max(...out);
    return out.map((v) => (v / top) ** 0.7);
  })();
  const f = (t - at(id)) * FPS, g = (i: number) => loud[id][i] ?? 0, i = Math.floor(f);
  return i < -2 ? 0 : clamp01(0.95 * (0.25 * g(i - 1) + 0.5 * g(i) + 0.25 * g(i + 1)) - 0.06);
}

function close(t: number, L: Light) {
  const head = person("mother").joints.head, gone = t - GO, scan = lerp(430, 1560, ease(GO - 0.75, GO, t));
  const v: Shot = { at: [head[0], head[1] + 0.06 + 0.001 * Math.sin(t * 1.6), head[2]], yaw: -0.2 + 0.03 * t, pitch: 0.02, s: lerp(3750, 3980, t / 3), far: 1.5, x: 540, y: 930 };
  const burst: Fate = (i, x, y) => {
    const dx = x - 540, dy = y - 900, d = Math.hypot(dx, dy) + 1, age = gone - 0.00012 * d - 0.05 * hash(i, 1);
    if (age <= 0) return { x, y, w: 1 };
    const life = 0.75 + 0.65 * hash(i, 2), fade = 1 - age / life;
    if (fade <= 0) return null;
    const a = Math.atan2(dy, dx) + (hash(i, 3) - 0.5) * 0.5, r = (500 + 1100 * hash(i, 4)) * (1 - Math.exp(-2.4 * age)), p = (q: number): [number, number] => drift(L, x + Math.cos(a) * r * q, y + Math.sin(a) * r * q, Math.floor(45 * age), 0, 0);
    const [X, Y] = p(1);
    return { x: X, y: Y, w: fade * (1 + 1.4 * Math.exp(-age * 8)), tail: [p(0.965), p(0.93)] };
  };
  const zb = stage(L, v, [{ who: "mother", face: { asleep: blink(t, 1.05) }, T: 2.2 + t * 1.5, fate: gone > 0 ? burst : undefined }], { floor: [1350, 1750], glow: gone < 0.1 && t > GO - 0.8 ? (_x, y) => 1.5 * Math.exp(-(((y - scan) / 16) ** 2)) * ease(GO - 0.8, GO - 0.6, t) : undefined });
  dust(L, gone > 0.2 ? null : zb, t, 40, 130, [0.4, 0.45, 1], 0.9 * (1 - ease(0.2, 0.8, gone)));
}

/** Home and work side by side, then into the copy's face and out again among people who don't notice. */
function two(t: number, L: Light) {
  const head = person("mother").joints.head, into = ease(ZOOM[0], ZOOM[1], t) * (1 - ease(OUT_AGAIN[0], OUT_AGAIN[1], t)), later = t > ZOOM[1] ? 1 : 0;
  const s = 900 * (3900 / 900) ** into, arrive = t - GO;
  const wide: V = [later ? APART : 0, 1.2, 0], v: Shot = { at: [lerp(wide[0], APART, into), lerp(wide[1], head[1] + 0.06, into), lerp(wide[2], head[2], into)], yaw: -0.22 * into + (later ? 0.12 * (1 - into) : 0), pitch: 0.02, s, far: lerp(4.2, 1.5, into), x: 540, y: lerp(835, 930, into) + (later ? 20 * (1 - into) : 0) };
  // Each dot falls back into place on the left out of the burst.
  const land = (i: number, x: number, y: number): ReturnType<Fate> => {
    const k = clamp01((arrive - 0.1 - 0.3 * hash(i, 6)) / 0.7);
    if (k <= 0) return null;
    if (k >= 1) return { x, y, w: 1 };
    const e = 1 - (1 - k) ** 3, a = hash(i, 7) * 6.283, r = (1 - e) * (260 + 620 * hash(i, 8));
    const [X, Y] = drift(L, x + Math.cos(a) * r, y + Math.sin(a) * r * 1.2, Math.floor(40 * (1 - e)), 0, 0);
    return { x: X, y: Y, w: k };
  };
  const TALL = 1.66, down = (y: number) => clamp01((TALL - y) / 1.1);
  const leftFate: Fate = (i, x, y, p, k) => {
    if (arrive < 1.5) return land(i, x, y);
    const age = t - (ERASE + 1.0 * down(p[k + 1]) + 0.22 * hash(i, 9));
    if (age <= 0) return { x, y, w: 1 + 1.8 * Math.exp(-(((t - READ - READ_FOR * down(p[k + 1])) / 0.05) ** 2)) };
    const fade = 1 - age / (0.55 + 0.6 * hash(i, 2));
    if (fade <= 0) return null;
    const [X, Y] = drift(L, x, y + 150 * age * age, Math.floor(60 * age), -0.2, 0.9);
    return { x: X, y: Y, w: fade * (1 + 1.5 * Math.exp(-age * 9)) };
  };
  const rightFate = (gap: number): Fate => (i, x, y, p, k) => {
    const q = (t - READ - READ_FOR * down(p[k + 1]) - 0.1 * hash(i, 10)) / CARRY;
    if (q <= 0) return null;
    if (q >= 1) return { x, y, w: 1 + 1.6 * Math.exp(-(q - 1) * 5) };
    // Only some of them are seen crossing, so it reads as streams rather than fog.
    const e = q * q * (3 - 2 * q), seen = hash(i, 11) < 0.4 ? 1 : 0.12, way = (u: number): [number, number] => {
      const h = Math.sin(Math.PI * u), n = noise(y / 90 + 2, u * 2.2 + 5) * 130 + (hash(i, 12) - 0.5) * 50;
      return [x - gap * (1 - u), y + h * (n - 60)];
    };
    const [X, Y] = way(e);
    return { x: X, y: Y, w: seen * 0.8, tail: [way(Math.max(0, e - 0.018)), way(Math.max(0, e - 0.036))] };
  };
  const figures: Figure[] = [];
  const T = 2.2 + t * 1.5;
  if (!later && t < ERASE + 2.5) figures.push({ who: "mother", move: [-APART, 0, 0], T, fate: leftFate, face: { asleep: blink(t, at("a2") + 1.1) } });
  if (t > READ) figures.push({ who: "mother", move: [APART, 0, 0], T: T + 9, fate: t < READ + READ_FOR + CARRY + 1.5 ? rightFate(2 * APART * s) : undefined, face: { asleep: Math.max(1 - ease(WAKE, WAKE + 0.55, t), blink(t, WAKE + 2.6)), smile: 0.75 * ease(at("b1", 0.62), at("b1", 0.9), t) } });
  if (later && into < 0.97) {
    // People at work. Nobody looks.
    const far: V = [0.16, 0.3, 0.75], w = 0.5 * (1 - into), g = t - OUT_AGAIN[0];
    figures.push({ who: "stranger-a", move: [APART - 0.55 + 0.09 * g, 0, -0.35], turn: -1.15, T: T + 3, tint: [far, 0.8], light: w });
    figures.push({ who: "stranger-b", move: [APART + 0.56 - 0.07 * g, 0, -0.5], turn: 1.2, T: T + 5, tint: [far, 0.8], light: w });
    figures.push({ who: "stranger-c", move: [APART + 0.2 + 0.05 * g, 0, -1.3], turn: 2.6, T: T + 7, tint: [far, 0.85], light: w * 0.7 });
  }
  const zb = figures.length ? stage(L, v, figures, { floor: [lerp(1250, 1350, into), lerp(1480, 1750, into)], light: lerp(1.3, 1, into) }) : null, erased = ease(ERASE + 0.2, ERASE + 1.4, t), px = APART * s;
  // Home and work come up as the header leaves.
  const b = ease(1.6, 2.7, arrive) * (1 - into);
  if (!later) {
    house(L, erased > 0.6 ? null : zb, 540 - APART * 900, t, 6 * b * (1 - 0.8 * erased));
    city(L, t > READ + 0.9 ? zb : null, 540 + px, t, 5 * b, s / 900);
  } else {
    city(L, zb, 250, t, 3 * b);
    city(L, zb, 830, t + 5, 3 * b);
  }
  dust(L, zb, t, 50, 130, [0.4, 0.5, 1], 0.8);
}

function child(t: number, L: Light) {
  const head = person("child").joints.head, g = t - CHILD_CUT, v: Shot = { at: [head[0], head[1] + 0.045 + 0.0008 * Math.sin(t * 1.8), head[2]], yaw: 0.2 - 0.012 * g, pitch: 0.12, s: lerp(4100, 4750, g / 5.2), far: 1.5, x: 540, y: 900 };
  const zb = stage(L, v, [{ who: "child", face: { asleep: Math.max(blink(t, CHILD_CUT + 0.75), blink(t, end("c1") + 0.15)), open: mouth(t) }, T: 4 + t * 1.2, shift: 0.46, brows: 0.35, calm: 1, light: 1.25 }], { floor: [1350, 1700] });
  dust(L, zb, t, 60, 170, [1, 0.72, 0.4], 1.3);
}

/** Everyone she has been, in rows behind her, the nearest first. */
const ROWS = 44, MAMAS = Array.from({ length: ROWS }, (_, k) => Array.from({ length: 41 }, (_, j) => ({ x: (j - 20 + (k % 2 ? 0.5 : 0)) * 0.95 + 0.12 * (hash(j * 50 + k, 20) - 0.5), z: -1.5 - 1.35 * k, k, id: j * 50 + k }))).flat();
function mother(t: number, L: Light) {
  const head = person("mother").joints.head, g = t - MOTHER_CUT, push = ease(at("c3") - 0.6, at("c3") + 3.7, Math.min(t, PULL)), back = ease(PULL, PULL + 2.6, t);
  const s = lerp(3800, 4000, Math.min(g, PULL - MOTHER_CUT) / 4) * (1 + 0.5 * push), from: V = [head[0] + 0.012 * push, head[1] + lerp(0.06, 0.075, push) + 0.001 * Math.sin(t * 1.6), head[2]];
  const v: Shot = { at: [lerp(from[0], 0, back), lerp(from[1], 0.95, back), lerp(from[2], 0, back)], yaw: (0.3 - 0.03 * g * (1 - push)) * (1 - back), pitch: lerp(-0.05, 0.17 + 0.014 * (t - PULL), back), s: s * (560 / s) ** back, far: lerp(1.5, 5, back), x: 540, y: lerp(930, 1010, back) };
  // Her colours slow down, and stop, as the smile stays.
  const still = at("c3"), T = 14 + 1.4 * (Math.min(t, still) + 0.6 * (1 - Math.exp(-Math.max(0, t - still) / 0.6)));
  const figures: Figure[] = [{ who: "mother", face: { asleep: blink(t, MOTHER_CUT + 0.45), smile: 0.95 * ease(MOTHER_CUT + 0.3, MOTHER_CUT + 1.2, t) * (1 - ease(LOST, LOST + 0.8, t)) }, T }];
  if (back > 0.02) for (const m of MAMAS) {
    const f = v.far / (v.far - m.z), px = v.x + (m.x - v.at[0]) * v.s * f, size = v.s * f;
    if (px < -0.3 * size || px > W + 0.3 * size) continue;
    // They light up from her backwards, and go out from the far end towards her.
    const on = t - (PULL + 0.35 + 2.3 * (m.k / ROWS) ** 0.6 + 0.12 * hash(m.id, 21)), off = t - (LOST + 1.45 * (1 - m.k / ROWS) ** 0.8 + 0.2 * hash(m.id, 22));
    if (on <= 0 || off > 1) continue;
    const gone: Fate = (i, x, y) => {
      const age = off - 0.25 * hash(i, 9), fade = 1 - age / (0.4 + 0.35 * hash(i, 2));
      if (age <= 0) return { x, y, w: 1 };
      if (fade <= 0) return null;
      return { x: x + (hash(i, 3) - 0.5) * 140 * f * age + 30 * f * Math.sin(y / 20 + age * 4) * age, y: y + (hash(i, 4) - 0.75) * 320 * f * age, w: fade * (1 + 1.6 * Math.exp(-age * 9)) };
    };
    figures.push({ who: "mother", move: [m.x, 0, m.z], T: T + 3 + m.id * 0.37, share: Math.min(1, Math.max(0.004, (size / 900) ** 2 * 1.15)), light: clamp01(on / 0.35) * (1 + 1.6 * Math.exp(-on * 5)) * lerp(0.85, 0.5, m.k / ROWS), fate: off > 0 ? gone : undefined });
  }
  const zb = stage(L, v, figures, { floor: [lerp(1350, 1400, back), lerp(1700, 1640, back)] });
  dust(L, zb, t, 70, 150, [1, 0.72, 0.4], 1.1 * (1 - back));
}

/** "Then which one is my mama?", and nothing said for a while. */
function asks(t: number, L: Light) {
  const head = person("child").joints.head, g = t - ASK_CUT, v: Shot = { at: [head[0], head[1] + 0.045 + 0.0008 * Math.sin(t * 1.8), head[2]], yaw: -0.28 + 0.02 * g, pitch: 0.06, s: lerp(5000, 5900, g / 4.6), far: 1.5, x: 560, y: 880 };
  const zb = stage(L, v, [{ who: "child", face: { asleep: Math.max(0.12, blink(t, end("d1") + 0.12)), open: mouth(t) }, T: 4 + t * 0.9, shift: 0.5, brows: 0.35, calm: 1, light: 1.2 }], { floor: [1350, 1700] });
  // One light runs down her cheek.
  const eyes = EYES(), eye = project({ p: Float32Array.from([...eyes[1], ...Array(S - 3).fill(0)]), n: 1, joints: {} }, v), run = t - (end("d1") + 0.3);
  if (run > 0) {
    const down = 270 * ease(0, 1.15, run), x = eye.x[0] + 12 + 14 * ease(0, 1.15, run), y = eye.y[0] + 52 + down;
    for (let q = 0; q < 14; q++) L.dot(x - q * 0.5, y - q * 5 * Math.min(1, run), [0.85, 0.95, 1], (q ? 0.5 : 3) * (1 - q / 14) * ease(0, 0.25, run), q ? 2 : 4.2);
  }
  dust(L, zb, t, 60, 170, [1, 0.72, 0.4], 1.3);
}
let eyesAt: [V, V] | undefined;
/** The middle of each of the child's eyes. */
function EYES(): [V, V] {
  return (eyesAt ??= (() => {
    const c = person("child").dots, pts: V[] = [];
    for (let i = 0; i < c.n; i++) if (c.p[i * S + 9] === 1) pts.push([c.p[i * S], c.p[i * S + 1], c.p[i * S + 2]]);
    const mid = pts.reduce((a, p) => a + p[0], 0) / pts.length, side = (up: boolean): V => { const e = pts.filter((p) => p[0] > mid === up); return [0, 1, 2].map((j) => e.reduce((a, p) => a + p[j], 0) / e.length) as V; };
    return [side(false), side(true)];
  })());
}

/** The machine goes dark behind them. Hand in hand; her colours don't move any more. */
function promise(t: number, L: Light) {
  const g = t - PROMISE, m = person("mother-holding").joints.hand_l, c = person("child").joints.hand_r, off = ease(at("e1", 0.06), at("e1", 0.3), t);
  const v: Shot = { at: [0.27, lerp(0.86, 0.92, g / 6), 0], yaw: 0.2 - 0.02 * g, pitch: 0.03, s: lerp(760, 900, ease(0, 6, g)), far: 4.5, x: 540, y: 900 };
  const zb = stage(L, v, [
    { who: "mother-holding", T: 21, light: 1.25 },
    { who: "child", move: [m[0] - c[0], 0, m[2] - c[2] + 0.02], T: 4 + t * 0.5, shift: 0.46, brows: 0.35, calm: 1, light: 1.3 },
  ], { floor: [1480, 1640] });
  // The machine: a doorway of rings, slowing and going out.
  for (let r = 0; r < 5; r++) for (let i = 0; i < 260; i++) {
    const a = (i / 260) * 6.2832 + (r % 2 ? 1 : -1) * 0.5 * (g - 0.6 * off * g), R = 1 + 0.07 * r, x = 540 + Math.cos(a) * 400 * R, y = 830 + Math.sin(a) * 560 * R, w = 2.4 * (0.9 - 0.14 * r) * (1 - ease(0, 0.6, off * 1.6 - 0.25 * r * 0.6 - 0.4 * hash(i, r))) * ease(0, 0.4, g + 0.3);
    if (w > 0 && open(zb, x, y)) L.dot(x, y + 260 * off * off * hash(i, r + 5), [0.35, 0.6, 1], w, 1.8);
  }
  dust(L, zb, t, 80, 170, [1, 0.72, 0.4], 1.3);
}

/** The bed: face to face. Then only her, trying to stay awake; she comes apart, and somebody is there in the morning. */
function bed(t: number, L: Light) {
  const M = person("mother").joints.head, C = person("child-rest").joints.head, g = t - BED, only = ease(TIRED - 0.3, TIRED + 1.5, t), left = SECONDS - t;
  // The last of it is the first shot of the film, run up to its first frame.
  const close0: Shot = { at: [M[0], M[1] + 0.06 + 0.001 * Math.sin(-left * 1.6), M[2]], yaw: -0.2 - 0.03 * left * ease(0, 1, left), pitch: 0.02, s: 3750 - 60 * left, far: 1.5, x: 540, y: 930 };
  const wide: Shot = { at: [0, M[1] + 0.02, 0], yaw: 0, pitch: 0.02, s: lerp(1980, 2120, g / 7), far: 1.9, x: 540, y: 900 };
  const mix3 = (a: V, b: V): V => [lerp(a[0], b[0], only), lerp(a[1], b[1], only), lerp(a[2], b[2], only)];
  const v: Shot = { at: mix3(wide.at, close0.at), yaw: lerp(0, close0.yaw, only), pitch: 0.02, s: lerp(wide.s, close0.s, only), far: lerp(1.9, 1.5, only), x: 540, y: lerp(900, 930, only) };
  // Her lids: down, up with an effort, down again for longer, and then they stay.
  const a = TIRED + 0.7, lids = t < TIRED ? Math.max(blink(t, at("f1", 0.35)), 0.15 * ease(BED, end("f1"), t)) : t < OPEN ? Math.max(0.15, 0.85 * ease(a, a + 0.5, t) * (1 - ease(a + 0.6, a + 0.8, t)), ease(a + 1.25, a + 2.1, t)) : 1 - ease(OPEN, OPEN + 0.55, t);
  // Awake they hold still; asleep they start to move; whoever it is in the morning has others.
  const asleep = t - (a + 1.7), T = t < GATHER ? 21 + (asleep > 0 ? 1.3 * asleep * ease(0, 1.5, asleep) : 0) : 2.2 - left * 1.5;
  const fate: Fate | undefined = t < LEAVE ? undefined : (i, x, y, p, k) => {
    const across = 0.9 * (p[k] - M[0]) - 0.43 * (p[k + 2] - M[2]), u = clamp01(0.5 - across / 0.34 + 0.75 * noise((p[k] - M[0]) * 11 + 3, (p[k + 1] - M[1]) * 11));
    const age = t - (LEAVE + 1.5 * u + 0.3 * hash(i, 1)), home = (t - (GATHER + 0.75 + 0.6 * (1 - u) + 0.35 * hash(i, 13))) / 1.15;
    if (home > 0) {
      if (home >= 1) return { x, y, w: 1 };
      // Back along the same lines, the other way.
      const e = (1 - home) ** 2, [X, Y] = drift(L, x, y, Math.floor(210 * e), -0.85, 0.7), [X2, Y2] = drift(L, x, y, Math.floor(210 * e) + 7, -0.85, 0.7);
      return { x: X, y: Y, w: ease(0, 0.5, home) * (1 + 0.8 * home * (1 - home) * 4), tail: [[X2, Y2]] };
    }
    if (age <= 0) return { x, y, w: 1 };
    const fade = 1 - age / (1.6 + 1.5 * hash(i, 2));
    if (fade <= 0) return null;
    const go = Math.floor(60 * age + 45 * age * age), [X, Y] = drift(L, x, y, go, 0.85, -0.75), [X2, Y2] = drift(L, x, y, Math.max(0, go - 7), 0.85, -0.75);
    return { x: X, y: Y, w: fade * (1 + 1.3 * Math.exp(-age * 7)), tail: [[X2, Y2]] };
  };
  const off = 0.143, figures: Figure[] = [{ who: "mother", move: [lerp(off - M[0], 0, only), 0, 0], turn: lerp(-1.02, 0, only), face: { asleep: lids, smile: 0.35 * (1 - ease(at("f1", 0.6), end("f1"), t)) }, T, fate }];
  if (only < 0.98) figures.push({ who: "child-rest", move: [-off - 0.6 * only, M[1] - C[1] - 0.05, 0], turn: 1.12, face: { asleep: Math.max(0.2, blink(t, BED + 0.9), ease(end("f1") - 0.1, end("f1") + 0.5, t)), open: mouth(t) }, T: 4 + t * 0.5, shift: 0.46, brows: 0.35, calm: 1, light: 1.25 * (1 - only) });
  const zb = stage(L, v, figures, { floor: [lerp(1120, 1350, only), lerp(1300, 1750, only)] });
  // The pillow behind them and the blanket over them, until she's alone with it.
  const w = 3.2 * (1 - ease(TIRED + 0.1, TIRED + 1.3, t)) * ease(-0.1, 0.5, g);
  if (w > 0) {
    for (let i = 0; i < 9000; i++) {
      const u = hash(i, 30) * 2 - 1, q = hash(i, 31) * 2 - 1, r = u ** 6 + q ** 6;
      if (r > 1) continue;
      const x = 540 + u * 505, y = 800 + q * 330 + 12 * Math.sin(u * 5), fold = 0.5 + 0.5 * Math.sin(u * 7 + 4 * noise(u * 2.2, q * 2.2) + q * 4);
      if (open(zb, x, y)) L.dot(x, y, [0.5, 0.45, 0.95], w * (0.1 + 0.55 * fold ** 3 + 0.9 * smooth(0.82, 1, r)), 1.5);
    }
    for (let l = 0; l < 26; l++) for (let x = 4 + (l % 2) * 5; x < W; x += 10) {
      const u = x / W - 0.5, top = 1150 + 26 * Math.sin(u * 8 + 0.15 * Math.sin(t * 1.3)) - 70 * Math.exp(-(((u + 0.24) / 0.15) ** 2)) - 110 * Math.exp(-(((u - 0.24) / 0.17) ** 2)), y = top + l * 15 + 9 * noise(u * 5, l * 0.3) * l * 0.4, d = l / 26;
      L.dot(x, y, [0.35 + 0.3 * d, 0.4, 0.95], w * (l ? 0.5 : 1.5) * (1 - d) ** 1.3, l ? 1.4 : 2);
    }
  }
  dust(L, t > LEAVE ? null : zb, t, 60, 170, lerp(0, 1, only) > 0.5 && t > GATHER ? [0.4, 0.45, 1] : [1, 0.72, 0.4], 1.1);
}

export function frame(t: number) {
  const L = new Light();
  L.t = 1; // one still current: each dot follows its own line through it
  if (t < GO + 1.5) close(t, L);
  if (t > GO + 0.1 && t < CHILD_CUT) two(t, L);
  else if (t >= CHILD_CUT && t < MOTHER_CUT) child(t, L);
  else if (t >= MOTHER_CUT && t < ASK_CUT) mother(t, L);
  else if (t >= ASK_CUT && t < PROMISE) asks(t, L);
  else if (t >= PROMISE && t < BED) promise(t, L);
  else if (t >= BED) bed(t, L);
  return picture(L, GROUND.points);
}

const [, , mode, a, b] = process.argv;
const dirOf = { stills: `${OUT}stills/`, frames: `${OUT}frames/` };
if (mode === "prep") prep();
else if (mode === "part") for (const job of a.split(",")) { const [dir, name, t] = job.split("|"); save(frame(+t), `${dirOf[dir as "stills"]}${name}.png`); }
else if (mode === "range") for (let f = +a; f < Math.round(SECONDS * FPS); f += +b) { const out = `${dirOf.frames}${String(f).padStart(5, "0")}.png`; if (!existsSync(out)) save(frame(f / FPS), out); }
else if (mode === "stills" || mode === "frames") {
  const dir = dirOf[mode], step = +(a ?? 1);
  if (mode === "stills" || b !== "resume") rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const jobs = mode === "stills" ? Array.from({ length: WORKERS }, (_, i) => a.split(",").map((t, j) => `stills|${String(j).padStart(2, "0")}|${t}`).filter((_x, j) => j % WORKERS === i)).filter((j) => j.length).map((j) => ["part", `"${j.join(",")}"`]) : Array.from({ length: WORKERS }, (_, i) => ["range", String(i * step), String(WORKERS * step)]);
  await Promise.all(jobs.map((j) => new Promise<void>((ok, no) => spawn("npx", ["tsx", "apps/every-morning/film.ts", ...j], { stdio: ["ignore", "inherit", "ignore"], shell: true }).on("exit", (e) => (e ? no(new Error(`${j[0]} failed`)) : ok())))));
}
