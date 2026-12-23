// "The Edge of Your Self": eleven psychedelic worlds of separate points of light, exploding into one another.
// No human model — pure cosmic, biological, fractal and oceanic landscapes built from light, bloom and burst transitions.
import { H, TAU, W, canvas, clamp01, gauss, lerp, rng, smooth, type Pen } from "../../src/kit/looks/core";
import { tripOn, type Trip } from "../../src/kit/looks/dots/trip";
import { Light, bloom, chance, ground, hash, perlin, ring, shard, type C3, type P } from "../../src/kit/looks/glow";
import { FLIGHT, Notebook, explode, force } from "./burst";
import { BLASTS, SECONDS, at, type Blast } from "./timeline";

// ── Shared helpers & palettes ──────────────────────────────────────────────────────────────────────────────
const noise = perlin(17);
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const mix3 = (a: ArrayLike<number>, b: ArrayLike<number>, k: number): C3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const WHEEL: C3[] = [
  [1, 0.14, 0.28], [1, 0.45, 0.12], [1, 0.82, 0.22], [0.22, 1, 0.45],
  [0.05, 0.92, 0.85], [0.16, 0.58, 1], [0.48, 0.24, 1], [0.96, 0.22, 0.88],
];
function wheel(x: number): C3 {
  const k = (((x % 1) + 1) % 1) * WHEEL.length, i = Math.floor(k) % WHEEL.length;
  return mix3(WHEEL[i], WHEEL[(i + 1) % WHEEL.length], k - Math.floor(k));
}
const blend = (stops: C3[], k: number): C3 => {
  const x = clamp01(k) * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(x));
  return mix3(stops[i], stops[i + 1], x - i);
};

