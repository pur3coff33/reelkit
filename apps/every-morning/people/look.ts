// People test: a cloud of points (cloud.py) as light, in three styles. npx tsx apps/every-morning/people/look.ts <scene> <style> <out.png>
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import ff from "ffmpeg-static";
import { H, W, clamp01, lerp, smooth } from "../../../src/kit/looks/core";
import { Light, perlin } from "../../../src/kit/looks/glow";

export const DIR = "apps/every-morning/out/people/", S = 12;
export type V = [number, number, number];
const norm = ([x, y, z]: V): V => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };
const dot = (a: ArrayLike<number>, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const noise = perlin(4), mix = (a: V, b: V, k: number): V => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const ramp = (s: V[], k: number): V => { const x = clamp01(k) * (s.length - 1), i = Math.min(s.length - 2, Math.floor(x)); return mix(s[i], s[i + 1], x - i); };

export type Cloud = { p: Float32Array; n: number; joints: Record<string, V> };
export function cloud(id: string): Cloud {
  const b = readFileSync(`${DIR}${id}.bin`);
  return { p: new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)), n: b.byteLength / 4 / S, joints: JSON.parse(readFileSync(`${DIR}${id}.json`, "utf8")).joints };
}
/** Turned `yaw` about `at`, then moved; the camera looks from `far` metres, `s` px a metre at `at`, with `at` on (x, y). */
export type Shot = { at: V; yaw: number; pitch?: number; s: number; far: number; x: number; y: number };
export type Seen = { x: Float32Array; y: Float32Array; z: Float32Array; nx: Float32Array; ny: Float32Array; nz: Float32Array; c: Cloud; px: number };
export function project(c: Cloud, v: Shot, move: V = [0, 0, 0], turn = 0): Seen {
  const n = c.n, o = { x: new Float32Array(n), y: new Float32Array(n), z: new Float32Array(n), nx: new Float32Array(n), ny: new Float32Array(n), nz: new Float32Array(n), c, px: v.s };
  const cy = Math.cos(v.yaw), sy = Math.sin(v.yaw), cp = Math.cos(v.pitch ?? 0), sp = Math.sin(v.pitch ?? 0), ct = Math.cos(turn), st = Math.sin(turn);
  const rot = (x: number, y: number, z: number): V => { const a = x * cy + z * sy, b = z * cy - x * sy; return [a, y * cp - b * sp, y * sp + b * cp]; };
  for (let i = 0; i < n; i++) {
    const k = i * S, x0 = c.p[k] * ct + c.p[k + 2] * st, z0 = c.p[k + 2] * ct - c.p[k] * st, [x, y, z] = rot(x0 + move[0] - v.at[0], c.p[k + 1] + move[1] - v.at[1], z0 + move[2] - v.at[2]), f = v.far / (v.far - z);
    o.x[i] = v.x + x * v.s * f;
    o.y[i] = v.y - y * v.s * f;
    o.z[i] = z;
    const [a, b, d] = rot(c.p[k + 3] * ct + c.p[k + 5] * st, c.p[k + 4], c.p[k + 5] * ct - c.p[k + 3] * st);
    o.nx[i] = a;
    o.ny[i] = b;
    o.nz[i] = d;
  }
  return o;
}
export function depths(all: Seen[], r: number) {
  const zb = new Float32Array(W * H).fill(-1e9);
  for (const s of all)
    for (let i = 0; i < s.c.n; i++) {
      const X = Math.round(s.x[i]), Y = Math.round(s.y[i]), z = s.z[i];
      if (X < -r || Y < -r || X >= W + r || Y >= H + r || s.c.p[i * S + 9] === 2) continue;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        const x = X + a, y = Y + b;
        if (x >= 0 && y >= 0 && x < W && y < H && z > zb[y * W + x]) zb[y * W + x] = z;
      }
    }
  return zb;
}
const KEY = norm([-0.55, 0.5, 0.75]), RIM = norm([0.95, 0.25, -0.45]), FILL = norm([0.3, -0.2, 1]);
const lum = (p: Float32Array, k: number) => 0.3 * p[k + 6] + 0.6 * p[k + 7] + 0.1 * p[k + 8];
const h = (i: number, k: number) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };

