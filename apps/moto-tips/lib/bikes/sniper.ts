// Yamaha Sniper 150 (sold elsewhere as the Exciter 150): "Yamaha Exciter 150 2019" by phamgamer36, Sketchfab, CC BY 4.0. Changed:
// true size, spinning wheels, paint.
import { MeshPhysicalMaterial, type Object3D } from "three";
import { bring, keep } from "./from";
import type { Model } from "./types";
export const file = "sniper.glb";
export function make(glb?: Object3D): Model {
  return bring(glb!, { turn: 90, front: [-1.19, -0.93, 0.64], rear: [1.75, -0.9, 0.68], base: 1.29, half: 0.1, still: (p) => /pCube|Cylinder|Plane|Cube/.test(p.mesh) && !/Cylinder\.?00[57]_/.test(p.mesh),
    mat: (n, old) => /lightglass$|lightglass\.001/.test(n) ? new MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, roughness: 0.05, clearcoat: 1 }) : old.map ? Object.assign(new MeshPhysicalMaterial({ map: old.map, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.12, side: 2 })) : keep(old, { rough: 0.35, metal: /Caliper/.test(n) ? 0 : 0.7 }),
    fit: { hip: [0.18, 0.88, 0], hand: [-0.27, 1.0, 0.28], foot: [0.05, 0.3, 0.2], lean: 0.28, down: [0.02, 0, 0.36], back: [0.5, 0.95, 0], backFoot: [0.32, 0.4, 0.22] } });
}
