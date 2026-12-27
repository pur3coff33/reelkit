// Yamaha YZF-R3 (2017): "yamaha yzf-r3 2017" by EmanuelRestrepoVelez, Sketchfab, CC BY 4.0. Changed: true size, spinning wheels, paint.
import { MeshPhysicalMaterial, type Object3D } from "three";
import { bring, keep } from "./from";
import type { Model } from "./types";
import { rubber } from "./wheel";
export const file = "r3.glb";
export function make(glb?: Object3D): Model {
  const blue: MeshPhysicalMaterial[] = [];
  const m = bring(glb!, { turn: 90, front: [-3.245, -1.175, 1.285], rear: [2.81, -1.025, 1.373], base: 1.38, half: 0.1, drop: (p) => p.mat === "caucho_brillante" && p.max.x - p.min.x > 0.5 && p.max.y - p.min.y > 0.5, still: (p, front) => front && p.min.z < -0.0845,
    mat: (n, old) => { if (/plastico_negro\.001|metal_azul/.test(n)) { const p = new MeshPhysicalMaterial({ color: /azul/.test(n) ? 0x0a2a8c : 0x0b3fd0, roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.06, side: 2 }); blue.push(p); return p; } if (n === "vidrio") return new MeshPhysicalMaterial({ color: 0x0a0d14, transparent: true, opacity: 0.55, roughness: 0.05, clearcoat: 1, side: 2 }); if (n === "plastico_blanco") return keep(old, { color: 0xb8923c, rough: 0.35, metal: 0.8 }); if (n === "aluminio_blanco") return new MeshPhysicalMaterial({ color: 0xd9dde2, roughness: 0.32, metalness: 0.35, clearcoat: 0.4, side: 2 }); if (n === "luces_rojas") return keep(old, { color: 0xc4201a, rough: 0.2 }); return keep(old, { rough: /caucho/.test(n) ? 0.8 : 0.45 }); },
    fit: { hip: [0.24, 0.89, 0], hand: [-0.4, 0.9, 0.3], foot: [0.3, 0.36, 0.2], lean: 0.7, down: [0.1, 0, 0.38], back: [0.6, 1.0, 0], backFoot: [0.46, 0.5, 0.2] } });
  m.front.add(rubber(m.r[0], 0.108, 0.232)); m.rear.add(rubber(m.r[1], 0.14, 0.232)); // its own tyres had 28 sides
  m.paint = (c) => blue[0].color.set(c); return m;
}
