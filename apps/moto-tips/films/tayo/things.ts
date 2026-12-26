// What only this film needs: a hump, porridge running down, a pot lid.
import { ExtrudeGeometry, Group, Mesh, Shape } from "three";
import { clamp, shade, std } from "../../../moto-gas/util";
import { ball, chrome } from "../../lib/props2";
import { cyl } from "../../lib/props";

export const TAAS = 0.085;
/** A speed hump across the road, 0.5 long and 3.4 wide, striped yellow and black. */
export function hump(w = 3.4) {
  const g = new Group(), s = new Shape(), n = 24; s.moveTo(-0.25, 0); for (let i = 0; i <= n; i++) { const x = -0.25 + (0.5 * i) / n; s.lineTo(x, TAAS * Math.cos((Math.PI * x) / 0.5) ** 0.8 || 0); } s.lineTo(0.25, 0); s.closePath();
  const y = std(0xf2c01c, 0.8, 0, { envMapIntensity: 0.4 }), k = std(0x1b1c1f, 0.95, 0, { envMapIntensity: 0.25 }), N = 10, d = w / N; for (let i = 0; i < N; i++) { const m = new Mesh(new ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), i % 2 ? k : y); m.position.z = -w / 2 + i * d; g.add(m); } return shade(g);
}
/** How far a wheel `dx` from the middle of a hump is lifted. */
export const akyat = (dx: number) => (Math.abs(dx) < 0.34 ? TAAS * Math.cos((Math.PI * dx) / 0.68) ** 2 : 0);
/** Porridge running down from a bowl put on like a hat; `set(k)`: how far it has run. The rim is the origin. */
export class Tulo { root = new Group(); private d: Mesh[] = []; constructor() { const m = std(0xf0dcae, 0.3, 0, { clearcoat: 0.6 }); for (let i = 0; i < 9; i++) { const b = ball(0.016, m, 0, 0, 0), a = (i / 9) * 6.283; b.position.set(0.082 * Math.cos(a), 0, 0.082 * Math.sin(a)); this.d.push(b); this.root.add(b); } }
  set(k: number) { this.d.forEach((b, i) => { const l = clamp(k * (0.7 + 0.6 * ((i * 0.37) % 1))); b.scale.set(0.9, 0.6 + 3.2 * l, 0.9); b.position.y = -0.04 * l; }); } }
export function takip(r = 0.105) { const g = new Group(); g.add(cyl(r * 0.62, r, 0.022, chrome(), 0, 0.011, 0, 48), cyl(r * 0.2, r * 0.62, 0.008, chrome(), 0, 0.025, 0, 48), ball(0.012, std(0x17181a, 0.4), 0, 0.038, 0)); return shade(g); }
