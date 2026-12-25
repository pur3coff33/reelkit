// The rooster: a scanned body (CC BY, see post.md) on legs built here, so it can run, peck, crow and ride a scooter.
// Metres, about life size (0.52 m). Its beak points to -x, like the scooter's front; left is +z.
import { BufferAttribute, CylinderGeometry, Group, LatheGeometry, Mesh, MeshStandardMaterial, type Object3D, Quaternion, SphereGeometry, Vector2, Vector3 } from "three";
import { clamp, shade, type V3 } from "./util";

const UP = new Vector3(0, 1, 0), HIP = 0.205, L1 = 0.105, L2 = 0.135;
/** The scan's colours are washed out: more saturation and contrast, done once on the shared geometry. */
export function brighten(body: Object3D) {
  body.traverse((o) => {
    const m = o as Mesh; if (!m.isMesh) return; const c = m.geometry.attributes.color as BufferAttribute; if (!c) return;
    const flat = 1, out = new Float32Array(c.count * 3);
    for (let i = 0; i < c.count; i++) {
      let r = c.getX(i) * flat, g = c.getY(i) * flat, b = c.getZ(i) * flat; const l = 0.3 * r + 0.55 * g + 0.15 * b, s = 1.55;
      const f = (v: number) => clamp(l + (v - l) * s, 0, 1) ** 1.25; r = f(r); g = f(g); b = f(b); out.set([r, g, b], i * 3);
    }
    m.geometry.setAttribute("color", new BufferAttribute(out, 3));
    m.material = new MeshStandardMaterial({ vertexColors: true, roughness: 0.72, side: 2 });
  });
}
type Leg = { thigh: Group; shank: Group; foot: Group; z: number };
export type RoosterPose = { at: V3; /** heading: 0 faces -x */ turn?: number; /** radians of the running cycle */ cycle?: number; run?: number; /** + beak down */ pitch?: number; roll?: number; squash?: number; /** sitting: legs folded forward */ sit?: number };
export const HEAD: V3 = [-0.115, 0.255, 0.02];
export class Rooster {
  root = new Group(); /** What it wears hangs here; the head's centre is HEAD. */ tilt = new Group(); private legs: Leg[] = [];
  constructor(scan: Object3D) {
    const inner = scan.clone(true); inner.position.set(0.055, 0, -0.015); this.tilt.add(inner); this.root.add(this.tilt);
    const skin = new MeshStandardMaterial({ color: 0xe0962c, roughness: 0.55 }), plume = new MeshStandardMaterial({ color: 0xb5531f, roughness: 0.85 }), claw = new MeshStandardMaterial({ color: 0x4a3a2a, roughness: 0.5 });
    const drum = new LatheGeometry([[0.0, 0.02], [0.03, 0.015], [0.042, -0.012], [0.036, -0.045], [0.022, -0.08], [0.011, -0.106], [0, -0.11]].map(([r, y]) => new Vector2(r, y)), 20);
    for (const z of [0.036, -0.036]) {
      const thigh = new Group(), shank = new Group(), foot = new Group();
      thigh.add(new Mesh(drum, plume));
      const s = new Mesh(new CylinderGeometry(0.0085, 0.0075, L2, 12), skin); s.position.y = -L2 / 2; const k = new Mesh(new SphereGeometry(0.0105, 12, 10), skin); shank.add(s, k);
      const spur = new Mesh(new CylinderGeometry(0.0008, 0.005, 0.026, 8), claw); spur.rotation.z = -1.9; spur.position.set(0.014, -L2 * 0.72, 0); shank.add(spur);
      for (const [a, l] of [[0, 0.058], [0.55, 0.05], [-0.55, 0.05], [Math.PI, 0.03]] as const) {
        const toe = new Group(), b = new Mesh(new CylinderGeometry(0.0042, 0.0062, l, 10), skin), c = new Mesh(new CylinderGeometry(0.0008, 0.004, 0.016, 8), claw);
        b.rotation.z = Math.PI / 2; b.position.x = -l / 2; c.rotation.z = Math.PI / 2 + 0.35; c.position.set(-l - 0.006, -0.002, 0); toe.add(b, c); toe.rotation.y = a; toe.position.y = 0.006; foot.add(toe);
      }
      this.root.add(thigh, shank, foot); this.legs.push({ thigh, shank, foot, z });
    }
    shade(this.root);
  }
  pose(p: RoosterPose) {
    const cyc = p.cycle ?? 0, run = p.run ?? 0, sit = p.sit ?? 0;
    this.root.visible = true; this.root.position.set(...p.at); this.root.rotation.set(p.roll ?? 0, p.turn ?? 0, 0, "YXZ");
    const bob = run * 0.016 * Math.cos(cyc * 2) - sit * 0.1, sq = p.squash ?? 0;
    this.tilt.position.set(0, HIP + bob, 0); this.tilt.children[0].position.y = -HIP; this.tilt.rotation.set(run * 0.07 * Math.sin(cyc), 0, (p.pitch ?? 0) + run * (0.16 + 0.05 * Math.sin(cyc * 2)));
    this.tilt.scale.set(1 + sq * 0.12, 1 - sq * 0.2, 1 + sq * 0.12);
    this.legs.forEach((l, i) => {
      const a = cyc + i * Math.PI, u = ((a / (2 * Math.PI)) % 1 + 1) % 1, st = 0.45, stride = 0.13;
      let fx: number, fy: number, toe = 0;
      if (u < st) { fx = -stride + 2 * stride * (u / st); fy = 0; toe = Math.max(0, u / st - 0.7) * 1.4; } else { const k = (u - st) / (1 - st); fx = stride - 2 * stride * k; fy = 0.105 * Math.sin(Math.PI * k); toe = 1.3 * Math.sin(Math.PI * Math.min(1, k * 1.2)); }
      fx = fx * run - 0.006 - sit * 0.13; fy = fy * run + sit * 0.025; toe *= run;
      const P = new Vector3(0.006, HIP - 0.005 + bob, l.z), F = new Vector3(fx, fy + 0.01, l.z * 1.15), to = F.clone().sub(P), d = Math.min(to.length(), (L1 + L2) * 0.995); to.normalize();
      const side = new Vector3(1, 0.1, 0); side.addScaledVector(to, -side.dot(to)).normalize(); // the hock points back
      const c = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1), K = P.clone().addScaledVector(to, L1 * c).addScaledVector(side, L1 * Math.sqrt(1 - c * c));
      const aim = (g: Group, from: Vector3, at: Vector3) => { g.position.copy(from); g.quaternion.copy(new Quaternion().setFromUnitVectors(UP, from.clone().sub(at).normalize())); };
      aim(l.thigh, P, K); aim(l.shank, K, P.clone().addScaledVector(to, d)); l.foot.position.copy(P).addScaledVector(to, d); l.foot.position.y -= 0.008; l.foot.rotation.z = toe;
    });
  }
}
