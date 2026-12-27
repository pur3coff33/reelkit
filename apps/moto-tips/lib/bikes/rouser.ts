// Kawasaki Bajaj Rouser 135 LS (the Pulsar 135 LS elsewhere): "pulsar 135 ls" by EmanuelRestrepoVelez, Sketchfab, CC BY 4.0. Changed:
// true size, spinning wheels (modelled here: its own were many-sided).
import { MeshPhysicalMaterial, type Object3D } from "three";
import { bring, keep } from "./from";
import type { Model } from "./types";
import { mags } from "./wheel";
export const file = "rouser.glb";
export function make(glb?: Object3D): Model {
  const m = bring(glb!, { turn: 90, front: [-312.8, 144.6, 144.6], rear: [298.8, 144.6, 144.6], base: 1.2622, half: 0.08,
    drop: (p) => /^(caucho|aluminio)$/.test(p.mat) && p.min.y < 0.1 && p.max.y - p.min.y > 0.42, still: (p, front) => p.mat === "caucho" || p.min.y > 0.5 || (!front && p.mat === "aluminio"),
    mat: (n, old) => n === "glass" ? new MeshPhysicalMaterial({ color: 0x120914, transparent: true, opacity: 0.6, roughness: 0.05, clearcoat: 1, side: 2 }) : /plastico/.test(n) ? new MeshPhysicalMaterial({ map: old.map, color: old.color, roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.08, side: 2 }) : keep(old, { rough: /caucho/.test(n) ? 0.75 : 0.38, metal: /aluminio/.test(n) ? 0.45 : 0 }),
    fit: { hip: [0.256, 0.9, 0], hand: [-0.284, 1.05, 0.32], foot: [0.136, 0.33, 0.22], lean: 0.25, down: [0.06, 0, 0.38], back: [0.55, 0.98, 0], backFoot: [0.4, 0.42, 0.22] } });
  m.front.add(mags(m.r[0], 0.086, { seat: 0.226, color: 0x14182a, lip: 0xf08a1c, open: 0.12 })); m.rear.add(mags(m.r[1], 0.104, { seat: 0.226, color: 0x14182a, lip: 0xf08a1c, open: 0.12 })); return m;
}
