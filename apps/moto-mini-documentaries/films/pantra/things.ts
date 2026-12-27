// Parts only this film needs: a giant market scale, a chain drive with real tooth counts, shock absorbers, and a pushrod engine cut open.
import { CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, Path, PlaneGeometry, Quaternion, Shape, BoxGeometry, Vector3 } from "three";
import { canvasTex, mix, shade, std, type V3 } from "../../../moto-gas/util";
import { span } from "../../../moto-tips/lib/kit";
import { box, cyl, glass, tube } from "../../../moto-tips/lib/props";
import { ball, chrome, piston, ringOf } from "../../../moto-tips/lib/props2";

export const glow = (c: number, i = 1.4) => new MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, roughness: 0.4 });
/** A round hole for a Shape, point by point: three 0.187 leaves out a hole drawn with absarc. */
const hole = (x: number, y: number, r: number, n = 24) => { const p = new Path(); for (let i = 0; i < n; i++) { const a = (-i / n) * 2 * Math.PI, u = x + r * Math.cos(a), v = y + r * Math.sin(a); if (i) p.lineTo(u, v); else p.moveTo(u, v); } p.closePath(); return p; };
/** A gear in the x-y plane, `n` teeth, bored through; `web` round holes in its plate. */
export function gear(r: number, n: number, w: number, m: MeshStandardMaterial, web = 6, tooth = 0.5) {
  const s = new Shape(), a = ((Math.PI * r) / n) * tooth; for (let i = 0; i < n; i++) { const b = (i / n) * 6.28319, d = 6.28319 / n; for (const [k, q] of [[0, r - a], [0.2, r + a], [0.4, r + a], [0.6, r - a]] as const) { const x = Math.cos(b + d * k) * q, y = Math.sin(b + d * k) * q; if (i || k) s.lineTo(x, y); else s.moveTo(x, y); } } s.closePath();
  s.holes.push(hole(0, 0, r * 0.26, 40)); for (let i = 0; i < web; i++) { const b = (i / web) * 6.28319; s.holes.push(hole(Math.cos(b) * r * 0.6, Math.sin(b) * r * 0.6, r * 0.17)); }
  const g = new ExtrudeGeometry(s, { depth: w, bevelEnabled: true, bevelSize: w * 0.08, bevelThickness: w * 0.08, bevelSegments: 2 }); g.translate(0, 0, -w / 2); return new Mesh(g, m);
}
/** A cam lobe, nose up. */
function lobe(r: number, lift: number, w: number, m: MeshStandardMaterial) { const s = new Shape(); for (let i = 0; i <= 120; i++) { const a = (i / 120) * 6.283, q = r + lift * Math.exp(-(((a > Math.PI ? a - 6.283 : a) / 0.52) ** 2)), x = Math.sin(a) * q, y = Math.cos(a) * q; if (i) s.lineTo(x, y); else s.moveTo(x, y); } const g = new ExtrudeGeometry(s, { depth: w, bevelEnabled: false }); g.translate(0, 0, -w / 2); return new Mesh(g, m); }