const SHIRT: V = [0.2, 0.2, 0.34];
const INK = -1.6, HUES: V[] = [[0.1, 0.9, 0.85], [0.15, 0.45, 1], [0.55, 0.2, 1], [1, 0.2, 0.6], [1, 0.55, 0.2], [1, 0.85, 0.45]];
/** How point `k` of a cloud shines, facing `nn`, at `T` seconds: its colour, and how lit it is (0…1). */
export function shine(p: Float32Array, k: number, nn: V, T: number, dark: number, shift = 0, calm = 0): [V, number] {
  const part = p[k + 9], eye = part === 1;
  const key = Math.max(0, dot(nn, KEY)), rim = Math.max(0, dot(nn, RIM)) ** 1.5 * (eye ? 0.1 : 1) + (eye ? 0 : 0.9) * (1 - Math.abs(nn[2])) ** 4, fill = 0.5 + 0.5 * dot(nn, FILL), a = Math.max(0.02, lum(p, k));
  const spec = Math.max(0, dot(nn, norm([KEY[0], KEY[1], KEY[2] + 1]))) ** (eye ? 90 : 34) * (eye ? 1.5 : part === 0 ? 0.35 : 0.15);
  const q = p[k] * 7, r = p[k + 1] * 7, v = p[k + 2] * 7, m = noise(q + 1.3 * noise(r, v + T * 0.2), r * 1.2 + v - T * 0.15), band = 0.5 + 0.5 * Math.sin(m * 34 + nn[0] * 3), hue = 0.5 + 0.75 * m + 0.25 * nn[0] + 0.12 * (p[k + 1] - 1.5) * 4;
  const form = (key * 1.25 + fill * 0.28) * (part === 3 ? 0.5 + 2 * a : part === 4 ? 0.7 : 0.1 + 1.7 * a) + rim * 0.8 + spec;
  // `calm`: no dark bands across a face. `shift` moves someone's colours along the ramp (the child's are warmer).
  // Light carries the face; bands carry the hair and the clothes.
  const lit = clamp01(eye ? 0.42 * form : part === 0 ? (1.25 * form ** 1.25 + 0.03) * lerp(0.62 + 0.5 * band, 1.05, calm) : form * (0.2 + 1.2 * band ** 2)) * Math.exp(INK * dark);
  return [mix(ramp(HUES, hue + shift), [1, 0.95, 0.9], clamp01(spec * 0.8 + (eye ? 0.3 : 0))), lit];
}
export type Style = "skin" | "current" | "engraved" | "points";
/** Single dots, each with dark round it: the points of a cloud that keep `gap` metres from one another, closer round the eyes
 *  and mouth. Chosen on the body, not on the screen, so the same dots stay lit as it moves. */
