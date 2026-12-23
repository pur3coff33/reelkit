// One picture exploding into the next. The points of both pictures are written down once (the old one as it blows, the new
// one as it lands); then each point is thrown outwards from the middle, some of them straight past the camera, and pulled
// in to its place in the new picture. Everything is worked out from the time alone, so frames render in any order.
import { H, TAU, W, clamp01, rng, smooth } from "../../src/kit/looks/core";
import { Light, ring, type C3, type P } from "../../src/kit/looks/glow";

/** Seconds from the first spark to the last point in place. */
export const FLIGHT = 1.65;
const COUNT = 84000, N = 7;

/** A Light that writes its points down instead of lighting them. */
export class Notebook extends Light {
  list: number[] = [];
  override dot(x: number, y: number, c: ArrayLike<number>, w: number, size = 1.4) {
    if (w > 0.03 && x > -20 && y > -20 && x < W + 20 && y < H + 20) this.list.push(x, y, c[0], c[1], c[2], w, size);
  }
  /** COUNT of the points, picked evenly, as bright together as all of them were, in order of their direction from `c`: so
   * a point lands on the side it was thrown to, and the new colours fly out in rays instead of mixing to grey. */
  pick(seed: number, c: P) {
    const n = this.list.length / N, r = rng(seed), out = new Float32Array(COUNT * N), gain = Math.min(2.2, Math.max(0.5, n / COUNT));
    const way = (o: number) => Math.atan2(this.list[o + 1] - c[1], this.list[o] - c[0]), chosen = Array.from({ length: COUNT }, () => Math.floor(r() * n) * N).map((o) => ({ o, a: way(o) })).sort((p, q) => p.a - q.a);
    for (let i = 0; i < COUNT; i++) {
      const { o } = chosen[i];
      for (let k = 0; k < N; k++) out[i * N + k] = this.list[o + k];
      out[i * N + 5] *= gain;
    }
    this.list = [];
    return out;
  }
}

let dice: Float32Array | undefined;
const chances = () => {
  if (dice) return dice;
  const r = rng(77);
  return (dice = Float32Array.from({ length: COUNT * 4 }, () => r()));
};

/** How hard the picture shakes loose at `u` (0…1 through the flight): all at once, then gone. */
export const force = (u: number) => smooth(0, 0.07, u) * (1 - smooth(0.1, 0.6, u));

/** The points at `u` of the way from `from` to `to`, thrown from `c`. */
export function explode(L: Light, u: number, from: Float32Array, to: Float32Array, c: P, power: number, core: C3) {
  const d = chances(), hot = Math.exp(-u * 9), at = [0, 0, 1];
  const where = (i: number, v: number) => {
    const o = i * N, r1 = d[i * 4], r2 = d[i * 4 + 1], r3 = d[i * 4 + 2], r4 = d[i * 4 + 3], x = from[o] - c[0], y = from[o + 1] - c[1], out = 1 - Math.exp(-4.4 * v);
    const a = Math.atan2(y, x) + (r1 - 0.5) * 1.1 + 0.55 * out * (r4 - 0.25), speed = (180 + 1050 * r2 ** 1.6) * power, home = smooth(0.14 + 0.24 * r4, 0.6 + 0.36 * r4, v);
    // Towards the camera or away from it: the near ones rush past.
    const z = (r3 * 1.3 - 0.42) * Math.sin(Math.PI * Math.min(1, v * 1.04)) * (1 - home), f = 1 / (1 - 0.82 * z);
    const px = x + Math.cos(a) * speed * out, py = y + Math.sin(a) * speed * out, hx = to[o] - c[0], hy = to[o + 1] - c[1];
    // Home along a curve, not a line.
    const bend = Math.sin(Math.PI * home) * 130 * (r1 - 0.5);
    at[0] = c[0] + (px + (hx - px) * home - (hy / 900) * bend) * f;
    at[1] = c[1] + (py + (hy - py) * home + (hx / 900) * bend) * f;
    at[2] = f;
    return home;
  };
  // The new picture's colours are in the blast almost from the start: what breaks is already turning into what comes.
  const col = [0, 0, 0], turn = smooth(0.02, 0.22, u);
  for (let i = 0; i < COUNT; i++) {
    const o = i * N, home = where(i, u), x = at[0], y = at[1], f = at[2];
    for (let k = 0; k < 3; k++) {
      const c0 = from[o + 2 + k] + (to[o + 2 + k] - from[o + 2 + k]) * Math.max(home, turn * (0.35 + 0.65 * d[i * 4 + 2]));
      col[k] = c0 + (1 - c0) * 0.3 * hot * d[i * 4 + 1];
    }
    const w = Math.max(0.55 * turn * (1 - home), from[o + 5] + (to[o + 5] - from[o + 5]) * Math.max(home, turn * 0.7)) * (1 + 1.1 * hot + 1.6 * Math.sin(Math.PI * u)), size = Math.min(6.5, (from[o + 6] + (to[o + 6] - from[o + 6]) * home) * f ** 0.9);
    L.dot(x, y, col, w / f ** 0.35, size);
    // A tail, while it's fast.
    for (let t = 1; t <= 2; t++) {
      where(i, Math.max(0, u - 0.011 * t));
      if (Math.abs(at[0] - x) + Math.abs(at[1] - y) > 3) L.dot(at[0], at[1], col, (w * (0.5 - 0.17 * t)) / f ** 0.35, size * 0.85);
    }
  }
  // The shock going out ahead of them.
  for (let k = 0; k < 5; k++) {
    const r = (clamp01(u * 1.5) ** 0.6 * 1500 - k * 46) * power, w = 1.5 * (1 - smooth(0.05, 0.5, u)) * (1 - k / 6);
    if (r > 8 && w > 0.02) L.along(ring(c[0], c[1], r, r, 0, TAU), 6, [0.5 + 0.5 * core[0], 0.5 + 0.5 * core[1], 0.5 + 0.5 * core[2]], w, 1.8);
  }
  // Its heart: thrown out in arms, the colour of what broke.
  for (let i = 0; i < 2600; i++) {
    const arm = Math.floor(d[i * 4 + 3] * 9), a = (arm / 9) * TAU + (d[i * 4] - 0.5) * 0.65 + u * 2.4 * power, q = d[i * 4 + 1] ** 1.8, r = q * (50 + 1500 * u * power), k = 1 - q;
    L.dot(c[0] + Math.cos(a + q * 1.6) * r, c[1] + Math.sin(a + q * 1.6) * r, [core[0] + (1 - core[0]) * k, core[1] + (1 - core[1]) * k, core[2] + (1 - core[2]) * k], 1.7 * force(u), 1.5 + 1.4 * k);
  }
}
