// PureCoffee page art: the profile picture (a galaxy stirred into a cup of black coffee, seen from above) and the cover
// (the same cup, its steam rising as a stream of light that carries the films). Points of light that add up, as in the
// looks kit (src/kit/looks/glow.ts), but at any canvas size.
import { colorAt, perlin, type Stops } from "../../src/kit/looks/glow";
import { rng } from "../../src/kit/looks/core";

type Pen = CanvasRenderingContext2D;
const TAU = Math.PI * 2;

/** Crema in the middle, caramel, then rose and violet at the rim: a galaxy that is still coffee. */
export const CREMA: Stops = [
  [0, [1, 0.95, 0.84]],
  [0.18, [1, 0.8, 0.52]],
  [0.45, [0.96, 0.55, 0.3]],
  [0.72, [0.85, 0.34, 0.5]],
  [1, [0.42, 0.36, 0.95]],
];

/** Light piled into one buffer, then laid over the canvas (bright piles keep their colour; only the hottest go white). */
class Glow {
  acc: Float32Array;
  constructor(public w: number, public h: number) {
    this.acc = new Float32Array(w * h * 3);
  }
  dot(x: number, y: number, c: ArrayLike<number>, wgt: number, size = 1.4) {
    const r = Math.ceil(size * 1.2), x0 = Math.round(x), y0 = Math.round(y), { w, h } = this;
    if (x0 < -r || y0 < -r || x0 >= w + r || y0 >= h + r || wgt <= 0) return;
    const k = 1 / (size * size * 0.55);
    for (let j = -r; j <= r; j++)
      for (let i = -r; i <= r; i++) {
        const xi = x0 + i, yj = y0 + j;
        if (xi < 0 || yj < 0 || xi >= w || yj >= h) continue;
        const f = wgt * Math.exp(-((xi - x) ** 2 + (yj - y) ** 2) * k), o = (yj * w + xi) * 3;
        this.acc[o] += c[0] * f;
        this.acc[o + 1] += c[1] * f;
        this.acc[o + 2] += c[2] * f;
      }
  }
  draw(g: Pen, gain = 1.3) {
    const { w, h } = this, img = g.getImageData(0, 0, w, h), d = img.data;
    for (let p = 0; p < w * h; p++) {
      const o = p * 3, q = p * 4, r = this.acc[o], gg = this.acc[o + 1], b = this.acc[o + 2], m = Math.max(r, gg, b);
      if (m <= 0) continue;
      const cover = 1 - Math.exp(-m * gain), k = cover / m, under = 1 - 0.85 * cover;
      const white = 255 * Math.min(1, Math.max(0, (m * gain - 3) / 9)) * 0.45;
      d[q] = Math.min(255, d[q] * under + 255 * r * k + white);
      d[q + 1] = Math.min(255, d[q + 1] * under + 255 * gg * k + white);
      d[q + 2] = Math.min(255, d[q + 2] * under + 255 * b * k + white);
    }
    g.putImageData(img, 0, 0);
  }
}

function bloom(g: Pen, radius: number, amount: number, only?: (sg: Pen) => void) {
  const { width: w, height: h } = g.canvas, s = document.createElement("canvas");
  s.width = w / 2;
  s.height = h / 2;
  const sg = s.getContext("2d")!;
  if (only) {
    sg.scale(0.5, 0.5);
    sg.beginPath();
    only(sg);
    sg.clip();
    sg.setTransform(1, 0, 0, 1, 0, 0);
  }
  sg.filter = `blur(${radius / 2}px)`;
  sg.drawImage(g.canvas, 0, 0, w / 2, h / 2);
  g.save();
  g.globalCompositeOperation = "lighter";
  g.globalAlpha = amount;
  g.drawImage(s, 0, 0, w, h);
  g.restore();
}

function grain(g: Pen, seed: number, amount: number) {
  const { width: w, height: h } = g.canvas, img = g.getImageData(0, 0, w, h), d = img.data, r = rng(seed);
  for (let i = 0; i < d.length; i += 4) {
    const n = (r() - 0.5) * amount;
    d[i] += n;
    d[i + 1] += n;
    d[i + 2] += n;
  }
  g.putImageData(img, 0, 0);
}

