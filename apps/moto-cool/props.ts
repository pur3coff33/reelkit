// Everything on the set that isn't a motorcycle, the rider, the rooster or the cutaway engine. Metres; real-world shapes.
import {
  BoxGeometry, type BufferAttribute, CatmullRomCurve3, Color, CylinderGeometry, DoubleSide, Float32BufferAttribute, Group, InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial,
  type Object3D, PlaneGeometry, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { canvasTex, clamp, gritTex, mix, print, ramp, rnd, shade, std, type V3, wave } from "./util";

type Mat = MeshStandardMaterial;
const box = (w: number, h: number, d: number, m: Mat | Mat[], x = 0, y = 0, z = 0, r = 0) => { const o = new Mesh(r ? new RoundedBoxGeometry(w, h, d, 4, r) : new BoxGeometry(w, h, d), m); o.position.set(x, y, z); return o; };
const cyl = (r0: number, r1: number, h: number, m: Mat, x = 0, y = 0, z = 0, n = 40) => { const o = new Mesh(new CylinderGeometry(r0, r1, h, n), m); o.position.set(x, y, z); return o; };
const disc = (r: number, h: number, m: Mat, x = 0, y = 0, z = 0, n = 48) => { const o = cyl(r, r, h, m, x, y, z, n); o.rotation.x = Math.PI / 2; return o; }; // its face to +z
const lathe = (p: [number, number][], m: Mat, n = 64) => new Mesh(new LatheGeometry(p.map(([r, y]) => new Vector2(r, y)), n), m);
const curve = (pts: V3[]) => new CatmullRomCurve3(pts.map((p) => new Vector3(...p)), false, "centripetal");
export const tube = (pts: V3[], r: number, m: Mat, n = 60) => new Mesh(new TubeGeometry(curve(pts), n, r, 14), m);
const glass = (more = {}) => new MeshPhysicalMaterial({ color: 0xc4dbe2, transparent: true, opacity: 0.27, roughness: 0.04, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.7, side: DoubleSide, depthWrite: false, ...more });
const cast = (c = 0xb4b8bd) => new MeshStandardMaterial({ color: c, roughness: 0.46, metalness: 0.75, bumpMap: gritTex(), bumpScale: 0.5 });
const hex = (c: number) => `#${c.toString(16).padStart(6, "0")}`;

/** A show card on a little stand, its foot at the origin, facing +z. */
export function makeCard(title: string, sub: string, color: number, w = 0.62) {
  const g = new Group(), h = w * 0.52, H = 560 / 1; void H;
  const face = new Mesh(new PlaneGeometry(w - 0.02, h - 0.02), new MeshStandardMaterial({ roughness: 0.55, map: print(1080, 560, "#fbf7ec", [{ text: title, size: title.length > 9 ? 150 : 190, y: sub ? 200 : 285, color: "#17181b" }, { text: sub, size: 118, y: 437 }], (c) => { if (sub) { c.fillStyle = hex(color); c.fillRect(0, 345, 1080, 215); } }) }));
  face.position.set(0, h / 2 + 0.1, 0.0125); g.add(box(w, h, 0.02, std(color, 0.5), 0, h / 2 + 0.1, 0, 0.006), face);
  for (const x of [-w * 0.32, w * 0.32]) g.add(box(0.03, 0.12, 0.03, std(0x2a2c30, 0.5), x, 0.06, -0.004), box(0.05, 0.016, 0.2, std(0x2a2c30, 0.5), x, 0.008, 0));
  return shade(g);
}

export type Kind = "air" | "oil" | "liquid";
const HEAT = [new Color(0x000000), new Color(0x6e0c00), new Color(0xff3a00), new Color(0xff9a20)], SOOT = new Color(0x2a1712);
const glow = (m: MeshStandardMaterial, k: number) => { const base = (m.userData.base ??= m.color.clone()) as Color; m.color.copy(base).lerp(SOOT, clamp(k * 5) * 0.94); m.metalness = 0.75 * (1 - clamp(k * 1.6)); const x = clamp(k) * 3, i = Math.min(2, Math.floor(x)); m.emissive.copy(HEAT[i]).lerp(HEAT[i + 1], x - i); m.emissiveIntensity = 0.55; };
/** A single-cylinder engine, 0.5 m tall: finned, or with a see-through water jacket. Exhaust to -x, intake to +x, side cover to +z. */
export class Motor {
  root = new Group(); private core = cast(0x8b8f95); private fins: MeshStandardMaterial[] = []; private fan = new Group(); private fanSet = new Group(); private jacket?: Mesh; wire = new Group(); coolant?: MeshPhysicalMaterial;
  constructor(public kind: Kind, fan = false) {
    const g = this.root, dark = cast(0x4c5055), alu = cast(), steel = std(0xc9ced4, 0.22, 0.95);
    g.add(box(0.3, 0.16, 0.22, dark, 0.01, 0.1, 0, 0.035), box(0.16, 0.12, 0.2, dark, 0.15, 0.115, 0, 0.03));
    if (!fan) { g.add(disc(0.075, 0.03, alu, -0.02, 0.105, 0.118), disc(0.045, 0.018, dark, -0.02, 0.105, 0.138), disc(0.05, 0.026, alu, 0.13, 0.115, 0.108)); for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; g.add(disc(0.007, 0.012, steel, -0.02 + 0.064 * Math.cos(a), 0.105 + 0.064 * Math.sin(a), 0.137, 6)); } }
    g.add(cyl(0.078, 0.078, 0.2, this.core, 0, 0.28, 0, 48));
    if (kind !== "liquid") { // the fins: thin plates with air between them
      const n = kind === "air" ? 10 : 7; for (let i = 0; i < n; i++) { const m = cast(0xa9adb2); this.fins.push(m); const y = 0.195 + (i * 0.185) / (n - 1), wide = kind === "air" ? 0.25 : 0.215; g.add(box(wide, 0.0075, wide * 0.92, m, 0, y, 0, 0.0036)); }
      for (let i = 0; i < 4; i++) { const m = cast(0xb7bbc0); this.fins.push(m); g.add(box(0.262, 0.009, 0.235, m, 0, 0.402 + i * 0.019, 0, 0.0042)); }
      g.add(box(0.15, 0.075, 0.15, this.core, 0, 0.43, 0, 0.01), box(0.17, 0.045, 0.17, alu, 0, 0.487, 0, 0.018));
    } else {
      this.coolant = new MeshPhysicalMaterial({ color: 0x23c45a, transparent: true, opacity: 0.5, roughness: 0.1, clearcoat: 1, depthWrite: false, emissive: 0x0a4a1e, emissiveIntensity: 0.4 });
      this.jacket = lathe([[0.082, 0.002], [0.118, 0.002], [0.118, 0.192], [0.082, 0.192]], this.coolant); this.jacket.position.y = 0.183; this.jacket.renderOrder = 3;
      const shell = lathe([[0.1235, 0], [0.13, 0.004], [0.13, 0.192], [0.1235, 0.196]], glass()); shell.position.y = 0.181; shell.renderOrder = 6; const lip = (y: number) => { const o = new Mesh(new TorusGeometry(0.124, 0.0085, 12, 64), alu); o.rotation.x = Math.PI / 2; o.position.y = y; return o; };
      g.add(this.jacket, shell, lip(0.182), lip(0.378), box(0.25, 0.075, 0.23, alu, 0, 0.424, 0, 0.022), box(0.18, 0.045, 0.18, dark, 0, 0.482, 0, 0.018));
    }
    for (const [x, z] of [[-0.055, 0.055], [0.055, 0.055], [-0.055, -0.055], [0.055, -0.055]]) g.add(cyl(0.008, 0.008, 0.014, steel, x, 0.515, z, 6));
    this.wire.add(cyl(0.007, 0.007, 0.05, std(0xf4f1ea, 0.25), 0.02, 0.52, 0.105).rotateX(0.9), tube([[0.02, 0.535, 0.125], [0.05, 0.6, 0.15], [0.16, 0.59, 0.06], [0.24, 0.5, 0]], 0.0065, std(0x1a1b1e, 0.6))); g.add(this.wire);
    g.add(tube([[-0.1, 0.42, 0], [-0.19, 0.41, 0], [-0.235, 0.33, 0], [-0.24, 0.16, 0], [-0.19, 0.05, 0.02], [-0.02, 0.028, 0.03]], 0.019, new MeshStandardMaterial({ color: 0x9a8468, roughness: 0.28, metalness: 0.95 })), cyl(0.028, 0.028, 0.07, dark, 0.16, 0.43, 0).rotateZ(1.45), cyl(0.04, 0.034, 0.075, std(0x202226, 0.55), 0.225, 0.438, 0).rotateZ(1.45));
    if (fan) { // the scooter's fan sits on the end of the crankshaft and blows up a duct
      const blade = std(0xf0b81e, 0.45), hub = std(0x24262a, 0.4); this.fan.add(disc(0.1, 0.008, blade, 0, 0, 0), disc(0.028, 0.05, hub, 0, 0, 0.02), disc(0.012, 0.058, steel, 0, 0, 0.02, 6));
      for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283, b = box(0.05, 0.004, 0.036, blade, Math.cos(a) * 0.072, Math.sin(a) * 0.072, 0.021); b.rotation.z = a + 0.75; this.fan.add(b); }
      const ring = new Mesh(new TorusGeometry(0.118, 0.007, 14, 72), std(0x1c1d20, 0.5)); this.fan.position.z = 0; this.fanSet.position.set(-0.02, 0.125, 0.125); ring.position.z = 0.036; this.fanSet.add(this.fan, ring);
      const duct = lathe([[0.118, 0], [0.122, 0.036]], glass({ opacity: 0.2 })); duct.rotation.x = Math.PI / 2; this.fanSet.add(duct); g.add(this.fanSet);
      const hood = new Mesh(new RoundedBoxGeometry(0.33, 0.3, 0.3, 4, 0.04), glass({ opacity: 0.13 })); hood.position.set(0, 0.36, 0.005); hood.renderOrder = 6; g.add(hood);
    }
    shade(g);
  }
  /** heat 0..1 glows from the cylinder out along the fins. */
  set(heat: number, spin = 0) { glow(this.core, heat); for (const m of this.fins) glow(m, heat * 0.62); this.fan.rotation.z = -spin; }
}

