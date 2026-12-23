// The picture of "Your Green": one long flight through points of light (src/kit/looks/glow.ts). One rule of colour holds it
// together: his world is the inside-out of ours (red leaves, amber sky), yours is green, and everything outside a head is
// silver, because colour only happens inside. Nothing in a frame is random: chance(i) keeps every point in place.
import { H, TAU, W, canvas, clamp01, lerp, rng, smooth, type Pen } from "../../src/kit/looks/core";
import { tripOn, type Trip } from "../../src/kit/looks/dots/trip";
import { CHILD_FORM, HEAD_FORM, Light, bloom, chance, ground, perlin, placer, ring, type C3, type P, type Place } from "../../src/kit/looks/glow";
import { GREEN, RED, SILVER, drawLeaf, drawRivers, leafFill, type Hues, type LeafAt } from "./leaf";
import { FLIGHT, Notebook, explode, force } from "./burst";
import { BLASTS, SECONDS, TURN, at, end } from "./timeline";
import { forestAt, type Wood } from "./trees";

// ── Shared ───────────────────────────────────────────────────────────────────────────────────────────
const noise = perlin(4);
const mix3 = (a: ArrayLike<number>, b: ArrayLike<number>, k: number): C3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const mixHues = (a: Hues, b: Hues, k: number): Hues => ({ cell: mix3(a.cell, b.cell, k), body: mix3(a.body, b.body, k), vein: mix3(a.vein, b.vein, k) });
/** Colours round a wheel, without its muddy parts. */
const WHEEL: C3[] = [[1, 0.1, 0.22], [1, 0.42, 0.1], [1, 0.8, 0.2], [0.3, 1, 0.3], [0.05, 0.9, 0.7], [0.15, 0.6, 1], [0.4, 0.25, 1], [0.95, 0.2, 0.9]];
function wheel(x: number): C3 {
  const k = (((x % 1) + 1) % 1) * WHEEL.length, i = Math.floor(k) % WHEEL.length;
  return mix3(WHEEL[i], WHEEL[(i + 1) % WHEEL.length], k - Math.floor(k));
}
const blend = (stops: C3[], k: number): C3 => {
  const x = clamp01(k) * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(x));
  return mix3(stops[i], stops[i + 1], x - i);
};

/** Edges a little darker, a soft shade behind the words, and grain (the same in every channel, so grey stays grey). */
function finish(g: Pen, seed: number) {
  const v = g.createRadialGradient(W / 2, H * 0.44, H * 0.3, W / 2, H * 0.46, H * 0.72);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(0,0,0,0.55)");
  g.fillStyle = v;
  g.fillRect(0, 0, W, H);
  const b = g.createLinearGradient(0, 1240, 0, 1800);
  b.addColorStop(0, "rgba(0,0,0,0)");
  b.addColorStop(0.35, "rgba(0,0,0,0.42)");
  b.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = b;
  g.fillRect(0, 1240, W, 560);
  const img = g.getImageData(0, 0, W, H), d = img.data, r = rng(seed);
  for (let i = 0; i < d.length; i += 4) {
    const n = (r() - 0.5) * 6;
    d[i] += n;
    d[i + 1] += n;
    d[i + 2] += n;
  }
  g.putImageData(img, 0, 0);
}

type Look = { bg: [string, string, number?]; gain?: number; glow?: [number, number]; trip?: Trip };
/** Set while a shot's points are being written down for an explosion, instead of drawn. */
let notes: Notebook | undefined;
function frame(g: Pen, T: number, look: Look, paint: (L: Light) => void) {
  if (notes) {
    notes.t = T;
    return paint(notes);
  }
  ground(g, look.bg[0], look.bg[1], look.bg[2] ?? 760);
  const L = Light.frame(T);
  paint(L);
  L.draw(g, look.gain ?? 1.3);
  bloom(g, look.glow?.[0] ?? 26, look.glow?.[1] ?? 0.7);
  if (look.trip) {
    const src = g.canvas as HTMLCanvasElement, out = tripOn(src, look.trip, [W / 2, 800]);
    // A hair bigger when the colours are pulled far apart, so their edges stay outside the frame.
    const over = Math.max(0, (look.trip.split ?? 0) - 6) * 2.4;
    if (out !== src) g.drawImage(out, -over / 2, (-over / 2) * (H / W), W + over, H + over * (H / W));
  }
  finish(g, Math.floor((T + 10) * 30));
}

// ── Hook: a red world, called green ──────────────────────────────────────────────────────────────────────
/** Inside the leaf's veins, and back out until it's a leaf. Runs from before 0, so the film's end can sink into it. */
function leafWorld(g: Pen, T: number) {
  const k = smooth(-3.5, at("h2") - 0.9, T), s = Math.exp(lerp(Math.log(6.5), Math.log(0.98), k)), rot = lerp(-1.15, -0.06, k), f = 1 - smooth(0, 0.95, k);
  // The camera sits over a fork in the veins and drifts to the middle.
  const fx = 70 * f + 6, fy = 150 * f - 30, c = Math.cos(rot) * s, n = Math.sin(rot) * s;
  frame(g, T, { bg: ["#1c020c", "#040004", 800], gain: 1.5, glow: [34, 0.95], trip: { split: 7 * (1 - k) + 2 } }, (L) => {
    for (let i = 0; i < 1500; i++) {
      const z = 0.4 + chance(i, 1) * 1.8, x = ((chance(i, 2) * 1400 + T * 14 * z + 2800) % 1400) - 160, y = ((chance(i, 3) * 2200 - T * 22 * z + 4400) % 2200) - 140;
      L.dot(x, y, blend([[1, 0.2, 0.25], [1, 0.6, 0.25]], chance(i, 4)), 0.35 * z * k, 0.9 + z * 0.7);
    }
    const place = { x: 540 - (fx * c - fy * n), y: 830 - (fx * n + fy * c), s, rot };
    drawRivers(L, T, place, RED, smooth(1, 2.2, s));
    drawLeaf(L, T, place, RED, { w: lerp(1.5, 1.15, k), veins: lerp(2.4, 1.2, k), max: 1e9, size: lerp(0.8, 1, k) });
  });
}