/** A two-armed spiral of light in a disc of radius R at (cx, cy), squashed to `tilt` (1 = seen from straight above). */
function galaxy(L: Glow, cx: number, cy: number, R: number, tilt: number, seed: number, n: number, spin = 0.4) {
  const r = rng(seed), sz = R / 370;
  const put = (rad: number, a: number, c: ArrayLike<number>, w: number, s: number) =>
    L.dot(cx + Math.cos(a + spin) * rad, cy + Math.sin(a + spin) * rad * tilt, c, w, s * Math.max(0.7, sz));
  // The core: crema, dense and warm.
  for (let i = 0; i < n * 0.16; i++) {
    const rad = R * 0.2 * Math.sqrt(-Math.log(1 - r() * 0.999)) * 0.5;
    put(rad, r() * TAU, colorAt(CREMA, Math.min(1, rad / R) * 0.8), 0.22, 1.3);
  }
  // Two arms wound like cream being stirred: a bright spine, a wide soft body, and wisps trailing off each.
  const gauss = () => r() + r() + r() + r() - 2;
  for (let i = 0; i < n * 0.66; i++) {
    const arm = i % 2, f = Math.pow(r(), 0.7), rad = R * (0.05 + 0.95 * f), kind = r();
    const a = arm * Math.PI + Math.log(rad / (R * 0.05)) / 0.38;
    const sd = kind < 0.18 ? 0.045 : kind < 0.8 ? 0.15 + 0.22 * f : 0.34 + 0.4 * f;
    const da = sd * gauss(), dr = rad * (1 + 0.18 * sd * gauss());
    const wgt = (kind < 0.18 ? 0.5 : kind < 0.8 ? 0.34 : 0.18) * (1.15 - f * 0.55);
    put(dr, a + da, colorAt(CREMA, Math.min(1, 0.06 + 0.94 * f + 0.15 * Math.abs(da))), wgt, 1.1 + r() * 0.9);
  }
  // A haze of faint stars over the whole surface.
  for (let i = 0; i < n * 0.18; i++) {
    const rad = R * Math.sqrt(r());
    put(rad, r() * TAU, colorAt(CREMA, 0.2 + 0.8 * (rad / R)), 0.18 + r() * 0.25, 0.9 + r() * 0.9);
  }
  // A few bright stars.
  for (let i = 0; i < 26; i++) {
    const rad = R * (0.2 + 0.75 * r());
    put(rad, r() * TAU, [1, 0.95, 0.9], 1.4, 1.6 + r());
  }
}

function ceramic(g: Pen, x0: number, y0: number, x1: number, y1: number) {
  const c = g.createLinearGradient(x0, y0, x1, y1);
  c.addColorStop(0, "#f4ebdc");
  c.addColorStop(0.45, "#d9cab5");
  c.addColorStop(1, "#6f5f52");
  return c;
}