/** Something flowing through a glass pipe; `tint(u)` is its colour along the way. */
export class Flow {
  root = new Group(); private c: CatmullRomCurve3; private beads: InstancedMesh; private liquid: Mesh; private n = 46; private len: number;
  constructor(pts: V3[], private r: number, private tint: (u: number) => Color, private phase = 0) {
    this.c = curve(pts); this.len = this.c.getLength(); const seg = 90, geo = new TubeGeometry(this.c, seg, r * 0.8, 12), col = new Float32Array(geo.attributes.position.count * 3);
    for (let i = 0; i <= seg; i++) { const k = tint(i / seg); for (let j = 0; j <= 12; j++) k.toArray(col, (i * 13 + j) * 3); } geo.setAttribute("color", new Float32BufferAttribute(col, 3));
    this.liquid = new Mesh(geo, new MeshPhysicalMaterial({ vertexColors: true, transparent: true, opacity: 0.8, roughness: 0.12, depthWrite: false })); this.liquid.renderOrder = 3;
    const pipe = new Mesh(new TubeGeometry(this.c, seg, r, 14), glass({ opacity: 0.22 })); pipe.renderOrder = 6; pipe.castShadow = true;
    this.beads = new InstancedMesh(new SphereGeometry(1, 12, 10), new MeshStandardMaterial({ roughness: 0.2, emissive: 0xffffff, emissiveIntensity: 0.06 }), this.n); this.beads.frustumCulled = false; this.root.add(this.liquid, this.beads, pipe);
    for (const u of [0.0, 1.0]) { const p = this.c.getPointAt(u), d = this.c.getTangentAt(u), clip = new Mesh(new TorusGeometry(r * 1.12, r * 0.22, 10, 30), std(0xc9ced4, 0.25, 0.95)); clip.position.copy(p).addScaledVector(d, u ? -r * 0.8 : r * 0.8); clip.lookAt(clip.position.clone().add(d)); this.root.add(clip); }
  }
  set(t: number, speed = 0.35, fill = 1) {
    const m = new Matrix4(), q = rnd(7), white = new Color(0xffffff);
    for (let i = 0; i < this.n; i++) { const u = ((((i + q() * 0.6) / this.n + (t * speed) / this.len + this.phase) % 1) + 1) % 1, a = q() * 6.28, o = this.r * 0.45 * q(), s = this.r * (0.2 + 0.2 * q()) * (u < fill ? 1 : 0), p = this.c.getPointAt(u); m.makeScale(s, s, s); m.setPosition(p.x + Math.cos(a) * o, p.y + Math.sin(a) * o, p.z + Math.cos(a * 2) * o); this.beads.setMatrixAt(i, m); this.beads.setColorAt(i, this.tint(u).lerp(white, 0.45)); }
    this.beads.instanceMatrix.needsUpdate = true; if (this.beads.instanceColor) this.beads.instanceColor.needsUpdate = true;
    const g = this.liquid.geometry; g.setDrawRange(0, Math.floor((g.index!.count / 6) * fill) * 6);
  }
}