const AMBER: C3[] = [[1, 0.86, 0.5], [1, 0.6, 0.2], [0.85, 0.28, 0.16], [0.3, 0.05, 0.16]];
/** Down in the grass, moving through it towards a low sun. */
function meadow(g: Pen, T: number) {
  const t = T - at("h2") + 1.5, sunY = 760;
  frame(g, T, { bg: ["#5a2008", "#12020a", sunY], gain: 1.45, glow: [38, 0.95], trip: { split: 4 } }, (L) => {
    for (let k = 0; k < 46; k++) L.along(ring(540, sunY, 2 + k * 4, 2 + k * 4), 4.5, blend(AMBER, k / 120), 2.2, 2);
    for (let k = 0; k < 24; k++) L.along(ring(540, sunY, 215 + k * 34, 215 + k * 34), 9, blend(AMBER, 0.25 + k / 34), 1.1 * (1 - k / 26), 1.6, undefined, t * 14 * (k % 2 ? 1 : -1));
    for (let b = 0; b < 11; b++)
      for (let i = 0; i < 2600; i++) {
        const u = chance(i, b + 150) * 2 - 1, v = chance(i, b + 170) + chance(i, b + 190) - 1, x = ((chance(b, 14) * 1500 + t * 16) % 1500) - 200 + u * 620, y = 110 + b * 56 + v * 46 * (1 - u * u) + 30 * noise(x / 190, b + 0.5), d = Math.hypot(x - 540, y - sunY);
        L.dot(x, y, blend(AMBER, d / 1000 - 0.1 * v), (1 - u * u) * (0.55 + 0.5 * v) * 0.95, 1.7);
      }
    for (let b = 0; b < 620; b++) {
      // Blades come towards us and pass.
      const q = (chance(b, 1) + t * 0.05) % 1, z = q ** 1.9, show = smooth(0, 0.06, q) * (1 - smooth(0.93, 1, q)), spread = 620 + 900 * z;
      const x0 = 540 + (chance(b, 2) * 2 - 1) * spread, y0 = lerp(sunY + 60, 2080, z), tall = lerp(90, 1180, z) * (0.6 + 0.6 * chance(b, 3)), wide = lerp(0.6, 17, z);
      if (x0 < -260 || x0 > W + 260) continue;
      const wind = noise(x0 / 420 - t * 0.55, z * 3) * 1.1 + 0.28 * Math.sin(t * 1.5 + x0 * 0.008), lean = (wind + (chance(b, 4) - 0.5) * 0.6) * tall * 0.5;
      const strands = z > 0.35 ? 5 : z > 0.1 ? 3 : 1, gap = lerp(4.5, 8, z), n = Math.ceil(tall / gap), near = 1 - 0.45 * smooth(0.6, 1, z);
      for (let j = 0; j <= n; j++) {
        const u = j / n, x = x0 + lean * u * u, y = y0 - tall * (u - 0.1 * Math.abs(lean / tall) * u * u);
        if (y > H + 10 || y < -10) continue;
        const gust = smooth(0.15, 0.9, wind + 0.3) * u, c = mix3(blend([[0.5, 0.0, 0.12], [1, 0.06, 0.18], [1, 0.22, 0.2], [1, 0.62, 0.32]], u * 0.8 + gust * 0.3), AMBER[1], 0.2 * (1 - z));
        for (let m = 0; m < strands; m++) {
          const off = strands > 1 ? (m / (strands - 1) - 0.5) * 2 : 0;
          L.dot(x + off * wide * (1 - u) ** 0.7, y, c, show * near * (0.3 + 0.75 * u + 0.5 * gust) * (Math.abs(off) > 0.9 ? 1.25 : 0.6), lerp(1.1, 2.3, z));
        }
      }
    }
    for (let i = 0; i < 260; i++) {
      const z = chance(i, 5), x = 540 + (chance(i, 6) - 0.5) * 1300 + 40 * Math.sin(t * 0.7 + i), y = ((chance(i, 7) * 1500 - t * (20 + 60 * z) + 3000) % 1500) + 200;
      L.dot(x, y, [1, 0.8, 0.45], 0.9 * (0.5 + 0.5 * Math.sin(t * 2 + i * 2.1)), 1.4 + 2.6 * z * z);
    }
  });
}

