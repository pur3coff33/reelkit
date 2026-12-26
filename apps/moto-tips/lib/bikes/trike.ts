// A Filipino tricycle: the 125 of tmx.ts with a welded sidecar on its right (-z), roof over everybody, seats inside and behind.
// The sidecar is modelled here after the ones on Metro Manila and Calabarzon streets (stainless trim, painted panels, slogans).
import { BufferGeometry, DoubleSide, Float32BufferAttribute, Group, Mesh, MeshPhysicalMaterial, type Object3D, PlaneGeometry } from "three";
import { gritTex, print, shade, std, type V3 } from "../../../moto-gas/util";
import { box, cyl, glass, tube } from "../props";
import { file, make as tmx } from "./tmx";
import type { Model } from "./types";
import { spoked } from "./wheel";
export { file };
/** Hips of the passengers, best seats first: bench (2), behind the driver (2, sideways room), the little stool facing back (2). `face` 1 looks forward, -1 back. */
export const SEATS: { hip: V3; face: 1 | -1; foot: V3; hand: V3 }[] = [
  { hip: [0.4, 0.74, -0.68], face: 1, foot: [-0.1, 0.33, 0.09], hand: [0.05, 0.82, 0.12] }, { hip: [0.4, 0.74, -1.12], face: 1, foot: [-0.1, 0.33, 0.09], hand: [0.05, 0.82, 0.12] },
  { hip: [0.55, 0.9, 0], face: 1, foot: [0.35, 0.36, 0.2], hand: [0.3, 1.06, 0.18] }, { hip: [0.86, 0.95, 0], face: 1, foot: [0.6, 0.36, 0.22], hand: [0.62, 1.1, 0.18] },
  { hip: [-0.36, 0.62, -0.68], face: -1, foot: [0.02, 0.33, 0.08], hand: [-0.1, 0.72, 0.1] }, { hip: [-0.36, 0.62, -1.12], face: -1, foot: [0.02, 0.33, 0.08], hand: [-0.1, 0.72, 0.1] },
];
/** Top of the roof, for things tied on it. */
export const ROOF = 1.93;
/** A bent sheet: the line of points [x, y] pulled from z0 to z1. */
function sheet(p: [number, number][], z0: number, z1: number, m: MeshPhysicalMaterial) {
  const v: number[] = [], uv: number[] = [], ix: number[] = []; let l = 0; const L = p.reduce((a, q, i) => (i ? a + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0);
  p.forEach((q, i) => { if (i) l += Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]); v.push(q[0], q[1], z0, q[0], q[1], z1); uv.push(1, l / L, 0, l / L); if (i) { const a = i * 2; ix.push(a - 2, a - 1, a, a, a - 1, a + 1); } });
  const g = new BufferGeometry(); g.setAttribute("position", new Float32BufferAttribute(v, 3)); g.setAttribute("uv", new Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return new Mesh(g, m);
}
const arc = (x0: number, y0: number, x1: number, y1: number, bulge: number, n = 14): [number, number][] => Array.from({ length: n + 1 }, (_, i) => { const k = i / n, s = Math.sin(k * Math.PI) * bulge, dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy); return [x0 + dx * k - (dy / l) * s, y0 + dy * k + (dx / l) * s]; });
export function make(glb?: Object3D, bike = tmx): Model {
  const m = bike(glb), S = new Group(), st = std(0xd2d6db, 0.16, 1), dark = std(0x1c1d20, 0.7), vinyl = std(0x8c1d22, 0.5, 0, { bumpMap: gritTex(), bumpScale: 0.6 });
  const P = (map: ReturnType<typeof print>) => new MeshPhysicalMaterial({ map, roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.1, side: DoubleSide }), blue = "#0f4fa8", yel = "#ffd21f";
  const paint = new MeshPhysicalMaterial({ color: 0x0f4fa8, roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.1, side: DoubleSide }), z0 = -0.42, z1 = -1.36, mid = (z0 + z1) / 2, W = z0 - z1;
  // floor, frame, bumper
  S.add(box(1.5, 0.04, W, std(0x8d949c, 0.45, 0.8), 0, 0.3, mid, 0.01)); for (const z of [z0, z1]) { S.add(tube([[-0.84, 0.36, z], [-0.78, 0.27, z], [0.7, 0.27, z], [0.8, 0.33, z], [0.8, 1.76, z]], 0.017, st), tube([[-0.78, 0.92, z], [-0.62, 1.34, z], [-0.5, 1.78, z]], 0.016, st)); }
  S.add(tube([[-0.98, 0.42, z0 + 0.02], [-1.0, 0.42, mid], [-0.98, 0.42, z1 - 0.02]], 0.022, st), tube([[-0.96, 0.54, z0 - 0.06], [-0.98, 0.54, mid], [-0.96, 0.54, z1 + 0.06]], 0.013, st)); for (const z of [z0 - 0.12, z1 + 0.12]) S.add(tube([[-0.82, 0.36, z], [-0.98, 0.42, z], [-0.97, 0.54, z]], 0.012, st));
  // arms to the bike
  for (const [x, y] of [[-0.42, 0.34], [0.36, 0.34], [0.5, 0.62]] as const) S.add(tube([[x, y, z0], [x, y, -0.05]], 0.016, dark));
  // nose: painted, with the body number; windscreen above
  S.add(sheet([...arc(-0.76, 0.32, -0.8, 0.94, 0.12)], z0, z1, P(print(1024, 700, blue, [{ text: "TODA 143", size: 190, y: 130, color: "#ffffff" }], (c) => { c.fillStyle = yel; c.fillRect(0, 250, 1024, 26); c.fillStyle = "#d5202b"; c.fillRect(0, 286, 1024, 20); })))); S.add(sheet(arc(-0.79, 0.95, -0.53, 1.72, 0.03, 8), z0 - 0.03, z1 + 0.03, glass({ side: DoubleSide, opacity: 0.16 }) as MeshPhysicalMaterial), tube([[-0.8, 0.945, z0], [-0.8, 0.945, z1]], 0.014, st));
  for (const z of [z0 - 0.14, z1 + 0.14]) { const a = cyl(0.085, 0.07, 0.09, st, -0.93, 0.74, z), b = cyl(0.074, 0.074, 0.094, std(0xfff6dc, 0.1, 0, { emissive: 0xfff0c0, emissiveIntensity: 0.35 }), -0.936, 0.74, z), c = cyl(0.028, 0.028, 0.06, std(0xff9a1f, 0.2), -0.9, 0.58, z); for (const x of [a, b, c]) { x.rotation.z = Math.PI / 2; S.add(x); } }
  // kerb side: painted half panel behind the step, chrome rail
  const panel = (map: ReturnType<typeof print>, w: number, h: number, at: V3, ry: number) => { const o = new Mesh(new PlaneGeometry(w, h), P(map)); o.position.set(...at); o.rotation.y = ry; return o; };
  const slogan = print(1400, 760, blue, [{ text: "BASTA DRIVER", size: 150, y: 120, color: "#ffffff" }, { text: "SWEET LOVER", size: 150, y: 285, color: yel }], (c) => { c.fillStyle = yel; c.fillRect(0, 700, 1400, 24); });
  S.add(box(0.94, 0.5, 0.014, paint, 0.31, 0.57, z1, 0.006), panel(slogan, 0.92, 0.48, [0.31, 0.57, z1 - 0.009], Math.PI), tube([[-0.16, 0.83, z1], [0.79, 0.83, z1]], 0.013, st), tube([[-0.16, 0.3, z1], [-0.16, 0.83, z1]], 0.013, st), box(0.5, 0.025, 0.12, st, -0.46, 0.25, z1 - 0.07, 0.006));
  S.add(tube([[-0.1, 0.8, z0], [0.79, 0.8, z0]], 0.012, st), box(0.88, 0.4, 0.012, paint, 0.34, 0.56, z0, 0.005));
  // back: panel, window, slogan, mud flap
  S.add(panel(print(1200, 700, blue, [{ text: "KATAS NG", size: 150, y: 190, color: "#ffffff" }, { text: "OVERTIME", size: 210, y: 410, color: yel }], (c) => { c.fillStyle = "#d5202b"; c.fillRect(0, 580, 1200, 26); c.fillStyle = yel; c.fillRect(0, 616, 1200, 26); }), W, 0.62, [0.812, 0.64, mid], Math.PI / 2), box(0.012, 0.62, W, paint, 0.803, 0.64, mid, 0.004), box(0.012, 0.32, W, paint, 0.803, 1.6, mid, 0.004), tube([[0.81, 0.96, z0], [0.81, 0.96, z1]], 0.013, st));
  const flap = panel(print(700, 420, "#17181a", [{ text: "DISTANSYA", size: 116, y: 150, color: "#ffffff" }, { text: "AMIGO", size: 150, y: 300, color: yel }]), 0.36, 0.2, [0.83, 0.2, mid], Math.PI / 2); S.add(flap); for (const z of [z0 - 0.08, z1 + 0.08]) S.add(box(0.03, 0.1, 0.07, std(0xd21a1a, 0.2, 0, { emissive: 0x800000, emissiveIntensity: 0.4 }), 0.822, 0.42, z, 0.008));
  // seats
  S.add(box(0.44, 0.1, W - 0.06, vinyl, 0.46, 0.65, mid, 0.035), box(0.09, 0.5, W - 0.06, vinyl, 0.73, 0.94, mid, 0.035), box(0.42, 0.28, W - 0.08, std(0x8d949c, 0.45, 0.8), 0.48, 0.46, mid, 0.01), box(0.2, 0.06, W - 0.1, vinyl, -0.4, 0.53, mid, 0.022), box(0.04, 0.2, W - 0.14, st, -0.4, 0.41, mid, 0.006));
  // roof over everybody, with a chrome lip and a visor
  const roof = paint.clone(), zr0 = 0.46, zr1 = -1.5, rows = 12; for (let i = 0; i < rows; i++) { const f = (k: number) => { const z = zr0 + (zr1 - zr0) * k; return [z, ROOF - 0.16 * (2 * k - 1) ** 2] as const; }, [za, ya] = f(i / rows), [zb, yb] = f((i + 1) / rows), o = box(1.86, 0.02, Math.hypot(zb - za, yb - ya) + 0.004, roof, 0.1, (ya + yb) / 2, (za + zb) / 2, 0.002); o.rotation.x = -Math.atan2(yb - ya, za - zb) * -1; S.add(o); }
  const lip = (x: number) => tube(Array.from({ length: 9 }, (_, i) => { const k = i / 8; return [x, ROOF - 0.16 * (2 * k - 1) ** 2, zr0 + (zr1 - zr0) * k] as V3; }), 0.018, st); S.add(lip(-0.83), lip(1.03)); for (const z of [zr0, zr1]) S.add(tube([[-0.83, ROOF - 0.16, z], [1.03, ROOF - 0.16, z]], 0.018, st));
  S.add(tube([[0.92, 0.9, 0.1], [1.0, 1.1, 0.2], [1.0, ROOF - 0.1, 0.3]], 0.013, st), tube([[0.92, 0.9, -0.1], [1.0, 1.1, -0.2], [1.0, ROOF - 0.05, -0.25]], 0.013, st)); // the posts that hold it on the driver's side
  const visor = new Mesh(new PlaneGeometry(W + 0.5, 0.2), P(print(1500, 210, yel, [{ text: "GOD BLESS OUR TRIP", size: 140, y: 112, color: "#c4161c" }]))); visor.position.set(-0.852, ROOF - 0.2, mid + 0.12); visor.rotation.y = -Math.PI / 2; S.add(visor);
  // third wheel, fender
  const wheel = spoked(0.27, 0.036, { drum: 0.05 }); wheel.position.set(0.3, 0.27, -1.47); S.add(wheel, sheet(Array.from({ length: 15 }, (_, i) => { const a = 0.25 + (i / 14) * 2.6; return [0.3 + Math.cos(a) * 0.32, 0.27 + Math.sin(a) * 0.32]; }), -1.41, -1.55, new MeshPhysicalMaterial({ color: 0xd2d6db, metalness: 1, roughness: 0.18, side: DoubleSide }))); const axle = cyl(0.014, 0.014, 0.2, dark, 0.3, 0.27, -1.42); axle.rotation.x = Math.PI / 2; S.add(axle);
  shade(S); m.root.add(S); return { ...m, parts: { ...m.parts, side: S, wheel3: wheel }, paint: (c) => { paint.color.set(c); roof.color.set(c); } };
}