/** The red scale of every palengke, big enough for a tricycle. The tray's top is at `TOP`; the dial goes to 700 kg. */
export const TOP = 0.8;
export function timbangan() {
  const root = new Group(), tray = new Group(), needle = new Group(), red = std(0xc8161d, 0.3, 0.1), st = std(0xc9ced4, 0.28, 0.9), dark = std(0x1b1d21, 0.6);
  const s = new Shape(); s.moveTo(-0.92, 0.06); s.lineTo(0.92, 0.06); s.lineTo(0.68, 0.64); s.lineTo(-0.68, 0.64); s.closePath(); const body = new Mesh(new ExtrudeGeometry(s, { depth: 0.9, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4 }), red); body.position.z = -0.45; root.add(body, box(1.95, 0.07, 1.05, dark, 0, 0.035, 0, 0.02));
  const face = canvasTex(1024, 1024, (g) => { g.fillStyle = "#f8f6ee"; g.fillRect(0, 0, 1024, 1024); g.translate(512, 512); g.textAlign = "center"; g.textBaseline = "middle"; for (let i = 0; i <= 70; i++) { const a = ((-135 + (i / 70) * 270) * Math.PI) / 180, big = i % 10 === 0; g.save(); g.rotate(a); g.fillStyle = "#15171b"; g.fillRect(big ? -6 : -2.5, -470, big ? 12 : 5, big ? 62 : i % 5 === 0 ? 46 : 30); g.restore(); if (big) { g.fillStyle = "#15171b"; g.font = '900 78px "Arial Black", Arial'; g.fillText(String(i * 10), Math.sin(a) * 345, -Math.cos(a) * 345); } } g.fillStyle = "#c8161d"; g.font = '900 92px "Arial Black", Arial'; g.fillText("KILO", 0, 215); }, true);
  const dial = new Mesh(new CylinderGeometry(0.29, 0.29, 0.03, 72), [st, new MeshStandardMaterial({ map: face, roughness: 0.5 }), st]); dial.rotation.set(Math.PI / 2, Math.PI / 2, 0, "XYZ"); dial.position.set(0, 0.35, 0.495); root.add(dial); { const r = ringOf(0.295, 0.018, chrome(), 0); r.rotation.set(0, 0, 0); r.position.set(0, 0.35, 0.51); root.add(r); }
  needle.add(box(0.013, 0.225, 0.008, red, 0, 0.087, 0, 0.003), cyl(0.025, 0.025, 0.02, dark).rotateX(Math.PI / 2)); needle.position.set(0, 0.35, 0.525); root.add(needle);
  tray.add(box(2.3, 0.05, 2.4, st, 0, TOP - 0.025, -0.45, 0.02), box(0.5, 0.14, 0.5, dark, 0, TOP - 0.11, 0, 0.02)); for (const z of [0.74, -1.64]) tray.add(box(2.3, 0.05, 0.03, red, 0, TOP + 0.01, z, 0.008)); for (const x of [-1.14, 1.14]) tray.add(box(0.03, 0.05, 2.4, red, x, TOP + 0.01, -0.45, 0.008)); root.add(tray); shade(root);
  return { root, tray, /** The dial at `kg`, the tray sunk a little under it; returns how far. */ set(kg: number) { needle.rotation.z = (-(-135 + (kg / 700) * 270) * Math.PI) / 180; const y = -0.00009 * kg; tray.position.y = y; return y; } };
}

/** Points round two wheels as a chain lies on them: `at(u)` for u in 0..1 gives x, y and the direction. */
export function loop(c1: [number, number], r1: number, c2: [number, number], r2: number) {
  const dx = c2[0] - c1[0], dy = c2[1] - c1[1], D = Math.hypot(dx, dy), base = Math.atan2(dy, dx), b = Math.acos((r1 - r2) / D), L = Math.sqrt(D * D - (r1 - r2) ** 2), A1 = (2 * Math.PI - 2 * b) * r1, A2 = 2 * b * r2, P = 2 * L + A1 + A2, on = (c: [number, number], r: number, a: number) => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
  return { length: P, at(u: number): [number, number, number] { let d = (((u % 1) + 1) % 1) * P; if (d < A1) { const a = base + b + d / r1, p = on(c1, r1, a); return [p[0], p[1], a + Math.PI / 2]; } d -= A1; const p1 = on(c1, r1, base - b), p2 = on(c2, r2, base - b); if (d < L) return [mix(p1[0], p2[0], d / L), mix(p1[1], p2[1], d / L), Math.atan2(p2[1] - p1[1], p2[0] - p1[0])]; d -= L; if (d < A2) { const a = base - b + d / r2, p = on(c2, r2, a); return [p[0], p[1], a + Math.PI / 2]; } d -= A2; const q1 = on(c2, r2, base + b), q2 = on(c1, r1, base + b); return [mix(q1[0], q2[0], d / L), mix(q1[1], q2[1], d / L), Math.atan2(q2[1] - q1[1], q2[0] - q1[0])]; } };
}
/** `n` chain links to lay on a loop. */
export class Chain {
  root = new Group(); private a: InstancedMesh; private b: InstancedMesh; private M = new Matrix4(); private Q = new Quaternion(); private one = new Vector3(1, 1, 1);
  constructor(public n: number, len: number, h: number, w: number, m: MeshStandardMaterial, m2: MeshStandardMaterial) { this.a = new InstancedMesh(new BoxGeometry(len * 1.16, h, w * 0.5), m, n); this.b = new InstancedMesh(new BoxGeometry(len * 1.16, h * 0.9, w), m2, n); for (const x of [this.a, this.b]) { x.frustumCulled = false; x.castShadow = true; this.root.add(x); } }
  lay(l: ReturnType<typeof loop>, shift: number, z = 0, fall = 0) { for (let i = 0; i < this.n; i++) { const p = l.at(i / this.n + shift), odd = i % 2, x = odd ? this.a : this.b, o = odd ? this.b : this.a; this.Q.setFromAxisAngle(new Vector3(0, 0, 1), p[2] + fall * (i % 7) * 0.2); this.M.compose(new Vector3(p[0] + fall * 0.05 * ((i % 5) - 2), p[1] - fall * fall * (1.3 + 0.12 * (i % 6)), z + fall * 0.04 * ((i % 3) - 1)), this.Q, this.one); x.setMatrixAt(i, this.M); this.M.makeScale(0, 0, 0); o.setMatrixAt(i, this.M); } this.a.instanceMatrix.needsUpdate = this.b.instanceMatrix.needsUpdate = true; }
}

