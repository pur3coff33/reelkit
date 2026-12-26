// Props only the registration film needs: a doctor's stethoscope, an air filter, and a bonus that flies away.
import { Group } from "three";
import { shade, std } from "../../../moto-gas/util";
import { board, box, cyl, tube } from "../../lib/props"; import { chrome } from "../../lib/props2"; import { wings } from "../hangin/props";

/** Worn round a rooster's neck (kit `wear`): the collar, and a tube down the front. */
export function istetoskop() { const g = new Group(), k = std(0x1d5fa8, 0.4), n = 20; g.add(tube(Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * 6.283; return [0.052 * Math.cos(a), 0.012 * Math.cos(a), 0.052 * Math.sin(a)] as [number, number, number]; }), 0.0065, k, 60), tube([[-0.05, -0.01, 0], [-0.075, -0.05, 0.01], [-0.08, -0.09, 0.012]], 0.0065, k, 20)); return shade(g); }
/** The round end that listens, facing +x. */
export function dibdib() { const g = new Group(), a = cyl(0.034, 0.03, 0.018, chrome(), 0, 0, 0, 40), b = cyl(0.036, 0.036, 0.006, std(0x16171a, 0.6), 0.011, 0, 0, 40); a.rotation.z = b.rotation.z = Math.PI / 2; g.add(a, b); return shade(g); }
/** A pleated air filter, 0.3 × 0.2, standing, facing +z; `set(k)`: 0 new … 1 filthy. */
export class Salaan {
  root = new Group(); private m = std(0xf4ecd2, 0.95); constructor() { const f = std(0x2a2d32, 0.6); this.root.add(box(0.32, 0.016, 0.05, f, 0, 0.008, 0, 0.004), box(0.32, 0.016, 0.05, f, 0, 0.212, 0, 0.004), box(0.016, 0.22, 0.05, f, -0.152, 0.11, 0, 0.004), box(0.016, 0.22, 0.05, f, 0.152, 0.11, 0, 0.004)); for (let i = 0; i < 18; i++) { const p = box(0.004, 0.19, 0.034, this.m, -0.136 + i * 0.016, 0.11, 0, 0.001); p.rotation.y = i % 2 ? 0.42 : -0.42; this.root.add(p); } shade(this.root); }
  set(k: number) { this.m.color.set(0xf4ecd2).lerp(std(0x2b2118).color, k); }
}
/** The thirteenth month: an envelope 0.42 m wide facing ±z, with wings; `flap` radians. */
export function sobre() { const g = new Group(), a = wings(), f = board(["13TH", "MONTH"], 0.42, 0.24, "#e8c98a", "#14284f", 0.82), b = board(["13TH", "MONTH"], 0.42, 0.24, "#e8c98a", "#14284f", 0.82); b.rotation.y = Math.PI; b.position.z = -0.02; a.root.scale.set(0.34, 0.34, 0.42); a.root.rotation.set(0, Math.PI / 2, 0.95); a.root.position.z = -0.012; g.add(f, b, a.root); return { root: g, flap: a.flap }; }