/** Subtle vignette, soft dark shade behind captions, and monochrome film grain. */
function finish(g: Pen, seed: number) {
  const v = g.createRadialGradient(W / 2, H * 0.44, H * 0.3, W / 2, H * 0.46, H * 0.72);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(0,0,0,0.55)");
  g.fillStyle = v;
  g.fillRect(0, 0, W, H);
  const b = g.createLinearGradient(0, 1230, 0, 1800);
  b.addColorStop(0, "rgba(0,0,0,0)");
  b.addColorStop(0.35, "rgba(0,0,0,0.44)");
  b.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = b;
  g.fillRect(0, 1230, W, 570);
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
let notes: Notebook | undefined;
function frame(g: Pen, T: number, look: Look, paint: (L: Light) => void) {
  if (notes) {
    notes.t = T;
    return paint(notes);
  }
  ground(g, look.bg[0], look.bg[1], look.bg[2] ?? 780);
  const L = Light.frame(T);
  paint(L);
  L.draw(g, look.gain ?? 1.45);
  bloom(g, look.glow?.[0] ?? 32, look.glow?.[1] ?? 0.9);
  if (look.trip) {
    const src = g.canvas as HTMLCanvasElement, out = tripOn(src, look.trip, [W / 2, 780]);
    const over = Math.max(0, (look.trip.split ?? 0) - 6) * 2.4;
    if (out !== src) g.drawImage(out, -over / 2, (-over / 2) * (H / W), W + over, H + over * (H / W));
  }
  finish(g, Math.floor((T + 20) * 30));
}

// ── 1. APERTURE (0.0 – 1.8 s): "Where do you end?" — Cosmic Mandala-Eye opening from frame 0 ──────────────
function aperture(g: Pen, T: number) {
  const t = T, cx = 540, cy = 780;
  const open = 1 + 0.14 * Math.sin(t * 0.9) + 0.08 * t;
  const R0 = 135 * open, R1 = 790 * (0.95 + 0.06 * open);
  frame(
    g,
    T,
    {
      bg: ["#1c0636", "#030108", cy],
      gain: 1.5,
      glow: [36, 0.95],
      trip: { split: 4.5 + 1.5 * Math.sin(t * 1.4), echo: { n: 2, zoom: 1.09, turn: 0.025, fade: 0.25 } },
    },
    (L) => {
      // Ambient starfield filling the corners.
      for (let i = 0; i < 1600; i++) {
        const a = chance(i, 1) * TAU + t * 0.04, r = 180 + chance(i, 2) ** 0.7 * 1050;
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 1.28;
        if (x < -4 || x > W + 4 || y < -4 || y > H + 4) continue;
        const tw = 0.55 + 0.45 * Math.sin(t * 2.2 + i * 1.7);
        L.dot(x, y, wheel(0.55 + 0.45 * chance(i, 3)), 0.7 * tw, 1 + 1.4 * chance(i, 4) ** 2);
      }
      // Radiant sculpted iris-mandala fibers.
      const F = 720, gap = 6.2;
      for (let f = 0; f < F; f++) {
        const a0 = (f / F) * TAU + 0.015 * (chance(f, 5) - 0.5), top = chance(f, 6);
        const petal = 0.06 * Math.sin(a0 * 12 + t * 0.8), frillAt = 0.22 + 0.05 * Math.sin(a0 * 12 - t * 0.7);
        for (let r = R0 + chance(f, 7) * 14; r < R1; r += gap) {
          const u = (r - R0) / (R1 - R0);
          const a = a0 + petal * Math.sin(u * Math.PI) + 0.08 * noise(Math.cos(a0) * 4, Math.sin(a0) * 4 + u * 4 - t * 0.35);
          const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 1.05;
          if (x < -4 || y < -4 || x > W + 4 || y > H + 4) continue;
          const frill = Math.exp(-((u - frillAt) ** 2) / 0.0028);
          const pulse = Math.max(0, Math.sin(u * 11 - t * 2.8 + top * 2)) ** 4;
          const c = u < 0.2
            ? mix3([1, 0.92, 0.55], [1, 0.35, 0.28], u / 0.2)
            : mix3(wheel(0.84 - u * 0.46 + 0.06 * Math.sin(a0 * 6 + t)), [1, 0.98, 0.9], 0.18 * pulse + 0.25 * frill);
          const w = (0.3 + 0.55 * (top > 0.55 ? 1 : 0.45) + 1.3 * frill + 0.6 * pulse) * smooth(0, 0.04, u) * (1 - smooth(0.78, 1, u));
          L.dot(x, y, c, w, 1.35 + 0.55 * top);
        }
      }
      // Sacred concentric rotating rings.
      for (let k = 0; k < 6; k++) {
        const r = R0 * (1.2 + k * 0.68), pts = ring(cx, cy, r, r * 1.05, 0, TAU, 160);
        L.along(pts, 11 + k * 2, mix3(wheel(0.12 + k * 0.13 + t * 0.04), [1, 0.95, 0.85], 0.35), 1.1 * (1 - k * 0.11), 1.65, undefined, t * (k % 2 ? 32 : -28));
      }
      // Inside the dark pupil: a miniature golden-cyan spiral nebula.
      for (let i = 0; i < 2200; i++) {
        const g0 = chance(i, 11) ** 0.65, arm = ((i % 4) / 4) * TAU + g0 * 5.2 + t * 0.9 + (chance(i, 12) - 0.5) * (0.5 + 1.1 * g0);
        const r = g0 * R0 * 0.92, c = mix3([1, 0.94, 0.72], wheel(0.52 + 0.28 * g0), smooth(0.1, 0.7, g0));
        L.dot(cx + Math.cos(arm) * r, cy + Math.sin(arm) * r, c, 1.5 * (1.05 - g0) * (0.65 + 0.35 * Math.sin(t * 2 + i)), 1.2 + 1.5 * (1 - g0));
      }
    },
  );
}

// ── 2. CELLS (1.80 – 7.35 s): "Not at your skin. You shed thousands of cells from it every minute." ───────
// Cached once: 58,000 points of a curved Voronoi tissue lattice, so every frame runs in ~40 ms.
let cellPts: Float32Array | undefined;
const CELL_S = 8; // x, y, edge (0..1), fineEdge (0..1), cellHash, cellX, cellY, rnd
function getCellPts() {
  if (cellPts) return cellPts;
  const r = rng(31), out: number[] = [], G = 5.6;
  for (let y = -40; y < H + 40; y += G) {
    for (let x = -40; x < W + 40; x += G) {
      const px = x + (r() - 0.5) * G * 1.1, py = y + (r() - 0.5) * G * 1.1;
      // Subtle spherical dome warp so the cellular membrane feels 3D and organic.
      const dx = (px - 540) / 760, dy = (py - 840) / 960, d2 = dx * dx + dy * dy;
      const wx = px * (1 + 0.14 * d2), wy = py * (1 + 0.14 * d2);
      const big = shard(wx, wy, 108, 11), fine = shard(wx, wy, 36, 19);
      const wall = Math.exp(-(big.edge ** 2) / 24);
      const net = Math.exp(-(fine.edge ** 2) / 9);
      if (wall < 0.08 && net < 0.18 && r() > 0.36) continue;
      const cid = hash(big.i, big.j, 7);
      out.push(px, py, wall, net, cid, (big.i + 0.5) * 108, (big.j + 0.5) * 108, r());
    }
  }
  return (cellPts = Float32Array.from(out));
}

const SKIN_PAL: C3[] = [[0.55, 0.04, 0.18], [1, 0.18, 0.28], [1, 0.56, 0.24], [1, 0.9, 0.58]];
function cells(g: Pen, T: number) {
  const t = T - 1.8, pts = getCellPts(), n = pts.length / CELL_S;
  // Sweeping dissolution front crosses from upper-right to lower-left.
  const wave = lerp(-0.35, 1.25, smooth(0.3, 5.2, t));
  frame(
    g,
    T,
    {
      bg: ["#380718", "#050105", 780],
      gain: 1.5,
      glow: [34, 0.92],
      trip: { split: 3.5 + 2 * smooth(1.2, 4.5, t) },
    },
    (L) => {
      // Deep amber starlight revealed behind the shedding lattice.
      for (let i = 0; i < 1200; i++) {
        const z = 0.4 + chance(i, 21) * 1.4;
        const x = ((chance(i, 22) * 1300 + t * 28 * z) % 1300) - 110;
        const y = ((chance(i, 23) * 2100 - t * 38 * z + 4200) % 2100) - 90;
        L.dot(x, y, blend(SKIN_PAL, 0.5 + 0.5 * chance(i, 24)), 0.48 * z, 1 + z * 0.8);
      }
      for (let i = 0; i < n; i++) {
        const o = i * CELL_S, x0 = pts[o], y0 = pts[o + 1], wall = pts[o + 2], net = pts[o + 3], cid = pts[o + 4], rnd = pts[o + 7];
        // Diagonal progress across screen + per-cell stagger so whole cells lift off together!
        const diag = (1 - x0 / W) * 0.52 + (y0 / H) * 0.48 + (cid - 0.5) * 0.22 + 0.08 * noise(x0 / 260, y0 / 260);
        const shed = clamp01((wave - diag) * 2.4);
        const pulse = 0.78 + 0.22 * Math.sin(t * 2.1 + cid * TAU + wall * 3);
        const breathX = 6 * Math.sin(t * 0.9 + y0 * 0.004), breathY = 6 * Math.cos(t * 0.8 + x0 * 0.004);
        if (shed <= 0.001) {
          const c = mix3(blend(SKIN_PAL, 0.16 + 0.45 * cid + 0.42 * wall), [1, 0.96, 0.78], wall * wall * 0.65);
          const w = (0.32 + 1.45 * wall + 0.42 * net) * pulse;
          L.dot(x0 + breathX, y0 + breathY, c, w, 1.3 + 0.95 * wall);
          continue;
        }
        // Detaching cells flare molten white-gold, then curl upward into glowing embers!
        const age = shed * 2.6;
        const flare = Math.exp(-((shed - 0.14) ** 2) / 0.012);
        const swirlA = cid * TAU + age * (1.2 + rnd * 1.4);
        const liftX = (85 + 240 * rnd) * age + 55 * Math.sin(swirlA + y0 * 0.006) * age;
        const liftY = -(130 + 340 * cid) * age + 45 * Math.cos(swirlA + x0 * 0.006) * age;
        const x = x0 + breathX + liftX, y = y0 + breathY + liftY;
        if (x < -10 || x > W + 10 || y < -10 || y > H + 10) continue;
        const fade = (1 - smooth(0.35, 1, shed)) * (0.5 + 0.5 * rnd);
        if (fade <= 0.01) continue;
        const ember = mix3(blend([[1, 0.95, 0.72], [1, 0.58, 0.18], [1, 0.2, 0.52], [0.45, 0.3, 1]], shed), [1, 1, 0.95], flare * 0.75);
        const w = (0.68 + 1.65 * wall + 2.1 * flare) * fade;
        const sz = (1.4 + 1.25 * wall + 0.9 * flare) * (1 - 0.32 * shed);
        L.dot(x, y, ember, w, sz);
        // Short glowing ember trail as it floats away.
        if (shed > 0.12 && rnd > 0.45) {
          L.dot(x - liftX * 0.06, y - liftY * 0.06, ember, w * 0.5, sz * 0.8);
          L.dot(x - liftX * 0.12, y - liftY * 0.12, ember, w * 0.25, sz * 0.65);
        }
      }
    },
  );
}

// ── 3. CANOPY (7.35 – 14.20 s): "Not at your breath. Every breath is borrowed, and given back." ──────────
// Grown fractal canopy ringing the frame like a cathedral seen from below, cached once!
let canopyPts: Float32Array | undefined;
const CAN_S = 5; // x, y, isLeaf (0/1), rnd, light (0..1)
function getCanopyPts() {
  if (canopyPts) return canopyPts;
  const r = rng(59), out: number[] = [];
  const bases: [number, number, number, number][] = [
    [-40, 1750, -0.78, 520], [1120, 1750, -2.36, 520],
    [-60, 1180, -0.32, 460], [1140, 1180, -2.82, 460],
    [-50, 560, 0.22, 440], [1130, 560, 2.92, 440],
    [220, -50, 1.32, 420], [860, -50, 1.82, 420],
  ];
  const tips: [number, number, number][] = [];
  const limb = (x: number, y: number, a: number, len: number, wide: number, depth: number) => {
    const bend = (r() - 0.5) * 0.45, steps = Math.ceil(len * 0.55);
    let px = x, py = y, ang = a;
    for (let i = 0; i < steps; i++) {
      ang += bend / steps;
      px += (Math.cos(ang) * len) / steps;
      py += (Math.sin(ang) * len) / steps;
      const w = wide * (1 - 0.35 * (i / steps)), k = Math.max(1, Math.round(w * 0.32));
      for (let j = 0; j < k; j++) {
        const ox = (r() - 0.5) * w * 2, oy = (r() - 0.5) * w * 2;
        const d = Math.hypot(px + ox - 540, py + oy - 780);
        out.push(px + ox, py + oy, 0, r(), clamp01(1 - d / 920));
      }
    }
    if (depth <= 1) tips.push([px, py, len]);
    if (depth === 0) return;
    const forks = depth > 3 ? 2 : 2 + (r() > 0.48 ? 1 : 0);
    for (let f = 0; f < forks; f++) {
      const da = (f - (forks - 1) / 2) * (0.58 + 0.32 * r()) + (r() - 0.5) * 0.22;
      limb(px, py, ang + da, len * (0.64 + 0.14 * r()), wide * 0.62, depth - 1);
    }
  };
  for (const [bx, by, a, len] of bases) limb(bx, by, a, len * 0.55, 19, 5);
  for (let i = 0; i < 24000; i++) {
    const [tx, ty, l] = tips[Math.floor(r() * tips.length)];
    const lx = tx + gauss(r) * (24 + l * 0.45), ly = ty + gauss(r) * (24 + l * 0.45);
    const d = Math.hypot(lx - 540, ly - 780);
    if (d < 220) continue; // Keep crown-shyness cathedral opening clear in the center!
    out.push(lx, ly, 1, r(), clamp01(1.15 - d / 880));
  }
  return (canopyPts = Float32Array.from(out));
}

const MINT_PAL: C3[] = [[0.03, 0.35, 0.32], [0.08, 0.88, 0.54], [0.45, 1, 0.65], [0.95, 1, 0.78]];
function canopy(g: Pen, T: number) {
  const t = T - 7.35, pts = getCanopyPts(), n = pts.length / CAN_S, cx = 540, cy = 780;
  const breath = Math.sin(t * 1.15);
  frame(
    g,
    T,
    {
      bg: ["#032124", "#010609", cy],
      gain: 1.45,
      glow: [32, 0.85],
      trip: { split: 3.5, echo: { n: 2, zoom: 1.04, turn: 0.012 * breath, fade: 0.16 } },
    },
    (L) => {
      // Subtle starry cathedral sky in the crown-shyness opening.
      for (let i = 0; i < 900; i++) {
        const a = chance(i, 26) * TAU, r = chance(i, 27) ** 0.7 * 440;
        L.dot(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 1.15, [0.55, 0.92, 1], 0.55 * (0.6 + 0.4 * Math.sin(t * 2 + i)), 1 + chance(i, 28));
      }
      // Twin distinct ribbons of breath: electric cyan oxygen spiraling in, warm amber-gold breath spiraling out.
      for (let i = 0; i < 12000; i++) {
        const stream = i % 2;
        const u = (chance(i, 31) + t * (stream ? 0.16 : -0.16) + 10) % 1;
        const th = u * TAU;
        const sx = Math.sin(th) * (310 + 75 * Math.sin(t * 0.6 + stream * 2));
        const sy = Math.sin(th) * Math.cos(th) * 560 + Math.cos(th) * 210 * (stream ? 1 : -1);
        const spread = (12 + 46 * Math.abs(Math.sin(th))) * (0.35 + 0.65 * chance(i, 32));
        const ang = chance(i, 33) * TAU + t * 1.4;
        const x = cx + sx + Math.cos(ang) * spread, y = cy + sy + Math.sin(ang) * spread;
        if (x < -4 || x > W + 4 || y < -4 || y > H + 4) continue;
        const wave = 0.35 + 0.65 * Math.sin(u * TAU * 3 - t * 3.2 + stream * 2);
        const c = stream
          ? mix3([0.08, 0.92, 1], [0.22, 0.55, 1], 0.5 + 0.5 * Math.cos(th))
          : mix3([1, 0.76, 0.28], [1, 0.42, 0.35], 0.5 + 0.5 * Math.sin(th));
        L.dot(x, y, c, (0.28 + 0.72 * wave) * (0.75 + 0.25 * breath * (stream ? 1 : -1)), 1.2 + 1.1 * chance(i, 34) ** 2);
      }
      // Crisp, rich bioluminescent fractal canopy framing the edges!
      const zoom = 1 + 0.04 * Math.sin(t * 0.75) + 0.012 * t;
      for (let i = 0; i < n; i++) {
        const o = i * CAN_S;
        const sway = 7 * Math.sin(t * 1.1 + pts[o + 1] * 0.005 + pts[o] * 0.003);
        const x = cx + (pts[o] - cx + sway) * zoom, y = cy + (pts[o + 1] - cy + sway * 0.6) * zoom;
        if (x < -6 || x > W + 6 || y < -6 || y > H + 6) continue;
        const leaf = pts[o + 2] > 0.5, rnd = pts[o + 3], lit = pts[o + 4];
        if (leaf) {
          const shimmer = 0.55 + 0.45 * Math.sin(t * 2.4 + rnd * 20 - Math.hypot(x - cx, y - cy) * 0.012);
          L.dot(x, y, blend(MINT_PAL, clamp01(0.15 + lit * 0.75 + 0.25 * shimmer)), (0.48 + 1.15 * lit) * shimmer, 1.45 + 0.85 * lit);
        } else {
          L.dot(x, y, mix3([0.22, 0.55, 0.45], [0.85, 0.95, 0.6], lit * 0.75), 0.55 + 0.85 * lit, 1.45);
        }
      }
    },
  );
}

// ── 4. VEINS (14.20 – 17.75 s): "Not at your body. The iron in your blood…" — Crimson-Gold 3D Tunnel ────
const BLOOD_PAL: C3[] = [[0.55, 0.02, 0.16], [1, 0.08, 0.22], [1, 0.34, 0.18], [1, 0.82, 0.38]];
function veins(g: Pen, T: number) {
  const t = T - 14.2, cx = 540, cy = 800;
  const speed = 5.6;
  frame(
    g,
    T,
    {
      bg: ["#420410", "#050002", cy],
      gain: 1.55,
      glow: [36, 0.98],
      trip: { split: 5.5, echo: { n: 2, zoom: 1.11, turn: 0.02, fade: 0.28 } },
    },
    (L) => {
      // Dense braided crimson-scarlet plasma tunnel filling the entire viewport!
      const RINGS = 78, SEGS = 156, DEEP = 13;
      for (let r = 0; r < RINGS; r++) {
        const z = 0.32 + ((((r + 0.3) / RINGS) * DEEP - t * speed + 200 * DEEP) % DEEP);
        const fade = smooth(0.32, 0.85, z) * (1 - smooth(DEEP - 3.2, DEEP, z));
        if (fade <= 0.01) continue;
        const ox = Math.sin(z * 0.44 + t * 0.9) * 140 * (z / DEEP);
        const oy = Math.cos(z * 0.36 - t * 0.7) * 125 * (z / DEEP);
        const pulse = 1 + 0.14 * Math.sin(z * 1.4 - t * 7);
        const rad = (620 * pulse) / z;
        for (let s = 0; s < SEGS; s++) {
          const a = (s / SEGS) * TAU + 0.38 * Math.sin(z * 0.55 + t * 0.6) + 0.06 * noise(s * 0.18, z * 0.5);
          const rib = 1 + 0.15 * Math.sin(a * 8 + z * 1.1 - t * 2.2);
          const x = cx + ox + Math.cos(a) * rad * rib, y = cy + oy + Math.sin(a) * rad * 1.18 * rib;
          if (x < -6 || x > W + 6 || y < -6 || y > H + 6) continue;
          const hot = Math.max(0, Math.sin(a * 4 + z * 0.9 - t * 4.2)) ** 2;
          const c = mix3(blend(BLOOD_PAL, clamp01(1 - z / DEEP + 0.3 * hot)), [1, 0.94, 0.65], hot * 0.5);
          L.dot(x, y, c, fade * (0.65 + 1.25 * hot), 1.2 + 2.4 / z);
        }
      }
      // Blazing molten gold-iron sparks & streaks hurtling outward to every corner!
      for (let i = 0; i < 950; i++) {
        const z = 0.28 + ((chance(i, 41) * DEEP - t * (speed * 1.4) + 300 * DEEP) % DEEP);
        const a = chance(i, 42) * TAU + t * (0.55 + chance(i, 43) * 0.8);
        const rad = (90 + 520 * chance(i, 44) ** 0.72) / z;
        const ox = Math.sin(z * 0.44 + t * 0.9) * 140 * (z / DEEP);
        const oy = Math.cos(z * 0.36 - t * 0.7) * 125 * (z / DEEP);
        const x = cx + ox + Math.cos(a) * rad, y = cy + oy + Math.sin(a) * rad * 1.15;
        if (x < -25 || x > W + 25 || y < -25 || y > H + 25) continue;
        const fade = smooth(0.28, 0.75, z) * (1 - smooth(DEEP - 2, DEEP, z));
        const sz = Math.min(6.5, 1.5 + 3.4 / z);
        const c = chance(i, 45) > 0.28 ? [1, 0.88, 0.42] : [1, 0.98, 0.88];
        L.dot(x, y, c, fade * 2.8, sz);
        for (let k = 1; k <= 5; k++) {
          const u = 1 - k * 0.045;
          L.dot(lerp(cx + ox, x, u), lerp(cy + oy, y, u), [1, 0.62, 0.22], fade * (1.65 - k * 0.28), sz * 0.75);
        }
      }
    },
  );
}

// ── 5. SUPERNOVA (17.75 – 22.00 s): "…was made inside a dying star." — Dying Star & Nebula Detonation ───
let novaPts: Float32Array | undefined;
const NOVA_S = 6; // x, y, z, shell (0..1), hue, rnd
function getNovaPts() {
  if (novaPts) return novaPts;
  const r = rng(73), out: number[] = [], N = 28000;
  for (let i = 0; i < N; i++) {
    const v = 1 - (2 * (i + 0.5)) / N, q = Math.sqrt(Math.max(0, 1 - v * v)), a = i * GOLDEN_ANGLE;
    const dx = q * Math.cos(a), dy = v, dz = q * Math.sin(a);
    const n1 = noise(dx * 2.8 + 4, dy * 2.8 + dz * 2.8), n2 = noise(dz * 5.2 - 3, dx * 5.2 + dy * 5.2);
    const filament = Math.abs(Math.sin((n1 * 4 + n2 * 2.2) * Math.PI));
    const shell = 0.55 + 0.45 * filament + (r() - 0.5) * 0.14;
    out.push(dx * shell, dy * shell, dz * shell, filament, clamp01(0.5 + n1 * 0.9), r());
  }
  return (novaPts = Float32Array.from(out));
}

const NOVA_PAL: C3[] = [[1, 0.97, 0.86], [1, 0.76, 0.28], [1, 0.24, 0.48], [0.52, 0.22, 1], [0.1, 0.82, 1]];
function supernova(g: Pen, T: number) {
  const t = T - 17.75, cx = 540, cy = 780, pts = getNovaPts(), n = pts.length / NOVA_S;
  const expand = 0.62 + 0.52 * (1 - Math.exp(-t * 0.65)) + 0.06 * t;
  const turn = t * 0.28, tilt = 0.42, ct = Math.cos(turn), st = Math.sin(turn), cp = Math.cos(tilt), sp = Math.sin(tilt);
  const peak = smooth(0.4, 2.2, t);
  frame(
    g,
    T,
    {
      bg: ["#20073a", "#020108", cy],
      gain: 1.55,
      glow: [42, 1.0],
      trip: {
        split: 5.5 + 3.5 * Math.sin(t * 1.1),
        kaleido: { sides: 4, mix: 0.13 * peak, turn: t * 0.04 },
        echo: { n: 2, zoom: 1.1, turn: -0.02, fade: 0.26 },
      },
    },
    (L) => {
      // Deep space background stars.
      for (let i = 0; i < 1600; i++) {
        const x = chance(i, 51) * W, y = chance(i, 52) * H;
        const tw = 0.55 + 0.45 * Math.sin(t * 2.5 + i);
        L.dot(x, y, chance(i, 53) > 0.7 ? [1, 0.86, 0.65] : [0.58, 0.78, 1], 0.85 * tw, 0.9 + 1.4 * chance(i, 54) ** 2);
      }
      // Twin diagonal relativistic polar jets blazing out from the dying star!
      const ja = -0.68 + 0.04 * Math.sin(t * 0.7), jx = Math.cos(ja), jy = Math.sin(ja), nx = -jy, ny = jx;
      for (let i = 0; i < 3600; i++) {
        const side = i % 2 ? 1 : -1;
        const u = (chance(i, 55) + t * 0.45) % 1;
        const dist = (30 + u * 1150) * expand;
        const spread = (6 + 75 * u * u) * (chance(i, 56) - 0.5) * 2;
        const x = cx + side * jx * dist + nx * spread, y = cy + side * jy * dist + ny * spread;
        if (x < -4 || x > W + 4 || y < -4 || y > H + 4) continue;
        const c = mix3([1, 0.98, 0.9], [0.22, 0.85, 1], smooth(0.08, 0.75, u));
        L.dot(x, y, c, (1 - u) ** 0.75 * 1.75, 1.2 + 1.6 * (1 - u));
      }
      // Tilted glowing accretion ring.
      for (let i = 0; i < 6500; i++) {
        const a = chance(i, 57) * TAU + t * (0.95 - 0.4 * chance(i, 58));
        const r = (190 + 390 * chance(i, 58) ** 0.85) * expand;
        const rx = Math.cos(a) * r, ry = Math.sin(a) * r * 0.34;
        const rotA = ja + Math.PI / 2, x = cx + rx * Math.cos(rotA) - ry * Math.sin(rotA), y = cy + rx * Math.sin(rotA) + ry * Math.cos(rotA);
        if (x < -4 || x > W + 4 || y < -4 || y > H + 4) continue;
        const f = clamp01((r / expand - 190) / 390);
        L.dot(x, y, blend(NOVA_PAL, 0.15 + 0.6 * f), (1.4 - 0.75 * f) * (0.7 + 0.3 * Math.sin(a * 4 - t * 3)), 1.45);
      }
      // 3D expanding filamentary supernova nebula shell!
      const R = 480 * expand;
      for (let i = 0; i < n; i++) {
        const o = i * NOVA_S, x0 = pts[o], y0 = pts[o + 1], z0 = pts[o + 2], fil = pts[o + 3], hue = pts[o + 4], rnd = pts[o + 5];
        const rx = x0 * ct + z0 * st, rz = z0 * ct - x0 * st;
        const ry = y0 * cp - rz * sp, fz = y0 * sp + rz * cp;
        const persp = 3.2 / (3.2 - fz * 0.95);
        const x = cx + rx * R * persp, y = cy + ry * R * persp;
        if (x < -5 || x > W + 5 || y < -5 || y > H + 5) continue;
        const rim = (1 - Math.abs(fz)) ** 1.5;
        const c = blend(NOVA_PAL, clamp01(0.18 + 0.78 * fil + 0.14 * (hue - 0.5)));
        const w = (0.35 + 1.25 * fil * fil + 0.7 * rim) * (fz > -0.2 ? 1 : 0.45);
        L.dot(x, y, c, w, (1.15 + 0.85 * rnd) * persp);
      }
      // Blazing incandescent star core.
      for (let k = 0; k < 28; k++) {
        const r = 3 + k * 4.5;
        L.along(ring(cx, cy, r, r, 0, TAU, 48 + k * 2), 5.5, mix3([1, 1, 0.95], [1, 0.68, 0.24], k / 28), 2.6 * (1 - k / 32), 2.1);
      }
    },
  );
}

// ── 6. LABYRINTH (22.00 – 28.40 s): "So you search for the edge. And it keeps moving." ──────────────────
function labyrinth(g: Pen, T: number) {
  const t = T - 22.0, cx = 540, cy = 800;
  const fold = smooth(0.8, 3.6, t);
  frame(
    g,
    T,
    {
      bg: ["#080d36", "#010108", cy],
      gain: 1.5,
      glow: [34, 0.92],
      trip: {
        split: 5.5,
        kaleido: { sides: 6, mix: 0.28 * fold, turn: t * 0.05 },
        echo: { n: 2, zoom: 1.13, turn: 0.035, fade: 0.3 },
      },
    },
    (L) => {
      // Infinite warp-speed depth streaks rushing past the viewer.
      for (let i = 0; i < 1400; i++) {
        const a = chance(i, 61) * TAU + t * 0.08;
        const q = (chance(i, 62) + t * (0.28 + 0.2 * chance(i, 63))) % 1;
        const r = Math.exp(lerp(Math.log(14), Math.log(1320), q));
        const c = wheel(0.5 + 0.45 * chance(i, 64) + t * 0.06);
        const w = smooth(0, 0.2, q) * (1 - smooth(0.85, 1, q)) * 1.4;
        for (let k = 0; k < 4; k++) {
          const rk = r * (1 - k * 0.045);
          L.dot(cx + Math.cos(a) * rk, cy + Math.sin(a) * rk * 1.15, c, w * (1 - k * 0.22), 1.2 + 1.5 * q);
        }
      }
      // 38 exponentially expanding nested sacred-geometry portals: every boundary rushes past!
      const GATES = 38, rate = 1.65;
      for (let g0 = 0; g0 < GATES; g0++) {
        const q = (g0 / GATES + (t * rate) / GATES) % 1;
        const r = 12 * Math.exp(q * 4.85);
        const fade = smooth(0.02, 0.22, q) * (1 - smooth(0.82, 1, q));
        if (fade <= 0.01) continue;
        const sides = g0 % 2 === 0 ? 8 : 6;
        const rot = t * (g0 % 2 ? 0.22 : -0.18) + q * 1.6 + g0 * 0.25;
        const c = mix3(wheel(q * 0.9 + t * 0.09 + g0 * 0.04), [1, 0.96, 1], 0.22 * q);
        const pts: P[] = [];
        for (let s = 0; s <= sides; s++) {
          const a = rot + (s / sides) * TAU;
          pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * 1.12]);
        }
        L.along(pts, Math.max(4, 7.5 - 2 * q), c, fade * (1.2 + 1.1 * q), 1.25 + 1.1 * q);
        // Glowing corner jewels + inner star chord on alternating gates.
        for (let s = 0; s < sides; s++) {
          L.dot(pts[s][0], pts[s][1], [1, 0.95, 0.85], fade * 2.8, 2.2 + 1.8 * q);
        }
        if (g0 % 3 === 0) {
          const star: P[] = [];
          for (let s = 0; s <= sides; s++) {
            const a = rot + ((s * 2) / sides) * TAU;
            star.push([cx + Math.cos(a) * r * 0.72, cy + Math.sin(a) * r * 0.72 * 1.12]);
          }
          L.along(star, 9, wheel(q * 0.9 + 0.5 + t * 0.09), fade * 0.75, 1.25);
        }
      }
      // Radiant vanishing horizon pulse in the center.
      for (let k = 0; k < 14; k++) {
        L.along(ring(cx, cy, 4 + k * 5, (4 + k * 5) * 1.12, 0, TAU, 36), 5, [0.75, 0.95, 1], 1.8 * (1 - k / 15), 1.7);
      }
    },
  );
}

