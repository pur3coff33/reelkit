// More props for the motorcycle shorts: the kitchen, the workshop and the barangay. Metres; everything stands on y = 0.
import { BufferGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, Float32BufferAttribute, Group, InstancedMesh, Matrix4, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, Shape, SphereGeometry, TorusGeometry } from "three";
import { canvasTex, clamp, gritTex, mix, print, ramp, rnd, shade, std, type V3, woodTex } from "../../moto-gas/util";
import { board, box, cyl, glass, lathe, oilMat, tube } from "./props";

const ball = (r: number, m: MeshStandardMaterial, x = 0, y = 0, z = 0) => { const o = new Mesh(new SphereGeometry(r, 32, 22), m); o.position.set(x, y, z); return o; };
const ringOf = (r: number, d: number, m: MeshStandardMaterial, y = 0) => { const o = new Mesh(new TorusGeometry(r, d, 14, 64), m); o.rotation.x = Math.PI / 2; o.position.y = y; return o; };
export { ball, ringOf };
export const chrome = () => std(0xc6cbd2, 0.18, 1);
export const wood = () => new MeshStandardMaterial({ map: woodTex(), roughness: 0.55 });
/** A stamp or sign that springs up at `at` and stays. */
export const popAt = (o: { visible: boolean; scale: { setScalar(s: number): void } }, l: number, size = 1) => { o.visible = l > 0.01; o.scale.setScalar(Math.max(0.01, l) * size); };