export function apart(c: Cloud, gap: number, fine: number, kept: ArrayLike<number> = [], skip?: (i: number) => boolean): Uint32Array {
  const p = c.p, cell = gap, size = 1 << 22, head = new Int32Array(size).fill(-1), next: number[] = [], out: number[] = [];
  const eyes: V[] = [[0, 0, 0], [0, 0, 0]], ne = [0, 0];
  // Left eye from right by the middle of the two, wherever the head is tilted to.
  let mid = 0, seen = 0;
  for (let i = 0; i < c.n; i++) if (p[i * S + 9] === 1) { mid += p[i * S]; seen++; }
  mid /= Math.max(1, seen);
  for (let i = 0; i < c.n; i++) if (p[i * S + 9] === 1) { const e = p[i * S] > mid ? 1 : 0; ne[e]++; for (let j = 0; j < 3; j++) eyes[e][j] += p[i * S + j]; }
  eyes.forEach((e, k) => { for (let j = 0; j < 3; j++) e[j] /= Math.max(1, ne[k]); });
  const up = norm([eyes[0][0] + eyes[1][0] - 2 * c.joints.head[0], eyes[0][1] + eyes[1][1] - 2 * c.joints.head[1] + 0.06, 0]), between = Math.hypot(eyes[1][0] - eyes[0][0], eyes[1][1] - eyes[0][1], eyes[1][2] - eyes[0][2]);
  const m: V = [0, 1, 2].map((j) => (eyes[0][j] + eyes[1][j]) / 2 - up[j] * between * 1.05 + (j === 2 ? 0.02 : 0)) as V, near = [...eyes, m];
  const key = (x: number, y: number, z: number) => ((Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) >>> 0) & (size - 1);
  const put = (i: number, X: number, Y: number, Z: number) => { const g = key(X, Y, Z); next.push(head[g]); head[g] = out.length; out.push(i); };
  // Dots already chosen (a coarser set this one fills in) come first.
  for (let q = 0; q < kept.length; q++) { const k = kept[q] * S; put(kept[q], Math.floor(p[k] / cell), Math.floor(p[k + 1] / cell), Math.floor(p[k + 2] / cell)); }
  for (let i = 0; i < c.n; i++) {
    const k = i * S, part = p[k + 9], x = p[k], y = p[k + 1], z = p[k + 2];
    if (part === 2 || skip?.(i)) continue;
    let d = 1;
    for (const q of near) d = Math.min(d, Math.hypot(x - q[0], y - q[1], z - q[2]));
    const r = part === 1 ? gap * fine * 0.8 : gap * lerp(fine, 1, smooth(between * 0.35, between * 1.1, d)), X = Math.floor(x / cell), Y = Math.floor(y / cell), Z = Math.floor(z / cell);
    let free = true;
    for (let a = -1; a <= 1 && free; a++) for (let b = -1; b <= 1 && free; b++) for (let e = -1; e <= 1 && free; e++)
      for (let q = head[key(X + a, Y + b, Z + e)]; q >= 0; q = next[q]) {
        const o = out[q] * S;
        if ((p[o] - x) ** 2 + (p[o + 1] - y) ** 2 + (p[o + 2] - z) ** 2 < r * r) { free = false; break; }
      }
    if (!free) continue;
    put(i, X, Y, Z);
  }
  return Uint32Array.from(out);
}
/** `fray`: how far (0…1) a point has come loose, from where it lands. */
export function light(L: Light, all: Seen[], zb: Float32Array, style: Style, T: number, fray: (x: number, y: number) => number, gain = 1, spacing = 7) {
  const hair: V = [0, 0, 0], ink = new Float32Array(W * H);
  // Brows and lashes are dark: they take light away from the skin behind them.
  for (const s of all) for (let i = 0; i < s.c.n; i++) {
    const x = Math.round(s.x[i]), y = Math.round(s.y[i]);
    if (s.c.p[i * S + 9] === 2 && x >= 0 && y >= 0 && x < W && y < H && s.z[i] > zb[y * W + x] - 0.006) ink[y * W + x] += s.c.p[i * S + 10] * s.px * s.px * 1.5;
  }
  for (const s of all) {
    const p = s.c.p;
    const only = style === "points" ? apart(s.c, spacing / s.px, 0.5) : null, count = only ? only.length : s.c.n;
    for (let q0 = 0; q0 < count; q0++) {
      const i = only ? only[q0] : q0;
      const x = s.x[i], y = s.y[i], X = Math.round(x), Y = Math.round(y), k = i * S, part = p[k + 9];
      if (X < 0 || Y < 0 || X >= W || Y >= H || s.z[i] < zb[Y * W + X] - (part === 2 ? 0.02 : part === 3 ? 0.012 : 0.004)) continue;
      if (part === 2) continue;
      const nn: V = [s.nx[i], s.ny[i], s.nz[i]];
      if (part === 3 && nn[2] < 0) { nn[0] *= -1; nn[1] *= -1; nn[2] *= -1; }
      if (nn[2] < -0.15 && part !== 2) continue;
      const key = Math.max(0, dot(nn, KEY)), rim = Math.max(0, dot(nn, RIM)) ** 1.5 * (part === 1 ? 0.1 : 1) + (part === 1 ? 0 : 0.9) * (1 - Math.abs(nn[2])) ** 4, fill = 0.5 + 0.5 * dot(nn, FILL), a = Math.max(0.02, lum(p, k));
      const spec = Math.max(0, dot(nn, norm([KEY[0], KEY[1], KEY[2] + 1]))) ** (part === 1 ? 90 : 34) * (part === 1 ? 3 : part === 0 ? 0.35 : 0.15);
      if (part === 3) {
        // Everyone in this family has near-black hair: the picture only says where its strands are light and dark.
        hair[0] = 0.5 * a + 0.03; hair[1] = 0.36 * a + 0.02; hair[2] = 0.3 * a + 0.025;
      }
      const tint: ArrayLike<number> = part === 3 ? hair : part === 4 ? SHIRT : part === 1 ? [0.75 * a + 0.25 * p[k + 6], 0.8 * a + 0.2 * p[k + 7], 0.9 * a + 0.1 * p[k + 8]] : p.subarray(k + 6, k + 9), eye = (part === 1 ? 0.55 : 1) * Math.exp(-1.6 * ink[Y * W + X]) * Math.min(3, p[k + 10] * s.px * s.px * (0.35 + 0.65 * Math.abs(nn[2])) * 1.6);
      const loose = fray(x, y);
      if (loose > 0 && h(i, 1) < loose) {
        if (h(i, 2) < (only ? 0.3 : 0.025)) L.stream(x, y, Math.floor(40 + h(i, 3) * 900 * loose), [0.85, -0.6], style === "engraved" ? [[0, [1, 0.8, 0.45]], [1, [0.5, 0.25, 0.1]]] : [[0, [1, 0.7, 0.45]], [0.35, [1, 0.3, 0.5]], [1, [0.3, 0.25, 1]]], 0.5 * (0.3 + key + rim), 6, 1.4);
        continue;
      }
      if (style === "skin") {
        const warm: V = [1, 0.78, 0.56], cool: V = [0.42, 0.3, 1], soft: V = [0.16, 0.22, 0.5], e = part === 3 ? 1.6 : 1.05;
        const c = [0, 1, 2].map((j) => (tint[j] ** 1.1 * e * (key * 1.5 * warm[j] + fill * 0.32 * soft[j] * 1.6) + rim * cool[j] * 0.55 + spec * warm[j])) as V;
        const spark = h(i, 5) > 0.992 ? 3.5 : 1;
        L.dot(x, y, c, 0.34 * gain * spark * eye, spark > 1 ? 1.8 : 1.5);
      } else if (style === "current" || style === "points") {
        // Bands of colour flowing over the form, thin where it turns from us; the face is carved by the light that's left.
        const q = p[k] * 7, r = p[k + 1] * 7, v = p[k + 2] * 7, m = noise(q + 1.3 * noise(r, v + T * 0.2), r * 1.2 + v - T * 0.15), band = 0.5 + 0.5 * Math.sin(m * 34 + nn[0] * 3), hue = 0.5 + 0.75 * m + 0.25 * nn[0] + 0.12 * (p[k + 1] - 1.5) * 4;
        const form = (key * 1.25 + fill * 0.28) * (part === 3 ? 0.5 + 2 * a : part === 4 ? 0.7 : 0.1 + 1.7 * a) + rim * 0.8 + spec, c = ramp([[0.1, 0.9, 0.85], [0.15, 0.45, 1], [0.55, 0.2, 1], [1, 0.2, 0.6], [1, 0.55, 0.2], [1, 0.85, 0.45]], hue);
        const feature = part === 1 || part === 2 || (part === 0 && a < 0.28) ? 1 : 0;
        if (only) {
          // The dots keep their size and the light is in how bright each one is: a band is a line of bright dots among dim ones.
          const [hueOf, lit] = shine(p, k, nn, T, ink[Y * W + X]), star = h(i, 5) > 0.985 ? 2.2 : 1;
          L.dot(x, y, hueOf, gain * star * (0.06 + 3.1 * lit), (0.9 + 1.1 * lit) * (star > 1 ? 1.35 : 1) * Math.min(1, 0.45 + (0.55 * spacing) / 7));
          continue;
        }
        L.dot(x, y, mix(c, [1, 0.95, 0.9], clamp01(spec + (part === 1 ? 0.35 : 0))), 0.34 * gain * form * eye * (feature ? 0.6 : (part === 0 ? 0.42 : 0.16) + (part === 0 ? 0.75 : 1.25) * band ** 3), 1.5);
      } else {
        // Engraved: lines laid round the form like a banknote's, closer together where it's in shadow.
        const f = (p[k + 1] * 1.0 + p[k + 2] * 0.55 + 0.004 * noise(p[k] * 30, p[k + 1] * 30)) * 300, d = Math.abs((((f % 1) + 1) % 1) - 0.5) * 2, tone = clamp01((key * 1.3 + fill * 0.25) * (part === 3 ? 0.35 + 2 * a : part === 4 ? 0.6 : 0.15 + 1.5 * a) + spec), thick = 0.12 + 0.75 * tone;
        const on = part === 1 || part === 2 ? 1 : smooth(thick, thick - 0.14, d), gold = ramp([[0.55, 0.28, 0.08], [1, 0.68, 0.26], [1, 0.9, 0.62]], tone + spec);
        if (on > 0.02 || rim > 0.35) L.dot(x, y, rim > 0.35 ? mix(gold, [0.55, 0.75, 1], clamp01(rim)) : gold, 0.5 * gain * eye * Math.max(on * (0.22 + tone), rim * 0.5), 1.4);
      }
    }
  }
}