// ── 7. MANDALA (28.40 – 34.60 s): "Maybe there is no edge. Only a pattern that holds its shape for a while…"
function mandala(g: Pen, T: number) {
  const t = T - 28.4, cx = 540, cy = 800;
  const breathe = 0.55 + 0.45 * Math.sin(t * 0.95);
  frame(
    g,
    T,
    {
      bg: ["#240736", "#030108", cy],
      gain: 1.65,
      glow: [38, 1.0],
      trip: { split: 4.5, kaleido: { sides: 6, mix: 0.24 * breathe, turn: -t * 0.03 } },
    },
    (L) => {
      // 52,000 jewel-bright points streaming outward along golden spirals through a glowing standing-wave lotus!
      const N = 52000;
      for (let i = 0; i < N; i++) {
        const flow = (chance(i, 71) + t * 0.14) % 1;
        const r = Math.sqrt(flow) * 960;
        const a0 = i * GOLDEN_ANGLE + t * 0.14 - flow * 1.5;
        const wave1 = Math.cos(8 * a0 - t * 0.55) * Math.sin(r * 0.02 - t * 1.2);
        const wave2 = Math.cos(12 * a0 + t * 0.4) * Math.cos(r * 0.014 + t * 0.85);
        const rose = Math.abs(wave1 * 0.6 + wave2 * 0.4);
        const node = smooth(0.12, 0.82, rose);
        const pr = r * (1 + 0.08 * wave1);
        const x = cx + Math.cos(a0) * pr, y = cy + Math.sin(a0) * pr * 1.08;
        if (x < -4 || x > W + 4 || y < -4 || y > H + 4) continue;
        const edgeFade = smooth(0, 0.03, flow) * (1 - smooth(0.82, 1, flow));
        const c = mix3(wheel(0.14 + 0.58 * flow + 0.18 * wave1 + t * 0.06), [1, 0.96, 0.78], node * node * 0.55);
        L.dot(x, y, c, edgeFade * (0.45 + 2.5 * node * node), 1.35 + 1.35 * node);
      }
      // Radiant incandescent standing-wave lotus curves + golden core!
      for (let layer = 0; layer < 6; layer++) {
        const pts: P[] = [], petals = layer % 2 === 0 ? 8 : 12, baseR = 95 + layer * 112;
        for (let k = 0; k <= 260; k++) {
          const a = (k / 260) * TAU;
          const rr = baseR * (0.74 + 0.3 * Math.cos(petals * a + t * (layer % 2 ? -0.45 : 0.4)));
          pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 1.08]);
        }
        L.along(pts, 5.5, mix3(wheel(0.08 + layer * 0.16 + t * 0.05), [1, 0.97, 0.88], 0.5), 2.4 * (1 - layer * 0.11), 2.0, undefined, t * 28 * (layer % 2 ? 1 : -1));
      }
      for (let k = 0; k < 18; k++) {
        const r = 4 + k * 6;
        L.along(ring(cx, cy, r, r * 1.06, 0, TAU, 48 + k * 2), 5.5, mix3([1, 0.96, 0.8], [1, 0.45, 0.85], k / 18), 2.2 * (1 - k / 20), 1.9);
      }
    },
  );
}

