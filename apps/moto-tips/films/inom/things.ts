// Props only the drinking film needs: a weak phone signal, a loading ring, a cell, a woven mat.
import { Group, MeshBasicMaterial } from "three";
import { shade, std } from "../../../moto-gas/util";
import { box, cyl } from "../../lib/props"; import { ball, chrome } from "../../lib/props2";

/** Four signal bars, 0.4 m wide, facing ±z; `set(n)` lights n of them. */
export class Senyas { root = new Group(); private m = [0, 1, 2, 3].map(() => std(0x5a6068, 0.4, 0, { emissive: 0xff2a1c, emissiveIntensity: 0 })); constructor() { this.m.forEach((m, i) => this.root.add(box(0.075, 0.1 + i * 0.075, 0.03, m, -0.16 + i * 0.107, (0.1 + i * 0.075) / 2, 0, 0.012))); shade(this.root); } set(n: number) { this.m.forEach((m, i) => { m.emissiveIntensity = i < n ? 0.9 : 0; m.color.set(i < n ? 0xff3b2a : 0x5a6068); }); } }
/** The ring of dots a phone shows while it waits, 0.3 m across, facing ±z. */
export class Ikot { root = new Group(); private d = Array.from({ length: 8 }, (_, i) => { const m = new MeshBasicMaterial({ color: 0xffffff, transparent: true }), b = ball(0.026, m as never, 0.125 * Math.sin((i / 8) * 6.283), 0.125 * Math.cos((i / 8) * 6.283), 0); b.renderOrder = 14; this.root.add(b); return m; }); set(t: number) { const h = Math.floor(t * 11) % 8; this.d.forEach((m, i) => { m.opacity = 1 - 0.12 * ((h - i + 8) % 8); }); } }
/** Bars 1.5 m wide and 1.95 tall, feet on y = 0. */
export function rehas() { const g = new Group(), k = chrome(); for (let i = 0; i < 9; i++) g.add(cyl(0.016, 0.016, 1.95, k, -0.72 + i * 0.18, 0.975, 0, 20)); for (const y of [0.05, 0.98, 1.92]) g.add(box(1.52, 0.045, 0.035, std(0x3a3f46, 0.4, 0.7), 0, y, 0, 0.006)); return shade(g); }
/** A sleeping mat, 2.05 × 0.85 m. */
export function banig() { const g = new Group(), c = [0xc4161c, 0xf2c21a, 0x1f9d57, 0xe8d9a8, 0x7a3bd0, 0xe8d9a8]; for (let i = 0; i < 17; i++) g.add(box(0.119, 0.012, 0.85, std(c[i % 6], 0.9), -0.96 + i * 0.12, 0.006, 0, 0.002)); for (const z of [-0.3, 0, 0.3]) g.add(box(2.05, 0.004, 0.05, std(0xf7efd2, 0.9), 0, 0.0125, z, 0.001)); return shade(g); }
