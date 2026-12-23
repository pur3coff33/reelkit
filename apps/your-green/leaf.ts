// The leaf the film turns on: a blade of points with a midrib, side veins, and the fine net between them, light running out
// along the veins. Worked out once in its own units (centre 0,0; about 900 × 1230), then placed, zoomed and coloured.
import { H, TAU, W, rng, smooth } from "../../src/kit/looks/core";
import { Light, hash, shard, type C3 } from "../../src/kit/looks/glow";

const TOP = -640, LONG = 1230;
const halfWidth = (v: number) => (v <= 0 || v >= 1 ? 0 : 455 * Math.sin(Math.PI * v ** 0.78) ** 1.12 * (1 + 0.022 * ((v * 34) % 1)));
const midrib = (v: number) => 34 * Math.sin((v - 0.52) * 3.1);

const N = 8;
/** x, y, vein (0…1), edge (0…1), how far light has come to reach it, chance, its cell's chance, size. */
const made = new Map<number, Float32Array>();
/** Points `G` apart where the leaf is at least `least` vein: the whole leaf, or only its rivers for coming close. */
function leafPoints(G = 2.5, least = 0) {
  if (made.has(G)) return made.get(G)!;
  const r = rng(7), out: number[] = [];
  for (let y = TOP; y < TOP + LONG; y += G)
    for (let x = -470; x < 470; x += G) {
      const px = x + (r() - 0.5) * G * 1.2, py = y + (r() - 0.5) * G * 1.2, v = (py - TOP) / LONG, h = halfWidth(v), u = px - midrib(v), a = Math.abs(u);
      if (a > h) continue;
      const s = v * LONG + a * (0.62 - 0.00022 * a), d = Math.abs(((((s / 104) % 1) + 1) % 1) - 0.5) * 104, side = Math.exp(-((52 - d) ** 2) / (9 + 14 * (1 - a / (h + 1))));
      const rib = Math.exp(-(u * u) / (14 + 60 * v)), edge = Math.exp(-((h - a) ** 2) / 22);
      const big = shard(px, py, 40, 5), fine = shard(px, py, 15, 9);
      const net = 0.62 * Math.exp(-(big.edge ** 2) / 3.2) + 0.3 * Math.exp(-(fine.edge ** 2) / 1.8), vein = Math.min(1, Math.max(rib, side * 0.92, net));
      if (vein < least) continue;
      out.push(px, py, vein, edge, (1 - v) * LONG + a * 0.8, r(), hash(big.i, big.j, 3), 0.8 + r() * 0.5);
    }
  const n = out.length / N, order = [...Array(n).keys()];
  // Shuffled, so any first part of the list is an even, thinner leaf.
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const m = new Float32Array(out.length);
  order.forEach((o, i) => {
    for (let k = 0; k < N; k++) m[i * N + k] = out[o * N + k];
  });
  made.set(G, m);
  return m;
}

/** Dark cell, body, vein. */
export type Hues = { cell: C3; body: C3; vein: C3 };
export const RED: Hues = { cell: [0.62, 0.015, 0.12], body: [1, 0.07, 0.2], vein: [1, 0.4, 0.3] };
export const GREEN: Hues = { cell: [0.0, 0.42, 0.22], body: [0.1, 0.95, 0.35], vein: [0.7, 1, 0.45] };
export const SILVER: Hues = { cell: [0.3, 0.32, 0.37], body: [0.62, 0.66, 0.74], vein: [0.95, 0.97, 1] };