// ── 8. OCEAN (34.60 – 40.60 s): "…like a wave that thinks it's separate from the sea." ──────────────────
const SEA_PAL: C3[] = [[0.04, 0.24, 0.65], [0.06, 0.75, 0.98], [0.25, 1, 0.92], [1, 0.97, 0.84]];
function ocean(g: Pen, T: number) {
  const t = T - 34.6, hor = 880, f = 920, camH = 1.65 + 0.2 * Math.sin(t * 0.35);
  // The wave rises dramatically against the starry Milky Way sky, curls with spray, and melts back into the sea!
  const crest = smooth(0.25, 2.1, t) * (1 - smooth(4.0, 5.7, t));
  const sway = 0.025 * Math.sin(t * 0.32);
  const proj = (X: number, Y: number, Z: number): [number, number, number] => {
    const x = X * Math.cos(sway) + Z * Math.sin(sway), z = Z * Math.cos(sway) - X * Math.sin(sway);
    return [540 + (f * x) / z, hor - (f * (Y - camH)) / z, z];
  };
  frame(
    g,
    T,
    {
      bg: ["#06254a", "#01030a", hor],
      gain: 1.52,
      glow: [36, 0.95],
      trip: { split: 3.5 },
    },
    (L) => {
      // Star-filled cosmic sky + luminous diagonal Milky Way arch above the ocean!
      for (let i = 0; i < 1400; i++) {
        const x = chance(i, 80) * W, y = chance(i, 81) * hor * 0.98;
        const tw = 0.55 + 0.45 * Math.sin(t * (1 + chance(i, 82) * 2) + i);
        L.dot(x, y, chance(i, 83) > 0.72 ? [1, 0.9, 0.68] : [0.64, 0.85, 1], 1.4 * tw * (0.45 + 0.55 * (1 - y / hor)), 1.0 + 1.5 * chance(i, 84) ** 2);
      }
      for (let i = 0; i < 9500; i++) {
        const u = chance(i, 85), spread = gauss(rng(i + 901)) * (95 + 75 * Math.sin(u * Math.PI));
        const bx = lerp(-80, W + 80, u), by = lerp(740, 120, u) - 130 * Math.sin(u * Math.PI);
        const x = bx + spread * 0.7, y = by + spread;
        if (y < -4 || y > hor) continue;
        const band = Math.exp(-(spread * spread) / 14000);
        const c = mix3(wheel(0.58 + 0.28 * u + 0.1 * chance(i, 86)), [1, 0.94, 0.78], band * 0.55);
        L.dot(x, y, c, (0.4 + 1.2 * band) * (0.65 + 0.35 * Math.sin(t + i)), 1.15 + 1.35 * band);
      }
      // Glowing lunar horizon halo.
      for (let k = 0; k < 22; k++) {
        const r = 12 + k * 14;
        L.along(ring(540, hor - 160, r, r, 0, TAU, 96), 7, mix3([1, 0.96, 0.84], [0.3, 0.85, 1], k / 22), 1.35 * (1 - k / 24), 1.7);
      }
      // 3D bioluminescent ocean with sculptural curling wave silhouetted cleanly against the sky!
      const Z0 = 6.2;
      for (let j = 0; j < 190; j++) {
        const sy = hor + 2 + 6.4 * j + 0.0001 * j * j * j, z0 = (f * camH) / (sy - hor), half = (760 * z0) / f, nx = 165;
        for (let q = 0; q < nx; q++) {
          const X0 = (((q + 0.5 * (j % 2)) / nx) * 2 - 1) * half;
          const hump = Math.exp(-((X0 / 2.2) ** 2 + ((z0 - Z0) / 2.2) ** 2));
          const env = 0.12 + 1.55 * hump * crest;
          const phase = 1.85 * z0 - 1.9 * t + 0.4 * X0 + 4.2 * noise(X0 * 0.22, z0 * 0.16);
          const Y = 0.2 * Math.sin(phase * 0.65 + X0) * (0.4 + 0.6 * Math.min(1, z0 / 14)) + 0.45 * env * Math.sin(phase) + 2.85 * crest * hump ** 1.15;
          const curl = crest * hump * smooth(1.2, 2.7, Y);
          const X = X0 + 0.2 * env * Math.cos(phase) + 0.35 * curl * Math.sin(X0 * 1.4);
          const Z = z0 + 0.36 * env * Math.cos(phase) - 0.65 * curl;
          const [x0, y0, z] = proj(X, Y, Z);
          const x = x0 + (chance(j * 400 + q, 90) - 0.5) * 8, y = y0 + (chance(j * 400 + q, 91) - 0.5) * 6;
          if (z <= 0.5 || y > H + 20 || x < -10 || x > W + 10) continue;
          const top = clamp01(Y / 2.0 + 0.28);
          const c = mix3(blend(SEA_PAL, top), [0.75, 0.35, 1], 0.18 * (1 - top) * Math.abs(Math.sin(X0 * 0.5 + t * 0.4)));
          const glow = 0.38 + 1.25 * top ** 1.6 + 1.65 * curl;
          L.dot(x, y, c, glow * 0.78 * (0.55 + 0.45 * Math.min(1, 7 / z0)), 1.25 + 1.5 * Math.min(1, 3 / z0));
        }
      }
      // Sparkling bioluminescent sea spray flinging off the curling crest into the Milky Way!
      if (crest > 0.05) {
        for (let i = 0; i < 2400; i++) {
          const u = (chance(i, 92) + t * 0.45) % 1;
          const sx = (chance(i, 93) - 0.5) * 3.6, sy = 2.25 * crest + 1.4 * u - 1.6 * u * u + (chance(i, 94) - 0.5) * 0.6;
          const sz = Z0 - 0.5 - 1.1 * u + (chance(i, 95) - 0.5) * 1.2;
          const [x, y, z] = proj(sx + 0.7 * u * (chance(i, 96) - 0.5), sy, sz);
          if (z <= 0.5 || x < -4 || x > W + 4 || y < -4 || y > H + 4) continue;
          L.dot(x, y, mix3([0.35, 1, 0.98], [1, 0.96, 0.85], 1 - u), crest * (1 - u) * 2.1, 1.3 + 1.5 * (1 - u));
        }
      }
    },
  );
}

