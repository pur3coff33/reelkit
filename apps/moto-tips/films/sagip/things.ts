// Things only this film needs: a first aid class dummy made of wood, a visor that opens, a kneeling pose, a warning triangle, two numbers to call, a first aid kit.
import { CylinderGeometry, Group, Mesh, MeshStandardMaterial, type MeshPhysicalMaterial, Object3D, PlaneGeometry, Quaternion, Vector3 } from "three";
import type { Pose, Rider } from "../../../moto-gas/rider";
import { clamp, print, shade, std, type V3, woodTex } from "../../../moto-gas/util";
import { box, cyl, tube } from "../../lib/props";
import { ball } from "../../lib/props2"; import { saUlo } from "../../lib/stage";

const KAHOY = 0xd9b27c;
/** Turns a person into the wooden dummy of a first aid class: nobody is hurt in this film. */
export function kahoy(p: Rider) {
  const m = new MeshStandardMaterial({ color: KAHOY, map: woodTex(), roughness: 0.62 }), dark = std(0x5a3a1c, 0.7); p.root.traverse((o) => { const x = o as Mesh; if (x.isMesh && /tshirt|jeans|shoes|male1591/.test(o.name)) { const old = x.material as MeshStandardMaterial; x.material = /tshirt/.test(o.name) ? Object.assign(m.clone(), { polygonOffset: old.polygonOffset, polygonOffsetFactor: old.polygonOffsetFactor, polygonOffsetUnits: old.polygonOffsetUnits, side: old.side, color: old.color.clone().set(0xc79a5e) }) : m; } });
  const face = new Group(), egg = ball(0.1, std(KAHOY, 0.6), 0, 0, 0); egg.scale.set(0.86, 1.2, 1.08); face.add(egg); for (const s of [-1, 1]) face.add(tube([[s * 0.018, 0.022, 0.106], [s * 0.034, 0.014, 0.1], [s * 0.05, 0.022, 0.09]], 0.0028, dark)); face.add(tube([[-0.018, -0.05, 0.099], [0, -0.053, 0.101], [0.018, -0.05, 0.099]], 0.0026, dark)); saUlo(p, face, [0, 1.5, 0.028]); return face;
}
/** Hinges a rider's visor at the ears: 0 shut, 1 open, below 0 gone with the helmet. */
export function bisor(p: Rider) {
  let v: Mesh | undefined; p.root.traverse((o) => { const m = o as Mesh, k = m.material as MeshPhysicalMaterial; if (m.isMesh && k?.transparent && Math.abs(k.opacity - 0.93) < 0.01) v = m; }); const g = new Object3D(); p.root.rotation.y = 0; g.position.set(0, 1.505, 0.03); p.root.add(g); p.root.updateMatrixWorld(true); if (v) g.attach(v); p.root.updateMatrixWorld(true); p.root.getObjectByName("head")!.attach(g); p.root.rotation.y = -Math.PI / 2;
  const q = g.quaternion.clone(), x = new Vector3(1, 0, 0), r = new Quaternion(); return (k: number) => { g.visible = k >= 0; g.quaternion.copy(q).multiply(r.setFromAxisAngle(x, -1.15 * clamp(k))); };
}
/** Kneeling on both knees, sitting on the heels, bent over what is in front (-x). */
export const luhod = (over: Partial<Pose> = {}): Pose => ({ hip: [0.12, 0.43, 0], lean: 0.95, nod: 0.45, turn: 0, handL: [-0.42, 0.22, 0.14], handR: [-0.42, 0.22, -0.14], footL: [0.5, 0.06, 0.12], footR: [0.5, 0.06, -0.12], toeL: 1.1, toeR: 1.1, twist: 0, grip: 0.3, ...over });
/** The red triangle that goes on the road behind a stopped vehicle, 0.45 m, facing +z. */
export function tatsulok() { const g = new Group(), r = std(0xf0301c, 0.3, 0, { emissive: 0xff2a10, emissiveIntensity: 0.35 }), a = 0.45; for (let i = 0; i < 3; i++) { const b = box(a, 0.055, 0.02, r, 0, 0, 0, 0.006), q = (i * Math.PI * 2) / 3; b.position.set(Math.sin(q) * a * 0.27, 0.2 - Math.cos(q) * a * 0.27, 0); b.rotation.z = q; g.add(b); } g.add(box(0.3, 0.014, 0.16, std(0x24262a, 0.6), 0, 0.03, 0, 0.004)); return shade(g); }
/** A phone 0.2 by 0.42 calling `n`, facing +z. */
export function tawagan(n: string, sub: string, bg: string) {
  const g = new Group(), t = print(600, 1260, bg, [{ text: n, size: 250, y: 470, color: "#ffffff" }, { text: sub, size: 62, y: 660, color: "#ffffff" }], (c) => { c.fillStyle = "#1fb45a"; c.beginPath(); c.arc(300, 1010, 105, 0, 7); c.fill(); c.strokeStyle = "#ffffff"; c.lineWidth = 30; c.lineCap = "round"; c.beginPath(); c.arc(300, 1070, 78, 3.75, 5.67); c.stroke(); }), f = new Mesh(new PlaneGeometry(0.186, 0.39), new MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.45, roughness: 0.3 })); f.position.z = 0.0112; g.add(box(0.2, 0.42, 0.02, std(0x17181b, 0.3, 0.5), 0, 0, 0, 0.009), f); return shade(g);
}
/** A first aid box 0.34 wide with a hinged lid, and what belongs in it. */
export class Kit {
  root = new Group(); lid = new Group();
  constructor() {
    const g = std(0x1f9d55, 0.45), w = std(0xffffff, 0.5), d = std(0x0e5c30, 0.7), gauze = std(0xfbf9f2, 0.95); this.root.add(box(0.34, 0.012, 0.2, g, 0, 0.006, 0, 0.004)); for (const [a, b, x, z] of [[0.34, 0.012, 0, 0.094], [0.34, 0.012, 0, -0.094], [0.012, 0.2, 0.164, 0], [0.012, 0.2, -0.164, 0]]) this.root.add(box(a, 0.12, b, g, x, 0.06, z, 0.004)); this.root.add(box(0.03, 0.014, 0.1, w, 0, 0.062, 0.101, 0.002).rotateZ(0), box(0.022, 0.066, 0.004, w, 0, 0.062, 0.102, 0.001), box(0.066, 0.022, 0.004, w, 0, 0.062, 0.102, 0.001)); (this.root.children[5] as Mesh).visible = false;
    for (const [x, z, r] of [[-0.11, 0.02, 0.034], [-0.04, 0.035, 0.03], [-0.05, -0.04, 0.032]] as V3[]) { const c = cyl(r, r, 0.07, gauze, x, 0.095, z, 40), h = cyl(r * 0.28, r * 0.28, 0.072, d, x, 0.095, z, 20); this.root.add(c, h); } const b = cyl(0.022, 0.022, 0.09, std(0x7a2d12, 0.15), 0.04, 0.1, -0.03, 32), cap = cyl(0.012, 0.012, 0.025, w, 0.04, 0.155, -0.03, 24), pads = box(0.08, 0.05, 0.07, std(0x8fc7ea, 0.6), 0.105, 0.1, 0.03, 0.004); this.root.add(b, cap, pads); for (const s of [-1, 1]) { const blade = box(0.012, 0.1, 0.004, std(0xc8cdd2, 0.25, 0.9), 0.1 + s * 0.006, 0.14, -0.045, 0.001), ring = new Mesh(new CylinderGeometry(0.016, 0.016, 0.006, 28, 1, true), std(0xe0261c, 0.4)); blade.rotation.z = s * 0.12; ring.rotation.x = Math.PI / 2; ring.position.set(0.1 + s * 0.016, 0.2, -0.045); this.root.add(blade, ring); }
    const top = box(0.345, 0.03, 0.205, g, 0, 0.015, 0.1, 0.006), v = box(0.03, 0.004, 0.1, w, 0, 0.032, 0.1, 0.001), h = box(0.1, 0.004, 0.03, w, 0, 0.032, 0.1, 0.001); this.lid.add(top, v, h); this.lid.position.set(0, 0.12, -0.1); this.root.add(this.lid); shade(this.root);
  }
  /** 0 shut … 1 open. */
  set(k: number) { this.lid.rotation.x = -1.95 * k; }
}