/** Air you can see: streaks that come in cool and leave warm. They flow to +x through the box `w` × `h` × `d` at the origin. */
export class Streaks {
  root: InstancedMesh; private q: [number, number, number, number][] = [];
  constructor(private n = 90) { this.root = new InstancedMesh(new SphereGeometry(1, 10, 8), new MeshBasicMaterial({ transparent: true, opacity: 0.72, depthWrite: false }), n); this.root.frustumCulled = false; this.root.renderOrder = 9; const r = rnd(31); for (let i = 0; i < n; i++) this.q.push([r(), r(), r(), r()]); }
  set(t: number, w: number, h: number, d: number, speed: number, k: number, heat = 1) {
    const m = new Matrix4(), cold = new Color(0x9fdcff), hot = new Color(0xff7a2a), c = new Color(); this.root.visible = k > 0.01;
    this.q.forEach(([a, b, e, f], i) => { const u = (a + t * speed * (0.75 + 0.5 * f)) % 1, x = (u - 0.5) * w, y = (Math.round(b * 11) / 11 - 0.5) * h + 0.012 * wave(t, 3, i) * u, z = (e - 0.5) * d, s = Math.sin(Math.PI * u) * k * (i / this.n < k ? 1 : 0); m.makeScale(0.05 * s * (0.6 + f), 0.0026 * s, 0.0026 * s); m.setPosition(x, y + 0.12 * heat * Math.max(0, u - 0.6) ** 1.5, z); this.root.setMatrixAt(i, m); this.root.setColorAt(i, c.copy(cold).lerp(hot, heat * ramp(u, 0.45, 0.62))); });
    this.root.instanceMatrix.needsUpdate = true; if (this.root.instanceColor) this.root.instanceColor.needsUpdate = true;
  }
}