// ── 9. AURORA (40.60 – 45.80 s): "Close your eyes. Try to find where you stop." — Infinite Aurora Cathedral
const AURORA_PAL: C3[] = [[0.08, 1, 0.62], [0.1, 0.86, 1], [0.62, 0.26, 1], [1, 0.28, 0.78], [1, 0.88, 0.52]];
function aurora(g: Pen, T: number) {
  const t = T - 40.6, cx = 540, cy = 780;
  frame(
    g,
    T,
    {
      bg: ["#081834", "#010207", cy],
      gain: 1.55,
      glow: [40, 0.98],
      trip: { split: 3.2 },
    },
    (L) => {
      // Infinite crisp 3D starfield drifting slowly outward.
      for (let i = 0; i < 3200; i++) {
        const z = 0.5 + ((chance(i, 101) * 12 - t * 0.32 + 120) % 12);
        const x = cx + ((chance(i, 102) - 0.5) * 4600) / z, y = cy + ((chance(i, 103) - 0.5) * 6800) / z;
        if (x < -4 || x > W + 4 || y < -4 || y > H + 4) continue;
        const tw = 0.55 + 0.45 * Math.sin(t * 1.8 + i * 2.1);
        L.dot(x, y, chance(i, 104) > 0.7 ? [1, 0.92, 0.72] : [0.72, 0.88, 1], (1 - z / 13) * 1.45 * tw, 1.0 + 1.7 / z);
      }
      // 7 luminous, vibrant vertical aurora curtains sweeping across the sky!
      for (let b = 0; b < 7; b++) {
        const baseY = 300 + b * 205;
        const cols = 175, rows = 42;
        for (let i = 0; i < cols; i++) {
          const u = i / (cols - 1), x0 = -60 + u * (W + 120);
          const wave = Math.sin(u * 4.5 + t * (0.42 + b * 0.06) + b * 1.7) * 135 + noise(u * 3 + t * 0.14, b * 2.3) * 165;
          const fold = 0.35 + 0.65 * Math.abs(Math.cos(u * 6.5 - t * 0.55 + b * 1.3));
          const ray = 0.55 + 0.45 * Math.sin(i * 0.55 + t * 2.2 + b) ** 2;
          const tall = 270 + 210 * fold;
          for (let j = 0; j < rows; j++) {
            const v = j / (rows - 1);
            const x = x0 + Math.sin(v * 3 + t * 0.8 + i * 0.1) * 10 + (chance(i * 40 + j, b + 10) - 0.5) * 7;
            const y = baseY + wave - v * tall + (chance(i * 40 + j, b + 20) - 0.5) * 7;
            if (x < -4 || x > W + 4 || y < -4 || y > H + 4) continue;
            const env = smooth(0, 0.12, v) * (1 - smooth(0.28, 1, v)) * fold * ray;
            const c = blend(AURORA_PAL, clamp01(0.05 + v * 0.78 + 0.22 * Math.sin(u * 3.2 + b * 1.1 + t * 0.25)));
            L.dot(x, y, c, env * 1.55, 1.45 + 0.95 * (1 - v));
          }
        }
      }
      // Gossamer golden-silver expanding ripples dissolving into boundless infinity.
      for (let k = 0; k < 10; k++) {
        const r = ((k * 110 + t * 90) % 1100) + 40;
        const fade = smooth(40, 180, r) * (1 - smooth(520, 1100, r));
        if (fade <= 0.01) continue;
        const pts: P[] = [];
        for (let s = 0; s <= 120; s++) {
          const a = (s / 120) * TAU, dr = r + 14 * Math.sin(a * 5 + t * 0.6 + k);
          pts.push([cx + Math.cos(a) * dr, cy + Math.sin(a) * dr * 1.15]);
        }
        L.along(pts, 10, [1, 0.95, 0.85], fade * 1.25, 1.55);
      }
    },
  );
}