// ---- the kitchen ----
/** A dented aluminium kaldero with its lid; `lid` is a group that can rattle. */
export class Pot {
  root = new Group(); lid = new Group();
  constructor(r = 0.15, h = 0.17) {
    const al = std(0xb9bcc0, 0.38, 0.85, { side: DoubleSide, bumpMap: gritTex(), bumpScale: 0.4 }), soot = std(0x1d1b1a, 0.95); this.root.add(lathe([[0, 0], [r * 0.86, 0], [r * 0.97, 0.018], [r, 0.05], [r, h], [r * 1.07, h + 0.004], [r * 1.07, h + 0.01], [r * 0.985, h + 0.01], [r * 0.985, 0.05], [0, 0.014]], al), lathe([[0, -0.001], [r * 0.87, -0.001], [r * 0.985, 0.018], [r * 1.004, 0.05]], soot));
    for (const s of [-1, 1]) this.root.add(tube([[s * r * 0.98, h * 0.78, -0.035], [s * (r + 0.04), h * 0.8, -0.03], [s * (r + 0.04), h * 0.8, 0.03], [s * r * 0.98, h * 0.78, 0.035]], 0.006, al));
    this.lid.add(lathe([[0, 0.034], [r * 0.4, 0.03], [r * 0.85, 0.014], [r * 1.05, 0.003], [r * 1.07, 0], [r * 1.05, -0.002]], al), cyl(0.012, 0.009, 0.02, std(0x1a1a1c, 0.5), 0, 0.044, 0), ball(0.015, std(0x1a1a1c, 0.4), 0, 0.06, 0)); this.lid.position.y = h + 0.011; this.root.add(this.lid); shade(this.root);
  }
}
/** A plate, bowl or saucer: radius, height, and what lies in it (a level disc). */
export function dish(r: number, h: number, rim: number | string, fill?: MeshStandardMaterial, level = 0.6, body: number | string = 0xf6f4ec) {
  const g = new Group(), m = new MeshPhysicalMaterial({ color: body, roughness: 0.22, clearcoat: 0.8, side: DoubleSide }), at = (k: number) => r * (0.52 + 0.48 * k ** 0.6); g.add(lathe([[0, 0], [r * 0.5, 0], [r * 0.52, 0.006], ...[0.2, 0.4, 0.6, 0.8, 1].map((k): [number, number] => [at(k), 0.006 + (h - 0.006) * k]), [r * 0.97, h], ...[0.8, 0.6, 0.4, 0.2].map((k): [number, number] => [at(k) - 0.004, 0.01 + (h - 0.006) * k]), [0, 0.011]], m), ringOf(r * 0.99, r * 0.018, std(rim, 0.3), h));
  if (fill) { const f = cyl(at(level) - 0.003, at(level) - 0.003, 0.002, fill, 0, 0.006 + (h - 0.006) * level, 0, 72); f.userData.fill = true; g.add(f); g.userData.fill = f; } return shade(g);
}
export function siomai() {
  const g = new Group(), skin = std(0xf0d487, 0.55), meat = std(0xc98a5c, 0.8, 0, { bumpMap: gritTex(), bumpScale: 2 }), q = rnd(3), n = 40, p: number[] = [], id: number[] = [];
  for (let k = 0; k <= 8; k++) for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, r = (0.019 + 0.004 * (k / 8)) * (1 + 0.07 * Math.sin(a * 11) * (k / 8)); p.push(Math.cos(a) * r, (k / 8) * (0.032 + 0.003 * Math.sin(a * 5)), Math.sin(a) * r); if (k < 8) { const A = k * n + i, B = k * n + ((i + 1) % n); id.push(A, A + n, B, B, A + n, B + n); } }
  const s = new BufferGeometry(); s.setAttribute("position", new Float32BufferAttribute(p, 3)); s.setIndex(id); s.computeVertexNormals(); const top = ball(0.0215, meat, 0, 0.027, 0); top.scale.y = 0.5; skin.side = DoubleSide; g.add(new Mesh(s, skin), top); for (let i = 0; i < 5; i++) g.add(box(0.004, 0.003, 0.004, std(0xe8651a, 0.5), (q() - 0.5) * 0.02, 0.038, (q() - 0.5) * 0.02, 0.001)); return shade(g);
}
/** Half a calamansi, cut face up (+y), or whole. */
export function calamansi(whole = false) {
  const g = new Group(), peel = std(0x4f9a2c, 0.4, 0, { bumpMap: gritTex(), bumpScale: 0.6 }); if (whole) { g.add(ball(0.018, peel, 0, 0.018, 0)); return shade(g); }
  const h = new Mesh(new SphereGeometry(0.018, 32, 16, 0, 6.283, Math.PI / 2, Math.PI / 2), peel); h.position.y = 0.018; const f = new Mesh(new CylinderGeometry(0.0178, 0.0178, 0.001, 48), [peel, new MeshStandardMaterial({ roughness: 0.3, map: canvasTex(256, 256, (c) => { c.fillStyle = "#e9efb0"; c.fillRect(0, 0, 256, 256); c.fillStyle = "#f2a52a"; for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; c.beginPath(); c.moveTo(128 + 12 * Math.cos(a + 0.39), 128 + 12 * Math.sin(a + 0.39)); c.arc(128, 128, 108, a + 0.07, a + 0.71); c.closePath(); c.fill(); } }, true) }), peel]); f.position.y = 0.0182; g.add(h, f); return shade(g);
}
/** Labuyo. */
export const sili = () => { const g = new Group(); g.add(tube([[0, 0.006, 0], [0.016, 0.008, 0.003], [0.032, 0.007, 0.001], [0.045, 0.004, -0.004]], 0.0045, std(0xd3151b, 0.22)), tube([[0, 0.006, 0], [-0.007, 0.008, 0], [-0.012, 0.013, 0]], 0.0017, std(0x3f8f35, 0.6))); return shade(g); };
/** A mound of rice on a plate; `k` grows it. */
export class Rice {
  root = new Group(); private g: InstancedMesh; private q: [V3, number][] = [];
  constructor(r = 0.075, n = 900, seed = 4) { const q = rnd(seed); this.g = new InstancedMesh(new SphereGeometry(1, 7, 5), std(0xfffdf6, 0.6), n); this.g.frustumCulled = false; this.g.castShadow = this.g.receiveShadow = true; const core = ball(r * 0.95, std(0xf4f1e6, 0.8)); core.scale.y = 0.72; core.castShadow = core.receiveShadow = true; for (let i = 0; i < n; i++) { const a = q() * 6.283, b = Math.acos(q()), R = r * (0.97 + 0.05 * q()); this.q.push([[Math.cos(a) * Math.sin(b) * R, Math.cos(b) * R * 0.74, Math.sin(a) * Math.sin(b) * R], q()]); } const M = new Matrix4(), h = new Group(); this.q.forEach(([p, o], i) => { h.position.set(...p); h.rotation.set(o * 9, o * 40, o * 23); h.scale.set(0.0023, 0.0023, 0.0058); h.updateMatrix(); this.g.setMatrixAt(i, M.copy(h.matrix)); }); this.root.add(core, this.g); }
}
/** A plastic batya (wash tub) with handles. */
export function batya(r = 0.3, h = 0.17, color = 0x1f9ad6) { const g = new Group(), m = std(color, 0.35, 0, { side: DoubleSide }); g.add(lathe([[0, 0], [r * 0.8, 0], [r * 0.84, 0.01], [r * 0.98, h], [r * 1.07, h + 0.004], [r * 1.07, h - 0.012], [r * 1.045, h - 0.012]], m), ringOf(r * 0.9, 0.004, m, h * 0.4), ringOf(r * 0.94, 0.004, m, h * 0.7)); return shade(g); }
export function tabo(color = 0xe0432b) { const g = new Group(), m = std(color, 0.35, 0, { side: DoubleSide }); g.add(lathe([[0, 0], [0.045, 0], [0.056, 0.09], [0.06, 0.09], [0.06, 0.086]], m), box(0.12, 0.012, 0.024, m, 0.11, 0.078, 0, 0.004)); return shade(g); }
/** A rubber duck. */
export function duck() { const g = new Group(), y = std(0xffd21f, 0.3), o = std(0xf0761a, 0.4), k = std(0x111111, 0.2); const b = ball(0.034, y, 0, 0.026, 0); b.scale.set(1.25, 0.8, 1); const beak = ball(0.011, o, -0.047, 0.062, 0); beak.scale.set(1.2, 0.45, 1); const tail = ball(0.013, y, 0.042, 0.04, 0); tail.scale.set(1, 0.7, 0.8); g.add(b, ball(0.023, y, -0.022, 0.066, 0), beak, tail, ball(0.0035, k, -0.037, 0.074, 0.013), ball(0.0035, k, -0.037, 0.074, -0.013)); return shade(g); }
/** Suds: a drift of white bubbles over a disc. */
export function suds(r: number, n = 160, seed = 8, size = 0.022) { const q = rnd(seed), g = new InstancedMesh(new SphereGeometry(1, 14, 10), new MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.16, clearcoat: 1, transparent: true, opacity: 0.86 }), n), M = new Matrix4(); for (let i = 0; i < n; i++) { const a = q() * 6.283, d = r * Math.sqrt(q()), s = size * (0.35 + 0.65 * q()); M.makeScale(s, s * 0.85, s); M.setPosition(Math.cos(a) * d, s * 0.35, Math.sin(a) * d); g.setMatrixAt(i, M); } g.castShadow = g.receiveShadow = true; g.frustumCulled = false; return g; }
/** Milk tea with pearls, dome lid and a fat straw. */
export function milktea() { const g = new Group(), q = rnd(6), tea = std(0xc79a6b, 0.25), pearl = std(0x1d0f0a, 0.12); g.add(lathe([[0, 0.004], [0.034, 0.004], [0.044, 0.125], [0, 0.125]], tea)); for (let i = 0; i < 70; i++) { const a = q() * 6.283, y = 0.008 + 0.04 * q(), r = 0.0315 + y * 0.08 - 0.0015; g.add(ball(0.0052, pearl, Math.cos(a) * r, y, Math.sin(a) * r)); } const c = lathe([[0, 0], [0.036, 0], [0.048, 0.15], [0.052, 0.152], [0.05, 0.158], [0.04, 0.178], [0.02, 0.187], [0, 0.188]], glass({ opacity: 0.2 })); c.renderOrder = 9; g.add(c, tube([[0.004, 0.03, 0], [0.01, 0.15, 0], [0.018, 0.26, 0]], 0.0058, std(0xe0218a, 0.35))); const l = new Mesh(new CylinderGeometry(0.0475, 0.0425, 0.05, 40, 1, true, -0.8, 1.6), new MeshStandardMaterial({ roughness: 0.6, map: print(420, 260, "#ffffff", [{ text: "MILK TEA", size: 82, y: 130, color: "#e0218a" }]) })); l.position.y = 0.088; l.renderOrder = 10; g.add(l); return shade(g); }
/** A gas stove with one burner; flames are the film's. */
export function kalan() { const g = new Group(), st = std(0xc9cdd2, 0.25, 0.9), k = std(0x17181a, 0.6, 0.4); g.add(box(0.52, 0.09, 0.4, st, 0, 0.055, 0, 0.014), cyl(0.09, 0.1, 0.012, k, 0, 0.106, 0), ringOf(0.065, 0.012, std(0x3a3c40, 0.5, 0.7), 0.12)); for (let i = 0; i < 4; i++) { const a = (i / 4) * 6.283 + 0.785, b = box(0.1, 0.014, 0.012, k, Math.cos(a) * 0.12, 0.148, Math.sin(a) * 0.12, 0.003); b.rotation.y = -a; g.add(b, cyl(0.006, 0.006, 0.05, k, Math.cos(a) * 0.165, 0.125, Math.sin(a) * 0.165)); } const knob = new Group(); knob.add(new Mesh(new CylinderGeometry(0.026, 0.028, 0.02, 32), k), box(0.006, 0.024, 0.045, std(0xe0432b, 0.4), 0, 0.002, 0, 0.002)); knob.rotation.x = Math.PI / 2; knob.position.set(0.16, 0.055, 0.21); g.add(knob); g.userData.knob = knob; return shade(g); }