/** A radiator (or, small and silver, an oil cooler) standing on its lower edge, facing +z; `rust` 0..1. */
export class Radiator {
  root = new Group(); cap = new Group(); private core: MeshStandardMaterial; private tank: MeshStandardMaterial; private rusty: MeshStandardMaterial[] = [];
  constructor(public w: number, public h: number, oil = false) {
    const g = this.root, d = 0.034, rows = oil ? 7 : 13; this.core = std(oil ? 0xaeb4ba : 0x3b3f45, 0.5, 0.7); this.tank = std(oil ? 0xc7ccd1 : 0x24272b, 0.42, oil ? 0.85 : 0.3);
    const zig = canvasTex(256, 32, (c) => { c.fillStyle = "#777"; c.fillRect(0, 0, 256, 32); c.strokeStyle = "#fff"; c.lineWidth = 5; for (let i = -1; i < 17; i++) { c.beginPath(); c.moveTo(i * 16, 32); c.lineTo(i * 16 + 8, 0); c.lineTo(i * 16 + 16, 32); c.stroke(); } }); zig.repeat.set(w / 0.045, 1);
    const finM = new MeshStandardMaterial({ color: oil ? 0x8f959b : 0x55595f, roughness: 0.55, metalness: 0.6, map: zig, bumpMap: zig, bumpScale: 3 }); this.rusty.push(finM, this.core);
    const y0 = 0.02, H = h - 0.04; for (let i = 0; i < rows; i++) { const y = y0 + (H * (i + 0.5)) / rows; g.add(box(w, (H / rows) * 0.42, d, this.core, 0, y, 0, 0.003)); if (i < rows - 1) g.add(box(w, (H / rows) * 0.56, d * 0.7, finM, 0, y + H / rows / 2, 0)); }
    for (const s of [1, -1]) g.add(box(0.044, h, 0.052, this.tank, s * (w / 2 + 0.018), h / 2, 0, 0.012)); g.add(box(w + 0.04, 0.012, 0.042, this.tank, 0, 0.008, 0), box(w + 0.04, 0.012, 0.042, this.tank, 0, h - 0.008, 0));
    if (!oil) { const steel = std(0xc6cbd1, 0.25, 0.95), x = -w / 2 - 0.018; g.add(cyl(0.017, 0.019, 0.034, steel, x, h + 0.014, 0)); this.cap.add(cyl(0.029, 0.029, 0.011, steel, 0, 0.006, 0), cyl(0.018, 0.022, 0.008, steel, 0, 0.0155, 0), box(0.082, 0.009, 0.02, steel, 0, 0.006, 0, 0.004)); this.cap.position.set(x, h + 0.031, 0); g.add(this.cap); }
    shade(g);
  }
  capAt(): V3 { return [this.cap.position.x, this.cap.position.y, this.cap.position.z]; }
  rust(k: number) { const c = new Color(0x3b3f45), r = new Color(0x9a4313); this.core.color.copy(c).lerp(r, k); this.core.metalness = 0.7 * (1 - k); this.core.roughness = mix(0.5, 0.95, k); this.rusty[0].color.set(0x55595f).lerp(new Color(0x7a3410), k); this.tank.color.set(0x24272b).lerp(new Color(0x6b3418), k * 0.8); }
}

