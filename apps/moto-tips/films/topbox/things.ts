// The one new prop of this film: a topbox with a lid that opens. Everything it carries is borrowed.
import { Group, MeshPhysicalMaterial } from "three";
import { shade, std } from "../../../moto-gas/util";
import { board, box, cyl } from "../../lib/props";

/** 0.44 long, 0.42 wide, 0.33 tall with the lid shut; origin under its floor, back to +x. `open` 0..1. */
export class Topbox {
  root = new Group(); private lid = new Group();
  constructor(limit = false) {
    const k = std(0x1b1c1f, 0.55), g = new MeshPhysicalMaterial({ color: 0x2a2c31, roughness: 0.35, clearcoat: 0.5 }), red = std(0xb01616, 0.2, 0, { emissive: 0xff1a10, emissiveIntensity: 0.25 }), al = std(0xb9bec6, 0.3, 0.8);
    this.root.add(box(0.42, 0.02, 0.4, k, 0, 0.01, 0, 0.008), box(0.02, 0.18, 0.4, g, -0.21, 0.1, 0, 0.008), box(0.02, 0.18, 0.4, g, 0.21, 0.1, 0, 0.008), box(0.42, 0.18, 0.02, g, 0, 0.1, 0.2, 0.008), box(0.42, 0.18, 0.02, g, 0, 0.1, -0.2, 0.008), box(0.012, 0.06, 0.3, red, 0.222, 0.13, 0, 0.004), box(0.02, 0.05, 0.06, al, 0.225, 0.185, 0, 0.004), cyl(0.012, 0.012, 0.02, k, 0, 0.09, 0.212));
    for (const z of [-0.12, 0.12]) this.root.add(box(0.5, 0.02, 0.03, al, -0.03, -0.012, z, 0.004));
    this.lid.position.set(-0.21, 0.19, 0); this.lid.add(box(0.45, 0.12, 0.43, g, 0.21, 0.062, 0, 0.05), box(0.44, 0.012, 0.42, al, 0.21, 0.004, 0, 0.004)); this.root.add(this.lid);
    if (limit) { const b = board(["LIMIT:", "BASAHIN"], 0.26, 0.13, "#ffd21f", "#16171a", 0.8, "#16171a"); b.position.set(0, 0.1, 0.212); this.root.add(b); }
    shade(this.root);
  }
  open(k: number) { this.lid.rotation.z = 1.75 * k; }
}
