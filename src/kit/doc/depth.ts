// Depth for a photo, drawn by hand: a recipe of shapes (a ground ramp, polygons round the subjects) rasterised to an 8-bit
// map, 0 far → 255 near. DepthPhoto moves the picture by it. Coordinates are fractions of the photo (0–1, y down).

export type DepthShape =
  | { kind: "ramp"; y0: number; y1: number; near: number; far: number }
  | { kind: "poly"; pts: [number, number][]; depth: number; feather: number };
/** `subject`: where the eye goes (fractions of the photo), when the nearest shape isn't it (a garland in front of a face). */
export type DepthRecipe = { base: number; shapes: DepthShape[]; subject?: [number, number] };

/** Signed distance in pixels from (x, y) to the polygon's edge: positive inside. */
function signedDistance(px: [number, number][], x: number, y: number) {
  let inside = false, best = Infinity;
  for (let i = 0, j = px.length - 1; i < px.length; j = i++) {
    const [xi, yi] = px[i], [xj, yj] = px[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    const dx = xj - xi, dy = yj - yi, len = dx * dx + dy * dy;
    const k = len ? Math.max(0, Math.min(1, ((x - xi) * dx + (y - yi) * dy) / len)) : 0;
    best = Math.min(best, Math.hypot(x - (xi + k * dx), y - (yi + k * dy)));
  }
  return inside ? best : -best;
}

/** The recipe as a w×h map; shapes paint in order, later ones over earlier. `feather` is a fraction of the width. */
export function rasterDepth(r: DepthRecipe, w: number, h: number): Uint8ClampedArray {
  const d = new Float32Array(w * h).fill(r.base);
  for (const s of r.shapes) {
    if (s.kind === "ramp") {
      for (let y = 0; y < h; y++) {
        const v = h > 1 ? y / (h - 1) : 0, k = Math.max(0, Math.min(1, (v - s.y0) / Math.max(1e-6, s.y1 - s.y0)));
        d.fill(s.far + (s.near - s.far) * k, y * w, (y + 1) * w);
      }
      continue;
    }
    const px = s.pts.map(([x, y]) => [x * w, y * h] as [number, number]), f = s.feather * w;
    const xs = px.map((p) => p[0]), ys = px.map((p) => p[1]);
    const x0 = Math.max(0, Math.floor(Math.min(...xs) - f)), x1 = Math.min(w - 1, Math.ceil(Math.max(...xs) + f));
    const y0 = Math.max(0, Math.floor(Math.min(...ys) - f)), y1 = Math.min(h - 1, Math.ceil(Math.max(...ys) + f));
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const sd = signedDistance(px, x + 0.5, y + 0.5);
        const a = f > 0 ? Math.max(0, Math.min(1, 0.5 + sd / f)) : sd > 0 ? 1 : 0;
        if (a > 0) d[y * w + x] += (s.depth - d[y * w + x]) * a;
      }
  }
  return Uint8ClampedArray.from(d, (v) => v * 255);
}
