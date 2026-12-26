// Things only this film needs: a cat that does not move for anybody, a barangay basketball ring, strips of road in proportion.
import { CircleGeometry, DoubleSide, Group, Mesh, MeshStandardMaterial, TorusGeometry } from "three";
import { print, shade, std, type V3 } from "../../../moto-gas/util";
import { board, box, cyl, tube } from "../../lib/props";
import { ball } from "../../lib/props2";

/** A marmalade cat sitting like a loaf of bread, 0.3 tall, looking +z. */
export class Pusa {
  root = new Group(); head = new Group(); private eyes: Mesh[] = []; private pupils: Mesh[] = []; private tail = new Group();
  constructor(color = 0xe08a35, dark = 0xb0581a) {
    const m = std(color, 0.95), d = std(dark, 0.95), w = std(0xfbf3e4, 0.95), k = std(0x101010, 0.2), pink = std(0xe88f8a, 0.6);
    const body = ball(0.13, m, 0, 0.105, -0.01); body.scale.set(0.88, 0.8, 1.25); const chest = ball(0.082, w, 0, 0.1, 0.088); chest.scale.set(0.85, 1, 0.8); this.root.add(body, chest);
    for (const z of [-0.115, -0.07, -0.025, 0.02]) { const f = Math.sqrt(1 - ((z + 0.01) / 0.1625) ** 2), pts: V3[] = []; for (let i = -4; i <= 4; i++) { const a = i * 0.24; pts.push([Math.sin(a) * 0.1155 * f, 0.105 + Math.cos(a) * 0.105 * f, z]); } this.root.add(tube(pts, 0.006, d)); }
    for (const s of [-1, 1]) { const p = ball(0.024, w, s * 0.034, 0.018, 0.155); p.scale.set(1, 0.75, 1.3); this.root.add(p); }
    this.tail.add(tube([[0, 0.05, -0.15], [0.09, 0.03, -0.165], [0.15, 0.028, -0.08], [0.14, 0.028, 0.03], [0.1, 0.026, 0.1]], 0.019, m), ball(0.021, w, 0.098, 0.027, 0.104)); this.root.add(this.tail);
    const face = ball(0.076, m, 0, 0, 0); face.scale.set(1.12, 0.94, 0.94); this.head.add(face); for (const x of [-0.022, 0, 0.022]) this.head.add(tube([[x, 0.071, 0.005], [x * 0.9, 0.062, 0.034], [x * 0.7, 0.046, 0.054]], 0.0038, d));
    for (const s of [-1, 1]) { const ear = cyl(0.002, 0.031, 0.056, m, s * 0.047, 0.076, 0, 20), inn = cyl(0.001, 0.02, 0.04, pink, s * 0.046, 0.073, 0.012, 16); ear.rotation.z = inn.rotation.z = -s * 0.32; const muz = ball(0.023, w, s * 0.016, -0.026, 0.06); this.head.add(ear, inn, muz);
      const e = ball(0.0215, std(0xc6dd4a, 0.12, 0, { emissive: 0x8aa020, emissiveIntensity: 0.25 }), s * 0.033, 0.012, 0.055), p = ball(0.0125, k, s * 0.0345, 0.012, 0.0665); this.eyes.push(e); this.pupils.push(p); this.head.add(e, p); for (const y of [-0.004, 0.004]) this.head.add(tube([[s * 0.026, -0.026 + y, 0.074], [s * 0.066, -0.024 + y * 3, 0.07], [s * 0.1, -0.028 + y * 5, 0.055]], 0.0009, w)); }
    const n = ball(0.0085, pink, 0, -0.011, 0.079); n.scale.set(1.25, 0.8, 0.7); this.head.add(n); this.head.position.set(0, 0.222, 0.1); this.root.add(this.head); shade(this.root); this.set({});
  }
  /** `lid` 0 open … 1 shut, `pupil` 0 slits … 1 round, head `turn` to its left and `nod` down, `tail` flick. */
  set({ lid = 0, pupil = 0.3, turn = 0, nod = 0, tail = 0, tilt = 0 }) { this.eyes.forEach((e) => e.scale.set(1, Math.max(0.08, 1 - 0.92 * lid), 0.8)); this.pupils.forEach((p) => { p.scale.set(0.35 + 0.7 * pupil, (1.05 - 0.15 * pupil) * Math.max(0.06, 1 - 1.05 * lid), 0.7); }); this.head.rotation.set(nod, turn, tilt); this.tail.rotation.y = tail; }
}
/** A barangay ring on a pole, 3.4 m, facing +z. */
export function court() {
  const g = new Group(), p = std(0x2f6fb0, 0.6), r = std(0xe5531c, 0.5), n = std(0xf4f4ee, 0.9); g.add(cyl(0.06, 0.07, 3.0, p, 0, 1.5, -0.3), box(0.08, 0.08, 0.32, p, 0, 2.85, -0.16));
  const b = board([], 1.3, 0.9, "#f6f4ec", "#c4161c", 0.8, "#c4161c"); b.position.set(0, 2.95, 0); g.add(b); for (const [w, h, x, y] of [[0.5, 0.035, 0, 2.99], [0.5, 0.035, 0, 2.66], [0.035, 0.36, -0.235, 2.825], [0.035, 0.36, 0.235, 2.825]]) g.add(box(w, h, 0.012, std(0xc4161c, 0.6), x, y, 0.03));
  const ring = new Mesh(new TorusGeometry(0.23, 0.016, 12, 48), r); ring.rotation.x = Math.PI / 2; ring.position.set(0, 2.66, 0.28); g.add(ring); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283, c = ((i + 1.5) / 12) * 6.283; for (const [q, o] of [[a, c], [c, a]]) g.add(tube([[Math.cos(q) * 0.225, 2.65, 0.28 + Math.sin(q) * 0.225], [Math.cos((q + o) / 2) * 0.17, 2.45, 0.28 + Math.sin((q + o) / 2) * 0.17], [Math.cos(o) * 0.13, 2.24, 0.28 + Math.sin(o) * 0.13]], 0.005, n)); }
  return shade(g);
}
/** A strip of road from z = 0 to z = len, 0.13 wide, top at y = 0.012, with a line where it ends. */
export function landas(len: number, line = 0xffffff) {
  const g = new Group(), a = std(0x3a3d42, 0.95, 0, { envMapIntensity: 0.3 }), w = std(0xf2f0e6, 0.8); g.add(box(0.13, 0.012, len, a, 0, 0.006, len / 2, 0.003)); for (let z = 0.03; z < len - 0.04; z += 0.055) g.add(box(0.006, 0.0012, 0.028, w, 0, 0.0124, z + 0.014, 0.0004)); g.add(box(0.13, 0.0016, 0.01, std(line, 0.7), 0, 0.0126, len - 0.006, 0.0004)); return shade(g);
}
/** A speed limit sign on a post, its middle at the origin, facing +z. */
export function hangganan(n: string, r = 0.34) { const g = new Group(), face = new Mesh(new CircleGeometry(r * 0.99, 64), new MeshStandardMaterial({ roughness: 0.5, map: print(512, 512, "#f8f6ef", [{ text: n, size: 250, y: 268, color: "#17181b" }], (c) => { c.strokeStyle = "#d8141c"; c.lineWidth = 62; c.beginPath(); c.arc(256, 256, 222, 0, 7); c.stroke(); }) })), back = cyl(r, r, 0.014, std(0x9aa1a9, 0.4, 0.6), 0, 0, -0.008, 64); back.rotation.x = Math.PI / 2; g.add(back, face, cyl(0.025, 0.025, 2.0, std(0x9aa1a9, 0.4, 0.6), 0, -0.9, -0.04)); return shade(g); }
/** Bath water with a rim of light, radius r, top at y = 0. */
export const tubig = (r: number) => cyl(r, r * 0.95, 0.02, std(0x8fd0ea, 0.08, 0, { side: DoubleSide, transparent: true, opacity: 0.82 }), 0, -0.01, 0, 48);
