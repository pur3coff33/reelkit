// Things only this film needs: a see-through pail with a hole near the bottom, and the flat part of a flat tyre.
import { DoubleSide, Group, MeshPhysicalMaterial } from "three";
import { shade, std } from "../../../moto-gas/util";
import { ball, chrome, ringOf } from "../../lib/props2";

import { cyl, lathe, tube } from "../../lib/props";

/** Stands at the origin, 0.34 tall, water inside: `set(0..1)`. The hole is on its +x side, 0.09 up. */
export class Linaw {
  root = new Group(); hole: [number, number, number] = [0.143, 0.09, 0]; private w = cyl(1, 1, 1, new MeshPhysicalMaterial({ color: 0x2f9be8, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.78 }), 0, 0, 0, 56);
  constructor() {
    const p = new MeshPhysicalMaterial({ color: 0xeaf6ff, roughness: 0.06, clearcoat: 1, transparent: true, opacity: 0.26, side: DoubleSide, depthWrite: false }), b = lathe([[0, 0.004], [0.125, 0.004], [0.13, 0.01], [0.168, 0.34], [0.18, 0.342], [0.18, 0.332], [0.17, 0.33]], p, 72); b.renderOrder = 9;
    const patch = ringOf(0.017, 0.006, std(0xd8241c, 0.4), 0); patch.rotation.set(0, 0, Math.PI / 2 - 0.115); patch.position.set(...this.hole);
    this.root.add(this.w, b, ringOf(0.176, 0.006, std(0x1f8fd6, 0.3), 0.338), patch, tube([[-0.176, 0.32, 0], [-0.13, 0.47, 0.06], [0, 0.52, 0.08], [0.13, 0.47, 0.06], [0.176, 0.32, 0]], 0.005, chrome(), 40)); shade(this.root); b.castShadow = false;
  }
  set(k: number) { const h = Math.max(0.004, 0.31 * k), r = 0.128 + 0.115 * h * 0.5; this.w.scale.set(r, h, r); this.w.position.y = 0.012 + h / 2; }
}
/** The bulge where a flat tyre meets the ground. */
export function lupaypay() { const g = new Group(), b = ball(1, std(0x1b1b1d, 0.85), 0, 0, 0); b.scale.set(0.15, 0.034, 0.055); g.add(b); return shade(g); }
