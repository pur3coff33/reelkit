// Moving test: she turns, blinks, closes her eyes, and comes apart into light. npx tsx apps/every-morning/people/move.ts <out.mp4>
import { execFileSync, spawn } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import ff from "ffmpeg-static";
import { H, W, clamp01, lerp, smooth } from "../../../src/kit/looks/core";
import { Light, perlin } from "../../../src/kit/looks/glow";
import { type Cloud, DIR, GROUND, S, type V, apart, cloud, depths, picture, project, save, shine } from "./look";

const FPS = 30, SECONDS = 9, GAP = 6.5, PX = 4600, TMP = "apps/every-morning/out/move/", WORKERS = 5;
const noise = perlin(21), hash = (i: number, k: number) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };

/** Keeps only the points the test needs, the same ones awake and asleep: single dots, a solid body to hide behind, brows and lashes. */
function prepare() {
  const awake = cloud("mother"), asleep = cloud("mother-asleep"), part = (i: number) => awake.p[i * S + 9];
  // Spaced on the sleeping face: there the lids are spread out; awake they fold away.
  const dots = apart(asleep, GAP / PX, 0.5), solid: number[] = [], dark: number[] = [];
  for (let i = 0; i < awake.n; i++) if (part(i) === 2) dark.push(i); else if (i % 4 === 0) solid.push(i);
  for (const [name, c] of [["awake", awake], ["asleep", asleep]] as const)
    for (const [kind, idx] of [["dots", dots], ["solid", solid], ["dark", dark]] as const) {
      const out = new Float32Array(idx.length * S);
      for (let j = 0; j < idx.length; j++) out.set(c.p.subarray(idx[j] * S, idx[j] * S + S), j * S);
      writeFileSync(`${DIR}move-${name}-${kind}.bin`, Buffer.from(out.buffer));
      writeFileSync(`${DIR}move-${name}-${kind}.json`, JSON.stringify({ joints: c.joints }));
    }
  console.log("dots", dots.length, "solid", solid.length, "dark", dark.length);
}

const closed = (t: number) => Math.max(smooth(1.25, 1.37, t) * (1 - smooth(1.42, 1.6, t)), smooth(3.1, 4.3, t));
function between(a: Cloud, b: Cloud, k: number): Cloud {
  if (k <= 0) return a;
  const p = a.p.slice();
  for (let i = 0; i < p.length; i += S) {
    const dx = b.p[i] - p[i], dy = b.p[i + 1] - p[i + 1], dz = b.p[i + 2] - p[i + 2], far = Math.hypot(dx, dy, dz);
    if (far < 1e-5) continue;
    // A lid goes round the eye, not through it.
    p[i] += dx * k; p[i + 1] += dy * k; p[i + 2] += dz * k + Math.sin(Math.PI * k) * Math.min(0.0035, far * 0.3);
  }
  return { ...a, p };
}
function frames(from: number, step: number) {
  const kinds = ["dots", "solid", "dark"].map((k) => [cloud(`move-awake-${k}`), cloud(`move-asleep-${k}`)]), head = kinds[0][0].joints.head, rest = kinds[0][0].p;
  const n = kinds[0][0].n, leave = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const k = i * S, x = rest[k] - head[0], y = rest[k + 1] - head[1], z = rest[k + 2] - head[2], across = 0.9 * x - 0.43 * z;
    leave[i] = 4.5 + 2.9 * clamp01(0.5 - across / 0.3 + 0.75 * noise(x * 11 + 3, y * 11 - z * 6) - 0.1 * smooth(0, 0.2, y)) + 0.35 * hash(i, 1);
  }
  const L = new Light();
  for (let f = from; f < FPS * SECONDS; f += step) {
    const t = f / FPS, k = closed(t), [dots, solid, dark] = kinds.map(([a, b]) => between(a, b, k));
    const v = { at: [head[0], head[1] + 0.06 + 0.0012 * Math.sin(t * 1.6), head[2]] as V, yaw: lerp(-0.62, -0.36, smooth(0, 5, t)), pitch: 0.02 + 0.05 * smooth(2.8, 5, t), s: lerp(4350, 4700, t / SECONDS), far: 1.5, x: 500, y: 860 };
    const s = project(dots, v), zb = depths([project(solid, v)], 3), d = project(dark, v), ink = new Float32Array(W * H);
    for (let i = 0; i < d.x.length; i++) {
      const x = Math.round(d.x[i]), y = Math.round(d.y[i]);
      if (x >= 0 && y >= 0 && x < W && y < H && d.z[i] > zb[y * W + x] - 0.006) ink[y * W + x] += dark.p[i * S + 10] * v.s * v.s * 1.5;
    }
    L.acc.fill(0);
    L.t = 1; // one still current: each dot follows its own line through it
    for (let i = 0; i < n; i++) {
      let x = s.x[i], y = s.y[i];
      const X = Math.round(x), Y = Math.round(y), nn: V = [s.nx[i], s.ny[i], s.nz[i]];
      if (X < 0 || Y < 0 || X >= W || Y >= H || s.z[i] < zb[Y * W + X] - (dots.p[i * S + 9] === 3 ? 0.012 : 0.004)) continue;
      if (dots.p[i * S + 9] === 3 && nn[2] < 0) { nn[0] *= -1; nn[1] *= -1; nn[2] *= -1; }
      if (nn[2] < -0.15) continue;
      const [c, lit] = shine(dots.p, i * S, nn, 1 + t * 1.6, ink[Y * W + X]), star = hash(i, 5) > 0.985 ? 2.2 : 1, age = t - leave[i];
      const w = star * (0.06 + 2.5 * lit), size = (0.9 + 1.1 * lit) * (star > 1 ? 1.35 : 1);
      if (age <= 0) { L.dot(x, y, c, w, size); continue; }
      const life = 1.5 + 1.9 * hash(i, 2), fade = 1 - age / life;
      if (fade <= 0) continue;
      const go = Math.floor(70 * age + 75 * age * age), tail = 7, flash = 1 + 1.6 * Math.exp(-age * 7);
      for (let q = 0; q <= go; q++) {
        if ((go - q) % tail === 0 && go - q <= tail * 3) L.dot(x, y, c, (w + 0.25) * flash * fade * (1 - (go - q) / (tail * 4)) ** 1.5, size * (0.55 + 0.45 * fade));
        const [vx, vy] = L.flow(x, y), wx = 0.85, wy = -0.75, sp = 1.5 / Math.max(0.3, Math.hypot(vx + wx, vy + wy));
        x += (vx + wx) * sp;
        y += (vy + wy) * sp;
        if (x < -40 || y < -40 || x > W + 40 || y > H + 40) break;
      }
    }
    save(picture(L, GROUND.points), `${TMP}${String(f).padStart(4, "0")}.png`);
  }
}

const [, , a, b, c] = process.argv;
if (a === "part") frames(+b, +c);
else {
  const step = +(b ?? 1); // 15: a 2 fps look
  rmSync(TMP, { recursive: true, force: true });
  mkdirSync(TMP, { recursive: true });
  prepare();
  await Promise.all(Array.from({ length: WORKERS }, (_, i) => new Promise<void>((ok, no) =>
    spawn("npx", ["tsx", "apps/every-morning/people/move.ts", "part", String(i * step), String(WORKERS * step)], { stdio: "inherit", shell: true }).on("exit", (e) => (e ? no(new Error(`part ${i} failed`)) : ok())))));
  if (step === 1) execFileSync(ff as unknown as string, ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", `${TMP}%04d.png`, "-c:v", "libx264", "-crf", "20", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", a]);
}