const RED_WOOD: Wood = { leaf: (lit, r) => blend([[0.5, 0, 0.16], [0.95, 0.02, 0.18], [1, 0.14, 0.16], [1, 0.5, 0.25]], lit * 0.85 + 0.25 * (r - 0.3)), bark: [1, 0.42, 0.2], air: [1, 0.66, 0.26], w: 1 };
const PALE_WOOD: Wood = { leaf: (lit, r) => blend([[0.2, 0.22, 0.3], [0.45, 0.5, 0.6], [0.75, 0.8, 0.9], [1, 1, 1]], lit * 0.85 + 0.25 * (r - 0.3)), bark: [0.6, 0.64, 0.74], air: [0.72, 0.77, 0.88], w: 0.5 };
function forest(g: Pen, T: number) {
  const t = T - at("h3") + 1, fold = smooth(1.5, 3.2, t);
  frame(g, T, { bg: ["#3a1406", "#070105", 820], gain: 1.5, glow: [32, 0.85], trip: { kaleido: { sides: 3, mix: 0.38 * fold, turn: t * 0.03 }, split: 5 } }, (L) => forestAt(L, t, { x: 540, y: 820, s: 1 }, () => RED_WOOD));
}

/** Out of the forest, and out of his head: the trees outside it are silver. */
const MIND: P = [500, 430];
function mine(g: Pen, T: number) {
  const t = T - at("h3") + 1, k = smooth(at("h4") - 1.2, at("h5") + 0.6, T), s = Math.exp(lerp(Math.log(7), Math.log(1.62), k)), x0 = lerp(540, 430, k), y0 = lerp(820, 730, k), pl = placer({ a: MIND, x: x0, y: y0, s });
  frame(g, T, { bg: ["#140810", "#020206", 700], gain: 1.5, glow: [28, 0.8], trip: { split: 3 } }, (L) => {
    forestAt(L, t, { x: x0, y: y0, s: lerp(1, 0.62, k) }, (x, y) => (HEAD_FORM.inside(pl.from(x, y)) ? RED_WOOD : PALE_WOOD));
    const pts = HEAD_FORM.outline.map(pl.to);
    for (let i = 0; i < pts.length; i++) {
      const u = HEAD_FORM.outline[i], q = [pts[i], pts[(i + 1) % pts.length]];
      L.along(q, 2, [1, 0.8, 0.55], 1.8 * k * (1 - smooth(860, 985, u[1])), 2.1);
    }
    // Colour leaving by the back of his head, and going out like embers.
    const e = HEAD_FORM.points(2600, 1, 3);
    for (let i = 0; i < e.length; i++) {
      if (e[i][0] > 560 || e[i][1] > 820) continue;
      const [x, y] = pl.to(e[i]);
      L.stream(x, y, Math.floor(60 + chance(i, 5) * 320), [-0.7, -0.5], [[0, [1, 0.5, 0.25]], [0.4, [1, 0.1, 0.25]], [1, [0.4, 0.4, 0.5]]], 0.34 * k, 6, 1.4);
    }
  });
}

// ── The word, the stare and the ghost: one unbroken shot of one leaf ───────────────────────────────────────
const KID_ME: Place = { x: 110, y: 1010, s: 1.28 }, KID_YOU: Place = { x: 970, y: 1010, s: 1.28, flip: true };
const SMALL = { x: 540, y: 440, s: 0.34, rot: 0.12 };
/** Where the leaf stands for the stare: the dot is near its middle. */
const STAND: LeafAt = { x: 540, y: 830, s: 1 };
const DOT: P = [540, 830];
const PINK: Hues = { cell: [0.86, 0.06, 0.5], body: [1, 0.13, 0.62], vein: [1, 0.42, 0.78] };
const GREY: Hues = { cell: [0.42, 0.42, 0.42], body: [0.6, 0.6, 0.6], vein: [0.85, 0.85, 0.85] };

/** Waves of no colour, spreading from the leaf. Neutral to the last digit: nothing here may tint the ghost. */
function waves(L: Light, T: number, x: number, y: number, r0: number, w: number) {
  for (let k = 0; k < 26; k++) {
    const r = r0 + ((k * 52 + T * 46) % 1352), f = smooth(r0, r0 + 150, r) * (1 - smooth(800, 1350, r)), pts: P[] = [];
    if (f <= 0.01) continue;
    const n = Math.ceil(r / 4);
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * TAU, q = r + 9 * Math.sin(a * 9 + T * 0.8 + k) + 5 * Math.sin(a * 23 - T);
      pts.push([x + Math.cos(a) * q, y + Math.sin(a) * q * 1.12]);
    }
    L.along(pts, 8, [0.8, 0.8, 0.8], w * f, 1.25);
  }
}

/** A child, and the colour the word fills them with, spreading from the eye. */
function kid(L: Light, T: number, p: Place, hue: Hues, from: number, w: number) {
  if (w <= 0.01) return;
  const pl = placer({ a: CHILD_FORM.anchor, ...p }), pts = CHILD_FORM.points(46000, 0.22, 4), n = pts.length, reach = smooth(from, from + 3.6, T) * 900;
  for (let i = 0; i < n; i++) {
    const u = pts[i], [x, y] = pl.to(u), edge = i < n * 0.22;
    if (x < -5 || x > W + 5 || y > H) continue;
    const d = Math.hypot(u[0] - 720, u[1] - 450), lit = smooth(d, d + 90, reach * (1 + 0.35 * noise(u[0] / 80, u[1] / 80)));
    // Marbled: two currents of the same colour folding into each other.
    const q = noise(u[0] / 130 + 1.6 * noise(u[0] / 190, u[1] / 190 + T * 0.12), u[1] / 130 - T * 0.1), band = 0.5 + 0.5 * Math.sin(q * 15 + T * 0.5);
    const c = mix3([0.62, 0.66, 0.75], mix3(hue.cell, mix3(hue.body, hue.vein, smooth(0.55, 1, band)), smooth(0.1, 0.6, band)), lit), front = lit * (1 - lit) * 4;
    const low = 1 - smooth(760, 985, u[1]);
    L.dot(x, y, c, w * low * (edge ? 1.1 : lerp(0.1, 0.3 + 0.9 * band, lit) + front), edge ? 1.7 : 1.55);
  }
  // The leaf, as this one sees it.
  const [lx, ly] = pl.to([520, 440]), grow = smooth(from + 0.9, from + 3.2, T);
  if (grow > 0) drawLeaf(L, T, { x: lx, y: ly, s: 0.27 * grow, rot: p.flip ? -0.2 : 0.2 }, { cell: mix3(hue.cell, [1, 1, 1], 0.08), body: mix3(hue.body, [1, 1, 1], 0.2), vein: [1, 1, 0.92] }, { w: 1.5 * w * grow, max: 9000 });
}

