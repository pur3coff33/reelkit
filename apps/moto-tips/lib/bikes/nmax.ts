// Yamaha NMAX 155: "Yamaha Nmax (Merah)" by budistudios, Sketchfab, CC BY 4.0. Changed: outlines removed, light-aware paint, true
// size, spinning wheels.
import { MeshPhysicalMaterial, type Object3D } from "three";
import { bring, keep } from "./from";
import type { Model } from "./types";
export const file = "nmax.glb";
export function make(glb?: Object3D): Model {
  return bring(glb!, { turn: -90, front: [-63.2, 10.97, 10.97], rear: [-3.9, 10.97, 10.97], z: 6.94, base: 1.34, half: 0.085,
    mat: (n, old) => n === "material_35" ? new MeshPhysicalMaterial({ color: 0xffffff, metalness: 1, roughness: 0.04 }) : /^motor-yamaha|^material_4$/.test(n) ? new MeshPhysicalMaterial({ map: old.map, color: old.color, roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.1 }) : keep(old, { rough: /inox|Metal|Rosso|LightGray|material_(18|39|9|3_4)/.test(n) ? 0.3 : 0.55, metal: /inox|Metal_Al|Rosso|material_(18|3_4)/.test(n) ? 0.8 : 0, side: 0 }),
    fit: { hip: [0.22, 0.88, 0], hand: [-0.3, 1.02, 0.3], foot: [-0.2, 0.33, 0.2], lean: 0.08, down: [0.05, 0, 0.38], back: [0.56, 0.98, 0], backFoot: [0.3, 0.38, 0.24] } });
}
