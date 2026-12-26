// What only this film needs: a boxing ring for motorcycles, their gloves, round cards, stacks of ten-peso coins, a battery pack, an outlet, two roads drawn to scale.
import { DoubleSide, ExtrudeGeometry, Group, Mesh, MeshStandardMaterial, Shape } from "three";
import { canvasTex, clamp, print, shade, std } from "../../../moto-gas/util";
import { board, box, cyl, lathe, tube } from "../../lib/props"; import { ball } from "../../lib/props2";

/** A boxing glove about 0.24 long, the fist towards -x, the cuff at +x. */
export function guwantes(color: number) { const g = new Group(), m = std(color, 0.28, 0, { envMapIntensity: 1.3 }), w = std(0xf6f4ee, 0.5), f = ball(1, m, -0.05, 0, 0), t = ball(1, m, -0.045, 0.045, 0.055), c = cyl(0.05, 0.058, 0.09, w, 0.075, 0, 0, 36); f.scale.set(0.1, 0.085, 0.078); t.scale.set(0.055, 0.032, 0.03); c.rotation.z = Math.PI / 2; g.add(f, t, c); const l = cyl(0.0595, 0.0595, 0.02, m, 0.085, 0, 0, 36); l.rotation.z = Math.PI / 2; g.add(l); return shade(g); }
export const PULA = 0xd8232a, ASUL = 0x1f6fe0;
/** The ring: 0.9 wide, 0.7 deep, its floor at y = SAHIG; the red corner at the back right, the blue one at the back left. */
export const SAHIG = 0.07;
export function ring() {
  const g = new Group(), W = 0.45, D = 0.34, mat = new MeshStandardMaterial({ roughness: 0.85, map: canvasTex(1024, 780, (c) => { c.fillStyle = "#e9e3d2"; c.fillRect(0, 0, 1024, 780); c.strokeStyle = "#1f3f8f"; c.lineWidth = 14; c.strokeRect(50, 50, 924, 680); c.beginPath(); c.arc(512, 390, 190, 0, 7); c.stroke(); c.fillStyle = "#d8232a"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = '900 92px "Arial Black", Arial'; c.fillText("GAS", 512, 340); c.fillStyle = "#1f3f8f"; c.font = '900 60px "Arial Black", Arial'; c.fillText("KONTRA", 512, 405); c.fillText("KURYENTE", 512, 470, 330); }, true) });
  const deck = box(2 * W + 0.06, SAHIG - 0.004, 2 * D + 0.06, std(0x15306e, 0.6), 0, SAHIG / 2 - 0.002, 0, 0.004); g.add(deck);
  const f = board([], 2 * W + 0.05, 2 * D + 0.05, "#e9e3d2", "#000", 0.1); f.traverse((o) => { const m = o as Mesh; if (m.isMesh && m.geometry.type === "PlaneGeometry") m.material = mat; }); f.rotation.x = -Math.PI / 2; f.position.y = SAHIG - 0.006; g.add(f);
  for (const [x, z, c] of [[W, -D, PULA], [-W, -D, ASUL], [W, D, 0xf2f2ee], [-W, D, 0xf2f2ee]] as const) { const p = std(c, 0.4); g.add(cyl(0.013, 0.013, 0.27, std(0x3a3f46, 0.4, 0.6), x, SAHIG + 0.135, z, 20)); if (z < 0) for (const y of [0.1, 0.17, 0.24]) g.add(box(0.05, 0.045, 0.05, p, x * 0.965, SAHIG + y, z * 0.96, 0.012)); else g.add(ball(0.018, p, x, SAHIG + 0.275, z)); }
  for (const [y, c] of [[0.1, PULA], [0.17, 0xf6f4ee], [0.24, ASUL]] as const) { const r = std(c, 0.45); g.add(tube([[-W, SAHIG + y, -D], [W, SAHIG + y, -D]], 0.006, r, 2), tube([[-W, SAHIG + y, -D], [-W, SAHIG + y, D]], 0.006, r, 2), tube([[W, SAHIG + y, -D], [W, SAHIG + y, D]], 0.006, r, 2)); if (y < 0.12) g.add(tube([[-W, SAHIG + y - 0.05, D], [0, SAHIG + y - 0.062, D], [W, SAHIG + y - 0.05, D]], 0.006, r, 30)); }
  return shade(g);
}
/** A round card on a stick; the stick's foot at the origin, the card facing +z. */
export function tarheta(n: string) { const g = new Group(), b = board(["ROUND", n], 0.3, 0.26, "#ffd21f", "#17181b", 0.86, "#17181b"); b.position.y = 0.36; g.add(b, cyl(0.007, 0.007, 0.26, std(0xc79a5a, 0.7), 0, 0.12, -0.006, 14)); return shade(g); }
/** A stack of `n` ten-peso coins, the last ones (from `sure` on) see-through: between so much and so much. */
export class Salansan {
  root = new Group(); static H = 0.022; private c: Group[] = []; constructor(private n: number, sure: number) { const at = (o: number) => ({ transparent: o < 1, opacity: o }); for (let i = 0; i < n; i++) { const o = i < sure ? 1 : 0.42, g = new Group(), rim = lathe([[0.056, 0], [0.084, 0], [0.086, 0.003], [0.086, 0.0175], [0.084, 0.0205], [0.056, 0.0205]], std(0xc9ced4, 0.25, 0.9, at(o)), 60), mid = cyl(0.056, 0.056, 0.0185, std(0xd9a436, 0.28, 0.9, at(o)), 0, 0.0102, 0, 48); g.add(rim, mid); g.position.set(0.006 * Math.sin(i * 2.4), i * Salansan.H, 0.006 * Math.cos(i * 3.7)); this.c.push(g); this.root.add(g); } shade(this.root); }
  /** `k` coins down (fractions fall in); returns the height of the top. */
  set(k: number) { this.c.forEach((g, i) => { const u = clamp(k - i); g.visible = u > 0; g.position.y = i * Salansan.H + 0.12 * (1 - u) ** 2; }); return Math.min(this.n, Math.max(0, k)) * Salansan.H; }
}
const kidlat = (s: number, m: MeshStandardMaterial) => { const q = new Shape(); ([[0.1, 0.5], [-0.28, -0.06], [-0.04, -0.06], [-0.12, -0.5], [0.28, 0.1], [0.04, 0.1]] as const).forEach(([x, y], i) => (i ? q.lineTo(x * s, y * s) : q.moveTo(x * s, y * s))); return new Mesh(new ExtrudeGeometry(q, { depth: 0.003, bevelEnabled: false }), m); };
/** The battery of an e-scooter: 0.2 wide, 0.26 tall, a handle on top; `luma` is the tired one. */
export function pakete(luma = false) { const g = new Group(), b = std(luma ? 0x8d9196 : 0x1f6fe0, luma ? 0.75 : 0.35), k = std(0x16181b, 0.6), z = kidlat(0.13, std(luma ? 0x6a6d70 : 0xffd21f, 0.4)); z.position.set(0, 0.14, 0.061); const l = std(luma ? 0xff3a20 : 0x35e07a, 0.3, 0, { emissive: luma ? 0xff3a20 : 0x35e07a, emissiveIntensity: 1.2 }); g.add(box(0.2, 0.25, 0.12, b, 0, 0.125, 0, 0.018), box(0.204, 0.03, 0.124, k, 0, 0.03, 0, 0.008), box(0.204, 0.02, 0.124, k, 0, 0.225, 0, 0.008), tube([[-0.06, 0.245, 0], [-0.055, 0.29, 0], [0.055, 0.29, 0], [0.06, 0.245, 0]], 0.009, k, 40), z); for (let i = 0; i < (luma ? 1 : 4); i++) g.add(box(0.018, 0.01, 0.004, l, -0.045 + i * 0.03, 0.05, 0.062, 0.001)); return shade(g); }
/** An outlet on a post, 1.15 tall, facing +z; `ilaw` is its little lamp. */
export function saksakan() { const g = new Group(), w = std(0xf6f5f0, 0.35), k = std(0x101113, 0.6), ilaw = std(0x35e07a, 0.3, 0, { emissive: 0x35e07a, emissiveIntensity: 0 }) as MeshStandardMaterial, z = kidlat(0.2, std(0xffd21f, 0.4)); g.add(cyl(0.03, 0.03, 1.1, std(0x6a7078, 0.4, 0.7), 0, 0.55, -0.03), box(0.32, 0.4, 0.07, w, 0, 1.05, 0, 0.03)); for (const y of [0.97, 1.1]) for (const x of [-0.035, 0.035]) g.add(box(0.014, 0.05, 0.006, k, x, y, 0.036, 0.001)); g.add(box(0.03, 0.012, 0.006, ilaw, 0.11, 0.9, 0.036, 0.002)); z.position.set(0, 1.4, 0); g.add(z); return { root: shade(g), ilaw }; }
/** Stars round a sore head. */
export class Hilo { root = new Group(); constructor(n = 5, r = 0.022) { const m = std(0xffd21f, 0.35, 0.1, { emissive: 0xffb000, emissiveIntensity: 0.5, side: DoubleSide }); for (let i = 0; i < n; i++) { const s = new Shape(); for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 + Math.PI / 2, q = k % 2 ? r * 0.42 : r; if (k) s.lineTo(Math.cos(a) * q, Math.sin(a) * q); else s.moveTo(Math.cos(a) * q, Math.sin(a) * q); } this.root.add(new Mesh(new ExtrudeGeometry(s, { depth: 0.005, bevelEnabled: false }), m)); } }
  set(t: number, R = 0.09, k = 1) { this.root.visible = k > 0.01; this.root.children.forEach((o, i, a) => { const q = t * 4 + (i / a.length) * Math.PI * 2; o.position.set(Math.cos(q) * R, 0.012 * Math.sin(q * 2), Math.sin(q) * R * 0.55); o.rotation.y = q; o.scale.setScalar(k); }); } }