// ── 10. COSMOS (45.80 – 48.95 s): 3D Cosmic Web of Spinning Galaxies & Synaptic Filaments ───────────────
function miniGalaxy(L: Light, T: number, x: number, y: number, r: number, id: number, w: number, hue0: number) {
  if (r < 2) return L.dot(x, y, wheel(hue0), w, 1.5);
  const n = Math.floor(Math.min(2800, 75 + r * r * 0.15)), turn = T * (0.4 + 0.35 * chance(id, 3)) + id;
  const arms = 2 + Math.floor(chance(id, 4) * 3), twist = 3 + 4.5 * chance(id, 5);
  const tilt = chance(id, 6) * Math.PI, flat = 0.3 + 0.55 * chance(id, 7), ct = Math.cos(tilt), st = Math.sin(tilt);
  const size = Math.min(2.8, 1.15 + r / 200);
  for (let i = 0; i < n; i++) {
    const g0 = chance(i, 61) ** 0.62;
    const arm = ((i % arms) / arms) * TAU + g0 * twist + turn + (chance(i, 62) - 0.5) * (0.65 + 1.3 * g0);
    const gx = Math.cos(arm) * g0 * r, gy = Math.sin(arm) * g0 * r * flat;
    const px = x + gx * ct - gy * st, py = y + gy * ct + gx * st;
    if (px < -4 || py < -4 || px > W + 4 || py > H + 4) continue;
    const c = mix3([1, 0.97, 0.88], wheel(hue0 + 0.28 * g0), smooth(0.05, 0.5, g0));
    L.dot(px, py, c, w * 1.8 * (1.12 - g0), size);
  }
}

