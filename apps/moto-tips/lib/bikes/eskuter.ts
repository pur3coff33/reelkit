// A small electric scooter of no particular make: the moulding of mio.ts without its engine, exhaust and names, and with a motor in the hub, a battery under the floor and a basket.
import { Box3, Group, type Mesh, type MeshStandardMaterial } from "three";
import { shade, std } from "../../../moto-gas/util";
import { box, cyl, lathe, tube } from "../props";
import { make as mio } from "./mio";
import type { Model } from "./types";
/** A wire basket 0.2 deep (x), 0.17 tall, 0.3 wide, its floor on y = 0. */
export function basket() {
  const g = new Group(), m = std(0x24272b, 0.45, 0.4), W = 0.15, D = 0.1; for (const y of [0, 0.085, 0.17]) { const k = 0.86 + 0.14 * (y / 0.17); g.add(tube([[-D * k, y, -W * k], [D * k, y, -W * k], [D * k, y, W * k], [-D * k, y, W * k], [-D * k, y, -W * k]], 0.0045, m, 80)); }
  const bar = (x: number, z: number) => g.add(tube([[x * 0.86, 0, z * 0.86], [x, 0.17, z]], 0.003, m, 2)); for (let i = 0; i <= 8; i++) for (const x of [-D, D]) bar(x, -W + (i / 8) * 2 * W); for (let i = 1; i < 5; i++) for (const z of [-W, W]) bar(-D + (i / 5) * 2 * D, z); g.add(box(2 * D * 0.86, 0.004, 2 * W * 0.86, m, 0, 0, 0, 0.001)); return g;
}
export function make(): Model {
  const m = mio(), { root, front, rear } = m, keep = new Set<unknown>([front, rear, ...Object.values(m.parts ?? {})]), b = new Box3();
  for (const c of [...root.children]) { if (keep.has(c)) continue; b.setFromObject(c); if ((b.min.x > 0.13 && b.max.y < 0.5) || b.min.x > 0.83) root.remove(c); }
  root.traverse((o) => { const a = (o as Mesh).material as MeshStandardMaterial | undefined; if (a?.polygonOffset && a.transparent) o.visible = false; });
  const alu = std(0xc3c8cd, 0.3, 0.85), dark = std(0x17191c, 0.6), hub = lathe([[0.02, -0.05], [0.098, -0.046], [0.12, -0.03], [0.12, 0.03], [0.098, 0.046], [0.02, 0.05]], alu, 60); hub.rotation.x = Math.PI / 2; rear.add(hub); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; for (const s of [-1, 1]) { const n = cyl(0.006, 0.006, 0.004, dark, Math.cos(a) * 0.08, Math.sin(a) * 0.08, s * 0.049, 12); n.rotation.x = Math.PI / 2; rear.add(n); } }
  for (const z of [-0.085, 0.085]) { root.add(tube([[0.12, 0.33, z], [0.34, 0.315, z], [0.63, 0.25, z]], 0.02, dark, 24)); const n = cyl(0.026, 0.026, 0.03, alu, 0.63, 0.25, z * 1.12, 20); n.rotation.x = Math.PI / 2; root.add(n); }
  root.add(box(0.5, 0.1, 0.25, dark, 0.08, 0.215, 0, 0.02), box(0.36, 0.016, 0.256, std(0x35d07a, 0.4, 0, { emissive: 0x35d07a, emissiveIntensity: 0.5 }), 0.08, 0.215, 0, 0.004)); const k = basket(); k.position.set(-0.75, 0.6, 0); root.add(k, box(0.14, 0.02, 0.05, dark, -0.68, 0.595, 0, 0.004)); shade(root); return m;
}