/** Light from the leaf to an eye, in packets. */
function ray(L: Light, T: number, a: P, b: P, w: number) {
  if (w <= 0.01) return;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len;
  for (let m = -3; m <= 3; m++)
    for (let d = 0; d < len; d += 3) {
      const u = d / len, pack = Math.max(0, Math.sin(d * 0.028 - T * 5)) ** 2, off = m * 9 * (1 - u * 0.85) + 16 * Math.sin(d * 0.075 - T * 6) * Math.sin(Math.PI * Math.min(1, u * 1.15 + 0.05));
      L.dot(a[0] + (b[0] - a[0]) * u + nx * off, a[1] + (b[1] - a[1]) * u + ny * off, [0.9, 0.93, 1], w * (0.2 + 1.5 * pack), 1.6);
    }
}

function oneLeaf(g: Pen, T: number) {
  // In to the leaf while he says where colour lives; from s2 on, nothing in it moves.
  const go = smooth(at("s1") - 0.4, at("s2") - 0.15, T), ghost = T >= TURN, red = smooth(at("s1") + 0.2, at("s2"), T), kids = 1 - smooth(0, 0.55, go), drift = smooth(at("s2") + 1.5, TURN - 1.5, T);
  const L0: LeafAt = { x: lerp(SMALL.x, STAND.x, go), y: lerp(SMALL.y, STAND.y, go) + (1 - go) * 8 * Math.sin(T * 0.9), s: SMALL.s * (STAND.s / SMALL.s) ** go, rot: (1 - go) * (SMALL.rot + 0.05 * Math.sin(T * 0.7)) };
  const hues = ghost ? GREY : mixHues(mixHues(SILVER, RED, red), PINK, drift), still = smooth(at("s2") - 1, at("s2") + 0.5, T);
  const near = lerp(0.8, 1.3, smooth(at("w1") - 2.5, at("s1") + 1.5, T)), sway = 0.045 * Math.sin((T - at("w1")) * 0.42);
  /** A child as the camera sees them: closing in on a point between the two, leaning a little. */
  const seen = (p: Place, side: number): Place => {
    const dx = (p.x - 540) * near, dy = (p.y - 760) * near;
    return { ...p, x: 540 + dx * Math.cos(sway) - dy * Math.sin(sway) + side * go * 760, y: 760 + dy * Math.cos(sway) + dx * Math.sin(sway), s: p.s * near * (1 + go), rot: sway };
  };
  const me = seen(KID_ME, -1), you = seen(KID_YOU, 1);
  frame(g, T, { bg: ["#070707", "#010101", 760], gain: lerp(1.6, 1.35, still), glow: [24, lerp(0.8, 0.4, still)] }, (L) => {
    waves(L, T, L0.x, L0.y, lerp(170, 560, go), lerp(1.1, 0.5, still));
    // Motes hanging in the space they share, as colourless as the rest of it.
    for (let i = 0; i < 900 * (1 - still); i++) {
      const z = 0.5 + 1.6 * chance(i, 81), x = 540 + (chance(i, 82) - 0.5) * 1500 * near * z + 20 * Math.sin(T * 0.5 + i), y = 800 + (chance(i, 83) - 0.5) * 2300 * near * z;
      L.dot(x, y, [0.85, 0.88, 0.95], 0.55 * kids * (0.6 + 0.4 * Math.sin(T * 1.7 + i * 2)), 0.9 + z * 0.8);
    }
    kid(L, T, me, RED, at("w2") + 1, kids);
    kid(L, T, you, GREEN, at("w1") + 1.4, kids);
    const eye = (p: Place) => placer({ a: CHILD_FORM.anchor, ...p }).to([770, 455]);
    ray(L, T, [L0.x - 35, L0.y + 60], eye(me), kids * smooth(at("w2"), at("w2") + 1, T));
    ray(L, T, [L0.x + 35, L0.y + 60], eye(you), kids * smooth(at("w1") + 0.4, at("w1") + 1.4, T));
    if (still > 0) {
      // An even sheet of colour under the points: it's what tires the eye.
      const m = leafFill(STAND), c: C3 = ghost ? [0.5, 0.5, 0.5] : mix3([1, 0.07, 0.22], [1, 0.14, 0.62], drift), A = L.acc, w = 0.62 * still;
      for (let i = 0; i < m.length; i++) if (m[i]) for (let j = 0; j < 3; j++) A[i * 3 + j] += c[j] * m[i] * w;
    }
    drawLeaf(L, T, L0, hues, { w: lerp(1.2, 0.8, still), pulse: lerp(1, 0.25, still), max: 62000 });
  });
  // The dot, and the ring that closes round it as the stare runs out.
  const on = smooth(at("s2") - 0.3, at("s2") + 0.3, T) * (1 - smooth(end("g3") + 0.1, end("g3") + 0.6, T));
  if (on <= 0) return;
  const disc = (x: number, y: number, r: number, c: string) => {
    g.fillStyle = c;
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();
  };
  g.save();
  g.globalAlpha = on;
  disc(DOT[0], DOT[1], 15, "#080808");
  disc(DOT[0], DOT[1], 8, "#fff");
  const left = 1 - clamp01((T - at("s2")) / (TURN - at("s2")));
  for (let k = 0; k < 60 * left; k++) {
    const a = -Math.PI / 2 + (k / 60) * TAU;
    disc(DOT[0] + Math.cos(a) * 36, DOT[1] + Math.sin(a) * 36, 2.2, "#fff");
  }
  g.restore();
}

