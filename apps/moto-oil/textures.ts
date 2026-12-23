// Procedural metallic surface textures (cast aluminum, brushed/honed steel, dark bead-blast alloy, pleated filter paper)
// and a dark high-contrast engineering studio environment map for crisp metallic reflections.
import { CanvasTexture, EquirectangularReflectionMapping, LinearMipmapLinearFilter, RepeatWrapping, SRGBColorSpace } from "three";

const SIZE = 512;

function hash(x: number, y: number, seed: number) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(seed | 0, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const smooth = (t: number) => t * t * (3 - 2 * t);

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
  for (let o = 0; o < oct; o++) {
    s += a * vnoise(u, v, px << o, py << o, seed + o * 17);
    n += a;
    a *= 0.5;
  }
  return s / n;
}

type Px = (u: number, v: number, x: number, y: number) => [number, number];

function make(fn: Px) {
  const c = document.createElement("canvas"), b = document.createElement("canvas");
  c.width = c.height = b.width = b.height = SIZE;
  const cx = c.getContext("2d")!, bx = b.getContext("2d")!;
  const ci = cx.createImageData(SIZE, SIZE), bi = bx.createImageData(SIZE, SIZE);
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const [val, h] = fn(x / SIZE, y / SIZE, x, y);
      const i = (y * SIZE + x) * 4;
      const cv = Math.max(0, Math.min(255, val * 255));
      const bv = Math.max(0, Math.min(255, h * 255));
      ci.data[i] = ci.data[i + 1] = ci.data[i + 2] = cv;
      ci.data[i + 3] = 255;
      bi.data[i] = bi.data[i + 1] = bi.data[i + 2] = bv;
      bi.data[i + 3] = 255;
    }
  }
  cx.putImageData(ci, 0, 0);
  bx.putImageData(bi, 0, 0);
  const tex = (cv: HTMLCanvasElement, srgb: boolean) => {
    const t = new CanvasTexture(cv);
    t.wrapS = t.wrapT = RepeatWrapping;
    t.anisotropy = 8;
    t.minFilter = LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    if (srgb) t.colorSpace = SRGBColorSpace;
    return t;
  };
  return { map: tex(c, true), bump: tex(b, false) };
}

export type Kind = "cast" | "brushed" | "honed" | "paper" | "plinth";

const BUILD: Record<Kind, Px> = {
  // Fine sand-cast aluminum micro-grain
  cast: (u, v, x, y) => {
    const n = fbm(u, v, 8, 8, 1, 3);
    const fine = fbm(u, v, 64, 64, 2, 2);
    const g = hash(x, y, 3);
    return [0.88 + 0.08 * n - 0.04 * fine - 0.03 * g, 0.35 * n + 0.45 * fine + 0.2 * g];
  },
  // Machined brushed steel streaks
  brushed: (u, v, x, y) => {
    const streak = fbm(u, v, 4, 96, 4, 3);
    const g = hash(x, y, 5);
    return [0.88 + 0.10 * streak - 0.02 * g, 0.75 * streak + 0.25 * g];
  },
  // Cross-hatched cylinder bore honing pattern (45-degree micro grooves)
  honed: (u, v, x, y) => {
    const d1 = Math.sin((u + v) * Math.PI * 36) * 0.5 + 0.5;
    const d2 = Math.sin((u - v) * Math.PI * 36) * 0.5 + 0.5;
    const hatch = 0.5 * (d1 + d2);
    const g = hash(x, y, 6);
    return [0.84 + 0.12 * hatch - 0.03 * g, 0.7 * hatch + 0.3 * g];
  },
  // Pleated fibrous oil filter paper
  paper: (u, v, x, y) => {
    const n = fbm(u, v, 16, 16, 7, 3);
    const g = hash(x, y, 8);
    return [0.82 + 0.14 * n - 0.05 * g, 0.6 * n + 0.4 * g];
  },
  // Matte dark studio metal plinth
  plinth: (u, v, x, y) => {
    const n = fbm(u, v, 10, 10, 9, 3);
    const g = hash(x, y, 10);
    return [0.85 + 0.1 * n - 0.04 * g, 0.5 * n + 0.5 * g];
  },
};

const cache = new Map<Kind, ReturnType<typeof make>>();
export function surface(kind: Kind) {
  let t = cache.get(kind);
  if (!t) {
    t = make(BUILD[kind]);
    cache.set(kind, t);
  }
  return t;
}

/** High-contrast automotive/engineering studio equirectangular environment for crisp metallic reflections. */
export function studioEnvTexture() {
  const W = 2048, H = 1024;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;

  // Deep charcoal-steel studio gradient (never flat black)
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0.0, "#191e28");
  bg.addColorStop(0.35, "#232a36");
  bg.addColorStop(0.52, "#151921");
  bg.addColorStop(0.70, "#101218");
  bg.addColorStop(1.0, "#090b0f");
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);

  // Studio softbox panels: crisp overhead key strip + cool side fill + warm amber rim bounce
  const panel = (cx: number, cy: number, rx: number, ry: number, color: string, alpha: number) => {
    g.save();
    g.filter = "blur(26px)";
    g.globalAlpha = alpha;
    g.fillStyle = color;
    g.beginPath();
    g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  };

  // Overhead wide key softbox (gives razor-sharp horizontal highlights on cooling fins & crankshaft)
  panel(W * 0.50, H * 0.16, 460, 75, "#ffffff", 0.95);
  panel(W * 0.25, H * 0.28, 220, 110, "#d6e9ff", 0.72); // cool steel fill left
  panel(W * 0.76, H * 0.30, 240, 115, "#ffdfb0", 0.78); // warm amber rim right
  panel(W * 0.50, H * 0.44, 340, 50, "#ffe4b5", 0.45); // front low bounce so cutaway cavity reads cleanly
  panel(W * 0.12, H * 0.48, 160, 160, "#ffb84d", 0.40); // warm golden bounce on oil-pump/filter side
  panel(W * 0.88, H * 0.48, 160, 160, "#9cc6ff", 0.38); // cool metallic rim on clutch/gearbox side

  // Sharp bright specular accent lines inside the top softbox
  g.save();
  g.filter = "blur(6px)";
  g.fillStyle = "rgba(255, 252, 244, 0.85)";
  g.fillRect(W * 0.32, H * 0.14, W * 0.36, 18);
  g.fillStyle = "rgba(255, 210, 130, 0.70)";
  g.fillRect(W * 0.68, H * 0.27, W * 0.16, 14);
  g.restore();

  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.mapping = EquirectangularReflectionMapping;
  return t;
}