export type LeafAt = { x: number; y: number; s: number; rot?: number };
export type LeafLook = { w?: number; max?: number; pulse?: number; size?: number; /** How much brighter the veins are than the blade. */ veins?: number };
export function drawLeaf(L: Light, T: number, { x, y, s, rot = 0 }: LeafAt, c: Hues, o: LeafLook = {}) {
  const p = leafPoints(), all = p.length / N, n = Math.min(all, Math.floor(o.max ?? Math.max(900, 62000 * Math.min(2.6, s * s)))), cs = Math.cos(rot) * s, sn = Math.sin(rot) * s;
  const w = o.w ?? 1, size = (o.size ?? 1) * (s < 1 ? 1.15 : 1.15 * s ** 0.42), pulse = o.pulse ?? 1, veins = o.veins ?? 1, dim = 1 / Math.sqrt(veins), col = [0, 0, 0];
  for (let i = 0; i < n; i++) {
    const k = i * N, X = x + p[k] * cs - p[k + 1] * sn, Y = y + p[k] * sn + p[k + 1] * cs;
    if (X < -6 || Y < -6 || X > W + 6 || Y > H + 6) continue;
    const vein = p[k + 2], glint = p[k + 5] > 0.985 ? 0.75 : 0;
    // Light leaves the stalk and runs out along the veins in slow waves.
    const run = pulse * vein * Math.max(0, Math.sin(p[k + 4] * 0.011 - T * 2.1)) ** 6, breathe = 0.82 + 0.18 * Math.sin(T * 0.8 + p[k + 6] * TAU);
    const body = smooth(0, 0.3, vein), hot = smooth(0.3, 0.95, vein);
    for (let j = 0; j < 3; j++) {
      const base = c.cell[j] + (c.body[j] - c.cell[j]) * (0.35 * p[k + 6] + 0.65 * body);
      col[j] = base + (c.vein[j] - base) * Math.min(1, hot * 0.75 + run * 0.5);
    }
    L.dot(X, Y, col, w * (0.34 * breathe * dim + 0.62 * veins * vein + 0.3 * p[k + 3] + 1.1 * veins * run + glint), size * p[k + 7]);
  }
}

/** The veins from close up: dense grains of light carried out along them. `w` fades them in as the camera nears. */
export function drawRivers(L: Light, T: number, { x, y, s, rot = 0 }: LeafAt, c: Hues, w: number) {
  if (w <= 0.01) return;
  const p = leafPoints(0.95, 0.3), cs = Math.cos(rot) * s, sn = Math.sin(rot) * s, size = 1 + 0.16 * s;
  for (let k = 0; k < p.length; k += N) {
    const X = x + p[k] * cs - p[k + 1] * sn, Y = y + p[k] * sn + p[k + 1] * cs;
    if (X < -6 || Y < -6 || X > W + 6 || Y > H + 6) continue;
    const v = p[k + 2], run = Math.max(0, Math.sin(p[k + 4] * 0.05 - T * 2.6 + p[k + 6])) ** 4, spark = p[k + 5] > 0.97 ? Math.max(0, Math.sin(T * 3 + p[k + 5] * 4000)) : 0, hot = Math.min(1, 0.25 + 0.5 * v * v + 0.45 * run);
    L.dot(X, Y, [c.body[0] + (c.vein[0] - c.body[0]) * hot, c.body[1] + (c.vein[1] * 1.35 - c.body[1]) * hot, c.body[2] + (c.vein[2] - c.body[2]) * hot], w * v * v * (0.22 + 0.95 * run + 1.6 * spark), size * p[k + 7]);
  }
}

/** How solid the leaf is at each pixel when it stands at `at`: the even colour the eye stares at. */
let filled: { key: string; m: Float32Array } | undefined;
export function leafFill(at: LeafAt) {
  const key = `${at.x},${at.y},${at.s}`;
  if (filled?.key === key) return filled.m;
  const m = new Float32Array(W * H);
  for (let y = 0; y < H; y++) {
    const v = ((y - at.y) / at.s - TOP) / LONG, h = halfWidth(v) * at.s, mid = at.x + midrib(v) * at.s;
    if (h > 0) for (let x = Math.max(0, Math.floor(mid - h)); x < Math.min(W, mid + h); x++) m[y * W + x] = smooth(0, 14, h - Math.abs(x - mid));
  }
  filled = { key, m };
  return m;
}