// ── Doubt: every leaf there could be, the eye, and what's behind it ─────────────────────────────────────────
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
/** A flower of leaves without end, each one somebody's green. */
function rosette(g: Pen, T: number) {
  const t = T - at("d1") + 1.6, B = 0.054, z = t * 4.2 + 6 * smooth(0, 5, t);
  frame(g, T, { bg: ["#10061c", "#020107", 800], gain: 1.5, glow: [28, 0.85], trip: { split: 5, kaleido: { sides: 5, mix: 0.16 * smooth(2.5, 4.5, t), turn: -t * 0.04 } } }, (L) => {
    for (let n = Math.floor(z) - 88; n < z + 20; n++) {
      const s = 0.62 * Math.exp((n - z) * B), show = smooth(0.006, 0.02, s) * (1 - smooth(1.1, 1.75, s));
      if (show <= 0.01) continue;
      const a = n * GOLDEN_ANGLE + t * 0.11, r = s * 1130, c = wheel(n * 0.6180339 + t * 0.02);
      drawLeaf(L, T + n, { x: 540 + Math.cos(a) * r, y: 800 + Math.sin(a) * r, s: s * 0.86, rot: a + Math.PI / 2 }, { cell: mix3(c, [0, 0, 0.1], 0.55), body: c, vein: mix3(c, [1, 1, 1], 0.5) }, { w: (1.2 + 1.2 * s) * show, veins: 1.3, max: Math.max(300, Math.min(34000, 52000 * s)) });
    }
  });
}

/** An iris the size of the screen. We go in by the pupil, where nobody has ever been able to look. */
function iris(g: Pen, T: number) {
  const t = T - at("d2") + 0.8, k = smooth(1.6, at("d3") - at("d2") + 1.5, t) ** 1.6, zoom = Math.exp(2.15 * k), R0 = (150 + 16 * Math.sin(t * 1.1)) * zoom, R1 = 690 * Math.exp(1.7 * k), cx = 540, cy = 800;
  frame(g, T, { bg: ["#03030c", "#010104", 800], gain: 1.5, glow: [28, 0.9], trip: { split: 4 + 8 * k, echo: { n: 2, zoom: 1.16, turn: 0.05, fade: 0.3 * smooth(0.5, 2, t) } } }, (L) => {
    const F = 820, gap = 5 * Math.sqrt(zoom);
    for (let f = 0; f < F; f++) {
      const a0 = (f / F) * TAU + 0.02 * (chance(f, 1) - 0.5), top = chance(f, 2), hue = 0.5 + 0.1 * Math.sin(a0 * 3 + t * 0.3), frillAt = 0.2 + 0.05 * Math.sin(a0 * 7);
      for (let r = R0 + chance(f, 3) * 14; r < R1; r += gap) {
        const u = (r - R0) / (R1 - R0), a = a0 + 0.07 * noise(Math.cos(a0) * 5, Math.sin(a0) * 5 + u * 5 - t * 0.12) + 0.02 * Math.sin(u * 22 + f), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        if (x < 0 || y < 0 || x > W || y > H) continue;
        const frill = Math.exp(-((u - frillAt) ** 2) / 0.003), pulse = Math.max(0, Math.sin(u * 9 + t * 1.8 + top * 2)) ** 4;
        const c = u < 0.24 ? mix3([1, 0.75, 0.25], [1, 0.3, 0.2], u / 0.24) : mix3(wheel(hue + u * 0.42), [1, 1, 1], 0.12 * pulse);
        L.dot(x, y, c, (0.28 + 0.55 * (top > 0.6 ? 1 : 0.4) + 1.1 * frill + 0.5 * pulse) * (1 - smooth(0.82, 1, u)) * smooth(0, 0.03, u), (1.3 + 0.5 * top) * zoom ** 0.3);
      }
    }
    // In the dark of it, far off, the others.
    for (let i = 0; i < 2200; i++) {
      const a = chance(i, 21) * TAU + t * 0.04, r = chance(i, 22) ** 0.5 * R0 * 0.93;
      L.dot(cx + Math.cos(a) * r, cy + Math.sin(a) * r, wheel(chance(i, 23)), 1.6 * smooth(1, 4, t) * (0.6 + 0.4 * Math.sin(t * 2 + i)), 1.1 + 1.5 * chance(i, 24) ** 3 * zoom ** 0.7);
    }
  });
}