// ---- instruments ----
/** A round gauge facing +z, radius r. Marks run from −120° to +120°; `red` 0..1: where the red zone begins. */
export class Dial {
  root = new Group(); private hand = new Group();
  constructor(r: number, marks: string[], title: string, red = 2, sub = "", face = "#fbf7ea", redFirst = false) {
    const S = 1024, a = (k: number) => ((-210 + 240 * k) * Math.PI) / 180, tex = print(S, S, face, [{ text: title, size: 92, y: 700, color: "#22242a" }, { text: sub, size: 62, y: 790, color: "#22242a" }], (c) => {
      c.lineWidth = 58; c.strokeStyle = "#d8241c"; c.beginPath(); if (redFirst) c.arc(512, 512, 432, a(0), a(red)); else if (red < 1) c.arc(512, 512, 432, a(red), a(1)); c.stroke(); c.strokeStyle = c.fillStyle = "#22242a"; c.textAlign = "center"; c.textBaseline = "middle"; const n = (marks.length - 1) * 5; for (let i = 0; i <= n; i++) { const t = a(i / n), big = i % 5 === 0; c.lineWidth = big ? 18 : 8; c.beginPath(); c.moveTo(512 + Math.cos(t) * 462, 512 + Math.sin(t) * 462); c.lineTo(512 + Math.cos(t) * (big ? 385 : 418), 512 + Math.sin(t) * (big ? 385 : 418)); c.stroke(); if (big) { c.font = `900 ${marks.length > 6 ? 78 : 104}px "Arial Black", Arial`; c.fillText(marks[i / 5], 512 + Math.cos(t) * 298, 512 + Math.sin(t) * 298); } } });
    const f = new Mesh(new PlaneGeometry(1, 1), new MeshStandardMaterial({ map: tex, roughness: 0.5 })); f.geometry.dispose(); f.geometry = new CylinderGeometry(r, r, 0.004, 72) as never; f.material = [std(0xffffff), new MeshStandardMaterial({ map: tex, roughness: 0.5 }), std(0x222222)] as never; f.rotation.set(Math.PI / 2, Math.PI / 2, 0);
    const back = cyl(r * 1.06, r * 1.0, r * 0.34, std(0x1c1d20, 0.45, 0.3), 0, 0, -r * 0.18, 72); back.rotation.x = Math.PI / 2; const rim = new Mesh(new TorusGeometry(r * 1.04, r * 0.06, 18, 90), chrome()); const red2 = std(0xe01b22, 0.35); this.hand.add(box(r * 0.045, r * 0.86, r * 0.03, red2, 0, r * 0.32, r * 0.07, 0.001)); const hub = cyl(r * 0.1, r * 0.1, r * 0.07, std(0x17181a, 0.4), 0, 0, r * 0.07); hub.rotation.x = Math.PI / 2;
    const gl = new Mesh(new SphereGeometry(r * 2.4, 48, 12, 0, 6.283, 0, 0.42), glass({ opacity: 0.1 })); gl.rotation.x = Math.PI / 2; gl.position.z = -r * 2.4 * Math.cos(0.42) + r * 0.03; gl.renderOrder = 9; this.root.add(back, f, rim, this.hand, hub, gl); shade(this.root); this.set(0);
  }
  set(k: number) { this.hand.rotation.z = ((120 - 240 * k) * Math.PI) / 180; }
}
/** A magnifying glass, lens at the origin facing +z, handle down and right. What it shows is a print. */
export class Lens {
  root = new Group(); face: Mesh;
  constructor(r: number, lines: string[], bg = "#f7c51e", ink = "#16171a") {
    const tex = print(512, 512, bg, lines.map((text, i) => ({ text, size: (300 / lines.length) * (lines.length > 1 ? 1 : 0.8), y: 256 + (i - (lines.length - 1) / 2) * (330 / lines.length), color: ink })), (c) => { const s = c.createRadialGradient(256, 256, 120, 256, 256, 260); s.addColorStop(0, "rgba(255,255,255,.35)"); s.addColorStop(1, "rgba(0,0,0,.28)"); c.fillStyle = s; c.fillRect(0, 0, 512, 512); });
    this.face = new Mesh(new CylinderGeometry(r, r, 0.004, 64), [std(0xffffff), new MeshStandardMaterial({ map: tex, roughness: 0.35 }), std(0xdddddd)]); this.face.rotation.set(Math.PI / 2, Math.PI / 2, 0); const gl = new Mesh(new SphereGeometry(r * 1.6, 40, 12, 0, 6.283, 0, 0.67), glass({ opacity: 0.16, envMapIntensity: 2.4 })); gl.rotation.x = Math.PI / 2; gl.position.z = -r * 1.25; gl.renderOrder = 9;
    const h = new Group(); h.add(cyl(r * 0.09, r * 0.09, r * 0.35, chrome(), 0, -r * 1.2, 0), cyl(r * 0.15, r * 0.17, r * 1.5, std(0x8c1d22, 0.35), 0, -r * 2.05, 0)); h.rotation.z = 0.62; this.root.add(this.face, new Mesh(new TorusGeometry(r * 1.05, r * 0.1, 18, 72), chrome()), gl, h); shade(this.root);
  }
}
/** An alarm clock facing +z; `min`: minutes past five. */
export class Clock {
  root = new Group(); private h = new Group(); private m = new Group(); bells = new Group();
  constructor(r = 0.12, color = 0xe0432b) {
    const c = std(color, 0.3), tex = print(1024, 1024, "#fdfaf0", [], (g) => { g.fillStyle = "#1c1d20"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = '900 118px "Arial Black", Arial'; for (let i = 1; i <= 12; i++) { const a = (i / 12) * 6.283 - 1.571; g.fillText(`${i}`, 512 + 382 * Math.cos(a), 512 + 382 * Math.sin(a)); } }), f = new Mesh(new CylinderGeometry(r, r, 0.004, 72), [c, new MeshStandardMaterial({ map: tex, roughness: 0.5 }), c]); f.rotation.set(Math.PI / 2, Math.PI / 2, 0); const back = cyl(r * 1.05, r * 0.95, r * 0.6, c, 0, 0, -r * 0.31, 64); back.rotation.x = Math.PI / 2;
    const k = std(0x17181a, 0.4), body = new Group(); this.h.add(box(r * 0.1, r * 0.56, 0.004, k, 0, r * 0.22, 0.006, 0.001)); this.m.add(box(r * 0.065, r * 0.86, 0.004, k, 0, r * 0.36, 0.011, 0.001)); body.add(back, f, new Mesh(new TorusGeometry(r * 1.03, r * 0.075, 16, 72), chrome()), this.h, this.m); for (const s of [-1, 1]) { const b = new Mesh(new SphereGeometry(r * 0.36, 32, 16, 0, 6.283, 0, 1.5), chrome()); b.position.set(s * r * 0.62, r * 0.98, -r * 0.25); b.rotation.z = -s * 0.55; this.bells.add(b); const l = cyl(r * 0.05, r * 0.05, r * 0.5, k, s * r * 0.6, -r * 1.08, -r * 0.25); l.rotation.z = s * 0.4; body.add(l); } body.add(this.bells); body.position.y = r * 1.3; this.root.add(body); shade(this.root); this.set(0);
  }
  set(min: number) { this.m.rotation.z = -(min / 60) * 6.283; this.h.rotation.z = -((5 + min / 60) / 12) * 6.283; }
}

