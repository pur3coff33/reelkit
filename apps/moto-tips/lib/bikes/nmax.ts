// Yamaha NMAX 155: "Yamaha Nmax (Merah)" by budistudios, Sketchfab, CC BY 4.0. Changed: outlines removed, light-aware paint, true
// size, spinning wheels (modelled here: each of its own was two tyres lying in each other, one of them torn).
import { MeshPhysicalMaterial, type Object3D } from "three";
import { bring, keep } from "./from";
import type { Model } from "./types";
import { mags } from "./wheel";
export const file = "nmax.glb";
export function make(glb?: Object3D): Model {
  const m = bring(glb!, { turn: -90, front: [-63.2, 10.4, 10.4], rear: [-3.9, 10.4, 10.4], z: 6.94, base: 1.34, half: 0.085, drop: (p) => p.min.y < 0.45 && Math.max(-p.min.z, p.max.z) < 0.08 && (p.mat === "material_3_4" || /_2$|^ko_copy_1$/.test(p.mat) && (p.tris === 208 || p.max.x - p.min.x > 0.4)),
    mat: (n, old) => n === "material_35" ? new MeshPhysicalMaterial({ color: 0xffffff, metalness: 1, roughness: 0.04 }) : /^motor-yamaha|^material_4$/.test(n) ? new MeshPhysicalMaterial({ map: old.map, color: old.color, roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.1 }) : keep(old, { rough: /inox|Metal|Rosso|LightGray|material_(18|39|9|3_4)/.test(n) ? 0.3 : 0.55, metal: /inox|Metal_Al|Rosso|material_(18|3_4)/.test(n) ? 0.8 : 0, side: 0 }),
    fit: { hip: [0.22, 0.88, 0], hand: [-0.3, 1.02, 0.3], foot: [-0.2, 0.33, 0.2], lean: 0.08, down: [0.05, 0, 0.38], back: [0.56, 0.98, 0], backFoot: [0.3, 0.38, 0.24] } });
  m.front.add(mags(m.r[0], 0.112, { seat: 0.172, open: 0.42 })); m.rear.add(mags(m.r[1], 0.136, { seat: 0.172, open: 0.42 })); return m;
}