/** One mind: a globe of its own colours, turning. */
function globe(L: Light, T: number, x: number, y: number, r: number, id: number, w: number, pal: (k: number) => C3) {
  if (r < 1.2) return L.dot(x, y, pal(0.5), w, 1.5);
  const n = Math.floor(Math.min(26000, 80 + r * r * 0.5)), turn = T * (0.25 + 0.2 * chance(id, 3)) + id, size = Math.min(3, 1.1 + r / 260);
  for (let i = 0; i < n; i++) {
    const v = 1 - (2 * (i + 0.5)) / n, q = Math.sqrt(1 - v * v), a = i * GOLDEN_ANGLE, lx = q * Math.cos(a), lz = q * Math.sin(a), X = lx * Math.cos(turn) + lz * Math.sin(turn), Z = lz * Math.cos(turn) - lx * Math.sin(turn), px = x + X * r, py = y + v * r;
    if (px < -4 || py < -4 || px > W + 4 || py > H + 4) continue;
    const m = noise(lx * 2.2 + id * 3 + 0.8 * noise(v * 3 + T * 0.1, id + 0.5), v * 2.6 + lz * 1.5 - T * 0.06), band = 0.5 + 0.5 * Math.sin(m * 14), rim = (1 - Math.abs(Z)) ** 3;
    if (i % 3 === 0) {
      // Its own small galaxy, turning at the heart of it.
      const g = chance(i, 61) ** 0.6, arms = 2 + Math.floor(chance(id, 63) * 4), arm = ((i % arms) / arms) * TAU + g * (3 + 6 * chance(id, 64)) + turn * 2 + (chance(i, 62) - 0.5) * (0.7 + 1.5 * g), tilt = chance(id, 65) * Math.PI, flat = 0.25 + 0.65 * chance(id, 66);
      const gx = Math.cos(arm) * g * r * 0.84, gy = Math.sin(arm) * g * r * 0.84 * flat, ct = Math.cos(tilt), st = Math.sin(tilt);
      L.dot(x + gx * ct - gy * st, y + gy * ct + gx * st, mix3([1, 0.97, 0.9], pal(0.35 + 0.65 * g), smooth(0, 0.35, g)), w * 1.7 * (1.1 - g), size);
      continue;
    }
    L.dot(px, py, pal(band), w * (Z > 0 ? 0.3 + 1.5 * band ** 2 : 0.08) + w * 0.6 * rim, size);
  }
}
const palette = (id: number) => {
  const h = chance(id, 8), a = wheel(h), stops = [mix3(a, [0, 0, 0.1], 0.5), a, wheel(h + 0.14), mix3(wheel(h + 0.3), [1, 1, 1], 0.3)];
  return (k: number) => blend(stops, k);
};
const SUN: P = [735, 560];
function universes(g: Pen, T: number) {
  const t = T - at("d3") + 2, close = smooth(end("d3") - 0.2, at("e1") - 0.6, T), gone = t * 1.15 + 0.25 * t * t * (1 - close * 0.4);
  frame(g, T, { bg: ["#0b0620", "#010106", 800], gain: 1.5, glow: [34, 0.9], trip: { split: 6 * (1 - close) + 1, kaleido: { sides: 3, mix: 0.4 * smooth(2.1, 3.5, t) * (1 - smooth(end("d3") - 1.6, end("d3") - 0.2, T)), turn: t * 0.05 } } }, (L) => {
    for (let i = 0; i < 2400; i++) {
      const z = 1.2 + ((chance(i, 1) * 26 - gone * 0.6 + 260) % 26), x = 540 + ((chance(i, 2) - 0.5) * 9000) / z, y = 800 + ((chance(i, 3) - 0.5) * 12000) / z;
      L.dot(x, y, wheel(chance(i, 4)), (0.9 - z / 34) * (1 - 0.7 * close), 0.9 + 2.2 / z);
    }
    for (let i = 0; i < 72; i++) {
      const z = 0.35 + ((((i + chance(i, 11)) / 72) * 15 - gone + 300) % 15), a = chance(i, 12) * TAU, far = 420 + 1900 * chance(i, 13), x = 540 + (Math.cos(a) * far) / z, y = 800 + (Math.sin(a) * far * 1.4) / z, r = (210 + 190 * chance(i, 14)) / z;
      if (x < -r || y < -r || x > W + r || y > H + r) continue;
      globe(L, T, x, y, r, i, (1 - smooth(12, 15.3, z)) * smooth(0.35, 0.8, z) * 0.95 * (1 - close), palette(i));
    }
    // One of them is the sun we stop under.
    if (close > 0) globe(L, T, 540, lerp(800, 700, close), lerp(4, 255, close), 7, 1.2 * close, (k) => blend([[1, 0.45, 0.15], [1, 0.7, 0.3], [1, 0.92, 0.65]], k));
  });
}

