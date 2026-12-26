// Things only this film needs: a five-gallon water bottle, a broom of coconut ribs, and a motorcycle with nothing on it but wheels and a handlebar.
import { CylinderGeometry, Group, InstancedMesh, Matrix4, MeshPhysicalMaterial, Quaternion, Vector3 } from "three";
import { clamp, mix, ramp, rnd, shade, std } from "../../../moto-gas/util";
import { cyl, lathe, tube } from "../../lib/props";
import { Gulong } from "../hangin/props"; import { arrow } from "../preno/props";

/** A blue round bottle of drinking water, 0.5 tall, standing at the origin. */
export function galon() {
  const g = new Group(), b = new MeshPhysicalMaterial({ color: 0x3f9be8, roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.72 }), w = std(0xf3f5f7, 0.4);
  g.add(lathe([[0, 0.005], [0.125, 0.005], [0.137, 0.02], [0.137, 0.1], [0.128, 0.112], [0.137, 0.124], [0.137, 0.215], [0.128, 0.227], [0.137, 0.24], [0.137, 0.33], [0.11, 0.385], [0.045, 0.415], [0.032, 0.425], [0.032, 0.47]], b), cyl(0.036, 0.036, 0.045, w, 0, 0.478, 0, 28), cyl(0.118, 0.118, 0.27, std(0x8ed0ff, 0.1), 0, 0.15, 0, 32));
  return shade(g);
}
/** Walis tingting, 0.72 long: stands on its handle at the origin, bristles up. */
export function walis() {
  const g = new Group(), n = 90, q = rnd(5), m = new InstancedMesh(new CylinderGeometry(0.0011, 0.0019, 1, 5), std(0xb98a4a, 0.8), n), M = new Matrix4(), up = new Vector3(0, 1, 0), Q = new Quaternion();
  for (let i = 0; i < n; i++) { const a = q() * 6.283, r = Math.sqrt(q()), l = 0.62 + 0.1 * q(), A = new Vector3(Math.cos(a) * r * 0.02, 0, Math.sin(a) * r * 0.02), B = new Vector3(Math.cos(a) * r * 0.085, l, Math.sin(a) * r * 0.05); const d = B.clone().sub(A); M.compose(A.clone().add(B).multiplyScalar(0.5), Q.setFromUnitVectors(up, d.clone().normalize()), new Vector3(1, d.length(), 1)); m.setMatrixAt(i, M); }
  m.castShadow = true; m.frustumCulled = false; g.add(m, cyl(0.0235, 0.022, 0.022, std(0xc4161c, 0.5), 0, 0.03, 0), cyl(0.033, 0.029, 0.018, std(0xc4161c, 0.5), 0, 0.17, 0), cyl(0.0195, 0.0195, 0.012, std(0x8a6231, 0.8), 0, 0.006, 0)); return shade(g);
}
/** Wheels, a fork and a handlebar, front at -x, 1.6 long: left grip blue, right grip red. `steer` + to its left, `lean` + to its left, `push` shows a hand's push on a grip. */
export class Balangkas {
  root = new Group(); private tilt = new Group(); private fork = new Group(); private front = new Gulong(0.25, 0.05); private rear = new Gulong(0.25, 0.05); private a = [1, -1].map((s) => { const x = new Group(), r = arrow(0.46, 0.2, "", s > 0 ? "#2f7bff" : "#e01b22"); r.rotation.x = -Math.PI / 2; r.position.x = -0.42; x.add(r); x.rotation.z = -0.95; x.position.set(0.05, 1.0, s * 0.3); return x; });
  constructor() {
    const k = std(0x2a2d33, 0.35, 0.6), s = std(0xc9ced4, 0.25, 1); this.rear.root.position.set(0.58, 0.25, 0); this.tilt.add(this.rear.root, tube([[0.58, 0.25, 0.07], [0.2, 0.42, 0.07], [-0.3, 0.78, 0.0]], 0.022, k), tube([[0.58, 0.25, -0.07], [0.2, 0.42, -0.07], [-0.3, 0.78, 0.0]], 0.022, k), tube([[0.72, 0.62, 0], [0.4, 0.62, 0], [0.12, 0.56, 0], [-0.3, 0.74, 0]], 0.028, k));
    this.fork.position.set(-0.33, 0, 0); this.front.root.position.set(-0.25, 0.25, 0); for (const z of [-0.075, 0.075]) this.fork.add(tube([[-0.25, 0.25, z], [0.03, 0.84, z]], 0.017, s)); this.fork.add(this.front.root, tube([[0.1, 0.98, 0.36], [0.05, 0.95, 0.12], [0.02, 0.9, 0], [0.05, 0.95, -0.12], [0.1, 0.98, -0.36]], 0.014, s));
    for (const z of [1, -1]) { const g = cyl(0.026, 0.026, 0.13, std(z > 0 ? 0x2f7bff : 0xe01b22, 0.45), 0.09, 0.977, z * 0.3, 28); g.rotation.x = Math.PI / 2; this.fork.add(g); } this.fork.add(...this.a); this.tilt.add(this.fork); this.root.add(this.tilt); shade(this.root);
  }
  set(o: { steer?: number; lean?: number; roll?: number; push?: [number, number] }) { this.fork.rotation.y = o.steer ?? 0; this.tilt.rotation.x = o.lean ?? 0; this.front.set(o.roll ?? 0); this.rear.set(o.roll ?? 0); this.a.forEach((x, i) => { const k = o.push?.[i] ?? 0; x.visible = k > 0.01; x.position.x = 0.12 + 0.1 * (1 - k); x.scale.setScalar(Math.max(0.01, k)); }); }
}
/** The way it goes when the left grip is pushed: a step to the right, then round to the left. u 0..1 → where, heading, steering, lean. */
export function daanan(u: number) {
  const at = (k: number): [number, number] => [0.62 - 1.3 * k, -0.075 * Math.sin(Math.PI * clamp(k / 0.5)) * (k < 0.5 ? 1 : 0) + 0.62 * clamp((k - 0.42) / 0.58) ** 2], a = at(u), b = at(Math.min(1.02, u + 0.01));
  return { x: a[0], z: a[1], turn: Math.atan2(b[1] - a[1], a[0] - b[0]), steer: mix(-0.42 * Math.sin(Math.PI * clamp(u / 0.42)), 0.2, ramp(u, 0.38, 0.62)), lean: 0.42 * ramp(u, 0.16, 0.58) };
}
