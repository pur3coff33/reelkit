// Depth for each photo, drawn by hand (src/kit/doc/depth.ts): 0 far → 1 near, coordinates as fractions of the photo.
// Check a recipe by overlaying its raster on the photo before using it (see PROGRESS, "Photo treatment").
import type { DepthRecipe, DepthShape } from "../../src/kit/doc/depth";

/** A person: the head (centre and half-sizes) over the shoulders' line (left, right, height), down to `bottom`. */
function person(cx: number, cy: number, rx: number, ry: number, sl: number, sr: number, sy: number, depth = 0.85, bottom = 1): DepthShape {
  const arc: [number, number][] = [];
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * (1 + i / 10);
    arc.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  }
  return { kind: "poly", depth, feather: 0.012, pts: [...arc, [cx + rx * 0.95, cy + ry * 0.4], [cx + rx * 0.55, cy + ry * 1.15], [sr, sy], [Math.min(1, sr + 0.03), bottom], [Math.max(0, sl - 0.03), bottom], [sl, sy], [cx - rx * 0.55, cy + ry * 1.15], [cx - rx * 0.95, cy + ry * 0.4]] };
}
const back = (depth: number): DepthShape => ({ kind: "ramp", y0: 0, y1: 1, near: depth + 0.1, far: depth });

