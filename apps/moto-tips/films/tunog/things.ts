// What only this film needs: the drum that is also a clock, an engine that is only pistons, a blindfold.
import { CircleGeometry, CylinderGeometry, DoubleSide, Group, Mesh, MeshStandardMaterial, TorusGeometry } from "three";
import { clamp, print, shade, std } from "../../../moto-gas/util";
import { box, cyl, glass, tube } from "../../lib/props"; import { ball, chrome } from "../../lib/props2";
import { ikot, palo, type Takbo } from "./cues";

const KULAY = [0xf2b01e, 0xe0352b, 0x2f8fd8, 0x3aa757];
/** How long since the last knock (99: none yet), and whose it was. */
export function huli(h: [number, number][], t: number): [number, number] { let s = 99, w = 0; for (const [a, i] of h) if (a <= t && t - a < s) { s = t - a; w = i; } return [s, w]; }
const susunod = (h: [number, number][], t: number) => { let s = 99; for (const [a] of h) if (a > t && a - t < s) s = a - t; return s; };
/** A fiesta bass drum facing +z, middle at the origin. Its skin is cut in eight; a mallet goes round like a clock's hand and knocks on the painted slices. `layo(k)` draws the gaps between knocks round the rim. */
export class Tambol {
  root = new Group(); private hits: [number, number][]; private slices: Mesh[] = []; private hand = new Group(); private lines = new Group(); private skin: Mesh; private arcs: Mesh[] = [];
  constructor(private run: Takbo, private r = 0.17, color = 0xc4161c) {
    this.hits = palo(run); const d = r * 0.8, body = cyl(r, r, d, std(color, 0.3), 0, 0, -d / 2, 72); body.rotation.x = Math.PI / 2; this.root.add(body); for (const z of [0, -d]) this.root.add(new Mesh(new TorusGeometry(r * 1.01, r * 0.055, 14, 80), chrome()).translateZ(z)); for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283 + 0.39; const lug = cyl(r * 0.02, r * 0.02, d, chrome(), Math.cos(a) * r * 1.08, Math.sin(a) * r * 1.08, -d / 2, 12); lug.rotation.x = Math.PI / 2; this.root.add(lug); }
    this.skin = new Mesh(new CircleGeometry(r * 0.985, 72), std(0xf6eedb, 0.7)); this.skin.position.z = r * 0.012; this.root.add(this.skin);
    run.pat.forEach((p, i) => { const m = new Mesh(new CircleGeometry(r * 0.93, 24, Math.PI / 2 - (p * Math.PI) / 4 - Math.PI / 8, Math.PI / 4), std(KULAY[i], 0.55, 0, { emissive: KULAY[i], emissiveIntensity: 0 })); m.position.z = r * 0.022; this.slices.push(m); this.root.add(m); });
    for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * 6.283, l = box(r * 0.9, r * 0.022, r * 0.008, std(0x3a2a1c, 0.7), (Math.cos(a) * r * 0.9) / 2, (Math.sin(a) * r * 0.9) / 2, r * 0.03, 0.0004); l.rotation.z = a; this.lines.add(l); } this.root.add(this.lines);
    const stick = cyl(r * 0.026, r * 0.034, r * 0.74, std(0xb8783c, 0.6), 0, r * 0.37, 0, 16); this.hand.add(stick, ball(r * 0.115, std(0xe9e2d2, 0.95), 0, r * 0.72, 0), ball(r * 0.075, chrome(), 0, 0, 0)); this.root.add(this.hand);
    run.pat.forEach((p, i) => { const q = run.pat[(i + 1) % run.pat.length] + (i === run.pat.length - 1 ? 8 : 0), span = ((q - p) / 8) * 6.283, m = new Mesh(new TorusGeometry(r * 1.24, r * 0.05, 12, 90, span - 0.16), std(KULAY[i], 0.45, 0, { emissive: KULAY[i], emissiveIntensity: 0.25 })); m.rotation.set(0, Math.PI, 0); const g = new Group(); g.add(m); m.rotation.z = Math.PI / 2 + (p / 8) * -6.283 + Math.PI + 0.08; this.arcs.push(m); m.rotation.set(Math.PI, 0, Math.PI / 2 - (p / 8) * 6.283 - 0.08); this.root.add(m); m.visible = false; });
    shade(this.root);
  }
  /** `lines`: how many of the eight cuts are drawn (0..1); `painted`: whether the slices show. */
  set(t: number, o: { lines?: number; painted?: boolean; u?: number; still?: boolean } = {}) {
    const on = t < this.run.to, u = o.u ?? ikot(this.run, t), [s, w] = o.still ? [99, 0] : huli(this.hits, t), n = o.still ? 99 : susunod(this.hits, t), near = Math.min(1, Math.min(on ? n : 99, s * 0.8) / 0.09), hit = Math.exp(-s * 9), e = 0.38 * near * near; this.hand.rotation.set(0, 0, 0); this.hand.rotation.z = -u * 6.283; const H = this.hand; H.position.z = this.r * (0.13 + e); this.skin.position.z = this.r * (0.012 - 0.006 * hit);
    this.slices.forEach((m, i) => { m.visible = o.painted !== false; (m.material as MeshStandardMaterial).emissiveIntensity = i === w ? 1.3 * hit : 0; }); this.lines.children.forEach((l, i) => l.scale.set(clamp((o.lines ?? 1) * 8 - i), 1, 1)); this.lines.visible = (o.lines ?? 1) > 0; for (const a of this.arcs) a.visible = false; return hit;
  }
  layo(k: number) { this.arcs.forEach((m) => { m.visible = k > 0; const c = m.geometry.index!.count; m.geometry.setDrawRange(0, Math.floor((c * clamp(k)) / 3) * 3); }); }
}
/** An engine with nothing left but its pistons: a glass cylinder for each firing step, on one crankshaft. Stands on y = 0, 0.3 tall, `w` apart. */
export class Makina {
  root = new Group(); private hits: [number, number][]; private p: { piston: Group; rod: Mesh; pin: Group; glow: Mesh; phase: number }[] = []; width: number; private shaft = new Group();
  constructor(private run: Takbo, order: number[] = run.pat.map((_, i) => i), private w = 0.105) {
    this.hits = palo(run); const n = order.length; this.width = w * n; const al = std(0xb9bec6, 0.35, 0.85), st = std(0x7f858e, 0.3, 0.9), X = (i: number) => (i - (n - 1) / 2) * w; this.root.add(box(w * n + 0.03, 0.014, 0.12, std(0x2a2c31, 0.5, 0.6), 0, 0.007, 0, 0.004)); for (let i = 0; i <= n; i++) this.root.add(box(0.012, 0.07, 0.05, al, (i - n / 2) * w, 0.044, 0, 0.004)); this.shaft.position.y = 0.07; const s = cyl(0.009, 0.009, w * n + 0.03, st, 0, 0, 0, 20); s.rotation.z = Math.PI / 2; this.root.add(s); s.position.y = 0.07;
    order.forEach((c, i) => {
      const x = X(i), piston = new Group(), pin = new Group(), g = cyl(0.04, 0.04, 0.125, glass({ opacity: 0.22 }), x, 0.235, 0, 48), head = cyl(0.045, 0.045, 0.02, al, x, 0.307, 0, 48), base = cyl(0.045, 0.045, 0.01, al, x, 0.17, 0, 48), plug = cyl(0.007, 0.007, 0.03, std(0xf4f2ec, 0.4), x, 0.33, 0, 16); piston.add(cyl(0.037, 0.037, 0.034, al, 0, 0, 0, 48), cyl(0.0378, 0.0378, 0.003, std(0x22242a, 0.5), 0, 0.009, 0, 48), cyl(0.0378, 0.0378, 0.003, std(0x22242a, 0.5), 0, 0.002, 0, 48)); piston.position.x = x;
      for (const q of [-0.018, 0.018]) { const web = cyl(0.036, 0.036, 0.008, st, q, 0, 0, 36); web.rotation.z = Math.PI / 2; pin.add(web); } const j = cyl(0.008, 0.008, 0.034, chrome(), 0, 0.026, 0, 16); j.rotation.z = Math.PI / 2; pin.add(j, box(0.045, 0.012, 0.02, std(KULAY[c], 0.4), 0, 0.034, 0, 0.003)); pin.position.set(x, 0.07, 0);
      const rod = cyl(0.007, 0.009, 1, st, x, 0, 0, 14), glow = ball(1, new MeshStandardMaterial({ color: KULAY[c], emissive: 0xff9a30, emissiveIntensity: 2.4, transparent: true, opacity: 0.9 }), x, 0.285, 0); this.root.add(g, head, base, plug, piston, pin, rod, glow); this.p.push({ piston, rod, pin, glow, phase: run.pat[c] });
    }); shade(this.root);
  }
  set(t: number, u = ikot(this.run, t), quiet = false) {
    const [s, w] = quiet ? [99, 0] : huli(this.hits, t), R = 0.026, L = 0.12; this.p.forEach((c, i) => { const a = u * 12.566 - (c.phase * Math.PI) / 2, zz = R * Math.sin(a), yy = 0.07 + R * Math.cos(a), top = yy + Math.sqrt(L * L - zz * zz); c.pin.rotation.x = a; c.piston.position.y = top + 0.014; c.rod.position.set(c.piston.position.x, (yy + top) / 2, zz / 2); c.rod.scale.y = L; c.rod.rotation.x = -Math.asin(zz / L); const h = this.run.pat[w] === c.phase ? Math.exp(-s * 10) : 0; void i; c.glow.visible = h > 0.06; const y0 = top + 0.034, room = Math.max(0.004, 0.296 - y0); c.glow.position.y = y0 + room / 2; c.glow.scale.set(0.034, room / 2 + 0.003, 0.034); (c.glow.material as MeshStandardMaterial).opacity = Math.min(0.92, h * 1.4); });
  }
}
/** The panel that hides the engine; its foot is the hinge. */
export function pinto(n: number, w = 0.5, h = 0.4) { const g = new Group(), m = new Mesh(new CylinderGeometry(0.0001, 0.0001, 0.0001), std(0x111111)); void m; const f = box(w, h, 0.014, std([0xd8232a, 0x1b57ad, 0x2f8f4e, 0x7a3fa8][n - 1], 0.5), 0, h / 2, 0, 0.005), p = new Mesh(new CircleGeometry(h * 0.4, 64), new MeshStandardMaterial({ map: print(512, 512, "#fff6dc", [{ text: `${n}`, size: 400, y: 268, color: "#1b1c20" }]), roughness: 0.6 })); p.position.set(0, h / 2, 0.0082); g.add(f, p); return shade(g); }
/** A blindfold: a cloth band of radius `r`, knotted behind; whoever wears it faces +z. */
export function piring(r: number, h: number, color = 0x1b2c6b) { const g = new Group(), m = std(color, 0.85, 0, { side: DoubleSide }), b = new Mesh(new CylinderGeometry(r, r * 0.99, h, 64, 4, true), m); g.add(b, ball(h * 0.26, m, 0, 0, -r)); for (const s of [-1, 1]) g.add(tube([[0, 0, -r], [s * h * 0.5, -h * 0.3, -r - h * 0.3], [s * h * 0.7, -h * 1.3, -r - h * 0.25]], h * 0.12, m)); return shade(g); }
/** A drum on two posts, for the stage: the drum's middle at `y`. */
export function sabitan(y = 0.52, w = 0.46) { const g = new Group(), k = std(0x9a6236, 0.7); for (const s of [-1, 1]) g.add(cyl(0.012, 0.014, y + 0.22, k, (s * w) / 2, (y + 0.22) / 2, -0.09, 20), box(0.06, 0.02, 0.16, k, (s * w) / 2, 0.01, -0.09, 0.005)); g.add(box(w + 0.06, 0.022, 0.022, k, 0, y + 0.21, -0.09, 0.005)); return shade(g); }
