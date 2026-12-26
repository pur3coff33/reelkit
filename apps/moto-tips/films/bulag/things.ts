// Only this film needs these: eyes that look and shut, a big foam hand to wave, and a taxi's roof lamp.
import { Group, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, SphereGeometry } from "three";
import { clamp, print, shade, std } from "../../../moto-gas/util";
import { box, cyl, tube } from "../../lib/props"; import { ball } from "../../lib/props2";

/** An eyeball 0.1 in radius, centre at the origin, looking along +z. */
export class Mata {
  root = new Group(); private p = new Group(); private lid = new Group();
  constructor(iris = 0x6a3d1c, skin = 0xb9764f, lashes = true) {
    const white = new MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.15, clearcoat: 0.6 }), i = ball(0.05, std(iris, 0.25), 0, 0, 0.082), b = ball(0.027, std(0x0a0a0b, 0.15), 0, 0, 0.102), g = ball(0.009, std(0xffffff, 0.2, 0, { emissive: 0xffffff, emissiveIntensity: 0.6 }), 0.016, 0.018, 0.109); i.scale.z = 0.5; b.scale.z = 0.35;
    this.p.add(i, b, g); this.root.add(ball(0.1, white, 0, 0, 0), this.p); const m = std(skin, 0.75);
    for (const s of [1, -1]) { const half = new Group(), cap = new Mesh(new SphereGeometry(0.108, 40, 20, 0, 6.283, 0, 1.62), m); half.add(cap); if (lashes && s > 0) for (let k = -2; k <= 2; k++) { const a = k * 0.4, x = Math.sin(a) * 0.106, z = Math.cos(a) * 0.106; half.add(tube([[x, 0.008, z], [x * 1.16, 0.006, z * 1.16], [x * 1.3, 0.024, z * 1.28]], 0.0026, std(0x17120f, 0.7), 5)); } half.scale.y = s; this.lid.add(half); }
    this.root.add(this.lid);
  }
  /** `look` right and up, radians; `lid` 0 wide open … 1 shut. */
  set(x: number, y: number, lid: number) { this.p.rotation.set(-y, x, 0); const k = clamp(lid); this.lid.children[0].rotation.x = -1.02 + 1.02 * k; this.lid.children[1].rotation.x = 1.2 - 1.2 * k; }
}
/** A foam hand on a stick, 0.3 tall, held at the origin, palm to +z. */
export function kamay(color = 0xffc928) {
  const g = new Group(), m = std(color, 0.85), r = (x: number, y: number, l: number, a: number) => { const f = new Group(), c = cyl(0.0165, 0.0165, l, m, 0, l / 2, 0, 20); f.add(c, ball(0.0165, m, 0, l, 0)); f.position.set(x, y, 0); f.rotation.z = a; return f; }, palm = ball(1, m, 0, 0.14, 0); palm.scale.set(0.056, 0.054, 0.021); g.add(palm, cyl(0.007, 0.007, 0.13, std(0x9a6a38, 0.7), 0, 0.04, 0, 14));
  [-1.5, -0.5, 0.5, 1.5].forEach((i) => g.add(r(i * 0.0265, 0.172, 0.075 - 0.009 * Math.abs(i), -i * 0.13))); g.add(r(0.045, 0.125, 0.055, -1.05)); return shade(g);
}
/** A lit TAXI box for a car's roof, 0.5 wide across the car. */
export function taxi() { const g = new Group(), t = print(512, 170, "#ffffff", [{ text: "TAXI", size: 128, y: 92, color: "#16181d" }]), f = new MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.35, roughness: 0.5 }), w = std(0xffffff, 0.5), b = box(0.16, 0.17, 0.52, w, 0, 0.09, 0, 0.02); g.add(b); for (const s of [-1, 1]) { const p = new Mesh(new PlaneGeometry(0.48, 0.15), f); p.rotation.y = (s * Math.PI) / 2; p.position.set(s * 0.082, 0.09, 0); g.add(p); } return shade(g); }