// ---- the workshop ----
/** A toothed plate for the clutch: `tabs` out (friction, cork) or plain steel. Axis along x. */
function plateOf(r: number, tabs: boolean) {
  const s = new Shape(), n = 12; if (tabs) { for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, w = 0.11; s.absarc(0, 0, r, a - 0.262 + w, a + 0.262 - w - 0.05, false); s.absarc(0, 0, r * 1.11, a + 0.262 - w, a + 0.262 + w * 0.6, false); } } else s.absarc(0, 0, r * 0.97, 0, 6.2831, false);
  const hole = new Shape(); hole.absarc(0, 0, r * 0.66, 0, 6.2831, true); s.holes.push(hole); const g = new ExtrudeGeometry(s, { depth: r * 0.045, bevelEnabled: true, bevelSize: r * 0.008, bevelThickness: r * 0.008, bevelSegments: 2, curveSegments: 40 }); g.rotateY(Math.PI / 2); const o = new Group(); o.add(new Mesh(g, tabs ? std(0xb8864a, 0.6, 0.15) : std(0xaab0b8, 0.22, 0.95)));
  if (tabs) for (const x of [-0.0015, r * 0.045 + 0.0015]) for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.283, b = box(0.0016, r * 0.24, r * 0.17, std(0x5b3d22, 0.85), x, Math.sin(a) * r * 0.83, Math.cos(a) * r * 0.83, 0.0005); b.rotation.x = -a + Math.PI / 2 + Math.PI / 2; o.add(b); } return shade(o);
}
/** The wet clutch: friction and steel plates on one axis (x), and four springs. `gap` spreads them, the two sets turn apart. */
export class Clutch {
  root = new Group(); private f: Group[] = []; private s: Group[] = []; private hub = new Group(); private n: number; private r: number;
  constructor(r = 0.1, n = 4) { this.r = r; this.n = n; for (let i = 0; i < n; i++) { const a = plateOf(r, true), b = plateOf(r, false); this.f.push(a); this.s.push(b); this.root.add(a, b); } const st = std(0x8f959d, 0.3, 0.9), c = cyl(r * 0.6, r * 0.6, r * 0.07, st, 0, 0, 0, 48); c.rotation.z = Math.PI / 2; this.hub.add(c); for (let i = 0; i < 4; i++) { const a = (i / 4) * 6.283 + 0.4, p: V3[] = []; for (let k = 0; k <= 60; k++) p.push([-(k / 60) * r * 0.42, Math.sin(a) * r * 0.36 + Math.cos(k * 0.62) * r * 0.09, Math.cos(a) * r * 0.36 + Math.sin(k * 0.62) * r * 0.09]); this.hub.add(tube(p, r * 0.017, chrome(), 180)); } this.root.add(shade(this.hub)); this.set(0, 0, 0); }
  set(gap: number, turnF: number, turnS: number) { const p = this.r * 0.075 + gap * this.r * 0.32; for (let i = 0; i < this.n; i++) { this.f[i].position.x = (i * 2 - this.n) * p; this.s[i].position.x = (i * 2 + 1 - this.n) * p; this.f[i].rotation.x = turnF; this.s[i].rotation.x = turnS; } this.hub.position.x = -this.n * p - this.r * 0.08; this.hub.rotation.x = turnS; }
}
/** The left end of a handlebar: grip along x, clutch lever in front (+z); `pull` 0..1. */
export class Bar {
  root = new Group(); private lever = new Group();
  constructor(name = "") {
    const rub = std(0x17181a, 0.85, 0, { bumpMap: gritTex(), bumpScale: 1 }), al = std(0xb9bec6, 0.25, 0.95), g = cyl(0.017, 0.017, 0.15, rub, -0.06, 0, 0); g.rotation.z = Math.PI / 2; const bar = cyl(0.011, 0.011, 0.34, chrome(), 0.16, 0, 0); bar.rotation.z = Math.PI / 2; const end = cyl(0.021, 0.021, 0.012, rub, -0.138, 0, 0); end.rotation.z = Math.PI / 2; this.root.add(g, bar, end, box(0.05, 0.042, 0.05, std(0x222326, 0.4, 0.4), 0.05, 0, 0.004, 0.008)); for (let i = 0; i < 9; i++) { const r = new Mesh(new TorusGeometry(0.0172, 0.0016, 8, 40), rub); r.rotation.y = Math.PI / 2; r.position.x = -0.12 + i * 0.015; this.root.add(r); }
    this.lever.add(tube([[0, 0, 0], [-0.03, 0, 0.012], [-0.09, 0, 0.018], [-0.15, 0, 0.014], [-0.175, 0, 0.026]], 0.0065, al), ball(0.0095, al, -0.178, 0, 0.028)); this.lever.position.set(0.045, 0, 0.034); this.root.add(this.lever, tube([[0.055, 0, 0.034], [0.1, 0.005, 0.045], [0.18, -0.03, 0.05], [0.26, -0.12, 0.02]], 0.0042, std(0x111214, 0.5))); if (name) { const b = board([name], 0.13, 0.04, "#c4161c", "#fff", 0.7); b.position.set(0.22, 0.045, 0.01); this.root.add(b); } shade(this.root); this.set(0);
  }
  set(pull: number) { this.lever.rotation.y = mix(-0.34, 0.04, pull); }
}
/** A piston, crown up, pin along x. r is its radius. */
export function piston(r: number, h = r * 1.35) { const g = new Group(), al = std(0xc4c8ce, 0.28, 0.9, { side: DoubleSide }), dark = std(0x2b2d31, 0.5, 0.6), pts: [number, number][] = [[0, h], [r * 0.96, h], [r, h - r * 0.04]]; for (let i = 0; i < 3; i++) { const y = h - r * (0.16 + i * 0.17); pts.push([r, y], [r * 0.93, y], [r * 0.93, y - r * 0.07], [r, y - r * 0.07]); } pts.push([r, 0], [r * 0.88, 0], [r * 0.88, h * 0.7], [0, h * 0.7]); g.add(lathe(pts, al)); for (let i = 0; i < 3; i++) g.add(ringOf(r * 0.965, r * 0.034, dark, h - r * (0.195 + i * 0.17))); const pin = cyl(r * 0.22, r * 0.22, r * 1.9, chrome(), 0, h * 0.36, 0); pin.rotation.z = Math.PI / 2; const hole = cyl(r * 0.13, r * 0.13, r * 2.02, dark, 0, h * 0.36, 0); hole.rotation.z = Math.PI / 2; g.add(pin, hole); return shade(g); }
/** A barbell along x. */
export function barbell(w = 0.62) { const g = new Group(), k = std(0x1a1b1e, 0.55), rod = cyl(0.008, 0.008, w, chrome()); rod.rotation.z = Math.PI / 2; g.add(rod); for (const s of [-1, 1]) for (const [x, r, c] of [[0.42, 0.095, 0xd8241c], [0.385, 0.075, 0x1b57ad], [0.355, 0.055, 0xf7c51e]] as const) { const p = cyl(r, r, 0.02, std(c, 0.45), s * x * (w / 0.95), 0, 0, 48), h = cyl(r * 0.4, r * 0.4, 0.024, k, s * x * (w / 0.95), 0, 0); p.rotation.z = h.rotation.z = Math.PI / 2; g.add(p, h); } return shade(g); }
/** The ECU: a finned box with a plug, a green light, and (if wanted) a chef's hat. */
export function ecu(chef = true) { const g = new Group(), k = std(0x26282c, 0.4, 0.5); g.add(box(0.2, 0.12, 0.07, k, 0, 0.09, 0, 0.012)); for (let i = 0; i < 9; i++) g.add(box(0.006, 0.1, 0.012, k, -0.08 + i * 0.02, 0.09, -0.04, 0.002)); const l = board(["ECU"], 0.12, 0.05, "#1a7f3c", "#fff", 0.8); l.position.set(0, 0.072, 0.025); g.add(l); for (const s of [-1, 1]) { g.add(ball(0.016, std(0xffffff, 0.2), s * 0.034, 0.124, 0.034), ball(0.0075, std(0x111111, 0.1), s * 0.034 - 0.003, 0.124, 0.0475), cyl(0.008, 0.01, 0.03, k, s * 0.05, 0.015, 0)); } g.add(tube([[-0.035, 0.103, 0.036], [0, 0.0955, 0.038], [0.035, 0.103, 0.036]], 0.0032, std(0xffffff, 0.4))); if (chef) { const w = std(0xffffff, 0.85); g.add(cyl(0.05, 0.047, 0.045, w, 0, 0.172, 0)); for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283; g.add(ball(0.03, w, Math.cos(a) * 0.036, 0.215, Math.sin(a) * 0.036)); } g.add(ball(0.035, w, 0, 0.228, 0)); } return shade(g); }
/** A radiator with a face of fins, facing +z. */
export function radiator() { const g = new Group(), al = std(0xaeb4bc, 0.35, 0.85), k = std(0x1d1f22, 0.5); g.add(box(0.36, 0.045, 0.06, k, 0, 0.36, 0, 0.012), box(0.36, 0.045, 0.06, k, 0, 0.03, 0, 0.012), box(0.33, 0.3, 0.028, std(0x3a3d42, 0.7), 0, 0.195, -0.004)); const fin = new InstancedMesh(new PlaneGeometry(1, 1), al, 1); void fin; for (let i = 0; i < 12; i++) g.add(box(0.33, 0.006, 0.04, al, 0, 0.068 + i * 0.023, 0.002, 0.001)); for (const s of [-1, 1]) g.add(box(0.014, 0.33, 0.05, al, s * 0.172, 0.195, 0, 0.003)); g.add(cyl(0.022, 0.022, 0.03, chrome(), 0.09, 0.395, 0)); return shade(g); }
/** A muffler along x, mouth at −x end … +x; `stock` is quiet and black, else a loud chrome cone. Mouth at x = +0.24. */
export function pipe(stock: boolean) { const g = new Group(), m = stock ? std(0x232529, 0.45, 0.6) : std(0xd3d7dd, 0.12, 1), lay = (o: Mesh) => { o.rotation.z = -Math.PI / 2; return o; }; if (stock) { g.add(lay(lathe([[0, -0.2], [0.03, -0.2], [0.055, -0.16], [0.06, 0.16], [0.05, 0.2], [0.018, 0.2], [0.016, 0.24], [0.012, 0.24], [0.012, 0.19], [0, 0.19]], m)), box(0.24, 0.012, 0.07, std(0x8d939b, 0.3, 0.8), 0, 0.058, 0, 0.004)); } else g.add(lay(lathe([[0.012, -0.2], [0.02, -0.2], [0.03, -0.1], [0.05, 0.08], [0.085, 0.24], [0.09, 0.242], [0.078, 0.236], [0.044, 0.08], [0.024, -0.1]], std(0xd3d7dd, 0.12, 1, { side: DoubleSide }))), lay(lathe([[0.043, 0.09], [0.076, 0.235]], std(0xc56b2a, 0.2, 0.9, { side: DoubleSide })))); g.add(tube([[-0.2, 0, 0], [-0.26, 0.004, 0], [-0.31, 0.04, 0], [-0.32, 0.11, 0]], 0.016, stock ? std(0x55585e, 0.35, 0.8) : chrome())); return shade(g); }
/** A coin worth five. */
export const coin = () => { const g = new Mesh(new CylinderGeometry(0.0125, 0.0125, 0.002, 28), std(0xd9a93a, 0.25, 0.95)); g.castShadow = true; return g; };

