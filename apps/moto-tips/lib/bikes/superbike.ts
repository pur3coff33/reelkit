// A 1000 cc four-cylinder superbike, no particular make: the R3's shape (see r3.ts for its author and licence) grown to a litre
// bike's size, with other paint, a fatter rear tyre, winglets, a tail exhaust and gold fork legs.
import { MeshPhysicalMaterial, type Object3D } from "three";
import { std } from "../../../moto-gas/util";
import { box, cyl, tube } from "../props";
import { bring, keep } from "./from";
import type { Model } from "./types";
import { rubber } from "./wheel";
export const file = "r3.glb";
export function make(glb?: Object3D): Model {
  const coat: MeshPhysicalMaterial[] = [], gloss = (color: number) => new MeshPhysicalMaterial({ color, roughness: 0.24, clearcoat: 1, clearcoatRoughness: 0.05, side: 2 });
  const m = bring(glb!, { turn: 90, front: [-3.245, -1.175, 1.285], rear: [2.81, -1.025, 1.373], base: 1.44, half: 0.1, drop: (p) => p.mat === "caucho_brillante" && p.max.x - p.min.x > 0.5 && p.max.y - p.min.y > 0.5, still: (p, front) => front && p.min.z < -0.0845,
    mat: (n, old) => { if (/plastico_negro\.001|metal_azul/.test(n)) { const p = gloss(/azul/.test(n) ? 0x121317 : 0xc9141a); coat.push(p); return p; } if (n === "vidrio") return new MeshPhysicalMaterial({ color: 0x0a0d14, transparent: true, opacity: 0.55, roughness: 0.05, clearcoat: 1, side: 2 }); if (n === "plastico_blanco") return keep(old, { color: 0xd8a534, rough: 0.3, metal: 0.85 }); if (n === "aluminio_blanco") return gloss(0x17181c); if (n === "luces_rojas") return keep(old, { color: 0xc4201a, rough: 0.2 }); return keep(old, { rough: /caucho/.test(n) ? 0.8 : 0.4 }); },
    fit: { hip: [0.25, 0.92, 0], hand: [-0.42, 0.9, 0.31], foot: [0.33, 0.4, 0.2], lean: 0.86, down: [0.1, 0, 0.38], back: [0.63, 1.06, 0], backFoot: [0.5, 0.55, 0.2] } });
  m.front.add(rubber(m.r[0], 0.108, 0.242)); m.rear.add(rubber(m.r[1], 0.14, 0.242)); m.rear.scale.z = 1.42; m.front.scale.z = 1.14; const c = gloss(0x101114), w = gloss(0xc9141a), ti = std(0x9aa0ab, 0.28, 0.95); coat.push(w);
  // Two pairs of winglets on the fairing, a stubby can under the tail on the right.
  for (const z of [-1, 1]) for (const [x, y, l] of [[-0.5, 0.8, 0.15], [-0.47, 0.71, 0.13]]) { const a = box(0.13, 0.008, l, c, x, y, z * (0.17 + l / 2), 0.003); a.rotation.set(z * 0.22, 0, 0.12); m.root.add(a, box(0.13, 0.06, 0.007, w, x, y - 0.026, z * (0.17 + l * 0.97), 0.003)); }
  const can = cyl(0.056, 0.05, 0.3, ti, 0.62, 0.42, -0.19, 40); can.rotation.z = -1.22; const tip = cyl(0.036, 0.036, 0.03, std(0x0c0c0d, 0.8), 0.768, 0.474, -0.19, 32); tip.rotation.z = -1.22; m.root.add(can, tip, tube([[0.2, 0.2, -0.14], [0.36, 0.26, -0.17], [0.49, 0.37, -0.19]], 0.026, ti));
  m.paint = (k) => { coat[0].color.set(k); w.color.set(k); }; m.parts = { can }; return m;
}