// ── Sky: one sunset, and the two of it ───────────────────────────────────────────────────────────────────────
const YOU: Place = { x: 150, y: 1330, s: 1.24, rot: -0.16 }, THEM: Place = { x: 812, y: 1440, s: 0.84 };
const WARM_SKY: C3[] = [[1, 0.93, 0.65], [1, 0.62, 0.2], [1, 0.2, 0.25], [0.6, 0.1, 0.5], [0.2, 0.12, 0.5]];
const COOL_SKY: C3[] = [[0.75, 1, 0.95], [0.1, 0.9, 0.85], [0.1, 0.5, 1], [0.35, 0.2, 1], [0.5, 0.06, 0.6]];
const PALE_SKY: C3[] = [[1, 1, 1], [0.75, 0.78, 0.85], [0.5, 0.54, 0.64], [0.32, 0.35, 0.45], [0.2, 0.22, 0.3]];
function sunset(g: Pen, T: number) {
  // On "beautiful" the sky outside goes pale: each of them has their own.
  const pale = smooth(at("e3") - 0.5, end("e3") + 1.4, T), yours = smooth(at("e3") - 0.5, end("e3") + 1.6, T), theirs = smooth(at("e4") - 0.9, end("e4") + 1.2, T), push = smooth(at("e1") - 3, SECONDS, T), sink = smooth(end("e5") + 0.2, SECONDS + 0.6, T);
  const open = smooth(at("e1") - 0.6, at("e2") + 0.8, T), zoom = lerp(1.7, 1 + 0.1 * push, open) * Math.exp(1.6 * sink), fx = lerp(lerp(SUN[0], 540, open), 170, sink), fy = lerp(lerp(SUN[1], 900, open), 1110, sink), cy = lerp(lerp(700, 900, open), 830, sink), big = zoom ** 0.5;
  const cam = ([x, y]: P): P => [540 + (x - fx) * zoom, cy + (y - fy) * zoom], back = (x: number, y: number): P => [fx + (x - 540) / zoom, fy + (y - cy) / zoom];
  const you = placer({ a: HEAD_FORM.anchor, ...YOU }), them = placer({ a: HEAD_FORM.anchor, ...THEM, rot: lerp(0.06, -0.26, smooth(at("e2"), end("e2"), T)) });
  const who = (x: number, y: number) => {
    const p = back(x, y);
    return HEAD_FORM.inside(you.from(...p)) ? 1 : HEAD_FORM.inside(them.from(...p)) ? 2 : 0;
  };
  const HZ = 1010, sky = WARM_SKY.map((c, i) => mix3(c, PALE_SKY[i], pale));
  frame(g, T, { bg: [`rgb(${lerp(58, 14, pale)},${lerp(16, 15, pale)},${lerp(30, 22, pale)})`, "#030108", 640], gain: 1.5, glow: [36, 0.95], trip: { split: 3 } }, (L) => {
    const put = (x: number, y: number, c: C3, w: number, size: number) => {
      const [X, Y] = cam([x, y]);
      if (X > -5 && Y > -5 && X < W + 5 && Y < H + 5 && !who(X, Y)) L.dot(X, Y, c, w, size * big);
    };
    const line = (pts: P[], gap: number, c: C3, w: number, size: number, shift = 0) => L.along(pts.map(cam), gap * big, c, w, size * big, (x, y) => !who(x, y), shift);
    for (let k = 0; k < 38; k++) line(ring(SUN[0], SUN[1], 4 + k * 4, 4 + k * 4), 4.5, mix3(sky[0], sky[1], k / 70), 2.2, 2);
    for (let k = 0; k < 34; k++) {
      const r = 180 + k * 40;
      line(ring(SUN[0], SUN[1], r, r).filter((p) => p[1] < HZ).map(([x, y]) => [x + 12 * noise(x / 120, y / 120 + T * 0.1), y + 16 * noise(x / 150 + T * 0.08, y / 90)] as P), 8, blend(sky, 0.12 + k / 36), 1.25 * (1 - k / 44), 1.6, T * 12 * (k % 2 ? 1 : -1));
    }
    // Cloud: long combed strokes of light, lit from under.
    for (let b = 0; b < 15; b++) {
      const y0 = 130 + b * 58 + 30 * chance(b, 3), x0 = ((chance(b, 4) * 1700 + T * (8 + 10 * chance(b, 5))) % 1900) - 450, wd = 380 + 520 * chance(b, 6);
      for (let i = 0; i < 3400; i++) {
        const u = chance(i, b + 50) * 2 - 1, v = chance(i, b + 90) + chance(i, b + 130) - 1, x = x0 + u * wd, y = y0 + v * 44 * (1 - u * u) + 26 * noise(x / 170, b + 0.5), d = Math.hypot(x - SUN[0], y - SUN[1]);
        put(x, y, blend(sky, 0.05 + d / 1000 - 0.12 * v), (0.5 + 0.5 * smooth(-0.5, 0.5, v)) * (1 - u * u) * 1.15 * (1.25 - smooth(0, 1000, d)), 1.7);
      }
    }
    // The sea, and the sun's road on it.
    for (let k = 0; k < 44; k++) {
      const f = k / 43, y = HZ + f ** 1.6 * 900, amp = 1 + 11 * f;
      for (let x = -40; x < W + 40; x += 5 + 5 * f) {
        const d = Math.abs(x - SUN[0]) / (60 + 330 * f), glit = Math.exp(-d * d) * Math.max(0, Math.sin(x * 0.07 + k * 2.3 + T * 2.2)) ** 2;
        put(x, y + amp * Math.sin(x * (0.013 + 0.02 * f) + k * 1.7 + T * (0.6 + f)), mix3(blend(sky, 0.35 + 0.5 * f), sky[0], Math.min(1, glit * 1.3)), 0.55 + 2.4 * glit, 1.4 + 0.9 * f);
      }
    }
    // Two people, dark against it, and then what each of them has.
    const person = (pl: ReturnType<typeof placer>, front: boolean, pal: C3[], k: number, seed: number) => {
      const pts = HEAD_FORM.points(52000, 0.12, 6), n = pts.length;
      for (let i = 0; i < n; i++) {
        const u = pts[i], [x, y] = cam(pl.to(u));
        if (x < -5 || y < -5 || x > W + 5 || y > H + 5 || (!front && who(x, y) === 1)) continue;
        if (i < n * 0.12) {
          const facing = smooth(260, 760, u[0]);
          L.dot(x, y, mix3(sky[1], sky[0], facing), ((0.3 + 1.2 * facing) * (1 - 0.4 * k) + 0.5 * k) * (1 - smooth(850, 990, u[1])), 1.7 * big);
          continue;
        }
        if (k <= 0.01) continue;
        // Their own sunset: the sun low behind the eyes, its light folding through everything they are.
        const d = Math.hypot(u[0] - 540, u[1] - 420), on = smooth(d * 0.9, d * 0.9 + 160, k * 1100);
        if (on <= 0) continue;
        const q = noise(u[0] / 150 + 1.4 * noise(u[0] / 200, u[1] / 200 - T * 0.1 + seed), u[1] / 70 + seed), wave = 0.5 + 0.5 * Math.sin(q * 11 + d * 0.035 - T * 1.1);
        L.dot(x, y, blend(pal, d / 720 + 0.22 * (wave - 0.5)), on * (d < 92 ? 2.2 : 0.4 + 1.15 * wave), 1.75 * big);
      }
    };
    person(you, true, WARM_SKY, yours, 2.5);
    person(them, false, COOL_SKY, theirs, 9.5);
  });
}

