// The tricycle workhorse in the style of the Honda TMX125: "125cc Naked Motorcycle" by drydoctoregg, Sketchfab, CC BY 4.0.
// Changed: true size, paint, spoked wheels with drums, no stands. `trike` in trike.ts hangs a sidecar on it.
import { MeshPhysicalMaterial, type Object3D } from "three";
import { bring, keep, recolor } from "./from";
import type { Model } from "./types";
import { spoked } from "./wheel";
export const file = "tmx.glb";
type Hue = (h: number, s: number, l: number) => [number, number, number] | undefined;
/** The blue paint becomes TMX red, the foreign number plate goes white. */
const pula: Hue = (h, s, l) => (s > 0.25 && h > 0.55 && h < 0.75 ? [0.995, Math.min(1, s * 1.35), l * 0.72] : s > 0.4 && h > 0.22 && h < 0.45 ? [0, 0, 0.45 + l * 0.5] : undefined);
export function make(glb?: Object3D, hue = pula): Model {
  let paint: MeshPhysicalMaterial | undefined;
  const m = bring(glb!, { turn: -90, front: [-5475, 3065, 2475], rear: [4540, 2350, 2470], z: -28, base: 1.28, half: 0.07, drop: (p) => p.mat === "ground" || (p.max.y < 0.2 && p.min.y < 0.09 && p.min.x > -0.3 && p.max.x < 0.27) || (p.min.y < -0.02 && p.min.x > -0.4 && p.max.x < 0.4) || /^(Cylinder\.?028|Cube\.?021|Cylinder\.?041)\//.test(p.mesh),
    mat: (_, old) => (paint = new MeshPhysicalMaterial({ map: recolor(old.map!, hue), roughness: 0.36, clearcoat: 0.6, clearcoatRoughness: 0.1, side: 2 })),
    fit: { hip: [0.24, 0.88, 0], hand: [-0.235, 1.045, 0.31], foot: [0.08, 0.3, 0.22], lean: 0.12, down: [0.05, 0, 0.36], back: [0.52, 0.9, 0], backFoot: [0.35, 0.36, 0.2] } });
  void keep; void paint; m.front.clear(); m.rear.clear(); m.front.add(spoked(m.r[0], 0.034, { drum: 0.07 })); m.rear.add(spoked(m.r[1], 0.038, { drum: 0.075 })); return m;
}
