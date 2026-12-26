// New props of this film: a tyre whose sidewall can be read, a pandesal, a party hat, soap and rubber blocks. The rest is borrowed.
import { ConeGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, RingGeometry, SphereGeometry } from "three";
import { canvasTex, clamp, gritTex, rnd, shade, std } from "../../../moto-gas/util";
import { board, box, cyl, lathe } from "../../lib/props"; import { ball, chrome, wood } from "../../lib/props2";

const STEP = 0.17;
/** Letters set round a tyre; `only` draws just those characters. */
const arc = (g: CanvasRenderingContext2D, text: string, mid: number, color: string, only?: number[]) => { g.fillStyle = color; g.textAlign = "center"; g.textBaseline = "middle"; g.font = '900 196px "Arial Black", Arial'; [...text].forEach((c, i) => { if (only && !only.includes(i)) return; const a = mid + (i - (text.length - 1) / 2) * STEP; g.save(); g.translate(1024 + 886 * Math.sin(a), 1024 - 886 * Math.cos(a)); g.rotate(a); g.fillText(c, 0, 0); g.restore(); }); };
/** A wheel facing +z, axle at the origin, "DOT … 3522" readable near its top. `turn` brings the last four digits upright (LAST). */
export class Gilid {
  static LAST = 4.5 * STEP; root = new Group(); spin = new Group(); private hot: MeshBasicMaterial[] = [];
  constructor(public r = 0.3, old = false, code = "DOT 4B9X 3522") {
    const rub = std(old ? 0x47433d : 0x1b1c1e, old ? 0.98 : 0.72, 0, { bumpMap: gritTex(), bumpScale: old ? 6 : 1 }), rim = std(old ? 0x8d8578 : 0xe8eaee, 0.3, 0.6), k = std(0x2b2d31, 0.4, 0.7), t = lathe([[r * 0.62, -0.05], [r * 0.7, -0.06], [r * 0.92, -0.055], [r * 0.985, -0.035], [r, 0], [r * 0.985, 0.035], [r * 0.92, 0.055], [r * 0.7, 0.06], [r * 0.62, 0.05]], rub, 120), h = lathe([[r * 0.63, -0.045], [r * 0.57, -0.03], [r * 0.57, 0.03], [r * 0.63, 0.045]], rim, 96);
    t.rotation.x = h.rotation.x = Math.PI / 2; this.spin.add(t, h); for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283 + 0.3, o = box(r * 0.58, 0.036, 0.034, rim, (Math.cos(a) * r * 0.58) / 2, (Math.sin(a) * r * 0.58) / 2, 0, 0.01); o.rotation.z = a; this.spin.add(o); } for (const [a, b, c] of [[0.045, 0.08, k], [0.02, 0.095, chrome()]] as const) { const o = cyl(a, a, b, c, 0, 0, 0, 32); o.rotation.x = Math.PI / 2; this.spin.add(o); }
    // tread blocks, so that it still looks deep from the edge
    for (let i = 0; i < 60; i++) for (const s of [-1, 1]) { const a = ((i + (s > 0 ? 0.5 : 0)) / 60) * 6.283, b = box(0.012, 0.02, 0.034, rub, Math.cos(a) * r * 0.995, Math.sin(a) * r * 0.995, s * 0.02, 0.003); b.rotation.z = a; b.rotateX(s * 0.35); this.spin.add(b); }
    const face = (z: number, m: MeshBasicMaterial | MeshStandardMaterial) => { const x = new Mesh(new RingGeometry(r * 0.68, r * 0.93, 160), m); x.position.z = z; x.renderOrder = 3; this.spin.add(x); }, tex = (draw: (g: CanvasRenderingContext2D) => void) => canvasTex(2048, 2048, (g) => { g.clearRect(0, 0, 2048, 2048); draw(g); }, true);
    face(0.0612, new MeshStandardMaterial({ transparent: true, roughness: 0.7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, map: tex((g) => { arc(g, code, 0, old ? "#b9b1a2" : "#dcd9ce"); arc(g, "TUBELESS 100/80-17", Math.PI, old ? "#7d766b" : "#76777a"); }) })); const n = code.length;
    for (const o of [[n - 4, n - 3], [n - 2, n - 1]]) { const m = new MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -8, map: tex((g) => arc(g, code, 0, "#ffd21f", o)) }); this.hot.push(m); face(0.0622, m); }
    shade(this.spin); this.root.add(this.spin);
  }
  /** lights the week (0) or the year (1) */
  lit(i: 0 | 1, k: number) { this.hot[i].opacity = clamp(k); }
}
/** Origin under it; `press(0..1)`. On a stick it makes a hammer. */
export class Pandesal {
  root = new Group(); private b: Mesh;
  constructor(stale = false) { const q = rnd(5); this.b = new Mesh(new SphereGeometry(1, 48, 32), std(0xffffff, 0.85, 0, { bumpMap: gritTex(), bumpScale: stale ? 5 : 2, map: canvasTex(512, 512, (g) => { const a = g.createLinearGradient(0, 0, 0, 512); a.addColorStop(0, stale ? "#a9793f" : "#c98a3c"); a.addColorStop(0.55, stale ? "#c79a62" : "#e8b66d"); a.addColorStop(1, "#f0d3a0"); g.fillStyle = a; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${q() < 0.5 ? "255,236,190" : "140,86,30"},${0.25 + 0.5 * q()})`; g.fillRect(q() * 512, q() * 330, 2 + q() * 4, 2 + q() * 3); } }, true) })); const p = this.b.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setXYZ(i, x * 0.13, Math.max(-0.35, y) * 0.075 + 0.026 - (y > 0.2 ? 0.012 * Math.exp(-((z / 0.12) ** 2)) : 0), z * 0.095); } this.b.geometry.computeVertexNormals(); this.root.add(this.b); shade(this.root); }
  press(k: number) { this.b.scale.set(1 + 0.16 * k, 1 - 0.55 * k, 1 + 0.16 * k); }
}
/** The same bread on a handle; pivot at the origin, its head at -x. */
export function martilyo() { const g = new Group(), b = new Pandesal(true), h = cyl(0.013, 0.015, 0.36, wood(), -0.15, 0, 0, 20); h.rotation.z = Math.PI / 2; b.root.position.set(-0.32, -0.05, 0); b.root.scale.set(0.85, 1.25, 1); g.add(h, b.root); return shade(g); }
export function pako() { const g = new Group(), m = std(0xa9afb8, 0.3, 0.9); g.add(cyl(0.0055, 0.0015, 0.11, m, 0, 0.055, 0, 16), cyl(0.014, 0.014, 0.005, m, 0, 0.1125, 0, 24)); return shade(g); }
export function partyHat(r = 0.06) { const g = new Group(), c = new Mesh(new ConeGeometry(r, r * 2.5, 40), std(0xffffff, 0.5, 0, { map: canvasTex(256, 256, (k) => { k.fillStyle = "#e0218a"; k.fillRect(0, 0, 256, 256); k.fillStyle = "#ffd21f"; for (let i = -4; i < 8; i++) { k.save(); k.translate(i * 64, 0); k.transform(1, 0, -0.5, 1, 0, 0); k.fillRect(64, 0, 26, 256); k.restore(); } }, true) })); c.position.y = r * 1.25; g.add(c, ball(r * 0.28, std(0xffffff, 0.9), 0, r * 2.55, 0)); return shade(g); }
/** A bar of soap big enough to surf on. */
export function sabon() { const g = new Group(), b = board(["SABON"], 0.42, 0.13, "#ff8fc0", "#ffffff", 0.9); g.add(box(0.62, 0.16, 0.34, std(0xff8fc0, 0.18, 0), 0, 0.085, 0, 0.06)); b.position.set(0, 0.088, 0.171); g.add(b); return shade(g); }
/** A block of tyre rubber with its age on the front. */
export function goma(text: string, bg: string, color: number) { const g = new Group(), m = std(color, 0.85, 0, { bumpMap: gritTex(), bumpScale: 3 }), b = board([text], 0.13, 0.055, bg, "#ffffff", 0.82); g.add(box(0.16, 0.075, 0.13, m, 0, 0.055, 0, 0.012)); for (const x of [-0.06, -0.02, 0.02, 0.06]) g.add(box(0.026, 0.026, 0.12, m, x, 0.013, 0, 0.004)); b.position.set(0, 0.058, 0.068); g.add(b); return shade(g); }
/** Dog ears and a nose from the 2016 photo filter, for the rooster. */
export function tenga() { const g = new Group(), b = std(0x8a5a33, 0.9), p = std(0xe9a4a0, 0.9); for (const s of [-1, 1]) { const e = ball(1, b, 0, 0.03, s * 0.04), i = ball(1, p, -0.006, 0.03, s * 0.041); e.scale.set(0.012, 0.036, 0.02); i.scale.set(0.009, 0.026, 0.013); e.rotation.x = i.rotation.x = s * 0.45; g.add(e, i); } return shade(g); }
