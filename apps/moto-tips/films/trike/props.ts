// Things only this film needs: the driver's foam hand, wooden horses, a pig, a bayong of vegetables, signposts and the barangay arch.
import { type BufferGeometry, ConeGeometry, DoubleSide, ExtrudeGeometry, Group, Mesh, MeshStandardMaterial, PlaneGeometry, Shape, TorusGeometry } from "three";
import { gritTex, print, rnd, shade, std, type V3 } from "../../../moto-gas/util";
import { board, box, cyl, lathe, tube } from "../../lib/props";
import { ball } from "../../lib/props2";

/** A fan's foam hand, wrist at the origin, pointing up, face to +z and -z. */
export function foam(text = ["ISA", "PA!"], color = 0xe0262b) {
  const s = new Shape(); s.moveTo(-0.07, 0); s.lineTo(0.07, 0); s.bezierCurveTo(0.1, 0.05, 0.14, 0.08, 0.14, 0.13); s.lineTo(0.14, 0.3); s.bezierCurveTo(0.14, 0.35, 0.07, 0.35, 0.05, 0.33); s.lineTo(0.045, 0.6); s.bezierCurveTo(0.045, 0.665, -0.055, 0.665, -0.055, 0.6); s.lineTo(-0.06, 0.33); s.lineTo(-0.14, 0.31); s.bezierCurveTo(-0.25, 0.32, -0.25, 0.22, -0.16, 0.2); s.lineTo(-0.14, 0.13); s.bezierCurveTo(-0.14, 0.08, -0.1, 0.05, -0.07, 0);
  const g = new Group(), m = std(color, 0.75, 0, { bumpMap: gritTex(), bumpScale: 0.4 }), o = new Mesh(new ExtrudeGeometry(s, { depth: 0.045, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 4, curveSegments: 14 }), m); o.position.z = -0.0225; g.add(o);
  const tex = new MeshStandardMaterial({ transparent: true, roughness: 0.7, map: print(512, 512, "rgba(0,0,0,0)", text.map((t, i) => ({ text: t, size: 200, y: 160 + i * 200, color: "#ffffff" }))) }); for (const z of [1, -1]) { const p = new Mesh(new PlaneGeometry(0.23, 0.23), tex); p.position.set(0, 0.205, z * 0.0355); p.rotation.y = z > 0 ? 0 : Math.PI; g.add(p); } return shade(g);
}
/** A toy horse on wheels, 0.5 m long, nose to -x. `half`: only its front end. */
export function horse(color = 0x9a5a2c, half = false) {
  const g = new Group(), leg: Group[] = [], m = std(color, 0.4), dark = std(0x23160e, 0.7), red = std(0xd5202b, 0.4), y = std(0xf2b91c, 0.4), body = box(half ? 0.16 : 0.34, 0.15, 0.13, m, half ? -0.07 : 0, 0.32, 0, 0.05), neck = box(0.1, 0.24, 0.08, m, -0.18, 0.46, 0, 0.035), head = box(0.19, 0.085, 0.075, m, -0.26, 0.565, 0, 0.032); neck.rotation.z = 0.42; head.rotation.z = 0.35; g.add(body, neck, head);
  for (const z of [-0.022, 0.022]) { const e = new Mesh(new ConeGeometry(0.014, 0.05, 10) as BufferGeometry, m); e.position.set(-0.205, 0.635, z); g.add(e); g.add(ball(0.011, std(0x0c0c0c, 0.1), -0.275, 0.585, z * 1.75)); }
  for (let i = 0; i < 7; i++) g.add(box(0.05, 0.05, 0.028, dark, -0.205 + i * 0.022 + 0.02, 0.62 - i * 0.037, 0, 0.01)); g.add(box(0.012, 0.09, 0.085, red, -0.3, 0.552, 0, 0.003), box(0.12, 0.022, 0.145, y, half ? -0.04 : 0.01, 0.395, 0, 0.008));
  for (const x of half ? [-0.12] : [-0.12, 0.12]) for (const z of [-0.045, 0.045]) { const l = new Group(); l.position.set(x, 0.27, z); l.add(cyl(0.021, 0.016, 0.21, m, 0, -0.1, 0, 14), cyl(0.02, 0.024, 0.035, dark, 0, -0.21, 0, 14)); g.add(l); leg.push(l); }
  if (half) { g.add(cyl(0.066, 0.066, 0.006, std(0xf2d9b0, 0.7), 0.012, 0.32, 0, 32).rotateZ(Math.PI / 2)); g.add(cyl(0.012, 0.012, 0.3, y, -0.02, 0.17, 0, 12)); } else { const t = tube([[0.165, 0.37, 0], [0.22, 0.38, 0], [0.245, 0.3, 0], [0.24, 0.22, 0]], 0.02, dark); g.add(t); }
  shade(g); return { root: g, gait(a: number) { leg.forEach((l, i) => (l.rotation.z = 0.55 * Math.sin(a + (i < 2 ? 0 : Math.PI * 0.8) + (i % 2) * 0.5))); } };
}
export function pig() {
  const g = new Group(), p = std(0xf0a3a3, 0.55), d = std(0xd97f86, 0.6), k = std(0x1a1113, 0.2), b = ball(0.16, p, 0, 0.26, 0); b.scale.set(1.45, 0.95, 0.95); const h = ball(0.115, p, -0.25, 0.32, 0), sn = cyl(0.048, 0.052, 0.06, d, -0.365, 0.3, 0, 24); sn.rotation.z = Math.PI / 2; g.add(b, h, sn);
  for (const z of [-1, 1]) { g.add(ball(0.009, k, -0.396, 0.302, z * 0.018), ball(0.014, k, -0.335, 0.36, z * 0.05)); const e = new Mesh(new ConeGeometry(0.042, 0.09, 4) as BufferGeometry, d); e.position.set(-0.235, 0.425, z * 0.07); e.rotation.set(z * 0.35, 0, 0.5); g.add(e); for (const x of [-0.13, 0.13]) g.add(cyl(0.034, 0.028, 0.17, p, x, 0.085, z * 0.08, 16), cyl(0.029, 0.03, 0.03, k, x, 0.015, z * 0.08, 16)); }
  g.add(tube(Array.from({ length: 18 }, (_, i) => [0.22 + i * 0.005, 0.3 + 0.022 * Math.sin(i * 0.8), 0.022 * Math.cos(i * 0.8)] as V3), 0.007, d)); return shade(g);
}
/** A woven bayong with gulay sticking out. */
export function gulay() {
  const g = new Group(), w = std(0xc89a52, 0.9, 0, { bumpMap: gritTex(), bumpScale: 2, side: DoubleSide }), q = rnd(5), gr = std(0x3f9a3a, 0.6), vio = std(0x5a2470, 0.22), or = std(0xe8841c, 0.5), wh = std(0xf2f4e8, 0.5);
  g.add(lathe([[0, 0], [0.15, 0], [0.17, 0.02], [0.2, 0.26], [0.19, 0.26], [0.16, 0.03], [0, 0.03]], w)); for (let i = 0; i < 3; i++) { const r = new Mesh(new TorusGeometry(0.172 + i * 0.012, 0.006, 8, 40), std(i % 2 ? 0x1b6ab0 : 0xc4161c, 0.8)); r.rotation.x = Math.PI / 2; r.position.y = 0.06 + i * 0.075; g.add(r); }
  for (let i = 0; i < 4; i++) { const t = ball(0.036, vio); t.scale.y = 2.7; t.position.set(-0.1 + i * 0.06, 0.31 + 0.02 * (i % 2), 0.08 - (i % 2) * 0.03); t.rotation.set(0.2 * (i - 1), 0, 0.35 - i * 0.25); g.add(t, cyl(0.02, 0.012, 0.03, gr, t.position.x - Math.sin(t.rotation.z) * 0.1, t.position.y + 0.1, t.position.z)); }
  const k = ball(0.095, or, 0.08, 0.3, -0.05); k.scale.y = 0.75; g.add(k); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; g.add(tube([[-0.06 + Math.cos(a) * 0.02, 0.24, -0.08], [-0.06 + Math.cos(a) * 0.07, 0.42, -0.08 + Math.sin(a) * 0.06], [-0.06 + Math.cos(a) * 0.16, 0.44 - 0.09 * q(), -0.08 + Math.sin(a) * 0.15]], 0.0065, gr)); }
  for (let i = 0; i < 5; i++) { const s = cyl(0.02, 0.026, 0.12, wh, 0.0 + i * 0.012, 0.32, -0.02 + (i % 3) * 0.02, 10), l = ball(0.055, gr, 0.0 + i * 0.03 - 0.05, 0.43 + 0.02 * (i % 2), -0.02 + (i % 3) * 0.03); l.scale.set(1, 1.2, 0.3); g.add(s, l); } return shade(g);
}
/** An arrow-shaped road sign, its post side at the origin, pointing to -x (or +x). */
export function arrow(text: string, bg: string, right = false, ink = "#ffffff") {
  const s = new Shape(), W = 0.95, H = 0.24; s.moveTo(-0.12, -H / 2); s.lineTo(W - 0.14, -H / 2); s.lineTo(W, 0); s.lineTo(W - 0.14, H / 2); s.lineTo(-0.12, H / 2); s.closePath(); const g = new Group(), o = new Mesh(new ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }), std(bg, 0.5)); if (!right) o.rotation.y = Math.PI; o.position.z = right ? 0 : 0.03; g.add(o);
  const l = new Mesh(new PlaneGeometry(0.8, 0.2), new MeshStandardMaterial({ roughness: 0.5, map: print(1200, 300, bg, [{ text, size: 200, y: 158, color: ink }]) })); l.position.set((right ? 1 : -1) * 0.38, 0, 0.0335); g.add(l); return shade(g);
}
/** A welcome arch across the street with banderitas, its opening `w` wide, facing +z. */
export function arch(top: string, sub: string, w = 3) {
  const g = new Group(), p = std(0xf1efe8, 0.6), b = board([top], w + 0.5, 0.52, "#1b57ad", "#ffffff", 0.78, "#ffd21f"), c = board([sub], w * 0.62, 0.36, "#ffd21f", "#c4161c", 0.8, "#c4161c"); b.position.set(0, 2.98, 0); c.position.set(0, 2.5, 0.03); g.add(b, c); for (const s of [-1, 1]) g.add(box(0.16, 3.2, 0.16, p, (s * w) / 2, 1.6, 0, 0.01), box(0.24, 0.3, 0.24, std(0x1b57ad, 0.6), (s * w) / 2, 0.15, 0, 0.01));
  const cs = [0xe0262b, 0xffd21f, 0x2f9e5b, 0x1b6ab0, 0xef7d22]; for (const [y, z, k] of [[3.5, 0.02, 0], [2.32, 0.05, 2]] as const) { const pts: V3[] = [], n = 15, at = (i: number): V3 => { const u = i / n; return [-w / 2 + u * w, y - 0.7 * u * (1 - u), z]; }; for (let i = 0; i <= n; i++) pts.push(at(i)); g.add(tube(pts, 0.005, std(0x333333, 0.8))); for (let i = 0; i < n; i++) { const q = at(i + 0.5), t = new Shape(); t.moveTo(-0.075, 0); t.lineTo(0.075, 0); t.lineTo(0, -0.17); t.closePath(); const f = new Mesh(new ExtrudeGeometry(t, { depth: 0.004, bevelEnabled: false }), std(cs[(i + k) % 5], 0.8, 0, { side: DoubleSide })); f.position.set(...q); f.rotation.x = 0.15; g.add(f); } }
  return shade(g);
}
/** A platform scale 2.4 m wide; `dial` is put on by the film. */
export function scale() { const g = new Group(), st = std(0x9aa1a9, 0.35, 0.85), r = std(0xc4161c, 0.45); g.add(box(2.7, 0.06, 2.3, st, 0, 0.13, 0, 0.02), box(2.5, 0.1, 2.1, r, 0, 0.05, 0, 0.02)); return shade(g); }
/** A drawing of a motorcycle with a sidecar, white on blue. */
export const plan = () => print(1400, 1000, "#17479c", [{ text: "TM110", size: 190, y: 150, color: "#ffffff" }, { text: "PANG-TRICYCLE", size: 84, y: 925, color: "#ffd21f" }], (c) => {
  c.strokeStyle = "rgba(255,255,255,.16)"; c.lineWidth = 3; for (let x = 0; x < 1400; x += 70) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 1000); c.stroke(); } for (let y = 0; y < 1000; y += 70) { c.beginPath(); c.moveTo(0, y); c.lineTo(1400, y); c.stroke(); }
  c.strokeStyle = "#ffffff"; c.lineWidth = 12; c.lineCap = "round"; const ring = (x: number, y: number, r: number) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); }, line = (...p: number[]) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
  ring(330, 700, 130); ring(330, 700, 24); ring(930, 700, 130); ring(930, 700, 24); line(330, 700, 420, 430, 360, 400); line(420, 470, 600, 440, 700, 480, 930, 470, 990, 500); line(430, 500, 560, 700, 720, 700, 930, 700); line(720, 700, 700, 480); c.strokeRect(570, 560, 120, 110); c.setLineDash([26, 18]); c.strokeStyle = "#ffd21f"; line(480, 780, 1180, 780, 1230, 400, 1160, 330, 560, 330, 480, 780);
});