// ---------------------------------------------------------------- profile: the cup from above
export function paintProfile(g: Pen) {
  const S = g.canvas.width, k = S / 1080, c = S / 2, cx = c - 18 * k, cy = c + 14 * k;
  const bg = g.createRadialGradient(c, c, 40 * k, c, c, 760 * k);
  bg.addColorStop(0, "#2a1a10");
  bg.addColorStop(1, "#080403");
  g.fillStyle = bg;
  g.fillRect(0, 0, S, S);

  const outer = 405 * k, lip = 370 * k, R = 352 * k, ha = -0.62;
  // Shadow on the table.
  g.save();
  g.filter = `blur(${36 * k}px)`;
  g.fillStyle = "rgba(0,0,0,0.75)";
  g.beginPath();
  g.arc(cx + 30 * k, cy + 38 * k, outer + 8 * k, 0, TAU);
  g.fill();
  g.restore();
  // The handle, out to the upper right.
  g.save();
  g.translate(cx, cy);
  g.rotate(ha);
  g.fillStyle = "rgba(0,0,0,0.5)";
  g.filter = `blur(${14 * k}px)`;
  g.beginPath();
  g.roundRect(outer - 40 * k, -32 * k + 20 * k, 150 * k, 64 * k, 32 * k);
  g.fill();
  g.filter = "none";
  g.fillStyle = ceramic(g, 0, -40 * k, 0, 40 * k);
  g.beginPath();
  g.roundRect(outer - 40 * k, -34 * k, 146 * k, 68 * k, 34 * k);
  g.fill();
  g.restore();
  // Rim.
  g.fillStyle = ceramic(g, cx - outer, cy - outer, cx + outer, cy + outer);
  g.beginPath();
  g.arc(cx, cy, outer, 0, TAU);
  g.fill();
  const inner = g.createLinearGradient(cx + lip, cy + lip, cx - lip, cy - lip);
  inner.addColorStop(0, "#efe4d2");
  inner.addColorStop(1, "#8e7d6b");
  g.fillStyle = inner;
  g.beginPath();
  g.arc(cx, cy, lip, 0, TAU);
  g.fill();
  // A gleam along the top-left of the rim.
  g.strokeStyle = "rgba(255,255,255,0.55)";
  g.lineWidth = 7 * k;
  g.lineCap = "round";
  g.beginPath();
  g.arc(cx, cy, outer - 14 * k, Math.PI * 1.05, Math.PI * 1.45);
  g.stroke();

  // The coffee.
  const cof = g.createRadialGradient(cx, cy, 0, cx, cy, R);
  cof.addColorStop(0, "#1e0f07");
  cof.addColorStop(0.85, "#120804");
  cof.addColorStop(1, "#3a200e");
  g.fillStyle = cof;
  g.beginPath();
  g.arc(cx, cy, R, 0, TAU);
  g.fill();

  const L = new Glow(S, S), r = rng(9);
  galaxy(L, cx, cy, R * 0.95, 1, 4, 90000 * k * k, 0.4);
  // Crema where the coffee meets the cup.
  for (let i = 0; i < 9000 * k; i++) {
    const a = r() * TAU, rad = R - Math.abs(r() + r() - 1) * 26 * k;
    L.dot(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, colorAt(CREMA, 0.2 + r() * 0.25), 0.12, 1.4 * k + 0.4);
  }
  g.save();
  g.beginPath();
  g.arc(cx, cy, R, 0, TAU);
  g.clip();
  L.draw(g, 1.25);
  // The window's reflection, soft, top left.
  const ref = g.createRadialGradient(cx - R * 0.45, cy - R * 0.5, 0, cx - R * 0.45, cy - R * 0.5, R * 0.45);
  ref.addColorStop(0, "rgba(255,240,220,0.10)");
  ref.addColorStop(1, "rgba(255,240,220,0)");
  g.fillStyle = ref;
  g.fillRect(0, 0, S, S);
  // The lip's shadow on the coffee.
  const lipShade = g.createRadialGradient(cx, cy, R * 0.86, cx, cy, R);
  lipShade.addColorStop(0, "rgba(0,0,0,0)");
  lipShade.addColorStop(1, "rgba(0,0,0,0.45)");
  g.fillStyle = lipShade;
  g.fillRect(0, 0, S, S);
  g.restore();
  bloom(g, 30 * k, 0.7, (sg) => sg.arc(cx, cy, R, 0, TAU));
  grain(g, 3, 8);
}

// ---------------------------------------------------------------- cover: the cup side on, steam becoming light
export type CoverPlan = { cup: [number, number]; scale: number; steamTo: [number, number] };

export function paintCover(g: Pen, plan: CoverPlan) {
  const { width: w, height: h } = g.canvas, [cx, cy] = plan.cup, s = plan.scale;
  const bg = g.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#160c07");
  bg.addColorStop(0.55, "#0d0710");
  bg.addColorStop(1, "#0a0a1e");
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  const warm = g.createRadialGradient(cx, cy, 10, cx, cy, 620 * s);
  warm.addColorStop(0, "rgba(150,80,30,0.35)");
  warm.addColorStop(1, "rgba(150,80,30,0)");
  g.fillStyle = warm;
  g.fillRect(0, 0, w, h);

  const L = new Glow(w, h), r = rng(21), n = perlin(5), n2 = perlin(8);
  // Far stars, thicker towards the films.
  for (let i = 0; i < 2600; i++) {
    const x = r() * w, y = r() * h;
    if (r() < 0.35 + 0.6 * (x / w)) L.dot(x, y, colorAt(CREMA, 0.4 + r() * 0.6), 0.15 + r() * 0.5, 0.8 + r() * 1.1);
  }

  // Steam: threads leave the surface, curl, and are drawn towards the films in a widening river.
  const top = cy - 70 * s, [tx, ty] = plan.steamTo;
  for (let i = 0; i < 1300; i++) {
    let x = cx + (r() - 0.5) * 200 * s, y = top + (r() - 0.5) * 30 * s;
    const lane = (r() - 0.5) * 2, steps = 260 + Math.floor(r() * 500), every = 5 + Math.floor(r() * 3);
    for (let k = 0; k < steps; k++) {
      const f = k / steps;
      // Up first, then bending towards the films; the curl noise makes it smoke.
      const toX = tx - x, toY = ty + lane * 160 * s * f - y, d = Math.hypot(toX, toY) + 1;
      const pull = Math.min(1, k / 120);
      const nx = n(x / 160 + 3, y / 160) + 0.5 * n2(x / 60, y / 60), ny = n(x / 160, y / 160 + 7) + 0.5 * n2(x / 60 + 4, y / 60);
      let vx = (toX / d) * pull + nx * 0.9, vy = -1 * (1 - pull) + (toY / d) * pull + ny * 0.9;
      const v = Math.hypot(vx, vy) || 1;
      x += (vx / v) * 1.6;
      y += (vy / v) * 1.6;
      if (k % every === 0) {
        const fade = Math.min(1, k / 40) * (1 - f) ** 0.8;
        L.dot(x, y, colorAt(CREMA, 0.1 + f * 0.85), 0.14 * fade, 1.1 + f * 0.9);
      }
      if (x > w + 20 || y < -20) break;
    }
  }
  L.draw(g, 1.2);
  bloom(g, 34, 0.55);
  cup(g, cx, cy, s);
  grain(g, 4, 7);
}

