// How each photograph is treated (the user's pick, 2026-12-02: "mix them per photo", and every photo, including the ones
// shown with a name or quote): A parallax for streets and buildings, B the world falls away for people, C a torch searching
// the print for evidence, D a rack focus onto a detail. 1996 press prints also flicker and grain like old prints; the 2026
// photos stay clean. Depth comes from depths.ts.
import type { DepthRecipe } from "../../src/kit/doc/depth";
import { lookAt, type Look } from "../../src/kit/doc/look";
import type { Move } from "../../src/kit/doc/film";

export type Treatment = { kind: "A" | "B" | "C" | "D"; archive?: boolean; focus?: number; parallax?: number };

export const TREAT: Record<string, Treatment> = {
  "assets/ap-1996-rooftop.jpg": { kind: "A", archive: true },
  "assets/ap-1996-ramos.jpg": { kind: "B", archive: true },
  "assets/ap-1996-vigil.jpg": { kind: "B", archive: true },
  "assets/afp-1996-doorway.jpg": { kind: "C", archive: true },
  "assets/scout-circle-2009.jpg": { kind: "A" },
  "assets/scout-monument.jpg": { kind: "A" },
  "assets/scout-plaque-2016.jpg": { kind: "D", focus: 0.85 },
  "assets/scout-plaque-belmonte-2014.jpg": { kind: "D", focus: 0.75 },
  "assets/qc-hall-2021.jpg": { kind: "A" },
  "assets/sandiganbayan-2023.jpg": { kind: "A" },
  "assets/ozone-2008.jpg": { kind: "A" },
  "assets/crans/constellation-2026-01-02.jpg": { kind: "A" },
  "assets/crans/memorial-2026-01-08.jpg": { kind: "B" },
  "assets/crans/sign-2026-01-09.jpg": { kind: "A" },
  "assets/crans/ceremony-2026-01-09.jpg": { kind: "B" },
  "assets/crans/ban-notice-2026-01-08.jpg": { kind: "D", focus: 0.95 },
};
const treatment = (src: string): Treatment => TREAT[src] ?? { kind: "B" };
const clamp = (v: number) => Math.max(0, Math.min(1, v));

/** The Look for a full-frame photo shot: its move, its treatment, and (with a `box`) a light that finds the evidence as
 *  `boxed` goes 0 … 1 (it replaced the drawn box when photos got depth). */
export function photoLook(src: string, move: Move, size: { width: number; height: number }, k: number, frame: number, box?: { x0: number; y0: number; x1: number; y1: number }, boxed = 0): Look {
  const T = treatment(src), v = (m: readonly number[]) => ({ x: m[0], y: m[1], zoom: m[2] });
  const look: Look = { from: v(move.from), to: v(move.to), parallax: T.parallax ?? (T.kind === "A" ? 40 : 28), archive: T.archive ? 0.8 : 0 };
  if (T.kind === "B") look.dim = 0.8;
  if (T.kind === "D" && T.focus !== undefined) look.focus = { from: 0.3, at: T.focus, amount: 14 };
  if (box) {
    const u = lookAt(look, k, frame, { w: size.width, h: size.height }), cx = (box.x0 + box.x1) / 2, cy = (box.y0 + box.y1) / 2;
    const fx = (960 + (cx - u.center[0]) * size.width * u.scale) / 1920, fy = (540 + (cy - u.center[1]) * size.height * u.scale) / 1080;
    const r = Math.max(0.1, (((box.x1 - box.x0) * size.width * u.scale) / 1920) * 0.7);
    look.sweep = { from: [fx, fy], to: [fx, fy], r, gain: 0.75 * clamp(boxed) };
  } else if (T.kind === "C") look.sweep = { from: [0.2, 0.75], to: [0.55, 0.45], r: 0.2, gain: 0.85 };
  return look;
}

/** Where the person in a portrait is: the nearest shape's middle, a quarter down from its top (about the face). */
export function subjectOf(r: DepthRecipe): [number, number] {
  if (r.subject) return r.subject;
  const polys = r.shapes.filter((s) => s.kind === "poly");
  const near = polys.reduce((a, b) => (b.depth > a.depth ? b : a), polys[0]);
  if (!near || near.kind !== "poly") return [0.5, 0.35];
  const xs = near.pts.map((p) => p[0]), ys = near.pts.map((p) => p[1]);
  const top = Math.min(...ys), bottom = Math.max(...ys);
  return [(Math.min(...xs) + Math.max(...xs)) / 2, top + (bottom - top) * 0.22];
}