// ── The film ──────────────────────────────────────────────────────────────────────────────────────────
/** When it comes in, what paints it, and how: exploding out of the one before (`blast`), or coming up through it. */
type Shot = { from: number; paint: (g: Pen, T: number) => void; melt?: number; blast?: (typeof BLASTS)[number] };
const exploding = (name: string, paint: Shot["paint"]): Shot => {
  const blast = BLASTS.find((b) => b.name === name)!;
  return { from: blast.at, paint, blast };
};
const SHOTS: Shot[] = [
  { from: -9, paint: leafWorld },
  exploding("meadow", meadow),
  exploding("forest", forest),
  // Out of his head, and later into the pupil: these two are one flight, so nothing breaks.
  { from: at("h4") - 0.9, paint: mine, melt: 1.1 },
  exploding("word", oneLeaf),
  exploding("rosette", rosette),
  exploding("iris", iris),
  { from: at("d3") - 1.7, paint: universes, melt: 1.5 },
  exploding("sky", sunset),
  // Back where it began: it lands on the film's first frame.
  exploding("again", (g, T) => leafWorld(g, T - SECONDS)),
];

let spare: HTMLCanvasElement[] | undefined;
const points = new Map<number, [Float32Array, Float32Array]>();
/** The points shot `i` explodes from and the ones it lands on, worked out once. */
function flightOf(i: number): [Float32Array, Float32Array] {
  const kept = points.get(i);
  if (kept) return kept;
  const from = SHOTS[i].from, g = spare![0].getContext("2d")!, c: P = [SHOTS[i].blast!.x, SHOTS[i].blast!.y];
  notes = new Notebook();
  SHOTS[i - 1].paint(g, from);
  const a = notes.pick(i * 2 + 1, c);
  SHOTS[i].paint(g, from + FLIGHT);
  const b = notes.pick(i * 2 + 2, c);
  notes = undefined;
  points.clear();
  points.set(i, [a, b]);
  return [a, b];
}

/** The film's picture at T seconds. */
export function picture(g: Pen, T: number) {
  const i = Math.max(0, SHOTS.findLastIndex((s) => T >= s.from)), s = SHOTS[i], k = s.blast ? (T - s.from) / FLIGHT : s.melt ? smooth(s.from, s.from + s.melt, T) : 1;
  if (k >= 1 || i === 0) return s.paint(g, T);
  spare ??= [canvas(), canvas()];
  const [a, b] = spare;
  const lay = (c: HTMLCanvasElement, z: number, alpha: number, cy = 800) => {
    g.save();
    g.globalAlpha = alpha;
    g.translate(W / 2, cy);
    g.scale(z, z);
    g.drawImage(c, -W / 2, -cy);
    g.restore();
  };
  if (s.blast) {
    const { x, y, power, core } = s.blast, [from, to] = flightOf(i), f = force(k);
    frame(g, T, { bg: ["#0a0510", "#020104", y], gain: 1.5, glow: [32, 0.9], trip: { split: 4 + 16 * f, echo: { n: 3, zoom: 1 + 0.1 * f, turn: 0.03 * f, fade: 0.42 * f } } }, (L) => explode(L, k, from, to, [x, y], power, core));
    // The whole old picture goes in the first instant; the whole new one is there as the last points land.
    const was = 1 - smooth(0, 0.09, k), is = smooth(0.7, 1, k);
    if (was > 0) {
      SHOTS[i - 1].paint(a.getContext("2d")!, T);
      lay(a, 1 + 0.6 * k, was, y);
    }
    if (is > 0) {
      s.paint(b.getContext("2d")!, T);
      lay(b, 1, is);
    }
    return;
  }
  SHOTS[i - 1].paint(a.getContext("2d")!, T);
  s.paint(b.getContext("2d")!, T);
  lay(a, 1 + 0.35 * k * k, 1);
  lay(b, 1 + 0.14 * (1 - k) ** 2, k);
}