/** A cup on a saucer, three-quarter view from above, with a galaxy in the coffee. */
function cup(g: Pen, cx: number, cy: number, s: number) {
  const rx = 150 * s, ry = 46 * s, bodyH = 175 * s, brx = 100 * s, top = cy - 70 * s, bot = top + bodyH;
  // Saucer and its shadow.
  g.save();
  g.filter = `blur(${18 * s}px)`;
  g.fillStyle = "rgba(0,0,0,0.6)";
  g.beginPath();
  g.ellipse(cx + 20 * s, bot + 30 * s, 270 * s, 62 * s, 0, 0, TAU);
  g.fill();
  g.restore();
  g.fillStyle = ceramic(g, cx - 260 * s, bot - 40 * s, cx + 260 * s, bot + 60 * s);
  g.beginPath();
  g.ellipse(cx, bot + 12 * s, 255 * s, 66 * s, 0, 0, TAU);
  g.fill();
  g.fillStyle = "rgba(60,40,25,0.25)";
  g.beginPath();
  g.ellipse(cx, bot + 6 * s, 160 * s, 40 * s, 0, 0, TAU);
  g.fill();
  // Handle, on the right.
  g.strokeStyle = ceramic(g, cx + rx, top, cx + rx + 80 * s, bot);
  g.lineWidth = 26 * s;
  g.beginPath();
  g.ellipse(cx + rx - 4 * s, top + 70 * s, 62 * s, 50 * s, 0.15, -1.5, 1.6);
  g.stroke();
  // Body: shaded like a cylinder.
  const body = g.createLinearGradient(cx - rx, 0, cx + rx, 0);
  body.addColorStop(0, "#7d6e61");
  body.addColorStop(0.28, "#f6efe3");
  body.addColorStop(0.45, "#fffaf2");
  body.addColorStop(1, "#8a7a6b");
  g.fillStyle = body;
  g.beginPath();
  g.ellipse(cx, top, rx, ry, 0, Math.PI, 0, true);
  g.bezierCurveTo(cx + rx, top + bodyH * 0.6, cx + brx + 10 * s, bot, cx + brx * 0.6, bot + 8 * s);
  g.lineTo(cx - brx * 0.6, bot + 8 * s);
  g.bezierCurveTo(cx - brx - 10 * s, bot, cx - rx, top + bodyH * 0.6, cx - rx, top);
  g.fill();
  // Rim, then the coffee with its own small galaxy.
  g.fillStyle = "#efe5d6";
  g.beginPath();
  g.ellipse(cx, top, rx, ry, 0, 0, TAU);
  g.fill();
  const cr = rx - 12 * s, cry = ry - 6 * s;
  g.fillStyle = "#140904";
  g.beginPath();
  g.ellipse(cx, top + 3 * s, cr, cry, 0, 0, TAU);
  g.fill();
  const { width: w, height: h } = g.canvas, L = new Glow(w, h);
  galaxy(L, cx, top + 3 * s, cr * 0.95, cry / cr, 12, 16000, 1.1);
  g.save();
  g.beginPath();
  g.ellipse(cx, top + 3 * s, cr, cry, 0, 0, TAU);
  g.clip();
  L.draw(g, 1.3);
  g.restore();
  bloom(g, 20 * s, 0.6, (sg) => sg.ellipse(cx, top + 3 * s, cr, cry, 0, 0, TAU));
}