// ---- the barangay ----
/** A videoke machine: cabinet, screen, two speakers, and a microphone on a wire. */
export function videoke() {
  const g = new Group(), red = std(0x9a1220, 0.35), k = std(0x141518, 0.6), gold = std(0xe0b03a, 0.25, 0.9); g.add(box(0.36, 0.72, 0.28, red, 0, 0.38, 0, 0.016), box(0.37, 0.03, 0.29, gold, 0, 0.03, 0, 0.006), box(0.37, 0.014, 0.29, gold, 0, 0.7, 0, 0.004));
  const s = new Mesh(new PlaneGeometry(0.29, 0.2), new MeshStandardMaterial({ emissive: 0xffffff, emissiveIntensity: 0.85, color: 0x000000, emissiveMap: print(870, 600, "#1c3fb0", [{ text: "♪ BIRIT PA MORE ♪", size: 78, y: 210, color: "#ffd21f" }, { text: "SCORE: 100", size: 130, y: 380, color: "#ffffff" }], (c) => { const l = c.createLinearGradient(0, 0, 0, 600); l.addColorStop(0, "#5a1fb0"); l.addColorStop(1, "#0f63c9"); c.fillStyle = l; c.fillRect(0, 0, 870, 600); }) })); s.position.set(0, 0.565, 0.1415); g.add(box(0.31, 0.22, 0.01, k, 0, 0.565, 0.136, 0.004), s);
  for (const y of [0.33, 0.15]) { const o = cyl(0.078, 0.078, 0.012, k, 0, y, 0.142, 48), c = cyl(0.03, 0.03, 0.02, std(0x55585e, 0.4), 0, y, 0.146); o.rotation.x = c.rotation.x = Math.PI / 2; const t = new Mesh(new TorusGeometry(0.075, 0.006, 12, 60), gold); t.position.set(0, y, 0.149); o.name = "cone"; g.add(o, c, t); }
  const b = board(["VIDEOKE"], 0.3, 0.075, "#ffd21f", "#9a1220", 0.8); b.position.set(0, 0.785, 0.08); g.add(b); return shade(g);
}
/** Rings of sound going out of a point along +x: call `set` each frame. */
export class Waves {
  root = new Group(); private r: Mesh[] = [];
  constructor(n: number, color: number, private reach = 0.6, private size = 0.2) { for (let i = 0; i < n; i++) { const m = new Mesh(new TorusGeometry(1, 0.045, 10, 60), new MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.5, transparent: true })); m.rotation.y = Math.PI / 2; this.r.push(m); this.root.add(m); } }
  set(t: number, power: number, speed = 1.5) { this.r.forEach((m, i) => { const u = (((t * speed + i / this.r.length) % 1) + 1) % 1; m.visible = power > 0.01; m.position.x = u * this.reach; m.scale.set(1, 1, 1).multiplyScalar(this.size * (0.15 + 0.85 * u) * (0.6 + 0.4 * power)); (m.material as MeshStandardMaterial).opacity = 0.85 * power * Math.sin(Math.PI * clamp(u * 1.05 + 0.04)); }); }
}
/** A travel bag for a rooster who has had enough. */
export function maleta() { const g = new Group(), l = std(0x7a4a24, 0.6, 0, { bumpMap: gritTex(), bumpScale: 1 }), b = std(0xd0a84a, 0.3, 0.9); g.add(box(0.2, 0.14, 0.07, l, 0, 0.07, 0, 0.012), tube([[-0.03, 0.138, 0], [-0.028, 0.165, 0], [0.028, 0.165, 0], [0.03, 0.138, 0]], 0.005, l)); for (const x of [-0.06, 0.06]) g.add(box(0.014, 0.144, 0.074, std(0x5a3417, 0.6), x, 0.07, 0, 0.004), box(0.018, 0.016, 0.004, b, x, 0.1, 0.038, 0.001)); return shade(g); }
/** A pillow and a blanket, for sleepers of any kind. */
export function pillow(w = 0.3, color = 0xffffff) { const m = ball(1, std(color, 0.9, 0, { bumpMap: gritTex(), bumpScale: 0.5 })); m.scale.set(w / 2, w * 0.17, w * 0.33); m.castShadow = m.receiveShadow = true; return m; }
/** A nightcap with a pompom, sized for a head of radius r, tip falling to +x. */
export function nightcap(r: number, color = 0x3a5bc7) { const g = new Group(), m = std(color, 0.9), w = std(0xffffff, 0.95); g.add(ringOf(r, r * 0.22, w), tube([[0, r * 0.1, 0], [0, r * 0.9, 0], [r * 0.5, r * 1.7, 0], [r * 1.5, r * 1.7, 0], [r * 2.0, r * 1.0, 0]], r * 0.16, m), ball(r * 0.34, w, r * 2.0, r * 0.85, 0)); const c = lathe([[r * 1.0, 0], [r * 0.92, r * 0.5], [r * 0.62, r * 1.05], [r * 0.3, r * 1.5], [0, r * 1.7]], m); c.rotation.z = -0.22; g.add(c); return shade(g); }
/** Drops of sweat flying off a spot. */
export class Sweat {
  root: InstancedMesh; constructor(private n = 14, size = 0.012) { const g = new SphereGeometry(size, 12, 10); g.scale(0.75, 1.3, 0.75); this.root = new InstancedMesh(g, new MeshPhysicalMaterial({ color: 0x8fd6ff, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.9 }), n); this.root.frustumCulled = false; }
  set(t: number, at: V3, reach: number, power = 1) { const q = rnd(9), M = new Matrix4(); for (let i = 0; i < this.n; i++) { const o = q(), a = -0.5 + q() * 4.14, u = (t * 1.1 + o) % 1, s = power * Math.sin(Math.PI * u); M.makeScale(s, s, s); M.setPosition(at[0] + Math.cos(a) * reach * (0.35 + u), at[1] + Math.sin(a) * reach * 0.7 * (0.4 + u) - 0.5 * reach * 2.4 * u * u, at[2] + (q() - 0.3) * reach * 0.5); this.root.setMatrixAt(i, M); } this.root.instanceMatrix.needsUpdate = true; }
}
/** Bits of coloured paper falling. */
export class Confetti {
  root = new Group(); private m: InstancedMesh[]; constructor(private n = 40) { this.m = [0xd8241c, 0xf7c51e, 0x1b57ad, 0x35c04a].map((c) => { const i = new InstancedMesh(new PlaneGeometry(0.018, 0.012), std(c, 0.6, 0, { side: DoubleSide }), n); i.frustumCulled = false; this.root.add(i); return i; }); }
  set(since: number, at: V3, w: number, top: number) { this.root.visible = since > 0; const h = new Group(), q = rnd(5); for (const m of this.m) { for (let i = 0; i < this.n; i++) { const x = (q() - 0.5) * w, z = (q() - 0.5) * w * 0.5, v = 0.35 + 0.3 * q(), d = q() * 0.8, y = top + d - v * since * 1.5; h.position.set(at[0] + x + 0.03 * Math.sin(since * 5 + i), at[1] + Math.max(0.002, y), at[2] + z); h.rotation.set(y > 0.002 ? since * 6 + i : -1.57, i, y > 0.002 ? since * 4 : 0); h.updateMatrix(); m.setMatrixAt(i, h.matrix); } m.instanceMatrix.needsUpdate = true; } }
}
export { board, box, cyl, lathe, tube, oilMat, ramp, glass, print };