/** Two roads to one scale, 200 km long on the table (0.68): the back one the whole way, the front one as far as 48. `x(km)` is where a kilometre lies. */
export class Haba {
  root = new Group(); static x = (km: number) => 0.34 - 0.68 * (km / 200); palatandaan: Group[] = [];
  constructor() { const a = std(0x3b3e42, 0.9), d = std(0xffffff, 0.6), lupa = std(0x6a9a4a, 0.95); this.root.add(box(0.78, 0.03, 0.34, lupa, 0, 0.015, 0, 0.012)); for (const [z, km] of [[-0.075, 200], [0.075, 48]] as const) { const x1 = Haba.x(km), L = 0.38 - x1; this.root.add(box(L, 0.004, 0.1, a, 0.38 - L / 2, 0.032, z, 0.002)); for (let x = 0.36; x > x1 + 0.03; x -= 0.06) this.root.add(box(0.03, 0.001, 0.005, d, x - 0.015, 0.0348, z, 0.0005)); }
    for (const [km, z, c] of [[200, -0.15, "#d8232a"], [48, 0.0, "#1f6fe0"]] as const) { const g = new Group(), b = board([`${km} KM`], 0.17, 0.065, c, "#ffffff", 0.8, "#ffffff"); b.position.y = 0.16; g.add(b, cyl(0.004, 0.004, 0.13, std(0xe9ebed, 0.5), 0, 0.065, -0.004, 12)); g.position.set(Haba.x(km) + (km > 100 ? 0.05 : -0.08), 0.03, z); this.palatandaan.push(g); this.root.add(g); } shade(this.root); }
}
/** A road sign "100 KM" that hangs in the air. */
export const daan100 = () => board(["100 KM"], 0.36, 0.13, "#1a7f3c", "#ffffff", 0.78, "#ffffff");
export { print };
