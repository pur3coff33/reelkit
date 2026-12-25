// What the traffic film needs besides the bikes: cars of five kinds that share their shapes, and the odds and ends of a long wait.
// Metres; cars point to -x like everything on the street, tyres on y = 0, x = 0 halfway between the axles.
import { CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, Shape } from "three";
import { shade, std } from "../../../moto-gas/util";
import { box, cyl } from "../../lib/props";

export type Kind = "sedan" | "hatch" | "suv" | "van" | "bus";
type P2 = [number, number];
/** Side view: body outline over the sills from nose to tail, cabin outline, side windows, axles, tyre radius, half widths of body and cabin. */
const CARS: Record<Kind, { body: P2[]; cabin: P2[]; glass: P2[][]; ax: [number, number]; r: number; w: number; c: number; lamp: number; tail: number }> = {
  sedan: { body: [[-2.1, 0.3], [-2.16, 0.62], [-2.02, 0.8], [-1.0, 0.95], [1.55, 1.0], [2.14, 0.96], [2.2, 0.6], [2.12, 0.3]], cabin: [[-1.1, 0.93], [-0.3, 1.44], [0.2, 1.49], [0.85, 1.46], [1.62, 0.99]], glass: [[[-0.82, 0.99], [-0.24, 1.38], [0.22, 1.42], [0.22, 0.99]], [[0.3, 0.99], [0.3, 1.42], [0.82, 1.39], [1.34, 1.03], [1.3, 0.99]]], ax: [-1.32, 1.32], r: 0.32, w: 0.84, c: 0.68, lamp: 0.72, tail: 0.82 },
  hatch: { body: [[-1.72, 0.3], [-1.8, 0.62], [-1.66, 0.82], [-0.86, 0.98], [1.6, 1.02], [1.76, 0.7], [1.7, 0.3]], cabin: [[-1.02, 0.96], [-0.3, 1.5], [0.2, 1.56], [1.1, 1.52], [1.62, 1.0]], glass: [[[-0.74, 1.02], [-0.22, 1.43], [0.22, 1.49], [0.22, 1.02]], [[0.3, 1.02], [0.3, 1.49], [1.0, 1.45], [1.3, 1.08], [1.28, 1.02]]], ax: [-1.18, 1.14], r: 0.31, w: 0.82, c: 0.69, lamp: 0.74, tail: 0.92 },
  suv: { body: [[-2.12, 0.42], [-2.2, 0.86], [-2.06, 1.04], [-1.05, 1.14], [2.05, 1.16], [2.16, 0.8], [2.1, 0.42]], cabin: [[-1.2, 1.12], [-0.6, 1.74], [0.1, 1.82], [1.75, 1.78], [2.02, 1.14]], glass: [[[-0.92, 1.2], [-0.5, 1.66], [0.12, 1.73], [0.12, 1.2]], [[0.2, 1.2], [0.2, 1.73], [1.0, 1.72], [1.0, 1.2]], [[1.08, 1.2], [1.08, 1.72], [1.62, 1.69], [1.8, 1.2]]], ax: [-1.35, 1.33], r: 0.39, w: 0.9, c: 0.78, lamp: 0.92, tail: 1.02 },
  van: { body: [[-2.24, 0.34], [-2.32, 0.8], [-2.2, 1.12], [2.3, 1.16], [2.36, 0.7], [2.3, 0.34]], cabin: [[-2.2, 1.1], [-1.62, 1.92], [-1.2, 1.99], [2.2, 1.98], [2.31, 1.12]], glass: [[[-1.92, 1.2], [-1.5, 1.82], [-0.85, 1.85], [-0.85, 1.2]], [[-0.76, 1.2], [-0.76, 1.85], [0.64, 1.85], [0.64, 1.2]], [[0.74, 1.2], [0.74, 1.85], [2.02, 1.84], [2.1, 1.2]]], ax: [-1.42, 1.36], r: 0.34, w: 0.86, c: 0.81, lamp: 0.82, tail: 0.98 },
  bus: { body: [[-5.0, 0.4], [-5.08, 0.9], [-5.04, 1.5], [5.0, 1.5], [5.02, 0.4]], cabin: [[-5.04, 1.48], [-4.92, 2.9], [-4.7, 3.06], [4.9, 3.06], [5.0, 1.48]], glass: [0, 1, 2, 3, 4, 5].map((i): P2[] => [[-4.55 + i * 1.55, 1.6], [-4.55 + i * 1.55, 2.62], [-3.1 + i * 1.55, 2.62], [-3.1 + i * 1.55, 1.6]]), ax: [-3.2, 2.7], r: 0.48, w: 1.2, c: 1.2, lamp: 0.84, tail: 0.95 },
};
const K = { glass: 0, tyre: 0, hub: 0, dark: 0, lamp: 0, plate: 0 } as unknown as Record<string, MeshStandardMaterial>;
const mats = () => { if (!K.tyre) Object.assign(K, { glass: std(0x10161d, 0.06, 0.35, { envMapIntensity: 1.8 }), tyre: std(0x18191b, 0.88), hub: std(0xb4bac2, 0.25, 0.9), dark: std(0x1c1e22, 0.6), lamp: std(0xfff8e2, 0.12, 0, { emissive: 0xfff0c8, emissiveIntensity: 0.35 }), plate: std(0xf6f4ec, 0.5) }); return K; };
const poly = (p: P2[]) => { const s = new Shape(); p.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };
const slab = (s: Shape, half: number, bevel: number) => { const g = new ExtrudeGeometry(s, { depth: 2 * (half - bevel), bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, bevelOffset: -bevel, curveSegments: 10 }); g.translate(0, 0, -(half - bevel)); return g; };
const shapes = new Map<Kind, { body: ExtrudeGeometry; cabin: ExtrudeGeometry; glass: ExtrudeGeometry[]; tyre: CylinderGeometry; hub: CylinderGeometry }>();
function shape(k: Kind) {
  let s = shapes.get(k); if (s) return s; const c = CARS[k], b = new Shape(), R = c.r + 0.07, y0 = c.body[0][1]; b.moveTo(...c.body[0]); for (const p of c.body.slice(1)) b.lineTo(...p); for (const a of [c.ax[1], c.ax[0]]) { const d = Math.sqrt(R * R - (y0 - c.r) ** 2), q = Math.atan2(y0 - c.r, d); b.lineTo(a + d, y0); b.absarc(a, c.r, R, q, Math.PI - q, false); } b.closePath();
  const wide = k === "bus" ? 0.3 : 0.2, tyre = new CylinderGeometry(c.r, c.r, wide, 28), hub = new CylinderGeometry(c.r * 0.6, c.r * 0.6, wide + 0.01, 20); tyre.rotateX(Math.PI / 2); hub.rotateX(Math.PI / 2); shapes.set(k, (s = { body: slab(b, c.w, 0.07), cabin: slab(poly(c.cabin), c.c, 0.05), glass: c.glass.map((g) => slab(poly(g), c.c + 0.006, 0)), tyre, hub })); return s;
}
export type Car = { root: Group; kind: Kind; wheels: Mesh[]; tail: MeshStandardMaterial; paint: MeshPhysicalMaterial; /** nose and tail, x */ x: [number, number] };
/** A car. `tail.emissiveIntensity` is its brake light: 0.15 off, 3 hard on. */
export function car(kind: Kind, color: number): Car {
  const m = mats(), c = CARS[kind], s = shape(kind), root = new Group(), paint = new MeshPhysicalMaterial({ color, roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.08 }), tail = std(0xb01616, 0.25, 0, { emissive: 0xff1a10, emissiveIntensity: 0.15 }), wheels: Mesh[] = [], nose = c.body[1][0], end = Math.max(...c.body.map((p) => p[0]));
  root.add(new Mesh(s.body, paint), new Mesh(s.cabin, paint), ...s.glass.map((g) => new Mesh(g, m.glass)));
  const pane = (a: P2, b: P2, half: number) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), o = box(L * 0.84, 0.012, half * 1.8, m.glass, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0); o.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]); return o; }, n = c.cabin.length; root.add(pane(c.cabin[0], c.cabin[1], c.c), pane(c.cabin[n - 2], c.cabin[n - 1], c.c));
  for (const x of c.ax) for (const z of [-1, 1]) { const o = new Mesh(s.tyre, m.tyre); o.position.set(x, c.r, z * (c.w - 0.1)); o.add(new Mesh(s.hub, m.hub)); for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283, d = cyl(0.035, 0.035, 0.24, m.dark, Math.cos(a) * c.r * 0.38, Math.sin(a) * c.r * 0.38, 0, 8); d.rotation.x = Math.PI / 2; o.add(d); } root.add(o); wheels.push(o); }
  for (const z of [-1, 1]) root.add(box(0.12, 0.13, 0.36, m.lamp, nose + 0.075, c.lamp, z * (c.w - 0.24), 0.04), box(0.1, kind === "van" || kind === "suv" || kind === "bus" ? 0.3 : 0.15, 0.3, tail, end - 0.035, c.tail, z * (c.w - 0.2), 0.03), box(0.1, 0.12, 0.17, paint, c.cabin[0][0] + 0.32, c.cabin[0][1] + 0.12, z * (c.w + 0.07), 0.035));
  root.add(box(0.05, 0.16, c.w * 0.95, m.dark, nose + 0.03, c.lamp - 0.17, 0, 0.02), box(0.02, 0.13, 0.36, m.plate, end + 0.004, c.tail - 0.22, 0, 0.004), box(0.02, 0.13, 0.36, m.plate, nose - 0.008, c.lamp - 0.32, 0, 0.004)); return { root: shade(root), kind, wheels, tail, paint, x: [nose, end] };
}
export { CARS, DoubleSide, PlaneGeometry };