function cosmos(g: Pen, T: number) {
  const t = T - 45.8, cx = 540, cy = 780, gone = t * 1.75;
  const fold = smooth(0.4, 2.5, t);
  frame(
    g,
    T,
    {
      bg: ["#160732", "#010106", cy],
      gain: 1.55,
      glow: [36, 0.95],
      trip: { split: 5, kaleido: { sides: 3, mix: 0.16 * fold, turn: t * 0.04 } },
    },
    (L) => {
      // Deep space stars flying past.
      for (let i = 0; i < 2400; i++) {
        const z = 1 + ((chance(i, 111) * 20 - gone * 0.9 + 200) % 20);
        const x = cx + ((chance(i, 112) - 0.5) * 7600) / z, y = cy + ((chance(i, 113) - 0.5) * 11000) / z;
        if (x < -4 || x > W + 4 || y < -4 || y > H + 4) continue;
        L.dot(x, y, wheel(chance(i, 114)), (1.05 - z / 24), 1.0 + 2 / z);
      }
      // 62 spinning spiral galaxies filling the vertical frame with depth + glowing cosmic-web synaptic filaments!
      const nodes: { x: number; y: number; z: number; r: number; w: number; id: number; h: number }[] = [];
      const COUNT = 62, DEEP = 12;
      for (let i = 0; i < COUNT; i++) {
        const z = 0.55 + ((((i + chance(i, 121)) / COUNT) * DEEP - gone + 240) % DEEP);
        const a = chance(i, 122) * TAU + t * 0.06, far = 240 + 1850 * chance(i, 123);
        const x = cx + (Math.cos(a) * far) / z, y = cy + (Math.sin(a) * far * 1.45) / z, r = (195 + 175 * chance(i, 124)) / z;
        const w = smooth(0.55, 1.2, z) * (1 - smooth(DEEP - 2.6, DEEP, z));
        if (w <= 0.02 || x < -r || y < -r || x > W + r || y > H + r) continue;
        nodes.push({ x, y, z, r, w, id: i, h: chance(i, 125) });
      }
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j], dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist > 560 || Math.abs(a.z - b.z) > 4.0) continue;
          const str = (1 - dist / 560) * Math.min(a.w, b.w);
          const mx = (a.x + b.x) / 2 + Math.sin(t + i + j) * 34, my = (a.y + b.y) / 2 + Math.cos(t + i - j) * 34;
          const pts: P[] = [];
          for (let s = 0; s <= 22; s++) {
            const u = s / 22, m = 1 - u;
            pts.push([m * m * a.x + 2 * m * u * mx + u * u * b.x, m * m * a.y + 2 * m * u * my + u * u * b.y]);
          }
          L.along(pts, 8, mix3(wheel(a.h), [1, 0.92, 0.7], 0.48), str * 1.55, 1.55, undefined, t * 48);
        }
      }
      for (const nd of nodes) miniGalaxy(L, T, nd.x, nd.y, nd.r, nd.id, nd.w, nd.h);
    },
  );
}