/** A cooling fan behind the radiator, facing +z. */
export function makeFan(r: number) { const g = new Group(), blades = new Group(), m = std(0x17181b, 0.5); const ring = new Mesh(new TorusGeometry(r, r * 0.05, 12, 60), m); blades.add(disc(r * 0.24, 0.02, m)); for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283, b = box(r * 0.72, r * 0.36, 0.004, m, Math.cos(a) * r * 0.58, Math.sin(a) * r * 0.58, 0); b.rotation.set(0.0, 0, a); b.rotateX(0.5); blades.add(b); } g.add(ring, blades); g.userData.blades = blades; return shade(g); }

/** A volcano the size of a birthday cake. */
export class Volcano {
  root = new Group(); private lava: MeshStandardMaterial;
  constructor() {
    const prof: [number, number][] = [[0.34, 0], [0.3, 0.03], [0.225, 0.11], [0.15, 0.22], [0.095, 0.33], [0.075, 0.375], [0.058, 0.372], [0.045, 0.34], [0, 0.335]], m = new MeshStandardMaterial({ color: 0x4a3b33, roughness: 0.95, bumpMap: gritTex(), bumpScale: 3 }), cone = lathe(prof, m, 96), p = cone.geometry.attributes.position as BufferAttribute;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), r = Math.hypot(x, z), k = 1 + (0.06 * Math.sin(a * 9 + y * 14) + 0.035 * Math.sin(a * 17 - y * 31) + 0.02 * Math.sin(a * 31)) * clamp((0.36 - y) / 0.2); p.setXYZ(i, Math.cos(a) * r * k, y, Math.sin(a) * r * k); } cone.geometry.computeVertexNormals();
    this.lava = new MeshStandardMaterial({ color: 0x2a0600, emissive: 0xff4a08, emissiveIntensity: 1.6, roughness: 0.6 }); const pool = new Mesh(new CylinderGeometry(0.052, 0.052, 0.01, 40), this.lava); pool.position.y = 0.352; this.root.add(cone, pool);
    for (const [a, l, r] of [[1.35, 0.98, 0.014], [2.1, 0.7, 0.01], [0.75, 0.82, 0.011], [1.7, 0.5, 0.009]]) { const pts: V3[] = []; for (let i = 0; i <= 12; i++) { const u = (i / 12) * l, y = 0.378 - 0.37 * u, rr = this.radius(y) + 0.004, b = a + 0.12 * Math.sin(u * 9 + a); pts.push([Math.cos(b) * rr, y, Math.sin(b) * rr]); } this.root.add(tube(pts, r, this.lava)); }
    shade(this.root);
  }
  private radius(y: number) { const P = [[0.34, 0], [0.3, 0.03], [0.225, 0.11], [0.15, 0.22], [0.095, 0.33], [0.075, 0.375], [0.06, 0.4]]; for (let i = 0; i < P.length - 1; i++) if (y <= P[i + 1][1]) return mix(P[i][0], P[i + 1][0], (y - P[i][1]) / (P[i + 1][1] - P[i][1])) * 1.03; return 0.06; }
  set(t: number) { this.lava.emissiveIntensity = 1.7 + 0.25 * wave(t, 5) + 0.15 * wave(t, 11); }
}

