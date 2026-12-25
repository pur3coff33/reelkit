// Kawasaki Bajaj Rouser 135 LS (the Pulsar 135 LS elsewhere): "pulsar 135 ls" by EmanuelRestrepoVelez, Sketchfab, CC BY 4.0. Changed:
// true size, spinning wheels.
import { MeshPhysicalMaterial, type Object3D } from "three";
import { bring, keep } from "./from";
import type { Model } from "./types";
export const file = "rouser.glb";
export function make(glb?: Object3D): Model {
  return bring(glb!, { turn: 90, front: [-320, 137, 137], rear: [322, 146, 146], base: 1.325, half: 0.08,
    mat: (n, old) => n === "glass" ? new MeshPhysicalMaterial({ color: 0x120914, transparent: true, opacity: 0.6, roughness: 0.05, clearcoat: 1, side: 2 }) : /plastico/.test(n) ? new MeshPhysicalMaterial({ map: old.map, color: old.color, roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.08, side: 2 }) : keep(old, { rough: /caucho/.test(n) ? 0.75 : 0.38, metal: /aluminio/.test(n) ? 0.45 : 0 }),
    fit: { hip: [0.24, 0.9, 0], hand: [-0.3, 1.05, 0.32], foot: [0.12, 0.33, 0.22], lean: 0.25, down: [0.06, 0, 0.38], back: [0.55, 0.98, 0], backFoot: [0.4, 0.42, 0.22] } });
}
