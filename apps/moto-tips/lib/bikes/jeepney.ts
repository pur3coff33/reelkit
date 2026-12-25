// A Philippine jeepney: "Jeepney" by maclinmacalindong, Sketchfab, CC BY 4.0. Changed: true size, spinning wheels.
import { type Object3D } from "three";
import { bring, keep } from "./from";
import type { Model } from "./types";
export const file = "jeepney.glb";
export function make(glb?: Object3D): Model {
  return bring(glb!, { turn: -90, front: [-4.6, -1.2, 1.55], rear: [10.6, -1.2, 1.55], z: 0.83, base: 3.9, half: 1.05,
    mat: (n, old) => keep(old, { rough: 0.35, metal: 0.1 }), fit: { hip: [1.0, 1.15, 0.4], hand: [0.3, 1.3, 0.6], foot: [0.2, 0.6, 0.5], lean: 0, down: [0, 0, 0.5], back: [2, 1.1, 0.4], backFoot: [1.8, 0.6, 0.4] } });
}