export const DEPTHS: Record<string, DepthRecipe> = {
  // AP, from a rooftop: the street front nearest, the club's roof, the collapsed roof behind, the city beyond; the
  // utility poles stand in front of everything.
  "assets/ap-1996-rooftop.jpg": {
    base: 0.2,
    shapes: [
      { kind: "ramp", y0: 0, y1: 1, near: 0.72, far: 0.12 },
      { kind: "poly", pts: [[0.43, 0.12], [0.6, 0.1], [0.69, 0.18], [0.68, 0.38], [0.45, 0.38]], depth: 0.36, feather: 0.01 },
      { kind: "poly", pts: [[0.0, 0.36], [0.035, 0.36], [0.035, 1], [0.0, 1]], depth: 0.92, feather: 0.004 },
      { kind: "poly", pts: [[0.846, 0], [0.868, 0], [0.86, 0.5], [0.83, 1], [0.805, 1], [0.835, 0.5]], depth: 0.97, feather: 0.003 },
      { kind: "poly", pts: [[0.79, 0.195], [0.935, 0.205], [0.935, 0.228], [0.79, 0.22]], depth: 0.97, feather: 0.003 },
      { kind: "poly", pts: [[0.78, 0.555], [0.89, 0.555], [0.89, 0.69], [0.78, 0.69]], depth: 0.95, feather: 0.004 },
    ],
  },
  // AP, President Ramos at the scene, pointing: his hand nearest, him and the man on the left in front, the crowd behind,
  // the burnt frame of the club above.
  "assets/ap-1996-ramos.jpg": {
    base: 0.08,
    shapes: [
      { kind: "ramp", y0: 0.1, y1: 1, near: 0.4, far: 0.08 },
      { kind: "poly", pts: [[0.86, 0.3], [1, 0.25], [1, 1], [0.88, 1], [0.86, 0.6]], depth: 0.55, feather: 0.01 },
      { kind: "poly", pts: [[0.48, 0.3], [0.52, 0.25], [0.58, 0.27], [0.61, 0.4], [0.6, 0.55], [0.63, 0.6], [0.62, 1], [0.5, 1], [0.48, 0.6], [0.47, 0.45]], depth: 0.6, feather: 0.008 },
      { kind: "poly", pts: [[0.22, 0.32], [0.25, 0.22], [0.32, 0.19], [0.42, 0.22], [0.46, 0.35], [0.45, 0.55], [0.48, 0.7], [0.5, 1], [0, 1], [0, 0.78], [0.13, 0.65], [0.23, 0.6]], depth: 0.85, feather: 0.008 },
      { kind: "poly", pts: [[0.62, 0.28], [0.66, 0.2], [0.74, 0.19], [0.81, 0.27], [0.83, 0.33], [0.9, 0.32], [0.91, 0.42], [0.88, 0.55], [0.84, 0.62], [0.9, 0.7], [0.9, 1], [0.62, 1], [0.62, 0.7], [0.6, 0.55], [0.61, 0.42]], depth: 0.93, feather: 0.008 },
      { kind: "poly", pts: [[0.76, 0.32], [0.86, 0.29], [0.91, 0.36], [0.89, 0.52], [0.8, 0.56], [0.75, 0.45]], depth: 1, feather: 0.008 },
    ],
  },
  // AFP, the doorway the morning after: the heap of shoes at our feet, the men bending over it, onlookers behind, the dark
  // inside of the club through the door.
  "assets/afp-1996-doorway.jpg": {
    base: 0.4,
    shapes: [
      { kind: "ramp", y0: 0.55, y1: 1, near: 0.95, far: 0.42 },
      { kind: "poly", pts: [[0.38, 0], [0.67, 0], [0.67, 0.45], [0.38, 0.45]], depth: 0.08, feather: 0.01 },
      { kind: "poly", pts: [[0.38, 0.25], [0.47, 0.22], [0.52, 0.3], [0.52, 0.5], [0.42, 0.55], [0.38, 0.4]], depth: 0.25, feather: 0.008 },
      { kind: "poly", pts: [[0.7, 0.02], [1, 0.02], [1, 0.85], [0.86, 0.8], [0.75, 0.5], [0.7, 0.2]], depth: 0.47, feather: 0.01 },
      { kind: "poly", pts: [[0.13, 0.25], [0.18, 0.22], [0.24, 0.26], [0.24, 0.36], [0.27, 0.42], [0.27, 0.55], [0.25, 0.62], [0.18, 0.75], [0.14, 0.78], [0.1, 0.7], [0.07, 0.5], [0.08, 0.4], [0.12, 0.36]], depth: 0.64, feather: 0.008 },
      { kind: "poly", pts: [[0.43, 0.58], [0.47, 0.46], [0.52, 0.41], [0.58, 0.45], [0.62, 0.5], [0.62, 0.6], [0.58, 0.75], [0.5, 0.78], [0.43, 0.68]], depth: 0.62, feather: 0.008 },
      { kind: "poly", pts: [[0.51, 0.33], [0.55, 0.27], [0.62, 0.24], [0.72, 0.22], [0.84, 0.27], [0.88, 0.34], [0.92, 0.5], [0.9, 0.7], [0.8, 0.97], [0.66, 0.97], [0.7, 0.75], [0.72, 0.55], [0.7, 0.45], [0.62, 0.43], [0.57, 0.4]], depth: 0.86, feather: 0.008 },
    ],
  },
  // ── The other photographs (2026-12-02: every photo in the film gets depth).
  "assets/ap-1996-vigil.jpg": { base: 0.3, shapes: [back(0.25), { kind: "poly", pts: [[0.16, 0.95], [0.18, 0.55], [0.28, 0.42], [0.3, 0.3], [0.38, 0.27], [0.44, 0.35], [0.43, 0.55], [0.47, 0.75], [0.45, 1], [0.15, 1]], depth: 0.75, feather: 0.01 }, { kind: "poly", pts: [[0.44, 0.45], [0.47, 0.32], [0.53, 0.25], [0.6, 0.3], [0.62, 0.45], [0.66, 0.6], [0.68, 1], [0.45, 1]], depth: 0.82, feather: 0.01 }, { kind: "poly", pts: [[0, 0.78], [0.12, 0.78], [0.12, 1], [0, 1]], depth: 0.92, feather: 0.01 }] },
  "assets/scout-circle-2009.jpg": { base: 0.2, shapes: [{ kind: "ramp", y0: 0, y1: 1, near: 0.6, far: 0.1 }, { kind: "poly", pts: [[0.585, 0.22], [0.615, 0.2], [0.64, 0.3], [0.63, 0.45], [0.66, 0.6], [0.68, 0.68], [0.57, 0.68], [0.55, 0.6], [0.58, 0.45], [0.6, 0.3]], depth: 0.9, feather: 0.006 }] },
  "assets/scout-monument.jpg": { base: 0.05, shapes: [{ kind: "poly", pts: [[0, 0.55], [1, 0.55], [1, 0.92], [0, 0.92]], depth: 0.25, feather: 0.01 }, { kind: "poly", pts: [[0.47, 0.1], [0.52, 0.1], [0.53, 0.2], [0.58, 0.3], [0.62, 0.56], [0.66, 0.62], [0.68, 0.76], [0.72, 0.77], [0.72, 0.92], [0.3, 0.92], [0.3, 0.77], [0.36, 0.76], [0.4, 0.62], [0.43, 0.56], [0.46, 0.3], [0.45, 0.2]], depth: 0.7, feather: 0.006 }, { kind: "ramp", y0: 0.9, y1: 1, near: 0.85, far: 0.5 }] },
  "assets/scout-plaque-2016.jpg": { base: 0.45, shapes: [{ kind: "poly", pts: [[0.1, 0], [0.9, 0], [0.9, 0.85], [0.1, 0.85]], depth: 0.6, feather: 0.006 }, { kind: "poly", pts: [[0.2, 0.105], [0.81, 0.105], [0.81, 0.195], [0.2, 0.195]], depth: 0.85, feather: 0.01 }] },
  "assets/scout-plaque-belmonte-2014.jpg": { base: 0.05, shapes: [{ kind: "poly", pts: [[0.12, 0.05], [0.18, 0], [0.62, 0], [0.75, 0.25], [0.82, 1], [0.12, 1]], depth: 0.5, feather: 0.006 }, { kind: "poly", pts: [[0.8, 0.62], [1, 0.62], [1, 1], [0.8, 1]], depth: 0.2, feather: 0.006 }, { kind: "poly", pts: [[0.39, 0.231], [0.612, 0.231], [0.612, 0.284], [0.39, 0.284]], depth: 0.75, feather: 0.008 }] },
  // SJasminum, 2023: the Sandiganbayan from below, the gate with its name nearest, a mango tree between gate and
  // building, the tree on the left and the branch on the right in front of everything.
  "assets/sandiganbayan-2023.jpg": { base: 0.04, shapes: [{ kind: "poly", pts: [[0.05, 0.56], [0.2, 0.15], [0.21, 0.08], [0.72, 0.03], [0.73, 0.22], [0.95, 0.26], [0.97, 1], [0.05, 1]], depth: 0.32, feather: 0.006 }, { kind: "poly", pts: [[0.34, 0.64], [0.42, 0.55], [0.55, 0.56], [0.68, 0.62], [0.75, 0.75], [0.72, 0.86], [0.36, 0.86]], depth: 0.5, feather: 0.015 }, { kind: "poly", pts: [[0.17, 0.74], [0.67, 0.74], [0.72, 0.8], [0.72, 1], [0.17, 1]], depth: 0.64, feather: 0.006 }, { kind: "poly", pts: [[0, 0.53], [0.08, 0.56], [0.17, 0.68], [0.2, 0.85], [0.17, 1], [0, 1]], depth: 0.72, feather: 0.015 }, { kind: "poly", pts: [[0.86, 0.3], [0.97, 0.22], [1, 0.25], [1, 0.92], [0.9, 0.9], [0.85, 0.6]], depth: 0.86, feather: 0.015 }] },
  "assets/qc-hall-2021.jpg": { base: 0.05, shapes: [{ kind: "poly", pts: [[0.28, 0.35], [0.55, 0.05], [0.75, 0.08], [0.76, 0.4], [0.88, 0.42], [0.96, 0.52], [0.96, 0.95], [0.28, 0.95]], depth: 0.35, feather: 0.008 }, { kind: "poly", pts: [[0, 0.5], [0.2, 0.52], [0.22, 1], [0, 1]], depth: 0.72, feather: 0.015 }, { kind: "poly", pts: [[0.28, 0.6], [0.4, 0.45], [0.55, 0.47], [0.62, 0.6], [0.6, 0.95], [0.3, 0.95]], depth: 0.7, feather: 0.015 }, { kind: "poly", pts: [[0.68, 0.5], [0.8, 0.42], [0.96, 0.5], [0.98, 0.98], [0.7, 0.98]], depth: 0.7, feather: 0.015 }, { kind: "ramp", y0: 0.93, y1: 1, near: 0.9, far: 0.6 }] },
  "assets/ozone-2008.jpg": { base: 0.05, shapes: [{ kind: "poly", pts: [[0.2, 0.2], [0.85, 0.2], [0.85, 0.82], [0.2, 0.82]], depth: 0.35, feather: 0.006 }, { kind: "poly", pts: [[0.85, 0.3], [1, 0.3], [1, 0.85], [0.85, 0.85]], depth: 0.42, feather: 0.006 }, { kind: "poly", pts: [[0.3, 0.66], [0.68, 0.66], [0.68, 0.86], [0.3, 0.86]], depth: 0.6, feather: 0.008 }, { kind: "poly", pts: [[0.07, 0], [0.12, 0], [0.12, 1], [0.07, 1]], depth: 0.75, feather: 0.004 }, { kind: "ramp", y0: 0.82, y1: 1, near: 0.9, far: 0.5 }] },
  "assets/crans/constellation-2026-01-02.jpg": { base: 0.05, shapes: [{ kind: "poly", pts: [[0, 0.38], [0.18, 0.33], [0.82, 0.07], [0.9, 0.2], [0.9, 0.75], [0, 0.75]], depth: 0.35, feather: 0.006 }, { kind: "poly", pts: [[0.315, 0.678], [0.505, 0.678], [0.505, 0.722], [0.315, 0.722]], depth: 0.5, feather: 0.008 }, { kind: "poly", pts: [[0.72, 0.5], [0.78, 0.5], [0.78, 0.85], [0.72, 0.85]], depth: 0.65, feather: 0.006 }, { kind: "ramp", y0: 0.72, y1: 1, near: 0.9, far: 0.7 }] },
  "assets/crans/memorial-2026-01-08.jpg": { base: 0.15, shapes: [{ kind: "poly", pts: [[0.08, 0.6], [0.14, 0.35], [0.3, 0.22], [0.42, 0.2], [0.55, 0.3], [0.62, 0.55], [0.62, 0.78], [0.08, 0.78]], depth: 0.6, feather: 0.01 }, { kind: "poly", pts: [[0.1, 0.47], [0.2, 0.47], [0.2, 0.8], [0.1, 0.8]], depth: 0.7, feather: 0.008 }, { kind: "poly", pts: [[0.88, 0.33], [0.98, 0.33], [0.98, 0.66], [0.88, 0.66]], depth: 0.45, feather: 0.008 }, { kind: "ramp", y0: 0.75, y1: 1, near: 0.92, far: 0.55 }] },
  "assets/crans/sign-2026-01-09.jpg": { base: 0.3, shapes: [{ kind: "poly", pts: [[0, 0], [1, 0], [1, 0.25], [0, 0.25]], depth: 0.2, feather: 0.01 }, { kind: "poly", pts: [[0, 0.28], [1, 0.28], [1, 0.4], [0, 0.4]], depth: 0.35, feather: 0.008 }, { kind: "poly", pts: [[0, 0.38], [1, 0.38], [1, 0.5], [0, 0.5]], depth: 0.55, feather: 0.01 }, { kind: "ramp", y0: 0.6, y1: 1, near: 0.85, far: 0.5 }] },
  "assets/crans/ceremony-2026-01-09.jpg": { base: 0.1, shapes: [{ kind: "ramp", y0: 0.3, y1: 0.8, near: 0.45, far: 0.15 }, { kind: "poly", pts: [[0, 0.55], [0.12, 0.5], [0.3, 0.55], [0.5, 0.6], [0.65, 0.6], [0.65, 1], [0, 1]], depth: 0.82, feather: 0.015 }] },
  "assets/crans/ban-notice-2026-01-08.jpg": { base: 0.2, shapes: [{ kind: "poly", pts: [[0.21, 0.15], [0.8, 0.15], [1, 1], [0.1, 1]], depth: 0.8, feather: 0.008 }, { kind: "poly", pts: [[0.22, 0.395], [0.69, 0.395], [0.69, 0.49], [0.22, 0.49]], depth: 0.95, feather: 0.01 }] },
  "assets/people/jhunie-mallari-2015.jpg": { base: 0.2, shapes: [{ kind: "poly", pts: [[0.8, 0], [1, 0], [1, 1], [0.8, 1]], depth: 0.35, feather: 0.01 }, person(0.44, 0.24, 0.1, 0.12, 0.2, 0.75, 0.38)] },
  "assets/people/jhunie-mallari-2026.jpg": { base: 0.15, shapes: [{ kind: "ramp", y0: 0.85, y1: 1, near: 0.8, far: 0.5 }, { kind: "poly", pts: [[0.62, 0.28], [0.69, 0.29], [0.71, 0.4], [0.79, 0.5], [0.8, 0.85], [0.65, 1], [0.55, 1], [0.58, 0.6], [0.62, 0.45]], depth: 0.55, feather: 0.01 }, { kind: "poly", pts: [[0.24, 0.25], [0.3, 0.22], [0.33, 0.3], [0.33, 0.38], [0.38, 0.45], [0.38, 0.62], [0.46, 0.66], [0.5, 0.97], [0.32, 1], [0.18, 0.75], [0.12, 0.55], [0.18, 0.38], [0.24, 0.36]], depth: 0.88, feather: 0.01 }] },
  "assets/people/sherilyn-bruan-2015.jpg": { base: 0.15, shapes: [{ kind: "poly", pts: [[0, 0.82], [1, 0.82], [1, 1], [0, 1]], depth: 0.7, feather: 0.01 }, { kind: "poly", pts: [[0.36, 0.05], [0.44, 0.01], [0.5, 0.04], [0.54, 0.15], [0.53, 0.4], [0.62, 0.45], [0.67, 0.62], [0.67, 0.92], [0.6, 1], [0.12, 1], [0.12, 0.85], [0.2, 0.75], [0.28, 0.6], [0.3, 0.45], [0.33, 0.35], [0.33, 0.15]], depth: 0.88, feather: 0.01 }] },
  // The garland in front is nearer than Abunda, so the subject (his face) is named.
  "assets/people/boy-abunda-2018.jpg": { base: 0.15, subject: [0.53, 0.26], shapes: [{ kind: "poly", pts: [[0, 0.1], [0.25, 0.1], [0.25, 0.7], [0, 0.7]], depth: 0.3, feather: 0.02 }, person(0.53, 0.26, 0.2, 0.21, 0.0, 1.0, 0.5), { kind: "poly", pts: [[0.1, 0.82], [0.5, 0.82], [0.5, 1], [0.1, 1]], depth: 0.95, feather: 0.01 }] },
  "assets/people/regine-velasquez.jpg": { base: 0.15, shapes: [person(0.5, 0.33, 0.17, 0.2, 0.0, 1.0, 0.6)] },
  "assets/people/ogie-alcasid.jpg": { base: 0.15, shapes: [person(0.5, 0.33, 0.2, 0.24, 0.0, 1.0, 0.62)] },
  "assets/people/gary-valenciano.jpg": { base: 0.15, shapes: [{ kind: "ramp", y0: 0.85, y1: 1, near: 0.6, far: 0.3 }, person(0.52, 0.09, 0.06, 0.065, 0.32, 0.7, 0.2, 0.88)] },
  "assets/people/jamie-rivera.jpg": { base: 0.15, shapes: [person(0.52, 0.2, 0.13, 0.15, 0.2, 0.85, 0.42)] },
  "assets/people/gino-padilla.jpg": { base: 0.15, shapes: [person(0.46, 0.17, 0.15, 0.17, 0.12, 0.9, 0.45)] },
  "assets/people/lee-ritenour.jpg": { base: 0.12, shapes: [{ kind: "poly", pts: [[0.38, 0.3], [0.82, 0.3], [1, 0.6], [1, 1], [0, 1], [0, 0.62]], depth: 0.85, feather: 0.012 }, person(0.6, 0.18, 0.1, 0.13, 0.45, 0.78, 0.3, 0.88)] },
  "assets/people/david-benoit.jpg": { base: 0.12, shapes: [{ kind: "poly", pts: [[0.7, 0.55], [1, 0.55], [1, 1], [0.7, 1]], depth: 0.7, feather: 0.01 }, person(0.32, 0.27, 0.12, 0.11, 0.1, 0.7, 0.4)] },
  "assets/people/ramsey-lewis.jpg": { base: 0.15, shapes: [person(0.48, 0.38, 0.21, 0.24, 0.0, 1.0, 0.7)] },
};
