// Procedural surface textures for the house, drawn on canvases (tileable, near-white so the glb's own colours tint them)
// and a sky for the background and the reflections. Everything is deterministic: the same frame renders the same on
// every tab.
import { CanvasTexture, EquirectangularReflectionMapping, LinearMipmapLinearFilter, RepeatWrapping, SRGBColorSpace } from "three";

const SIZE = 512;

function hash(x: number, y: number, seed: number) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(seed | 0, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Tileable value noise: `px` and `py` are lattice periods across one tile. */
function vnoise(u: number, v: number, px: number, py: number, seed: number) {
  const x = u * px, y = v * py;
  const x0 = Math.floor(x), y0 = Math.floor(y);
  const fx = smooth(x - x0), fy = smooth(y - y0);
  const g = (i: number, j: number) => hash(((i % px) + px) % px, ((j % py) + py) % py, seed);
  const a = g(x0, y0), b = g(x0 + 1, y0), c = g(x0, y0 + 1), d = g(x0 + 1, y0 + 1);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
function fbm(u: number, v: number, px: number, py: number, seed: number, oct = 4) {
  let s = 0, a = 0.5, n = 0;
  for (let o = 0; o < oct; o++) { s += a * vnoise(u, v, px << o, py << o, seed + o * 17); n += a; a *= 0.5; }
  return s / n;
}

type Px = (u: number, v: number, x: number, y: number) => [number, number] | [number, number, number, number];
/** Draws a colour map and its bump map from one function: returns [value 0..1 (grey), height 0..1] or [r,g,b,height]. */
function make(fn: Px) {
  const c = document.createElement("canvas"), b = document.createElement("canvas");
  c.width = c.height = b.width = b.height = SIZE;
  const cx = c.getContext("2d")!, bx = b.getContext("2d")!;
  const ci = cx.createImageData(SIZE, SIZE), bi = bx.createImageData(SIZE, SIZE);
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const r = fn(x / SIZE, y / SIZE, x, y);
    const i = (y * SIZE + x) * 4;
    const rgb = r.length === 2 ? [r[0], r[0], r[0]] : [r[0], r[1], r[2]];
    const h = r.length === 2 ? r[1] : (r as number[])[3];
    ci.data[i] = Math.max(0, Math.min(255, rgb[0] * 255)); ci.data[i + 1] = Math.max(0, Math.min(255, rgb[1] * 255)); ci.data[i + 2] = Math.max(0, Math.min(255, rgb[2] * 255)); ci.data[i + 3] = 255;
    bi.data[i] = bi.data[i + 1] = bi.data[i + 2] = Math.max(0, Math.min(255, h * 255)); bi.data[i + 3] = 255;
  }
  cx.putImageData(ci, 0, 0); bx.putImageData(bi, 0, 0);
  const tex = (cv: HTMLCanvasElement, srgb: boolean) => {
    const t = new CanvasTexture(cv);
    t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true;
    if (srgb) t.colorSpace = SRGBColorSpace;
    return t;
  };
  return { map: tex(c, true), bump: tex(b, false) };
}

export type Kind = "plaster" | "concrete" | "wood" | "grass" | "leaf" | "asphalt" | "tile" | "bark";

const BUILD: Record<Kind, Px> = {
  plaster: (u, v, x, y) => {
    const n = fbm(u, v, 4, 4, 1), f = fbm(u, v, 64, 64, 2, 2), g = hash(x, y, 3);
    return [0.9 + 0.1 * n - 0.04 * f - 0.02 * g, 0.4 * n + 0.4 * f + 0.2 * g];
  },
  concrete: (u, v, x, y) => {
    const n = fbm(u, v, 3, 3, 4), f = fbm(u, v, 48, 48, 5, 3), g = hash(x, y, 6);
    const speck = g > 0.985 ? 0.25 : 0;
    return [0.84 + 0.12 * n - 0.07 * f - speck, 0.3 * n + 0.5 * f + 0.2 * g];
  },
  // grain runs along v (vertical on a wall): stretched noise in u
  wood: (u, v, x, y) => {
    const ring = fbm(u, v, 22, 2, 7, 4), fine = fbm(u, v, 90, 3, 8, 2), w = Math.sin((u * 14 + ring * 5) * Math.PI * 2) * 0.5 + 0.5;
    const val = 0.7 + 0.2 * w + 0.12 * fine - 0.08 * hash(x, y, 9);
    return [val, 0.5 * w + 0.5 * fine];
  },
  grass: (u, v, x, y) => {
    const n = fbm(u, v, 6, 6, 10), f = fbm(u, v, 80, 80, 11, 2), g = hash(x, y, 12);
    const val = 0.72 + 0.28 * (0.6 * f + 0.4 * n) + 0.12 * (g - 0.5);
    return [val * (0.96 + 0.1 * n), val, val * (0.8 + 0.12 * f), 0.7 * f + 0.3 * g];
  },
  leaf: (u, v, x, y) => {
    const n = fbm(u, v, 8, 8, 13), f = fbm(u, v, 40, 40, 14, 3), g = hash(x, y, 15);
    const val = 0.55 + 0.5 * n * f * 1.6 + 0.12 * (g - 0.5);
    return [val * (0.95 + 0.1 * f), val, val * 0.85, 0.5 * f + 0.5 * g];
  },
  asphalt: (u, v, x, y) => {
    const n = fbm(u, v, 5, 5, 16), g = hash(x, y, 17);
    return [0.78 + 0.1 * n + (g > 0.93 ? 0.12 : 0) - 0.05 * g, 0.5 * n + 0.5 * g];
  },
  // 3 x 3 tiles per texture, grout between them, a little tone variation per tile
  tile: (u, v, x, y) => {
    const tu = u * 3, tv = v * 3, fu = tu - Math.floor(tu), fv = tv - Math.floor(tv);
    const edge = Math.min(fu, 1 - fu, fv, 1 - fv);
    const grout = edge < 0.02 ? 1 : 0;
    const tone = 0.86 + 0.1 * hash(Math.floor(tu), Math.floor(tv), 18) + 0.04 * fbm(u, v, 40, 40, 19, 2);
    return [grout ? 0.45 : tone, grout ? 0.1 : 0.7 + 0.1 * hash(x, y, 20)];
  },
  bark: (u, v, x, y) => {
    const n = fbm(u, v, 14, 2, 21, 4), f = hash(x, y, 22);
    return [0.55 + 0.45 * n - 0.05 * f, 0.4 + 0.6 * n];
  },
};

const cache = new Map<Kind, ReturnType<typeof make>>();
export function surface(kind: Kind) {
  let t = cache.get(kind);
  if (!t) { t = make(BUILD[kind]); cache.set(kind, t); }
  return t;
}

// ---- sky ----

type Sky = { zenith: number[]; mid: number[]; horizon: number[]; ground: number[]; sun: number[]; glow: number[] };
const DAY: Sky = { zenith: [64, 120, 200], mid: [150, 196, 238], horizon: [255, 218, 176], ground: [200, 184, 156], sun: [255, 244, 220], glow: [255, 196, 120] };
const DUSK: Sky = { zenith: [26, 30, 84], mid: [118, 78, 128], horizon: [255, 150, 92], ground: [120, 84, 84], sun: [255, 210, 150], glow: [255, 120, 60] };
const mixc = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const rgb = (c: number[], a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

/** Equirectangular sky with a sun disc and soft clouds. `sunDir` is the direction towards the sun (unit). */
export function skyTexture(dusk: number, sunDir: [number, number, number]) {
  const W = 2048, H = 1024;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d")!;
  const s: Sky = { zenith: mixc(DAY.zenith, DUSK.zenith, dusk), mid: mixc(DAY.mid, DUSK.mid, dusk), horizon: mixc(DAY.horizon, DUSK.horizon, dusk), ground: mixc(DAY.ground, DUSK.ground, dusk), sun: mixc(DAY.sun, DUSK.sun, dusk), glow: mixc(DAY.glow, DUSK.glow, dusk) };
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, rgb(s.zenith)); grad.addColorStop(0.3, rgb(s.mid)); grad.addColorStop(0.47, rgb(s.horizon));
  grad.addColorStop(0.5, rgb(s.horizon)); grad.addColorStop(0.53, rgb(s.ground)); grad.addColorStop(1, rgb(s.ground));
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  // clouds: soft ellipses, thin and high, warmer near the sun
  g.filter = "blur(14px)";
  for (let i = 0; i < 26; i++) {
    const cx = hash(i, 1, 31) * W, cy = H * (0.18 + 0.28 * hash(i, 2, 31)), rx = 60 + 150 * hash(i, 3, 31), ry = 8 + 20 * hash(i, 4, 31);
    g.fillStyle = rgb(mixc([255, 252, 246], [255, 168, 120], dusk), (0.32 - 0.1 * dusk) * (0.5 + 0.5 * hash(i, 5, 31)));
    g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill();
  }
  g.filter = "none";
  // the sun
  const u = Math.atan2(sunDir[2], sunDir[0]) / (Math.PI * 2) + 0.5, vv = Math.asin(sunDir[1]) / Math.PI + 0.5;
  const sx = u * W, sy = (1 - vv) * H;
  for (const dx of [-W, 0, W]) {
    const halo = g.createRadialGradient(sx + dx, sy, 0, sx + dx, sy, 260);
    halo.addColorStop(0, rgb(s.glow, 0.7)); halo.addColorStop(0.25, rgb(s.glow, 0.25)); halo.addColorStop(1, rgb(s.glow, 0));
    g.fillStyle = halo; g.fillRect(sx + dx - 260, sy - 260, 520, 520);
    const disc = g.createRadialGradient(sx + dx, sy, 0, sx + dx, sy, 26);
    disc.addColorStop(0, rgb(s.sun, 1)); disc.addColorStop(0.55, rgb(s.sun, 1)); disc.addColorStop(1, rgb(s.sun, 0));
    g.fillStyle = disc; g.fillRect(sx + dx - 30, sy - 30, 60, 60);
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace; t.mapping = EquirectangularReflectionMapping;
  return { texture: t, horizon: s.horizon };
}