// ---- on the street ----
/** A cab-over truck, nose at x = 0 pointing to -x, 2.9 m tall. `userData.wheels` turn. */
export function truck(text: string) {
  const g = new Group(), blue = new MeshPhysicalMaterial({ color: 0x1e5fae, roughness: 0.3, clearcoat: 0.8 }), k = std(0x17181a, 0.6, 0.3), ch = chrome(), gl = std(0x0c1016, 0.06, 0.4, { envMapIntensity: 2 }), lamp = std(0xfff3cf, 0.2, 0, { emissive: 0xffe9b0, emissiveIntensity: 0.6 });
  g.add(box(1.9, 2.15, 2.1, blue, 0.95, 1.62, 0, 0.12), box(0.05, 0.86, 1.82, gl, 0.0, 2.1, 0, 0.02), box(0.05, 0.62, 1.5, k, -0.012, 1.12, 0, 0.02), box(0.26, 0.3, 2.16, ch, -0.06, 0.58, 0, 0.06)); for (let i = 0; i < 5; i++) g.add(box(0.05, 0.035, 1.42, ch, -0.03, 0.9 + i * 0.11, 0, 0.012));
  for (const s of [-1, 1]) { const l = cyl(0.13, 0.13, 0.06, lamp, -0.02, 0.98, s * 0.88); l.rotation.z = Math.PI / 2; const h = lathe([[0.02, 0], [0.03, 0.16], [0.085, 0.3], [0.08, 0.3], [0.024, 0.15]], ch); h.rotation.z = Math.PI / 2; h.position.set(0.55, 2.82, s * 0.28); g.add(l, h, box(0.95, 0.62, 0.03, gl, 0.85, 2.12, s * 1.045, 0.02), box(0.06, 0.42, 0.2, k, -0.02, 2.05, s * 1.26, 0.03), cyl(0.07, 0.07, 1.9, ch, 2.08, 2.2, s * 0.85)); }
  g.add(box(5.2, 2.35, 2.2, std(0xe9e4d6, 0.6), 4.95, 2.15, 0, 0.04), box(7.4, 0.26, 0.9, k, 3.9, 0.78, 0)); const b = board([text], 4.4, 1.0, "#c4161c", "#fff", 0.72, "#fff"); b.position.set(4.95, 2.2, 1.11); g.add(b); const wheels: Group[] = [], rub = std(0x1b1c1e, 0.85);
  for (const x of [0.95, 5.4, 6.6]) for (const s of [-1, 1]) { const o = new Group(), t = cyl(0.5, 0.5, 0.34, rub, 0, 0, 0, 48), h = cyl(0.27, 0.27, 0.36, ch, 0, 0, 0, 32); t.rotation.x = h.rotation.x = Math.PI / 2; o.add(t, h); for (let i = 0; i < 6; i++) o.add(ball(0.03, k, Math.cos(i * 1.047) * 0.17, Math.sin(i * 1.047) * 0.17, s * 0.185)); o.position.set(x, 0.5, s * 0.93); g.add(o); wheels.push(o); } g.userData.wheels = wheels; return shade(g);
}
/** A heart, r tall-ish, facing +z. */
export function heart(r: number, color = 0xe0245e) { const s = new Shape(); s.moveTo(0, -r); s.bezierCurveTo(-r * 0.5, -r * 0.5, -r * 1.15, -r * 0.1, -r * 1.05, r * 0.45); s.bezierCurveTo(-r * 0.95, r * 1.0, -r * 0.2, r * 1.0, 0, r * 0.45); s.bezierCurveTo(r * 0.2, r * 1.0, r * 0.95, r * 1.0, r * 1.05, r * 0.45); s.bezierCurveTo(r * 1.15, -r * 0.1, r * 0.5, -r * 0.5, 0, -r); const g = new ExtrudeGeometry(s, { depth: r * 0.3, bevelEnabled: true, bevelSize: r * 0.12, bevelThickness: r * 0.14, bevelSegments: 6, curveSegments: 24 }); g.translate(0, 0, -r * 0.15); const m = new Mesh(g, std(color, 0.25)); m.castShadow = true; return m; }
/** A die whose six faces are words. */
export function die(size: number, faces: string[], bg = "#ffffff", ink = "#c4161c") { const m = faces.map((f) => new MeshStandardMaterial({ roughness: 0.35, map: print(512, 512, bg, [{ text: f, size: f.length > 4 ? 118 : 170, y: 262, color: ink }], (c) => { c.strokeStyle = ink; c.lineWidth = 16; c.strokeRect(34, 34, 444, 444); }) })); const o = box(size, size, size, m); o.castShadow = o.receiveShadow = true; return o; }
/** An electric fan; `userData.blades` spins about z, faces +z. */
export function fan(color = 0x2a7fd0) { const g = new Group(), c = std(color, 0.35), w = std(0xf1efe8, 0.4), head = new Group(), bl = new Group(); g.add(cyl(0.1, 0.115, 0.024, c, 0, 0.012, 0, 48), cyl(0.013, 0.013, 0.22, w, 0, 0.13, -0.02)); for (let i = 0; i < 3; i++) { const b = box(0.05, 0.1, 0.004, std(color, 0.25, 0, { transparent: true, opacity: 0.75 }), 0, 0.062, 0, 0.001); b.rotation.y = 0.5; const h = new Group(); h.add(b); h.rotation.z = i * 2.094; bl.add(h); } const m = cyl(0.036, 0.03, 0.08, c, 0, 0, -0.055); m.rotation.x = Math.PI / 2; const hub = cyl(0.018, 0.018, 0.02, c, 0, 0, 0.004); hub.rotation.x = Math.PI / 2; head.add(m, bl, hub); for (const [r, z] of [[0.13, 0.012], [0.13, -0.02], [0.09, 0.024], [0.05, 0.03]]) { const t = new Mesh(new TorusGeometry(r, 0.0022, 8, 60), w); t.position.z = z; head.add(t); } for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.283, b = box(0.0018, 0.118, 0.0018, w, Math.cos(a) * 0.072, Math.sin(a) * 0.072, 0.024); b.rotation.z = a - Math.PI / 2; head.add(b); } head.position.y = 0.27; g.add(head); g.userData.blades = bl; g.userData.head = head; return shade(g); }
/** A big round stamp with a rim and one or two words, facing +z. */
export function stamp(lines: string[], r: number, color = "#1a7f3c") { const m = new Mesh(new PlaneGeometry(r * 2, r * 2), new MeshStandardMaterial({ transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -4, map: canvasTex(768, 768, (c) => { c.clearRect(0, 0, 768, 768); c.strokeStyle = c.fillStyle = color; c.lineWidth = 40; c.beginPath(); c.arc(384, 384, 350, 0, 7); c.fillStyle = "rgba(255,255,255,.94)"; c.fill(); c.stroke(); c.lineWidth = 10; c.beginPath(); c.arc(384, 384, 308, 0, 7); c.stroke(); c.fillStyle = color; c.textAlign = "center"; c.textBaseline = "middle"; lines.forEach((t, i) => { c.font = `900 ${lines.length > 1 ? 190 : 230}px "Arial Black", Arial`; c.fillText(t, 384, 392 + (i - (lines.length - 1) / 2) * 200, 540); }); }, true) })); m.renderOrder = 12; return m; }