/** A frying pan big enough for a motorcycle, its floor's top at y = 0. */
export function makePan(r = 1.55) {
  const g = new Group(), iron = new MeshStandardMaterial({ color: 0x1d1e21, roughness: 0.42, metalness: 0.55, bumpMap: gritTex(), bumpScale: 0.6 }), wood = std(0x8a4b22, 0.5);
  g.add(lathe([[0, -0.05], [r - 0.1, -0.05], [r + 0.06, 0.26], [r + 0.085, 0.27], [r + 0.03, 0.24], [r - 0.14, 0], [0, 0]], iron, 110));
  const arm = tube([[r, 0.2, 0], [r + 0.3, 0.3, 0], [r + 0.75, 0.38, 0]], 0.06, iron), grip = tube([[r + 0.7, 0.372, 0], [r + 1.2, 0.45, 0], [r + 1.85, 0.5, 0]], 0.085, wood); g.add(arm, grip);
  const oil = new Mesh(new CylinderGeometry(r - 0.15, r - 0.15, 0.012, 90), new MeshPhysicalMaterial({ color: 0xb98a2a, transparent: true, opacity: 0.38, roughness: 0.06, clearcoat: 1 })); oil.position.y = 0.007; g.add(oil);
  return shade(g);
}

/** A glass bottle with a printed label, for things that boil. */
export class Bottle {
  root = new Group();
  constructor(label: string, color: number, ink: number) {
    const r = 0.1, h = 0.26, gl = lathe([[0, 0], [r - 0.012, 0], [r, 0.012], [r, h], [r + 0.008, h + 0.008]], glass()); gl.renderOrder = 6;
    const liq = lathe([[0, 0.006], [r - 0.014, 0.006], [r - 0.006, 0.016], [r - 0.006, 0.2], [0, 0.2]], new MeshPhysicalMaterial({ color, transparent: true, opacity: 0.6, roughness: 0.06, clearcoat: 1, depthWrite: false })); liq.renderOrder = 3;
    const lab = new Mesh(new CylinderGeometry(r + 0.0014, r + 0.0014, 0.075, 48, 1, true, -0.85, 1.7), new MeshStandardMaterial({ roughness: 0.8, map: print(760, 335, "#fbf7ec", [{ text: label, size: 165, y: 175, color: hex(ink) }], (c) => { c.strokeStyle = hex(ink); c.lineWidth = 14; c.strokeRect(18, 18, 724, 299); }) })); lab.position.y = 0.075; lab.renderOrder = 7;
    this.root.add(liq, gl, lab); liq.castShadow = lab.castShadow = true;
  }
}
/** Two bars and four feet: the stand over the flame, top at y = 0. */
export function makeTrivet(h = 0.13) { const g = new Group(), m = std(0x2a2c30, 0.45, 0.6), ring = new Mesh(new TorusGeometry(0.1, 0.006, 10, 60), m); ring.rotation.x = Math.PI / 2; ring.position.y = -0.007; g.add(ring); for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.52, l = cyl(0.006, 0.006, h, m, Math.cos(a) * 0.108, -h / 2, Math.sin(a) * 0.108, 12); g.add(l); } g.add(cyl(0.035, 0.045, 0.05, std(0xb99a4a, 0.3, 0.9), 0, -h + 0.025, 0)); return shade(g); }

