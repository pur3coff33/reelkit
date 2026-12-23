// A forest to fly through: a few grown trees (branches that fork, leaves in clouds at their tips), stood in depth either
// side of a path that leads to a low sun. The colours come from outside, so the same forest can be red in one head and
// silver in the world.
import { H, TAU, W, gauss, rng, smooth } from "../../src/kit/looks/core";
import { Light, chance, type C3 } from "../../src/kit/looks/glow";

/** x, y (up, the tree is about 1 tall), 0 bark … 1 leaf, chance, how far the light gets to it (0…1). */
const N = 5;
function grow(seed: number) {
  const r = rng(seed), out: number[] = [], tips: [number, number, number][] = [];
  const limb = (x: number, y: number, a: number, len: number, wide: number, depth: number) => {
    const bend = (r() - 0.5) * 0.5, n = Math.ceil(len * 900);
    let px = x, py = y, ang = a;
    for (let i = 0; i < n; i++) {
      ang += bend / n;
      px += (Math.cos(ang) * len) / n;
      py += (Math.sin(ang) * len) / n;
      const w = wide * (1 - (0.35 * i) / n), k = Math.max(1, Math.round(w * 260));
      for (let j = 0; j < k; j++) out.push(px + (r() * 2 - 1) * w, py + (r() - 0.5) * 0.004, 0, r(), 0.4 + 0.6 * r());
    }
    if (depth === 0) return void tips.push([px, py, len]);
    if (depth < 3) tips.push([px, py, len * 0.8]);
    const forks = depth > 4 ? 2 : 2 + (r() > 0.55 ? 1 : 0);
    for (let f = 0; f < forks; f++) limb(px, py, ang + (f - (forks - 1) / 2) * (0.62 + 0.35 * r()) + (r() - 0.5) * 0.25, len * (0.66 + 0.16 * r()), wide * 0.62, depth - 1);
  };
  limb(0, 0, Math.PI / 2, 0.3 + 0.08 * r(), 0.021, 6);
  const top = Math.max(...tips.map((t) => t[1]));
  for (let i = 0; i < 15000; i++) {
    const [x, y, l] = tips[Math.floor(r() * tips.length)], dx = gauss(r) * (0.03 + l * 0.35), dy = gauss(r) * (0.022 + l * 0.25);
    out.push(x + dx, y + dy, 1, r(), smooth(-0.04, 0.05, dy) * 0.6 + 0.4 * smooth(0.3, top, y + dy));
  }
  // Shuffled, so any first part of the list is the whole tree, thinner.
  const n = out.length / N, order = [...Array(n).keys()];
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const t = new Float32Array(out.length);
  order.forEach((o, i) => {
    for (let k = 0; k < N; k++) t[i * N + k] = out[o * N + k] / (k < 2 ? top : 1);
  });
  return t;
}
let grown: Float32Array[] | undefined;
const trees = () => (grown ??= [11, 23, 38, 47].map(grow));

/** How a point of the forest shows where it lands: leaves (by light and chance), bark, and the light in the air. */
export type Wood = { leaf: (lit: number, r: number) => C3; bark: C3; air: C3; w: number };
export type Cam = { x: number; y: number; s: number };
/** Flying down the path at `t`. The point the path leads to is at (cam.x, cam.y). */
export function forestAt(L: Light, t: number, cam: Cam, look: (x: number, y: number) => Wood) {
  const COUNT = 46, DEEP = 13, speed = 0.62;
  const dot = (x: number, y: number, pick: (w: Wood) => C3, w: number, size: number) => {
    if (x < -5 || y < -5 || x > W + 5 || y > H + 5) return;
    const q = look(x, y);
    L.dot(x, y, pick(q), w * q.w, size);
  };
  // Light down the path: shafts from the low sun, turning slowly.
  for (let i = 0; i < 5200; i++) {
    const shaft = Math.floor(chance(i, 1) * 34), a = (shaft / 34) * TAU + 0.09 * (chance(i, 2) - 0.5) + t * 0.02, r = (60 + chance(i, 3) ** 0.8 * 1250) * cam.s, f = 1 - r / (1350 * cam.s);
    dot(cam.x + Math.cos(a) * r, cam.y + Math.sin(a) * r, (w) => w.air, (0.35 + 0.65 * chance(shaft, 4)) * f * 1.1, 1.7);
  }
  for (let i = 0; i < 1500; i++) {
    const a = chance(i, 5) * TAU, r = chance(i, 6) ** 0.6 * 95 * cam.s;
    dot(cam.x + Math.cos(a) * r, cam.y + Math.sin(a) * r, (w) => w.air, 1.5, 2);
  }
  // The floor: low growth, streaming past.
  for (let i = 0; i < 30000; i++) {
    const z = 0.5 + ((chance(i, 7) * DEEP - t * speed + 100 * DEEP) % DEEP), x = (chance(i, 8) - 0.5) * 22, y = chance(i, 9) ** 2.2 * 0.34 * (0.35 + chance(Math.floor(x * 2.2), 15));
    dot(cam.x + (x * 560 * cam.s) / z, cam.y + ((0.95 - y) * 560 * cam.s) / z, (w) => w.leaf(0.2 + y * 3.4, chance(i, 10)), (1 - z / (DEEP + 1)) * 1.5, 1.3 + 1.5 / z);
  }
  const list = trees();
  for (let i = 0; i < COUNT; i++) {
    const z = 0.42 + ((((i + 0.6 * chance(i, 11)) / COUNT) * DEEP - t * speed + 100 * DEEP) % DEEP), side = i % 2 ? 1 : -1, x = side * (0.85 + 5.2 * chance(i, 12) ** 1.4), tall = (2.6 + 1.1 * chance(i, 13)) * 560 * cam.s;
    const show = (1 - smooth(DEEP - 3, DEEP, z)) * smooth(0.42, 0.85, z), bx = cam.x + (x * 560 * cam.s) / z, by = cam.y + (0.95 * 560 * cam.s) / z, h = tall / z, p = list[i % list.length], flip = chance(i, 14) > 0.5 ? 1 : -1;
    if (show <= 0.01 || bx < -h * 0.7 || bx > W + h * 0.7) continue;
    const n = Math.min(p.length / N, Math.floor((24000 * Math.min(1.4, cam.s + 0.25)) / z ** 1.25)), size = 1.05 + 1.15 / z, sway = 0.012 * Math.sin(t * 0.8 + i);
    for (let k = 0; k < n; k++) {
      const o = k * N, y = p[o + 1], px = bx + (p[o] * flip + sway * y * y) * h, py = by - y * h, leaf = p[o + 2] > 0.5, r = p[o + 3], lit = p[o + 4];
      if (leaf) dot(px, py, (w) => w.leaf(lit, r), show * (0.42 + 0.75 * lit) * (0.75 + 0.25 * Math.sin(t * 2 + k)), size);
      else dot(px, py, (w) => w.bark, show * 0.5 * lit, size * 0.9);
    }
  }
}