/** The light as a picture: brighter in its own colour, glowing, on a dark ground. */
export function picture(L: Light, ground: V, exposure = 1.3) {
  const A = L.acc, out = Buffer.alloc(W * H * 3), w = W >> 2, hh = H >> 2, small = new Float32Array(w * hh * 3);
  for (let i = 0, o = 0; i < W * H; i++, o += 3) {
    const m = Math.max(A[o], A[o + 1], A[o + 2]), cover = 1 - Math.exp(-m * exposure), k = m > 0 ? cover / m : 0, hot = smooth(2.5, 9, m * exposure) * 0.5;
    for (let j = 0; j < 3; j++) A[o + j] = A[o + j] * k + hot * (1 - A[o + j] * k);
  }
  for (let y = 0; y < hh * 4; y++) for (let x = 0; x < w * 4; x++) for (let j = 0; j < 3; j++) small[((y >> 2) * w + (x >> 2)) * 3 + j] += A[(y * W + x) * 3 + j] / 16;
  const blur = (src: Float32Array, r: number) => {
    const t = new Float32Array(src.length), u = new Float32Array(src.length);
    for (const [from, to, dx, dy] of [[src, t, 1, 0], [t, u, 0, 1]] as const)
      for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) for (let j = 0; j < 3; j++) {
        let s = 0, n = 0;
        for (let q = -r * 2; q <= r * 2; q++) { const X = x + q * dx, Y = y + q * dy, g = Math.exp(-(q * q) / (r * r)); n += g; if (X >= 0 && Y >= 0 && X < w && Y < hh) s += from[(Y * w + X) * 3 + j] * g; }
        to[(y * w + x) * 3 + j] = s / n;
      }
    return u;
  };
  const b1 = blur(small, 5), b2 = blur(small, 20);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const o = (y * W + x) * 3, fx = Math.min(w - 1.001, x / 4), fy = Math.min(hh - 1.001, y / 4), i = Math.floor(fx), jy = Math.floor(fy), u = fx - i, v = fy - jy, vg = 1 - 0.5 * smooth(0.5, 1, Math.hypot((x - 540) / 1000, (y - 860) / 1300));
    for (let j = 0; j < 3; j++) {
      const at = (b: Float32Array) => { const q = (jy * w + i) * 3 + j; return (b[q] * (1 - u) + b[q + 3] * u) * (1 - v) + (b[q + w * 3] * (1 - u) + b[q + w * 3 + 3] * u) * v; };
      out[o + j] = Math.min(255, Math.max(0, 255 * (A[o + j] + at(b1) * 0.35 + at(b2) * 0.4 + ground[j] * (1.2 - y / H)) * vg + (h(o, 3) - 0.5) * 5));
    }
  }
  return out;
}
export const save = (rgb: Buffer, file: string) => execFileSync(ff as unknown as string, ["-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", `${W}x${H}`, "-i", "-", "-frames:v", "1", file], { input: rgb, maxBuffer: 1e9 });

