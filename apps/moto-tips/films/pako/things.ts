// Things this film needs: a see-through pail with a hole, a tyre cut open two ways, soap bubbles, an old bicycle, a balloon.
import { DoubleSide, Group, Mesh, MeshPhysicalMaterial, SphereGeometry, TorusGeometry } from "three";
import { gritTex, rnd, shade, std, type V3 } from "../../../moto-gas/util";
import { ball, chrome, ringOf } from "../../lib/props2";
import { box, cyl, lathe, tube } from "../../lib/props";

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

/** A tyre cut through, ten times life size: tread up, two halves with a gap between them (`set(gap in metres)`), its top at y = 0.46. Air knocks from below. */
export class Hiwa {
  root = new Group(); private l = new Group(); private r = new Group(); private air: Mesh[] = [];
  constructor() {
    const rub = std(0x202225, 0.8, 0, { bumpMap: gritTex(), bumpScale: 1.5 }), cut = std(0x3c3f45, 0.9), cord = std(0xd8b45a, 0.6), lin = std(0x8a5a4a, 0.6);
    for (const [g, s] of [[this.l, -1], [this.r, 1]] as const) {
      g.add(box(0.7, 0.12, 0.3, rub, s * 0.35, 0.34, 0, 0.004), box(0.7, 0.1, 0.004, cut, s * 0.35, 0.34, 0.151, 0.001), box(0.7, 0.022, 0.302, lin, s * 0.35, 0.272, 0, 0.004)); for (const y of [0.305, 0.33]) g.add(box(0.7, 0.007, 0.003, cord, s * 0.35, y, 0.1535, 0.001));
      for (let i = 0; i < 5; i++) g.add(box(0.085, 0.062, 0.3, rub, s * (0.075 + i * 0.13), 0.428, 0, 0.012)); this.root.add(g);
    }
    for (let i = 0; i < 26; i++) { const b = ball(0.017, new MeshPhysicalMaterial({ color: 0x35b6ff, roughness: 0.1, clearcoat: 1, emissive: 0x1a7fd0, emissiveIntensity: 0.35 }), 0, 0, 0); this.air.push(b); this.root.add(b); } shade(this.root);
  }
  /** `out`: 0 the air bounces under the tyre, 1 it streams out of the gap. */
  set(t: number, gap = 0.012, out = 0) {
    this.l.position.x = -gap / 2; this.r.position.x = gap / 2; const q = rnd(5);
    this.air.forEach((b, i) => { const x0 = -0.36 + 0.72 * q(), z = 0.04 + 0.11 * q(), v = 1.4 + 1.2 * q(), p = q(); const u = (t * v + p) % 1, y = 0.05 + 0.19 * (1 - Math.abs(2 * u - 1)); if (!out) { b.position.set(x0 + 0.02 * Math.sin(t * 3 + i), y, z); return; } const e = (t * 1.3 + p) % 1, k = Math.min(1, e / 0.45); b.position.set(x0 * (1 - k) * (1 - 0.5 * out) + (e > 0.45 ? (x0 * 0.7) * (e - 0.45) : 0), e < 0.45 ? 0.08 + 0.18 * k : 0.26 + 1.1 * (e - 0.45), z); });
  }
}
/** A wheel sliced open towards us, a pink inner tube inside: r 0.3, middle at the origin. `set(air 0..1, t)`. */
export class Interior {
  root = new Group(); private tube: Mesh; private base: Float32Array;
  constructor() {
    const R = 0.245, p: [number, number][] = []; for (let i = 0; i <= 30; i++) { const a = 0.75 + (i / 30) * (6.283 - 1.5); p.push([R + 0.064 * Math.sin(a), 0.064 * Math.cos(a)]); }
    const s = lathe(p, std(0x1d1e20, 0.85, 0, { side: DoubleSide, bumpMap: gritTex(), bumpScale: 1.5 }), 120); s.rotation.x = Math.PI / 2; const h = cyl(0.17, 0.17, 0.05, std(0xd9dce1, 0.3, 0.7), 0, 0, -0.03, 64); h.rotation.x = Math.PI / 2; const c = cyl(0.045, 0.045, 0.09, std(0x2b2d31, 0.4, 0.7), 0, 0, 0, 40); c.rotation.x = Math.PI / 2;
    this.tube = new Mesh(new TorusGeometry(R, 0.05, 28, 140), new MeshPhysicalMaterial({ color: 0xff7fa6, roughness: 0.3, clearcoat: 0.6 })); this.base = Float32Array.from(this.tube.geometry.attributes.position.array); this.root.add(s, h, c, this.tube); shade(this.root); this.tube.castShadow = true;
  }
  set(air: number, t = 0) { const p = this.tube.geometry.attributes.position, b = this.base, f = 1 - air; for (let i = 0; i < p.count; i++) { const x = b[i * 3], y = b[i * 3 + 1], z = b[i * 3 + 2], l = Math.hypot(x, y), a = Math.atan2(y, x), k = 1 - f * (0.62 + 0.2 * Math.sin(a * 9 + 1) + 0.1 * Math.sin(a * 23)), r = 0.245 + (l - 0.245) * k - f * 0.02 * Math.sin(a * 5 + 2), d = f * 0.035 * Math.max(0, y / l + 0.4) + 0.002 * air * Math.sin(t * 9 + a * 3); p.setXYZ(i, (x / l) * r, (y / l) * r - d, z * k + f * 0.03); } p.needsUpdate = true; this.tube.geometry.computeVertexNormals(); }
}
/** Soap bubbles leaving a spot and rising; `power` 0..1. */
export class Bula {
  root = new Group(); private b: Mesh[] = [];
  constructor(n = 26) { const m = new MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.02, clearcoat: 1, transparent: true, opacity: 0.38, iridescence: 1, iridescenceIOR: 1.6, envMapIntensity: 2.2, depthWrite: false }); for (let i = 0; i < n; i++) { const s = new Mesh(new SphereGeometry(1, 28, 20), m); s.renderOrder = 8; this.b.push(s); this.root.add(s); } }
  set(t: number, at: V3, dir: V3, size = 0.03, power = 1, life = 1.5, spread = 0.12) { const q = rnd(9); this.b.forEach((s, i) => { const p = q(), a = q() * 6.283, k = 0.5 + 0.8 * q(), u = (t / life + p) % 1; s.visible = power > 0.01; s.position.set(at[0] + (dir[0] * k + spread * Math.cos(a)) * u + 0.015 * Math.sin(t * 4 + i), at[1] + dir[1] * k * u, at[2] + (dir[2] * k + spread * Math.sin(a)) * u); s.scale.setScalar(Math.max(0.0001, size * k * power * Math.min(1, u * 5) * (u > 0.95 ? 0.01 : 1))); }); }
}
/** An old man's bicycle, front at -x, wheels 0.33 on y = 0. `set(metres ridden)`; the pedals' middle is `BB`, crank 0.16. */
export class Bisikleta {
  root = new Group(); static BB: V3 = [0.02, 0.29, 0]; private w: Group[] = []; private crank = new Group();
  constructor(color = 0x1a7f3c) {
    const m = std(color, 0.3, 0.2), ch = chrome(), k = std(0x17181a, 0.7), W: V3 = [0.5, 0.33, 0], F: V3 = [-0.55, 0.33, 0], S: V3 = [0.17, 0.74, 0], H: V3 = [-0.37, 0.8, 0], B = Bisikleta.BB;
    for (const c of [W, F]) { const g = new Group(), t = new Mesh(new TorusGeometry(0.312, 0.018, 14, 90), k), r = new Mesh(new TorusGeometry(0.292, 0.008, 10, 90), ch); g.add(t, r); for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.283; g.add(tube([[0, 0, i % 2 ? 0.02 : -0.02], [Math.cos(a) * 0.29, Math.sin(a) * 0.29, 0]], 0.0015, ch, 2)); } g.position.set(...c); this.w.push(g); this.root.add(g); }
    const pipe = (a: V3, b: V3, r = 0.014) => this.root.add(tube([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], b], r, m, 8)); pipe(B, S); pipe(S, H); pipe(B, [-0.39, 0.72, 0]); for (const z of [-0.035, 0.035]) { pipe([W[0], W[1], z], [B[0], B[1], z * 0.6], 0.008); pipe([W[0], W[1], z], [S[0], S[1] - 0.02, z * 0.4], 0.007); pipe([F[0], F[1], z], [H[0] - 0.02, H[1] - 0.06, z * 0.7], 0.01); }
    this.root.add(cyl(0.011, 0.011, 0.14, ch, 0.18, 0.8, 0), box(0.24, 0.05, 0.13, std(0x5a3218, 0.6), 0.2, 0.88, 0, 0.022), tube([[-0.36, 0.8, 0], [-0.34, 1.0, 0], [-0.33, 1.02, 0.12], [-0.22, 1.02, 0.25], [-0.12, 1.01, 0.27]], 0.011, ch, 30), tube([[-0.36, 0.8, 0], [-0.34, 1.0, 0], [-0.33, 1.02, -0.12], [-0.22, 1.02, -0.25], [-0.12, 1.01, -0.27]], 0.011, ch, 30), ball(0.03, ch, -0.26, 1.045, 0.17));
    const ring = new Mesh(new TorusGeometry(0.085, 0.007, 10, 48), ch); this.crank.add(ring); for (const s of [-1, 1]) { this.crank.add(box(0.018, 0.16, 0.012, ch, 0, s * 0.08, s * 0.05, 0.004), box(0.09, 0.02, 0.07, k, 0, s * 0.16, s * 0.09, 0.006)); } this.crank.position.set(...B); this.root.add(this.crank); shade(this.root);
  }
  /** Turns wheels and pedals; gives where the left (+z) and right feet are. */
  set(pos: number): [V3, V3] { for (const w of this.w) w.rotation.z = pos / 0.33; const a = pos / 0.8; this.crank.rotation.z = a; const B = Bisikleta.BB, f = (s: number): V3 => [B[0] - s * 0.16 * Math.sin(a), B[1] + s * 0.16 * Math.cos(a) + 0.01, s * 0.12]; return [f(1), f(-1)]; }
}
/** The front half of a balloon seller's stock: one balloon with its knot, the string's end at the origin. */
export function balloon(color: number, r = 0.11) { const g = new Group(), m = new MeshPhysicalMaterial({ color, roughness: 0.12, clearcoat: 1 }), b = ball(1, m, 0, r * 1.25, 0), k = cyl(r * 0.02, r * 0.13, r * 0.15, m, 0, 0, 0, 16); b.scale.set(r, r * 1.2, r); g.add(b, k); return shade(g); }
/** Three leaves and two slices of tomato: all he eats on the first of January. */
export function lettuce() { const g = new Group(), m = std(0x6fbf3a, 0.7, 0, { side: DoubleSide }), r = std(0xe0402b, 0.3); for (let i = 0; i < 3; i++) { const a = i * 2.1, l = ball(1, m, 0.045 * Math.cos(a), 0.018, 0.04 * Math.sin(a)); l.scale.set(0.055, 0.012, 0.035); l.rotation.set(0.25, a, 0.3); g.add(l); } for (const x of [-0.03, 0.05]) { const c = cyl(0.022, 0.022, 0.007, r, x, 0.036, 0.045, 28); c.rotation.x = 0.4; g.add(c); } return shade(g); }
/** The tyre's own cave: a wide open casing with no wheel in it, middle at the origin, 0.42 to the tread. */
export function lungga() { const R = 0.33, p: [number, number][] = []; for (let i = 0; i <= 34; i++) { const a = 0.95 + (i / 34) * (6.283 - 1.9); p.push([R - 0.09 * Math.cos(a), 0.12 * Math.sin(a)]); } const m = lathe(p, std(0x2b2d31, 0.85, 0, { side: DoubleSide, bumpMap: gritTex(), bumpScale: 1.5 }), 140); m.rotation.x = Math.PI / 2; const n = cyl(0.007, 0.002, 0.1, std(0xc4cad2, 0.25, 0.9), 0.27, 0.27, 0.02, 14); n.rotation.z = Math.PI * 0.75; return shade(new Group().add(m, n)); }
/** A hole in a sidewall, facing +z, with cracks running from it. */
export function butas() { const g = new Group(), k = std(0x050506, 1), e = std(0x6b6e75, 0.9), h = cyl(0.026, 0.026, 0.004, k, 0, 0, 0, 24); h.rotation.x = Math.PI / 2; const o = new Mesh(new TorusGeometry(0.028, 0.005, 8, 32), e); g.add(h, o); for (let i = 0; i < 5; i++) { const a = i * 1.3 + 0.3, b = box(0.045, 0.006, 0.003, e, Math.cos(a) * 0.05, Math.sin(a) * 0.05, 0, 0.001); b.rotation.z = a; g.add(b); } return shade(g); }
/** One angel's wing of three rows of feathers; s = 1 the right one, root at the origin. */
export function wing(s: number) { const g = new Group(), m = std(0xffffff, 0.6); for (let r = 0; r < 3; r++) for (let i = 0; i < 6 - r; i++) { const f = ball(1, m, 0, 0, 0), a = 0.75 - i * 0.24, l = 0.2 - 0.045 * r - 0.012 * i, x0 = 0.05 + 0.028 * i; f.scale.set(l * 0.6, 0.024, 0.012); f.position.set(s * (x0 + Math.cos(a) * l * 0.55), 0.03 - 0.02 * i + Math.sin(a) * l * 0.55, 0.012 * r); f.rotation.z = s * a; g.add(f); } return shade(g); }
/** A tin pail, 0.2 tall. */
export function pailOf() { const m = std(0xb9bfc8, 0.3, 0.8, { side: DoubleSide }); return shade(new Group().add(lathe([[0, 0.004], [0.095, 0.004], [0.13, 0.2], [0.137, 0.203]], m), tube([[-0.13, 0.19, 0], [-0.09, 0.3, 0.02], [0, 0.34, 0.03], [0.09, 0.3, 0.02], [0.13, 0.19, 0]], 0.004, m, 30))); }
/** A farmer's hat of woven palm. */
export function salakot() { const m = std(0xd9b36a, 0.85, 0, { side: DoubleSide, bumpMap: gritTex(), bumpScale: 1.5 }); return shade(new Group().add(lathe([[0.225, -0.035], [0.16, 0.005], [0.105, 0.025], [0.1, 0.075], [0.075, 0.1], [0.001, 0.108]], m, 60), ringOf(0.106, 0.008, std(0xc4161c, 0.7), 0.034))); }
/** A nail: point at the origin, head 0.11 up. */
export function pako() { const g = new Group(), m = std(0xa9afb8, 0.3, 0.9); g.add(cyl(0.0055, 0.0015, 0.11, m, 0, 0.055, 0, 16), cyl(0.014, 0.014, 0.005, m, 0, 0.1125, 0, 24)); return shade(g); }