/** A kitchen tap, water leaving at the origin. */
export function makeTap() { const g = new Group(), m = std(0xd3d8dd, 0.14, 1); g.add(tube([[0, 0, 0], [0, 0.05, 0], [0.03, 0.09, 0], [0.09, 0.1, 0], [0.3, 0.1, 0]], 0.0145, m), cyl(0.018, 0.018, 0.02, m, 0, 0.005, 0), cyl(0.019, 0.022, 0.05, m, 0.12, 0.13, 0), box(0.085, 0.011, 0.018, m, 0.12, 0.16, 0, 0.005), box(0.018, 0.011, 0.085, m, 0.12, 0.16, 0, 0.005), disc(0.045, 0.014, m, 0.3, 0.1, 0).rotateZ(Math.PI / 2)); (g.children[5] as Mesh).rotation.set(0, 0, Math.PI / 2); return shade(g); }
/** A jug of coolant; the spout to -x at the top. */
export function makeJug() {
  const g = new Group(), m = std(0x1f9d4c, 0.35), w = 0.19, h = 0.25;
  g.add(box(w, h, 0.1, m, 0, h / 2, 0, 0.022), box(0.07, 0.04, 0.07, m, -0.045, h + 0.012, 0, 0.014), cyl(0.021, 0.021, 0.035, std(0xf2f2ee, 0.4), -0.045, h + 0.045, 0), tube([[0.0, h, 0], [0.03, h + 0.045, 0], [0.075, h + 0.035, 0], [0.085, h - 0.02, 0]], 0.012, m));
  const f = new Mesh(new PlaneGeometry(w - 0.035, 0.15), new MeshStandardMaterial({ roughness: 0.6, map: print(620, 600, "#fbf7ec", [{ text: "COOLANT", size: 128, y: 190, color: "#14733a" }, { text: "PARA SA", size: 62, y: 340, color: "#17181b" }, { text: "RADIATOR", size: 84, y: 430, color: "#17181b" }], (c) => { c.fillStyle = "#1f9d4c"; c.fillRect(0, 510, 620, 90); c.fillRect(0, 0, 620, 60); }) })); f.position.set(0, 0.125, 0.0512); g.add(f); return shade(g);
}