/** A shock absorber whose ends go where you say. */
export function shock(color: number) {
  const root = new Group(), coil = new Group(), n = 9, pts: V3[] = Array.from({ length: n * 14 + 1 }, (_, i) => { const a = (i / 14) * 6.2832; return [Math.cos(a) * 0.052, -0.5 + i / (n * 14), Math.sin(a) * 0.052]; }); coil.add(tube(pts, 0.0105, std(color, 0.25, 0.45), 500));
  const rod = cyl(0.015, 0.015, 1, chrome()), can = cyl(0.03, 0.03, 1, std(0x202227, 0.4, 0.6)), e = [0, 1].map(() => { const g = new Group(), c = cyl(0.034, 0.034, 0.06, std(0x202227, 0.4, 0.6)), p = cyl(0.064, 0.064, 0.014, chrome()); c.rotation.x = Math.PI / 2; g.add(c, p); p.position.y = 0; return g; }); root.add(coil, rod, can, ...e); shade(root);
  return { root, set(a: V3, b: V3) { span(rod, a, b); const m = (k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)]; span(can, m(0.02), m(0.45)); span(coil, m(0.1), m(0.9)); coil.scale.x = coil.scale.z = 1; e[0].position.set(...m(0.05)); e[1].position.set(...m(0.95)); for (const x of e) { x.quaternion.copy(coil.quaternion); (x.children[1] as Mesh).position.y = x === e[0] ? 0.02 : -0.02; } e[0].children[0].position.set(0, -0.02, 0); e[1].children[0].position.set(0, 0.02, 0); } };
}