// ── 11. ECLIPSE (48.95 – 52.92 s): "And who's the one still looking?" — Celestial Eclipse & Galaxy Witness
function eclipse(g: Pen, T: number) {
  const t = T - 48.95, cx = 540, cy = 780;
  const R = 205 + 14 * Math.sin(t * 0.9);
  frame(
    g,
    T,
    {
      bg: ["#19082c", "#020106", cy],
      gain: 1.55,
      glow: [42, 1.0],
      trip: { split: 4.5, echo: { n: 2, zoom: 1.08, turn: 0.02, fade: 0.25 } },
    },
    (L) => {
      // Crisp cosmic starfield.
      for (let i = 0; i < 1800; i++) {
        const x = chance(i, 131) * W, y = chance(i, 132) * H;
        if (Math.hypot(x - cx, y - cy) < R * 0.96) continue;
        const tw = 0.55 + 0.45 * Math.sin(t * 2 + i * 1.9);
        L.dot(x, y, chance(i, 133) > 0.72 ? [1, 0.88, 0.65] : [0.65, 0.8, 1], 0.9 * tw, 1 + 1.4 * chance(i, 134) ** 2);
      }
      // Blazing solar corona plasma streamers fanning outward in glowing rays!
      const RAYS = 520;
      for (let i = 0; i < RAYS; i++) {
        const a0 = (i / RAYS) * TAU + 0.015 * (chance(i, 135) - 0.5);
        const reach = 240 + 540 * (0.35 + 0.65 * Math.abs(Math.sin(a0 * 3 + t * 0.35))) * (0.55 + 0.45 * chance(i, 136));
        const steps = 42;
        for (let s = 0; s < steps; s++) {
          const u = s / (steps - 1);
          const swirl = 0.22 * u * Math.sin(a0 * 5 - t * 0.8 + noise(Math.cos(a0) * 3, Math.sin(a0) * 3 + u * 2) * 3);
          const r = R + u * reach;
          const x = cx + Math.cos(a0 + swirl) * r, y = cy + Math.sin(a0 + swirl) * r * 1.04;
          if (x < -4 || x > W + 4 || y < -4 || y > H + 4) continue;
          const pulse = 0.72 + 0.28 * Math.sin(u * 10 - t * 3.5 + i);
          const c = u < 0.22
            ? mix3([1, 0.98, 0.9], [1, 0.72, 0.28], u / 0.22)
            : blend([[1, 0.72, 0.28], [1, 0.28, 0.52], [0.55, 0.25, 1], [0.15, 0.82, 1]], (u - 0.22) / 0.78);
          L.dot(x, y, c, (1 - u) ** 1.35 * 1.55 * pulse, 1.3 + 1.4 * (1 - u));
        }
      }
      // Diamond-ring eclipse rim blazing around the dark disc.
      for (let k = 0; k < 5; k++) {
        const rr = R + k * 4;
        L.along(ring(cx, cy, rr, rr * 1.04, 0, TAU, 220), 4.5, mix3([1, 0.98, 0.92], [1, 0.75, 0.35], k / 5), 2.3 * (1 - k * 0.16), 1.9);
      }
      // Blazing diamond flare at 11 o'clock on the eclipse rim!
      const da = -2.25 + 0.08 * t, dx = cx + Math.cos(da) * R, dy = cy + Math.sin(da) * R * 1.04;
      for (let k = 0; k < 18; k++) {
        L.along(ring(dx, dy, 2 + k * 4, 2 + k * 4, 0, TAU, 32), 4, [1, 0.96, 0.86], 2.2 * (1 - k / 20), 1.9);
      }
      // Inside the velvet-black eclipse disc: a luminous spinning spiral galaxy (the witness looking back!).
      for (let i = 0; i < 3200; i++) {
        const g0 = chance(i, 137) ** 0.62, arm = ((i % 4) / 4) * TAU + g0 * 5.6 + t * 0.85 + (chance(i, 138) - 0.5) * (0.45 + 1.1 * g0);
        const r = g0 * R * 0.84;
        const c = mix3([1, 0.95, 0.78], wheel(0.54 + 0.34 * g0 + t * 0.03), smooth(0.08, 0.65, g0));
        L.dot(cx + Math.cos(arm) * r, cy + Math.sin(arm) * r, c, 1.65 * (1.08 - g0), 1.2 + 1.5 * (1 - g0));
      }
    },
  );
}

// ── The film: 11 worlds + 11 full burst transitions (looping cleanly back to frame 0) ─────────────────────
type Shot = { from: number; paint: (g: Pen, T: number) => void; blast?: Blast };
const exploding = (name: string, paint: Shot["paint"]): Shot => {
  const blast = BLASTS.find((b) => b.name === name)!;
  return { from: blast.at, paint, blast };
};

const SHOTS: Shot[] = [
  { from: -9, paint: aperture },
  exploding("cells", cells),
  exploding("canopy", canopy),
  exploding("veins", veins),
  exploding("supernova", supernova),
  exploding("labyrinth", labyrinth),
  exploding("mandala", mandala),
  exploding("ocean", ocean),
  exploding("aurora", aurora),
  exploding("cosmos", cosmos),
  exploding("eclipse", eclipse),
  // Seamless loop burst: lands directly on frame 0 of aperture!
  exploding("again", (g, T) => aperture(g, T - SECONDS)),
];

let spare: HTMLCanvasElement[] | undefined;
const points = new Map<number, [Float32Array, Float32Array]>();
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
  if (points.size > 2) points.clear();
  points.set(i, [a, b]);
  return [a, b];
}

/** The film's picture at T seconds. */
export function picture(g: Pen, T: number) {
  const i = Math.max(0, SHOTS.findLastIndex((s) => T >= s.from)), s = SHOTS[i];
  const k = s.blast ? (T - s.from) / FLIGHT : 1;
  if (k >= 1 || i === 0 || !s.blast) return s.paint(g, T);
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
  const { x, y, power, core } = s.blast, [from, to] = flightOf(i), f = force(k);
  frame(
    g,
    T,
    {
      bg: ["#0c0514", "#020104", y],
      gain: 1.55,
      glow: [34, 0.92],
      trip: { split: 4 + 16 * f, echo: { n: 3, zoom: 1 + 0.1 * f, turn: 0.03 * f, fade: 0.42 * f } },
    },
    (L) => explode(L, k, from, to, [x, y], power, core),
  );
  const was = 1 - smooth(0, 0.09, k), is = smooth(0.7, 1, k);
  if (was > 0) {
    SHOTS[i - 1].paint(a.getContext("2d")!, T);
    lay(a, 1 + 0.6 * k, was, y);
  }
  if (is > 0) {
    s.paint(b.getContext("2d")!, T);
    lay(b, 1, is);
  }
}

/** Convenience timing helper exported for contact stills. */
export const SCENE_MIDPOINTS = [
  0.75, // aperture
  4.6,  // cells
  11.0, // canopy
  16.4, // veins
  20.2, // supernova
  25.4, // labyrinth
  31.6, // mandala
  37.6, // ocean
  43.4, // aurora
  47.7, // cosmos
  51.2, // eclipse
  at("a1", 0.5), // double-check opening with caption
];
