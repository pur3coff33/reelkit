// Things only this film needs: a pothole with eyes, a target on the road, and the banana plant people put in potholes.
import { CircleGeometry, DoubleSide, Group, IcosahedronGeometry, InstancedMesh, Matrix4, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, Quaternion, Shape, ShapeGeometry, SphereGeometry, Vector3 } from "three";
import { clamp, gritTex, print, rnd, shade, std, type V3 } from "../../../moto-gas/util";
import { cyl, tube } from "../../lib/props";
import { ball } from "../../lib/props2";

/** A pothole 0.9 wide lying on the road at the origin. Her face looks to +z; `set` opens the eyes, blinks, moves the pupils, cries. */
export class Lubak {
  root = new Group(); mukha = new Group(); private eyes: { g: Group; p: Group; lid: Group }[] = []; private lips = new Group(); private tear = ball(0.022, new MeshPhysicalMaterial({ color: 0x5bb8f5, roughness: 0.05, clearcoat: 1 }), 0, 0, 0);
  constructor() {
    const q = rnd(9), n = 26, R = (i: number) => 0.42 * (0.86 + 0.16 * Math.sin(i * 1.7) + 0.07 * Math.sin(i * 4.1 + 1)), pts = Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283; return [Math.cos(a) * R(i) * 1.12, Math.sin(a) * R(i) * 0.82] as const; });
    const flat = (k: number, y: number, m: MeshStandardMaterial) => { const s = new Shape(); pts.forEach(([x, z], i) => (i ? s.lineTo(x * k, z * k) : s.moveTo(x * k, z * k))); s.closePath(); const o = new Mesh(new ShapeGeometry(s), m); o.rotation.x = -Math.PI / 2; o.position.y = y; o.receiveShadow = true; return o; };
    this.root.add(flat(1.12, 0.003, std(0x35322f, 0.95, 0, { bumpMap: gritTex(), bumpScale: 3 })), flat(1, 0.005, std(0x12100f, 1, 0, { envMapIntensity: 0.2 })), flat(0.72, 0.007, std(0x1d1815, 1, 0, { envMapIntensity: 0.25 })));
    const rocks = new InstancedMesh(new IcosahedronGeometry(1, 0), std(0x3e3b38, 0.95), 74), M = new Matrix4(), Q = new Quaternion(); for (let i = 0; i < 74; i++) { const j = i % n, [x, z] = pts[j], k = 0.98 + 0.2 * q(), s = 0.016 + 0.03 * q() ** 2; M.compose(new Vector3(x * k + 0.03 * (q() - 0.5), s * 0.45, z * k + 0.03 * (q() - 0.5)), Q.setFromAxisAngle(new Vector3(q(), q(), q()).normalize(), q() * 6), new Vector3(s, s * 0.7, s)); rocks.setMatrixAt(i, M); } rocks.castShadow = rocks.receiveShadow = true; rocks.frustumCulled = false; this.root.add(rocks);
    const white = new MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.1, clearcoat: 1 }), brown = std(0x6a3d1c, 0.2), black = std(0x0a0a0b, 0.1), skin = std(0x4a4642, 0.9, 0, { side: DoubleSide });
    for (const s of [-1, 1]) { const g = new Group(), p = new Group(), lid = new Group(); g.position.set(s * 0.125, 0.0, 0.02); g.add(ball(0.108, white, 0, 0.09, 0)); p.position.y = 0.09; const i = ball(0.052, brown, 0, 0, 0.082); i.scale.z = 0.5; const b = ball(0.033, black, 0, 0, 0.1); b.scale.z = 0.4; const h = ball(0.012, std(0xffffff, 0.1, 0, { emissive: 0xffffff, emissiveIntensity: 0.6 }), -0.018, 0.022, 0.11); p.add(i, b, h);
      const cap = new Mesh(new SphereGeometry(0.116, 40, 20, 0, 6.283, 0, 1.45), skin); lid.position.y = 0.09; lid.add(cap); for (let k = -2; k <= 2; k++) { const a = k * 0.42, x = Math.sin(a) * 0.108, z = Math.cos(a) * 0.108; lid.add(tube([[x, 0.012, z], [x * 1.22, 0.02, z * 1.22], [x * 1.42, 0.055, z * 1.36]], 0.0055, black, 12)); }
      g.add(p, lid); this.eyes.push({ g, p, lid }); this.mukha.add(g); }
    const red = new MeshPhysicalMaterial({ color: 0xd3163a, roughness: 0.2, clearcoat: 1 }); for (const s of [-1, 1]) { const u = ball(1, red, s * 0.032, 0.012, 0); u.scale.set(0.04, 0.02, 0.022); u.rotation.z = s * -0.35; this.lips.add(u); } const lo = ball(1, red, 0, -0.012, 0.002); lo.scale.set(0.05, 0.02, 0.024); this.lips.add(lo); this.lips.position.set(0, 0.035, 0.24); this.lips.rotation.x = -0.35; this.mukha.add(this.lips, this.tear); this.root.add(this.mukha); shade(this.root); this.set({ open: 0 });
  }
  /** `open` 0..1 the face comes up; `lid` 0 wide open … 1 shut (one number per eye allowed); `look` where the pupils go, radians; `tear` 0..1 falls; `kiss` puckers. */
  set(o: { open: number; lid?: number | [number, number]; look?: [number, number]; tear?: number; kiss?: number }) {
    const k = clamp(o.open); this.mukha.visible = k > 0.01; this.mukha.scale.set(1, Math.max(0.01, k), 1); const l = o.lid ?? 0.25, [a, b] = Array.isArray(l) ? l : [l, l];
    this.eyes.forEach((e, i) => { e.lid.rotation.x = -0.75 + 1.5 * (i ? b : a); e.p.rotation.set(-(o.look?.[1] ?? 0), o.look?.[0] ?? 0, 0); }); const q = o.kiss ?? 0; this.lips.scale.set(1.25 - 0.45 * q, 1.25 + 0.2 * q, 1.25 + 0.6 * q);
    const r = o.tear ?? 0; this.tear.visible = r > 0.01 && r < 1; this.tear.position.set(-0.14 - 0.02 * r, 0.07 - 0.07 * r * r, 0.125 + 0.05 * r); this.tear.scale.set(0.8, 1.2, 0.8);
  }
}
/** A target painted on the road, `d` across. */
export function puntirya(d = 0.8) { const m = new Mesh(new CircleGeometry(d / 2, 64), new MeshStandardMaterial({ roughness: 0.6, emissive: 0xffffff, emissiveIntensity: 0.25, polygonOffset: true, polygonOffsetFactor: -4, map: print(512, 512, "#ffffff", [], (c) => { for (const [r, k] of [[256, "#e01b22"], [205, "#ffffff"], [154, "#e01b22"], [103, "#ffffff"], [52, "#e01b22"]] as const) { c.fillStyle = k; c.beginPath(); c.arc(256, 256, r, 0, 7); c.fill(); } }) })); (m.material as MeshStandardMaterial).emissiveMap = (m.material as MeshStandardMaterial).map; m.rotation.x = -Math.PI / 2; m.position.y = 0.006; const g = new Group(); g.add(m); return g; }
/** A young banana plant, 0.9 tall, as drivers put in potholes to warn the others. */
export function saging() {
  const g = new Group(), st = std(0x8fae4a, 0.7), lf = new MeshStandardMaterial({ color: 0x3f9a34, roughness: 0.55, side: DoubleSide }); g.add(cyl(0.026, 0.04, 0.46, st, 0, 0.23, 0, 24));
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3, up = 0.55 + 0.2 * (i % 3), p = new PlaneGeometry(0.17, 0.62, 6, 18), at = p.attributes.position; for (let j = 0; j < at.count; j++) { const x = at.getX(j), v = (at.getY(j) + 0.31) / 0.62, w = Math.sin(Math.PI * Math.min(1, 0.08 + v * 0.95)) ** 0.6, r = 0.02 + 0.5 * v * Math.cos(up * (1 - v * 0.9)), y = 0.44 + 0.5 * v * Math.sin(up + 0.35) - 0.42 * v * v; const d: V3 = [r, y + 0.25 * Math.abs(x * w), x * w]; at.setXYZ(j, d[0], d[1], d[2]); } p.computeVertexNormals(); const m = new Mesh(p, lf); m.rotation.y = a; g.add(m); }
  return shade(g);
}