/** One cylinder cut open, four times life size, bore 56.5 and stroke 49.5: the cam sits low beside the crank and two pushrods run up to the rockers. */
export const S = 4, BORE = (0.0565 * S) / 2, R = (0.0495 * S) / 2, CY = 0.3, ROD = 0.3, CROWN = CY + R + ROD + 0.1;
export const crownAt = (th: number) => { const x = R * Math.sin(th); return CY + R * Math.cos(th) + Math.sqrt(ROD * ROD - x * x) + 0.1; };
const cylZ = (r: number, h: number, x: number, y: number, z: number, m: MeshStandardMaterial) => { const c = cyl(r, r, h, m, x, y, z); c.rotation.x = Math.PI / 2; return c; };
/** Crank, rod, piston and a glass cylinder. */
export function mill(tint: number) {
  const root = new Group(), wall = new Mesh(new CylinderGeometry(BORE + 0.005, BORE + 0.005, 0.36, 64, 1, true), glass({ opacity: 0.2, color: tint, side: DoubleSide })), web = cyl(0.14, 0.14, 0.03, std(0x59616c, 0.35, 0.85), 0, CY, -0.035, 64), pis = piston(BORE), rod = cyl(0.018, 0.023, 1, std(0xb9bfc7, 0.25, 0.95)), pin = cylZ(0.026, 0.05, 0, 0, 0, chrome()), rim = ringOf(0.133, 0.006, glow(tint, 0.6)); wall.position.y = CROWN - 0.16; web.rotation.x = Math.PI / 2; rim.rotation.set(0, 0, 0); rim.position.set(0, CY, -0.014);
  root.add(wall, web, rim, cylZ(0.03, 0.1, 0, CY, 0, chrome()), pis, rod, pin, ringOf(BORE + 0.007, 0.0055, chrome(), CROWN + 0.02), ringOf(BORE + 0.007, 0.0055, chrome(), CROWN - 0.34)); shade(root);
  return { root, set(th: number) { const c = crownAt(th), px = R * Math.sin(th), py = CY + R * Math.cos(th); pis.position.set(0, c - BORE * 1.35, 0); span(rod, [px, py, 0.03], [0, c - BORE * 0.86, 0]); pin.position.set(px, py, 0.03); web.rotation.y = 0; } };
}
const CAM: [number, number] = [-0.165, CY + 0.13], LIFT = 0.03, HEAD = CROWN + 0.03;
export function ohv() {
  const m = mill(0x7fb2ff), root = m.root, steel = std(0xb9bfc7, 0.25, 0.95), org = glow(0xff8a1f, 0.75), blue = std(0x4f8fd6, 0.3, 0.7), D = Math.hypot(CAM[0], CAM[1] - CY), g1 = gear(D / 3, 16, 0.024, std(0xd0a03a, 0.3, 0.9), 0), g2 = gear((D * 2) / 3, 32, 0.024, std(0xd0a03a, 0.3, 0.9)), cams = new Group(), Z = [0.034, -0.034], ph = [0, 1.9];
  g1.position.set(0, CY, -0.075); g2.position.set(CAM[0], CAM[1], -0.075); const sh = cylZ(0.016, 0.17, 0, 0, -0.01, chrome()); cams.add(sh); Z.forEach((z, i) => { const l = lobe(0.036, LIFT, 0.03, blue); l.position.z = z; l.rotation.z = ph[i]; cams.add(l); }); cams.position.set(CAM[0], CAM[1], 0);
  const rods = Z.map(() => { const g = new Group(); g.add(cyl(0.0085, 0.0085, HEAD + 0.1 - CAM[1] - 0.06, org, 0, (HEAD + 0.1 - CAM[1] - 0.06) / 2, 0), ball(0.014, steel, 0, 0, 0), ball(0.012, steel, 0, HEAD + 0.1 - CAM[1] - 0.06, 0), cyl(0.024, 0.024, 0.012, steel, 0, -0.008, 0)); return g; }), PX = CAM[0] / 2 - 0.01, rock = Z.map(() => { const g = new Group(); g.add(tube([[CAM[0] - PX, -0.004, 0], [-0.03, 0.02, 0], [0.03, 0.02, 0], [-PX, -0.004, 0]], 0.013, steel)); const c = cylZ(0.02, 0.034, 0, 0.012, 0, chrome()); g.add(c); return g; });
  const vz = [0.05, -0.05], valves = vz.map((_, i) => { const g = new Group(); g.add(cyl(0.007, 0.007, 0.14, chrome(), 0, 0.07, 0), cyl(0.012, 0.042, 0.022, i ? std(0xb06a3a, 0.35, 0.8) : steel, 0, -0.002, 0, 40), cyl(0.022, 0.022, 0.01, steel, 0, 0.128, 0)); return g; }), coils = vz.map(() => { const g = new Group(), n = 6; g.add(tube(Array.from({ length: n * 12 + 1 }, (_, i) => [Math.cos((i / 12) * 6.283) * 0.022, i / (n * 12), Math.sin((i / 12) * 6.283) * 0.022] as V3), 0.0035, std(0xc9ced4, 0.3, 0.9), 260)); return g; });
  const plate = new Mesh(new CylinderGeometry(BORE + 0.02, BORE + 0.02, 0.02, 64), glass({ opacity: 0.22, color: 0x9fb6d8 })); plate.position.y = HEAD; const axle = cylZ(0.009, 0.16, PX, HEAD + 0.11, 0, steel); root.add(g1, g2, cams, ...rods, ...rock, ...valves, ...coils, plate, axle); shade(root);
  /** `th`: crank angle; `lit`: how brightly the pushrods glow, 0..1. */
  return { root, set(th: number, lit = 1) { m.set(th); g1.rotation.z = -th; g2.rotation.z = th / 2; cams.rotation.z = th / 2; org.emissiveIntensity = mix(0.15, 1.1, lit); Z.forEach((z, i) => { const a0 = th / 2 + ph[i], a = Math.atan2(Math.sin(a0), Math.cos(a0)), h = LIFT * Math.exp(-((a / 0.52) ** 2)); rods[i].position.set(CAM[0], CAM[1] + 0.036 + 0.014 + h, z); rock[i].position.set(PX, HEAD + 0.11, mix(z, vz[i], 0.5)); rock[i].rotation.z = -h / 0.085; valves[i].position.set(0, HEAD - 0.036 - h, vz[i]); coils[i].position.set(0, HEAD + 0.012, vz[i]); coils[i].scale.y = HEAD - 0.036 - h + 0.122 - HEAD - 0.012; }); } };
}
/** The other way: a cam on top, driven by a long chain. `fall` lets the chain go. */
export function ohc() {
  const m = mill(0x8f9bb0), root = m.root, y = CROWN + 0.2, l = loop([-0.0, CY], 0.05, [0, y], 0.1), g1 = gear(0.045, 14, 0.02, std(0x8d949c, 0.35, 0.85), 0), g2 = gear(0.095, 28, 0.02, std(0x8d949c, 0.35, 0.85)), c = new Chain(62, l.length / 62, 0.02, 0.026, std(0xffb01f, 0.35, 0.6), std(0xd98a12, 0.35, 0.6)); g1.position.set(0, CY, 0.17); g2.position.set(0, y, 0.17); root.add(g1, g2, c.root, cylZ(0.018, 0.34, 0, y, 0, chrome()), cylZ(0.02, 0.2, 0, CY, 0.09, chrome())); shade(root);
  return { root, set(th: number, fall: number) { m.set(th); g1.rotation.z = -th; g2.rotation.z = -th / 2; c.lay(l, (-th * 0.05) / l.length * -1, 0.17, fall); } };
}
export { PlaneGeometry };