/** An egg, sunny side up; `done` 0..1. */
export class Egg {
  root = new Group(); private white: MeshPhysicalMaterial; private body: Mesh; private yolk: Mesh;
  constructor(r = 0.085) {
    this.white = new MeshPhysicalMaterial({ color: 0xfffdf6, transparent: true, opacity: 1, roughness: 0.28, clearcoat: 0.7 }); const pr: [number, number][] = [[0, 0.011], [0.4, 0.0105], [0.75, 0.008], [0.93, 0.0065], [1, 0.0028], [0.97, 0]]; this.body = lathe([...pr].reverse().map(([a, y]) => [a * r, y]), this.white, 90); const p = this.body.geometry.attributes.position as BufferAttribute;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), q = Math.hypot(x, z) / r, k = 1 + q * q * (0.12 * Math.sin(a * 3 + 1) + 0.07 * Math.sin(a * 5) + 0.035 * Math.sin(a * 11)); p.setX(i, x * k); p.setZ(i, z * k); p.setY(i, p.getY(i) + (q > 0.6 ? 0.0016 * Math.sin(a * 23) : 0)); } this.body.geometry.computeVertexNormals();
    this.yolk = new Mesh(new SphereGeometry(r * 0.36, 40, 24, 0, 6.2832, 0, Math.PI / 2), new MeshPhysicalMaterial({ color: 0xffa60a, roughness: 0.16, clearcoat: 1 })); this.yolk.scale.y = 0.72; this.yolk.position.set(0.006, 0.009, 0); this.root.add(this.body, this.yolk); shade(this.root); this.body.castShadow = true;
  }
  set(done: number, t: number) { this.white.opacity = 0.55 + 0.45 * done; this.root.scale.setScalar(1); this.body.scale.setScalar(1 + 0.012 * wave(t, 31) * done); this.yolk.scale.y = 0.72 + 0.02 * wave(t, 19); }
}

/** A round plinth to show something on. */
export const makePlinth = (r: number, h: number, c: number) => shade(new Group().add(lathe([[0, 0], [r, 0], [r, h - 0.012], [r - 0.012, h], [0, h]], std(c, 0.55), 80)));

/** Lets a model melt: remembers where every vertex was and slumps it towards the ground (y = 0 of `space`). */
export class Melt {
  private parts: { p: BufferAttribute; base: Float32Array; to: Matrix4; back: Matrix4 }[] = []; private last = -1;
  constructor(space: Object3D) { space.updateMatrixWorld(true); const inv = space.matrixWorld.clone().invert(); space.traverse((o) => { const m = o as Mesh; if (!m.isMesh) return; m.geometry = m.geometry.clone(); m.frustumCulled = false; const p = m.geometry.attributes.position as BufferAttribute, f = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { f[i * 3] = p.getX(i); f[i * 3 + 1] = p.getY(i); f[i * 3 + 2] = p.getZ(i); } m.geometry.setAttribute("position", new Float32BufferAttribute(f.slice(), 3)); const to = inv.clone().multiply(m.matrixWorld); this.parts.push({ p: m.geometry.attributes.position as BufferAttribute, base: f, to, back: to.clone().invert() }); }); }
  set(k: number) {
    if (k === this.last) return; this.last = k; const v = new Vector3();
    for (const { p, base, to, back } of this.parts) {
      for (let i = 0; i < p.count; i++) { v.set(base[i * 3], base[i * 3 + 1], base[i * 3 + 2]).applyMatrix4(to); const y = v.y, sag = k * (0.8 + 0.14 * Math.sin(v.x * 7 + 1) + 0.1 * Math.sin(v.x * 17 + v.z * 9)), low = 1 - clamp(y / 1.1), n = Math.max(0.004 + y * 0.02, y * (1 - clamp(sag, 0, 0.965))); v.set(v.x * (1 + 0.16 * k * low) + 0.03 * k * Math.sin(y * 19 + v.z * 8), n, v.z * (1 + 1.25 * k * low * k) + 0.02 * k * Math.sin(v.x * 23)); v.applyMatrix4(back); p.setXYZ(i, v.x, v.y, v.z); }
      p.needsUpdate = true;
    }
  }
}
export { box, cyl, lathe };