export const GROUND: Record<Style, V> = { skin: [0.03, 0.018, 0.05], current: [0.016, 0.012, 0.045], points: [0.01, 0.008, 0.03], engraved: [0.008, 0.018, 0.06] };
export function still(scene: string, style: Style, file: string) {
  const L = new Light();
  let all: Seen[], fray = (_x: number, _y: number) => 0, r = 3, gain = style === "engraved" ? 0.42 : style === "current" ? 0.5 : style === "points" ? 1 : 0.4, spacing = Number(process.env.GAP ?? 7);
  if (scene.startsWith("child") || scene.startsWith("try-")) {
    const c = cloud(scene), e = c.joints.head;
    all = [project(c, { at: [e[0], e[1] + 0.04, e[2]], yaw: 0.15, pitch: 0.1, s: 4200, far: 1.5, x: 540, y: 860 })];
  } else if (scene === "face" || scene === "asleep") {
    const c = cloud(scene === "face" ? "mother" : "mother-asleep"), e = c.joints.head;
    all = [project(c, scene === "face" ? { at: [e[0], e[1] + 0.06, e[2]], yaw: -0.42, pitch: 0.02, s: 4600, far: 1.5, x: 470, y: 800 } : { at: [e[0], e[1] + 0.06, e[2]], yaw: -0.75, pitch: -0.1, s: 4800, far: 1.5, x: 440, y: 820 })];
    fray = (x, y) => smooth(560, 960, x + 260 * noise(x / 170, y / 170)) * (1 - 0.75 * smooth(1000, 1700, y));
  } else {
    const m = cloud("mother-holding"), c = cloud("child"), hm = m.joints.hand_l, hc = c.joints.hand_r, v: Shot = { at: [0.28, 0.83, 0], yaw: 0.22, pitch: 0.03, s: 860, far: 4.5, x: 540, y: 850 };
    all = [project(m, v), project(c, v, [hm[0] - hc[0], hm[1] - hc[1] - 0.02, hm[2] - hc[2] + 0.03])];
    r = 1;
    gain *= 1.15;
    spacing = 3.4;
  }
  light(L, all, depths(all, r), style, 1, fray, gain, spacing);
  save(picture(L, GROUND[style]), file);
}
if (process.argv[1]?.endsWith("look.ts")) still(process.argv[2], process.argv[3] as Style, process.argv[4]);
export const portrait = (L: Light, c: Cloud, style: Style, v: Shot, r = 3) => { const all = [project(c, v)]; light(L, all, depths(all, r), style, 1, () => 0, 2.2); };
