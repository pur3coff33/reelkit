// Props only the phone film needs: a phone whose picture changes, a camera cut open with its lens on springs, a tray, an apple with something to say.
import { Group, type Mesh, type MeshStandardMaterial, MeshPhysicalMaterial } from "three";
import { print, shade, std, type V3 } from "../../../moto-gas/util";
import { box, cyl, lathe, tube } from "../../lib/props"; import { ball, chrome, ringOf } from "../../lib/props2";
import { phone } from "../hangin/props"; import { Lubid } from "../neutral/props";

/** The rider's own face: a selfie in a red helmet. `kind`: sharp, out of focus, or the barangay's camera. */
const mukha = (kind: "artista" | "malabo" | "cctv") => print(615, 1290, "#7fc4ee", kind === "cctv" ? [{ text: "BRGY CCTV 02", size: 62, y: 110, color: "#e9ffe9" }, { text: "03:14:07", size: 62, y: 1190, color: "#e9ffe9" }] : [], (c) => {
  c.save(); c.filter = kind === "artista" ? "none" : kind === "malabo" ? "blur(30px)" : "grayscale(1) contrast(0.75) brightness(0.62) blur(15px)";
  const sky = c.createLinearGradient(0, 0, 0, 1290); sky.addColorStop(0, "#58b2ea"); sky.addColorStop(0.62, "#ffe2a8"); sky.addColorStop(1, "#e08a4a"); c.fillStyle = sky; c.fillRect(-60, -60, 735, 1410);
  for (const [x, y, r, a] of [[90, 260, 60, 0.4], [520, 210, 84, 0.35], [560, 520, 50, 0.4], [60, 610, 70, 0.3]]) { c.fillStyle = `rgba(255,255,255,${a})`; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  c.fillStyle = "#f4f2ec"; c.beginPath(); c.ellipse(308, 1270, 330, 290, 0, 0, 7); c.fill(); c.fillStyle = "#c4161c"; c.beginPath(); c.ellipse(308, 660, 238, 292, 0, 0, 7); c.fill(); c.fillStyle = "#e8474c"; c.beginPath(); c.ellipse(250, 480, 70, 60, -0.5, 0, 7); c.fill();
  c.fillStyle = "#101216"; c.beginPath(); c.roundRect(112, 560, 392, 190, 80); c.fill(); c.fillStyle = "rgba(160,215,255,.75)"; c.beginPath(); c.ellipse(212, 610, 62, 20, -0.25, 0, 7); c.fill(); c.fillStyle = "#8f0f14"; c.fillRect(238, 838, 140, 18); c.fillRect(238, 876, 140, 18);
  c.fillStyle = "#e2a070"; c.save(); c.translate(536, 930); c.rotate(0.35); for (const x of [-34, 22]) { c.beginPath(); c.roundRect(x, -190, 42, 210, 20); c.fill(); } c.beginPath(); c.roundRect(-52, -20, 128, 150, 40); c.fill(); c.restore(); // two fingers up
  c.restore(); if (kind === "cctv") for (let y = 0; y < 1290; y += 9) { c.fillStyle = "rgba(0,0,0,.28)"; c.fillRect(0, y, 615, 3); }
});
const mapa = () => print(615, 1290, "#e9efe4", [{ text: "300 m", size: 130, y: 1120, color: "#ffffff" }], (c) => { c.strokeStyle = "#ffffff"; c.lineWidth = 60; for (const y of [260, 700]) { c.beginPath(); c.moveTo(0, y); c.lineTo(615, y - 60); c.stroke(); } c.strokeStyle = "#1b74e4"; c.lineWidth = 54; c.beginPath(); c.moveTo(310, 1000); c.lineTo(310, 670); c.lineTo(540, 640); c.lineTo(540, 0); c.stroke(); c.fillStyle = "#1a7f3c"; c.fillRect(0, 990, 615, 300); });
/** A phone, 0.225 × 0.455, its middle at the origin, screen to +z, cameras to -z. `set`: 0 sharp selfie, 1 blurred, 2 barangay CCTV, 3 map. */
export class Selpon {
  root: Group; private f: MeshStandardMaterial; private t = [mukha("artista"), mukha("malabo"), mukha("cctv"), mapa()];
  constructor() { this.root = phone(this.t[0]); this.f = (this.root.children[1] as Mesh).material as MeshStandardMaterial; const k = std(0x2b2e35, 0.3, 0.5), g = new Group(); g.add(box(0.1, 0.1, 0.012, k, 0.045, 0.155, -0.014, 0.01)); for (const [x, y] of [[0.068, 0.178], [0.068, 0.132], [0.022, 0.155]]) { const l = cyl(0.019, 0.019, 0.008, std(0x07080a, 0.05, 0.6), x, y, -0.022, 32), r = ringOf(0.02, 0.0028, chrome()); l.rotation.x = Math.PI / 2; r.rotation.x = 0; r.position.set(x, y, -0.025); g.add(l, r); } this.root.add(shade(g)); }
  set(i: number) { this.f.map = this.f.emissiveMap = this.t[i]; }
}
/** A spring from a to b, redrawn every frame. */
export class Muelle { rope: Lubid; root: Group; constructor(private turns = 6, r = 0.0035, color = 0xd9a441) { this.rope = new Lubid(turns * 6, r); this.root = this.rope.root; (((this.root.children[0] as Mesh).material) as MeshStandardMaterial).color.set(color); }
  set(a: V3, b: V3, w = 0.014) { const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1, n: V3 = [-(b[1] - a[1]) / d, (b[0] - a[0]) / d, 0]; this.rope.set((u) => { const e = Math.min(1, u * 8, (1 - u) * 8), q = u * this.turns * 6.283, s = w * e * Math.sin(q), z = w * e * Math.cos(q); return [a[0] + (b[0] - a[0]) * u + n[0] * s, a[1] + (b[1] - a[1]) * u + n[1] * s, a[2] + (b[2] - a[2]) * u + z]; }); } }
/** The inside of a phone's camera, 0.44 wide, facing +z: a case, and a lens that hangs in it from four springs. `set(case, lens)`: where each has moved to. */
export class Kamera {
  root = new Group(); case = new Group(); lens = new Group(); private sp = [0, 1, 2, 3].map(() => new Muelle(5, 0.0042));
  constructor() { const k = std(0x24272d, 0.4, 0.4); this.case.add(box(0.46, 0.46, 0.02, std(0x3a3f48, 0.6, 0.2), 0, 0, -0.09, 0.02), box(0.17, 0.13, 0.008, std(0x2c5f8f, 0.2, 0.5, { emissive: 0x1c4f9c, emissiveIntensity: 0.5 }), 0, 0, -0.076, 0.004)); for (const s of [-1, 1]) this.case.add(box(0.03, 0.46, 0.15, k, s * 0.215, 0, -0.02, 0.008), box(0.46, 0.03, 0.15, k, 0, s * 0.215, -0.02, 0.008)); shade(this.case);
    const g = ball(0.098, new MeshPhysicalMaterial({ color: 0xbfe2ff, transparent: true, opacity: 0.42, roughness: 0.03, clearcoat: 1, envMapIntensity: 2.4 }), 0, 0, 0); g.scale.z = 0.3; const r = ringOf(0.1, 0.012, chrome()); r.rotation.x = 0; this.lens.add(g, r, ringZ(0.075, 0.0035)); shade(this.lens); this.root.add(this.case, this.lens, ...this.sp.map((x) => x.root)); this.set([0, 0]); }
  set(c: [number, number], l: [number, number] = [0, 0]) { this.case.position.set(c[0], c[1], 0); this.lens.position.set(l[0], l[1], 0.01); this.sp.forEach((s, i) => { const a = Math.PI / 4 + (i * Math.PI) / 2, x = Math.cos(a), y = Math.sin(a); s.set([l[0] + 0.108 * x, l[1] + 0.108 * y, 0.01], [c[0] + 0.2 * Math.sign(x), c[1] + 0.2 * Math.sign(y), 0.01], 0.012); }); }
}
const ringZ = (r: number, w: number) => { const o = ringOf(r, w, std(0x9fd0ff, 0.1, 0.4)); o.rotation.x = 0; o.position.z = 0.028; return o; };
/** A steel tray, r 0.2, its middle at the origin. */
export function bandeha() { return shade(new Group().add(lathe([[0, 0], [0.17, 0], [0.2, 0.018], [0.206, 0.018], [0.174, -0.006], [0, -0.006]], std(0xc9ced4, 0.22, 0.95, { side: 2 }), 64)) as Group); }
/** A bow tie for `saUlo`. */
export function lasoLeeg() { const g = new Group(), m = std(0xc4161c, 0.6); for (const s of [-1, 1]) { const b = ball(1, m, s * 0.034, 0, 0); b.scale.set(0.034, 0.024, 0.014); g.add(b); } g.add(ball(0.013, m)); return shade(g); }
/** A whole red apple, about 0.2 across, standing on y = 0. */
export function mansanas() { const g = new Group(), m = new MeshPhysicalMaterial({ color: 0xc91a1e, roughness: 0.22, clearcoat: 0.9 }); g.add(lathe([[0, 0.012], [0.03, 0.002], [0.055, 0.008], [0.085, 0.045], [0.102, 0.1], [0.096, 0.145], [0.07, 0.175], [0.035, 0.18], [0.012, 0.165], [0, 0.155]], m, 64), tube([[0, 0.15, 0], [0.004, 0.19, 0], [0.016, 0.225, 0]], 0.005, std(0x5d4a2a, 0.9))); const l = ball(1, std(0x3f9a3a, 0.5), 0.055, 0.215, 0); l.scale.set(0.045, 0.006, 0.02); l.rotation.z = 0.35; g.add(l); return shade(g); }
/** The clamp on a handlebar: a bar along z... seen as a bar along x, 0.7 long, at y = 0, with a plate over it. */
export function hawakan() { const g = new Group(), r = cyl(0.018, 0.018, 0.74, chrome(), 0, 0, 0, 32); r.rotation.z = Math.PI / 2; g.add(r); for (const s of [-1, 1]) { const h = cyl(0.03, 0.03, 0.2, std(0x17181a, 0.8), s * 0.33, 0, 0, 32); h.rotation.z = Math.PI / 2; g.add(h); } g.add(box(0.09, 0.055, 0.07, std(0x2b2e35, 0.4, 0.4), 0, 0.01, 0, 0.01), box(0.26, 0.02, 0.1, std(0x2b2e35, 0.4, 0.4), 0, 0.045, 0, 0.006)); return shade(g); }
