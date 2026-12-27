// The same 125 with everything taken off and dressed as a cafe racer: cream and black paint, a flat brown seat with a hump, low bars, a round number plate.
import { MeshPhysicalMaterial, type Object3D } from "three";
import { gritTex, print, shade, std } from "../../../moto-gas/util";
import { make as tmx } from "../../../moto-tips/lib/bikes/tmx";
import type { Model } from "../../../moto-tips/lib/bikes/types";
import { box, cyl } from "../../../moto-tips/lib/props";
import { ball } from "../../../moto-tips/lib/props2";
export const file = "tmx.glb";
type Hue = (h: number, s: number, l: number) => [number, number, number] | undefined;
/** Blue paint to another colour, the foreign plate to white. */
export const hue = (h: number, s: number, l: number): Hue => (a, b, c) => (b > 0.25 && a > 0.55 && a < 0.75 ? [h, s, Math.min(0.94, c * l)] : b > 0.4 && a > 0.22 && a < 0.45 ? [0, 0, 0.45 + c * 0.5] : undefined);
export function make(glb?: Object3D): Model {
  const m = tmx(glb, hue(0.11, 0.55, 1.75)), tan = std(0x8a4b22, 0.55, 0, { bumpMap: gritTex(), bumpScale: 0.6 }), cream = new MeshPhysicalMaterial({ color: 0xefe2bf, roughness: 0.25, clearcoat: 1 });
  const seat = box(0.5, 0.06, 0.225, tan, 0.36, 0.795, 0, 0.028); m.root.add(seat); const hump = ball(1, cream, 0.7, 0.835, 0); hump.scale.set(0.19, 0.1, 0.13); m.root.add(hump, box(0.03, 0.085, 0.19, tan, 0.6, 0.86, 0, 0.012));
  for (const z of [-1, 1]) { const p = cyl(0.125, 0.125, 0.012, new MeshPhysicalMaterial({ map: print(512, 512, "#f7f1de", [{ text: "7", size: 330, y: 262, color: "#16171a" }]), roughness: 0.4 }), 0.3, 0.6, z * 0.17, 48); p.geometry.rotateY(Math.PI / 2); p.rotation.x = (z * Math.PI) / 2; m.root.add(p); }
  shade(m.root); return m;
}
