// Everything on the set that isn't a vehicle, the rider, the rooster or the cutaway engine. Metres; real-world shapes.
import {
  type BufferAttribute, BoxGeometry, CapsuleGeometry, CatmullRomCurve3, Color, CylinderGeometry, DoubleSide, Group, InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial,
  PlaneGeometry, Quaternion, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { HEAD } from "./rooster";
import { canvasTex, clamp, gritTex, mix, print, ramp, rnd, shade, std, type V3, wave, woodTex } from "./util";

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


/** Sound you can see: rings thrown out along a direction, big and red when loud, small and blue when not. */
export class Rings {
  root = new Group(); private m: Mesh<TorusGeometry, MeshStandardMaterial>[] = []; private n = 0; private q = new Quaternion(); private z = new Vector3(0, 0, 1);
  constructor(count = 40, tube = 0.045) { const geo = new TorusGeometry(1, tube, 12, 72); for (let i = 0; i < count; i++) { const o = new Mesh(geo, new MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: 0.35 })); o.visible = false; o.renderOrder = 12; this.m.push(o); this.root.add(o); } }
  begin() { this.n = 0; for (const o of this.m) o.visible = false; }
  put(at: V3, dir: V3, r: number, color: Color | number, op: number) { if (op <= 0.01 || r <= 0.001) return; const o = this.m[this.n++]; if (!o) return; o.visible = true; o.position.set(...at); o.quaternion.copy(this.q.setFromUnitVectors(this.z, new Vector3(...dir).normalize())); o.scale.setScalar(r); o.material.color.set(color); o.material.emissive.set(color); o.material.emissiveIntensity = 0.45; o.material.opacity = op; }
}
const LOUD = [new Color(0xffd23a), new Color(0xff7a1a), new Color(0xe5251b)], SOFT = new Color(0x4fb4ee);
/** 0 calm blue … 1 yellow, orange, red. */
export const loudness = (k: number) => { const x = clamp(k) * 3; return x < 1 ? SOFT.clone().lerp(LOUD[0], x) : x < 2 ? LOUD[0].clone().lerp(LOUD[1], x - 1) : LOUD[1].clone().lerp(LOUD[2], x - 2); };

const STRIPES = ["#e02a2a", "#ffd21f", "#1f7fd6", "#26a84a", "#ff6fae"];
const FOIL = [0xf2c230, 0xe02a2a, 0x2f86dd, 0x2db457, 0xff6fae];
/** A torotot: the striped cardboard horn of New Year. Its mouthpiece at the origin, its bell to -x at `len`. */
export function makeTorotot(len: number, bell: number) {
  const g = new Group(), map = canvasTex(1024, 512, (c) => { for (let i = -10; i < 22; i++) { c.fillStyle = STRIPES[((i % 5) + 5) % 5]; c.beginPath(); c.moveTo(i * 102.4, 0); c.lineTo(i * 102.4 + 102.4, 0); c.lineTo(i * 102.4 + 512, 512); c.lineTo(i * 102.4 + 409.6, 512); c.fill(); } }, true);
  const N = 40, prof: [number, number][] = []; for (let i = 0; i <= N; i++) { const u = i / N; prof.push([mix(0.09, 1, u ** 1.5) * bell, u * len]); }
  const horn = lathe(prof, new MeshStandardMaterial({ map, roughness: 0.32, metalness: 0.12, side: DoubleSide }), 72); horn.rotation.z = Math.PI / 2; g.add(horn);
  const lip = new Mesh(new TorusGeometry(bell, bell * 0.035, 12, 72), std(0xf2c230, 0.25, 0.8)); lip.rotation.y = Math.PI / 2; lip.position.x = -len; g.add(lip);
  const mouth = cyl(bell * 0.1, bell * 0.075, len * 0.09, std(0xf4f1ea, 0.4)); mouth.rotation.z = Math.PI / 2; mouth.position.x = len * 0.035; g.add(mouth);
  const n = 150, fr = new InstancedMesh(new BoxGeometry(bell * 0.42, bell * 0.004, bell * 0.045), new MeshStandardMaterial({ roughness: 0.22, metalness: 0.75, side: DoubleSide }), n), m4 = new Matrix4(), q = rnd(17), c = new Color(); // the foil fringe
  for (let i = 0; i < n; i++) { const a = (i / n) * 6.283; m4.makeRotationX(-a + Math.PI / 2).multiply(new Matrix4().makeRotationZ(-0.5 - 0.5 * q())); const r = bell * (1.1 + 0.1 * q()); m4.setPosition(-len * 0.985 + bell * 0.12, Math.sin(a) * r, Math.cos(a) * r); fr.setMatrixAt(i, m4); fr.setColorAt(i, c.set(FOIL[i % 5])); } g.add(fr);
  return shade(g);
}

/** The can on the end of the pipe, laid along x: gas comes in at the origin and leaves at +x (LEN). */
export const LEN = 0.74, CAN = 0.115;
export function makeCan(color = 0xb9bec4) {
  const g = new Group(), body = new MeshStandardMaterial({ color, roughness: 0.27, metalness: 0.92 }), end = std(0x2a2c30, 0.4, 0.6), a = 0.1, b = LEN - 0.06, turnX = (o: Mesh) => { o.rotation.z = -Math.PI / 2; return o; };
  g.add(turnX(lathe([[0.03, 0], [0.032, 0.05], [CAN - 0.012, a], [CAN, a + 0.02], [CAN, b - 0.02], [CAN - 0.014, b], [0.045, b + 0.012]], body)), turnX(lathe([[0.034, b - 0.01], [0.036, LEN], [0.027, LEN], [0.027, b]], end)));
  for (const x of [a + 0.03, b - 0.03]) { const r = new Mesh(new TorusGeometry(CAN + 0.001, 0.005, 10, 60), end); r.rotation.y = Math.PI / 2; r.position.x = x; g.add(r); }
  const plate = box(0.13, 0.05, 0.004, std(0x17181b, 0.4, 0.4), 0.36, 0, CAN + 0.001, 0.0015); g.add(plate, box(0.05, 0.03, 0.05, end, 0.4, CAN + 0.012, 0, 0.006));
  return shade(g);
}
/** The same can in glass, to see what happens inside: two walls, a pipe full of holes. */
export function makeGlassCan() {
  const g = new Group(), turnX = (o: Mesh) => { o.rotation.z = -Math.PI / 2; return o; }, R = 0.17, L = 0.94, steel = std(0xc4c9cf, 0.24, 0.92);
  const shell = turnX(lathe([[0.045, 0], [R - 0.02, 0.05], [R, 0.08], [R, L - 0.08], [R - 0.02, L - 0.05], [0.045, L]], glass({ opacity: 0.2 }))); shell.renderOrder = 20; g.add(shell);
  for (const x of [0.08, L - 0.08]) { const r = new Mesh(new TorusGeometry(R, 0.008, 12, 72), steel); r.rotation.y = Math.PI / 2; r.position.x = x; g.add(r); }
  const holes = canvasTex(256, 256, (c) => { c.fillStyle = "#fff"; c.fillRect(0, 0, 256, 256); c.fillStyle = "#000"; for (const [x, y] of [[64, 64], [192, 192]]) { c.beginPath(); c.arc(x, y, 38, 0, 7); c.fill(); } }); holes.repeat.set(7, 9);
  const perf = new MeshStandardMaterial({ color: 0xc9ced4, roughness: 0.25, metalness: 0.92, alphaMap: holes, alphaTest: 0.5, side: DoubleSide });
  for (const [x, l] of [[0.26, 0.3], [0.7, 0.26]]) { const p = new Mesh(new CylinderGeometry(0.045, 0.045, l, 48, 1, true), perf); p.rotation.z = Math.PI / 2; p.position.x = x; g.add(p); }
  for (const x of [0.345, 0.625]) { const w = turnX(lathe([[0.047, 0], [R - 0.004, 0], [R - 0.004, 0.01], [0.047, 0.01], [0.047, 0]], steel)); w.position.x = x; g.add(w); }
  const pipe = (x0: number, x1: number) => { const p = turnX(lathe([[0.036, 0], [0.045, 0], [0.045, x1 - x0], [0.036, x1 - x0]], steel)); p.position.x = x0; g.add(p); }; pipe(-0.34, 0.1); pipe(L - 0.09, L + 0.08);
  g.traverse((o) => { if ((o as Mesh).isMesh && o !== shell) o.castShadow = o.receiveShadow = true; }); return g;
}
/** An engine with its pipe: the open end at the origin, pointing to +x. */
export class Rig {
  root = new Group(); motor = new Motor("air");
  constructor() { this.motor.root.position.set(-0.62, -0.03, 0); this.motor.root.scale.setScalar(0.86); this.motor.root.rotation.y = Math.PI; this.motor.wire.visible = false; const p = new MeshStandardMaterial({ color: 0x9a8468, roughness: 0.28, metalness: 0.95, side: DoubleSide }); this.root.add(this.motor.root, tube([[-0.6, -0.004, -0.024], [-0.36, -0.005, -0.015], [-0.2, 0.0, 0], [0, 0, 0]], 0.028, p)); const lip = new Mesh(new TorusGeometry(0.028, 0.004, 10, 40), p); lip.rotation.y = Math.PI / 2; this.root.add(lip, cyl(0.011, 0.011, 0.34, std(0x2a2c30, 0.5), -0.1, -0.195, 0), box(0.12, 0.014, 0.14, std(0x2a2c30, 0.5), -0.1, -0.352, 0)); shade(this.root); }
}

/** A sound level meter on a tripod, its microphone to -x; the feet at y = 0. */
export class SoundMeter {
  root = new Group(); head = new Group(); private g: CanvasRenderingContext2D; private tex; private last = "";
  constructor(h = 0.62) {
    const body = std(0xe8b417, 0.45), dark = std(0x1d1f23, 0.5), c = document.createElement("canvas"); c.width = 420; c.height = 250; this.g = c.getContext("2d")!; this.tex = canvasTex(4, 4, () => {}, true); this.tex.image = c;
    this.head.add(box(0.13, 0.3, 0.05, body, 0, 0, 0, 0.018), box(0.112, 0.28, 0.052, dark, 0, 0, 0.0015, 0.014), cyl(0.014, 0.022, 0.07, dark, 0, 0.18, 0), new Mesh(new SphereGeometry(0.036, 28, 20), new MeshStandardMaterial({ color: 0x25272b, roughness: 1, bumpMap: gritTex(), bumpScale: 4 })));
    (this.head.children[3] as Mesh).position.y = 0.235; const s = new Mesh(new PlaneGeometry(0.1, 0.06), new MeshBasicMaterial({ map: this.tex, toneMapped: false })); s.position.set(0, 0.08, 0.029); this.head.add(s);
    for (let i = 0; i < 6; i++) this.head.add(box(0.022, 0.016, 0.006, std(i === 0 ? 0xd8432e : 0x8b9097, 0.5), -0.03 + (i % 3) * 0.03, -0.02 - Math.floor(i / 3) * 0.035, 0.03, 0.003)); this.head.position.y = h; this.root.add(this.head);
    for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; this.root.add(tube([[0, h - 0.14, 0], [Math.cos(a) * 0.09, h * 0.4, Math.sin(a) * 0.09], [Math.cos(a) * 0.19, 0.006, Math.sin(a) * 0.19]], 0.009, dark, 12)); } shade(this.root);
  }
  set(db: number, bad: boolean) { const k = `${Math.round(db)}${bad}`; if (k === this.last) return; this.last = k; const g = this.g; g.fillStyle = bad ? "#e3261c" : "#b9e36b"; g.fillRect(0, 0, 420, 250); g.fillStyle = bad ? "#fff" : "#16210a"; g.textAlign = "center"; g.font = "900 150px 'Arial Black', Arial"; g.fillText(String(Math.round(db)), 210, 158); g.font = "700 58px Arial"; g.fillText("dB", 210, 226); this.tex.needsUpdate = true; }
}

/** A wind-up kitchen timer; the dial faces +z. */
export class Timer {
  root = new Group(); private dial = new Group();
  constructor() {
    const red = std(0xd9281f, 0.3), r = 0.17; this.root.add(disc(r, 0.09, red, 0, r + 0.02, 0), disc(r * 0.93, 0.094, std(0xb71d15, 0.35), 0, r + 0.02, 0), box(0.16, 0.03, 0.09, std(0x2a2c30, 0.5), 0, 0.014, 0, 0.008), cyl(0.016, 0.016, 0.05, std(0xd3d8dd, 0.2, 1), 0, 2 * r + 0.04, 0), cyl(0.05, 0.03, 0.03, std(0xd3d8dd, 0.2, 1), 0, 2 * r + 0.065, 0));
    const face = new Mesh(new CylinderGeometry(r * 0.86, r * 0.86, 0.006, 80), [std(0xfbf7ec), new MeshStandardMaterial({ roughness: 0.55, map: canvasTex(800, 800, (g) => { g.fillStyle = "#fbf7ec"; g.fillRect(0, 0, 800, 800); g.translate(400, 400); g.fillStyle = "#e3261c"; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 330, -Math.PI / 2, 0); g.fill(); g.fillStyle = "#fbf7ec"; g.beginPath(); g.arc(0, 0, 215, 0, 7); g.fill(); g.fillStyle = "#17181b"; g.textAlign = "center"; g.textBaseline = "middle"; for (let i = 0; i < 60; i++) { const a = (i / 60) * 6.283; g.save(); g.rotate(a); g.fillRect(i % 5 ? -2 : -5, -388, i % 5 ? 4 : 10, i % 5 ? 24 : 44); g.restore(); } g.font = "900 88px 'Arial Black', Arial"; ["0", "15", "30", "45"].forEach((s, i) => { const a = (i / 4) * 6.283; g.fillText(s, Math.sin(a) * 285, -Math.cos(a) * 285); }); g.font = "900 60px 'Arial Black', Arial"; g.fillText("MINUTO", 0, 120); }, true) }), std(0xfbf7ec)]);
    face.rotation.set(Math.PI / 2, Math.PI / 2, 0); face.position.set(0, r + 0.02, 0.049); this.dial.position.set(0, r + 0.02, 0.055); this.dial.add(box(0.012, r * 0.62, 0.006, std(0x17181b, 0.4), 0, r * 0.31, 0, 0.002), disc(0.02, 0.012, std(0x17181b, 0.4))); this.root.add(face, this.dial); shade(this.root);
  }
  set(minutes: number) { this.dial.rotation.z = -(minutes / 60) * 6.283; }
}

/** What the rooster puts on. Everything hangs from its body, so it moves with the head. */
export class Wardrobe {
  cap = new Group(); hat = new Group(); muffs = new Group(); megaphone = new Group(); horn: Group; stick: Group;
  constructor(tilt: Group) {
    const [x, y, z] = HEAD, navy = std(0x1b2a4a, 0.75), gold = std(0xe0b030, 0.28, 0.85), black = std(0x15161a, 0.25);
    const crown = lathe([[0.034, 0], [0.036, 0.012], [0.05, 0.028], [0.046, 0.034], [0, 0.036]], navy, 48), peak = new Mesh(new CylinderGeometry(0.046, 0.05, 0.004, 40, 1, false, -Math.PI / 2 - 1.15, 2.3), black); peak.position.set(-0.008, 0.0, 0); peak.rotation.z = 0.18; this.cap.add(crown, peak, cyl(0.037, 0.037, 0.006, gold, 0, 0.011, 0), disc(0.009, 0.004, gold, 0, 0, 0)); (this.cap.children[3] as Mesh).rotation.set(0, 0, Math.PI / 2); this.cap.children[3].position.set(-0.044, 0.02, 0); this.cap.position.set(x + 0.004, y + 0.036, z); this.cap.rotation.z = 0.06;
    this.hat.add(lathe([[0.036, 0], [0.001, 0.11]], new MeshStandardMaterial({ roughness: 0.4, map: canvasTex(256, 256, (c) => { c.fillStyle = "#ff4f9a"; c.fillRect(0, 0, 256, 256); c.fillStyle = "#ffe14a"; for (let i = 0; i < 20; i++) { c.beginPath(); c.arc((i % 5) * 51 + (Math.floor(i / 5) % 2) * 25, Math.floor(i / 5) * 64 + 30, 13, 0, 7); c.fill(); } }, true) }), 40)); const pom = new Mesh(new SphereGeometry(0.014, 18, 14), std(0xffe14a, 0.9)); pom.position.y = 0.112; this.hat.add(pom); this.hat.position.set(x + 0.004, y + 0.036, z); this.hat.rotation.z = -0.12;
    const band = new Mesh(new TorusGeometry(0.052, 0.005, 10, 40, Math.PI), std(0x1d1f23, 0.5)); band.rotation.y = Math.PI / 2; this.muffs.add(band); for (const s of [1, -1]) this.muffs.add(disc(0.026, 0.022, std(0xf07a1a, 0.4), 0, -0.002, s * 0.05), disc(0.02, 0.028, std(0x1d1f23, 0.7), 0, -0.002, s * 0.046)); this.muffs.position.set(x + 0.01, y + 0.008, z);
    const cone = lathe([[0.016, 0], [0.02, 0.05], [0.036, 0.11], [0.07, 0.175], [0.074, 0.176]], new MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.4, side: DoubleSide })), rim = new Mesh(new TorusGeometry(0.073, 0.0055, 10, 50), std(0xe02a2a, 0.4)); cone.rotation.z = Math.PI / 2; rim.rotation.y = Math.PI / 2; rim.position.x = -0.176; const back = cyl(0.021, 0.021, 0.03, std(0xe02a2a, 0.4)); back.rotation.z = Math.PI / 2; this.megaphone.add(cone, rim, back, box(0.014, 0.05, 0.016, std(0x1d1f23, 0.5), -0.03, -0.04, 0, 0.004)); this.megaphone.position.set(x - 0.075, y - 0.008, z); this.megaphone.scale.setScalar(1.25);
    this.horn = makeTorotot(0.34, 0.075); this.horn.position.set(x - 0.085, y - 0.008, z);
    this.stick = makeStick(); this.stick.position.set(x - 0.2, y - 0.012, z);
    for (const g of [this.cap, this.hat, this.muffs, this.megaphone]) shade(g); tilt.add(this.cap, this.hat, this.muffs, this.megaphone, this.horn, this.stick); this.wear();
  }
  wear(...on: ("cap" | "hat" | "muffs" | "megaphone" | "horn" | "stick")[]) { for (const k of ["cap", "hat", "muffs", "megaphone", "horn", "stick"] as const) this[k].visible = on.includes(k); }
}

/** Play money: a thousand, its own design. */
export function makeBill() { const g = new Group(), map = print(640, 270, "#8fb9dc", [{ text: "1000", size: 120, y: 120, color: "#123a66" }, { text: "PISO", size: 62, y: 212, color: "#123a66" }], (c) => { c.strokeStyle = "#2f6ea6"; c.lineWidth = 12; c.strokeRect(14, 14, 612, 242); c.lineWidth = 2; for (let i = 0; i < 22; i++) { c.beginPath(); c.ellipse(320, 135, 40 + i * 13, 10 + i * 5.4, 0, 0, 7); c.stroke(); } }); const p = new PlaneGeometry(0.3, 0.126, 12, 1), a = p.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, 0.014 * Math.sin(a.getX(i) * 18)); p.computeVertexNormals(); g.add(new Mesh(p, new MeshStandardMaterial({ map, roughness: 0.7, side: DoubleSide }))); return shade(g); }

/** A crane's hook, the inside of its bend at the origin, the cable going up. */
export function makeHook() { const g = new Group(), y = std(0xf0b81e, 0.4, 0.3), s = std(0x3b3f45, 0.35, 0.85); g.add(tube([[-0.085, 0.05, 0], [-0.07, -0.02, 0], [0, -0.05, 0], [0.07, 0.0, 0], [0.06, 0.09, 0], [0, 0.14, 0], [0, 0.2, 0]], 0.022, s), box(0.17, 0.2, 0.09, y, 0, 0.29, 0, 0.02), disc(0.055, 0.1, s, 0, 0.3, 0), cyl(0.009, 0.009, 9, std(0x2a2c30, 0.5, 0.6), -0.04, 4.85, 0, 10), cyl(0.009, 0.009, 9, std(0x2a2c30, 0.5, 0.6), 0.04, 4.85, 0, 10)); for (const x of [-0.04, 0.04]) for (let i = 0; i < 0; i++) g.add(box(0.1, 0.1, 0.1, s, x)); return shade(g); }

/** A small road roller; its drum leads to -x. */
export class Roller {
  root = new Group(); private drums: Mesh[] = [];
  constructor() {
    const g = this.root, y = std(0xf0a818, 0.42, 0.15), dark = std(0x24262a, 0.55), steel = new MeshStandardMaterial({ color: 0xa9aeb4, roughness: 0.38, metalness: 0.85, bumpMap: gritTex(), bumpScale: 0.6 });
    for (const x of [-0.62, 0.62]) { const d = new Mesh(new CylinderGeometry(0.33, 0.33, 0.92, 72), steel); d.rotation.x = Math.PI / 2; d.position.set(x, 0.33, 0); this.drums.push(d); g.add(d); for (const s of [1, -1]) { g.add(disc(0.09, 0.03, dark, x, 0.33, s * 0.475), box(0.07, 0.42, 0.04, y, x, 0.5, s * 0.51, 0.01)); for (let i = 0; i < 6; i++) d.add(cyl(0.022, 0.022, 0.012, dark, 0.2 * Math.cos(i * 1.047), s * 0.462, 0.2 * Math.sin(i * 1.047), 10)); } g.add(box(0.12, 0.07, 1.08, y, x, 0.73, 0, 0.012)); }
    g.add(box(1.36, 0.16, 0.72, y, 0, 0.78, 0, 0.04), box(0.56, 0.3, 0.7, y, -0.38, 0.95, 0, 0.05), box(0.42, 0.3, 0.8, dark, 0, 0.55, 0, 0.03), box(0.36, 0.07, 0.44, dark, 0.36, 0.89, 0, 0.03), box(0.07, 0.3, 0.44, dark, 0.55, 1.04, 0, 0.03));
    for (let i = 0; i < 5; i++) g.add(box(0.006, 0.02, 0.4, dark, -0.665, 0.85 + i * 0.045, 0)); for (const [x, z] of [[-0.1, 0.33], [-0.1, -0.33], [0.6, 0.33], [0.6, -0.33]]) g.add(cyl(0.018, 0.018, 1.02, dark, x, 1.3, z, 14)); g.add(box(0.92, 0.05, 0.84, y, 0.25, 1.82, 0, 0.02));
    const wheel = new Mesh(new TorusGeometry(0.1, 0.011, 10, 40), dark); wheel.position.set(-0.02, 1.16, 0); wheel.rotation.set(0, Math.PI / 2, 0); wheel.rotateX(-0.5); const post = cyl(0.014, 0.014, 0.24, dark, -0.06, 1.06, 0, 12); post.rotation.z = -0.35; g.add(wheel, post); shade(g);
  }
  set(travel: number) { for (const d of this.drums) d.rotation.set(Math.PI / 2, 0, 0), d.rotateY(-travel / 0.33); }
}

/** The woven tray, with vinegar and calamansi on the side; the mufflers are laid on it by the shot. */
export function makeBilao(r = 0.56) {
  const g = new Group(), weave = canvasTex(256, 256, (c) => { const q = rnd(8); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const v = (x + y) % 2; c.fillStyle = `hsl(${36 + q() * 6},${48 + q() * 10}%,${(v ? 60 : 47) + q() * 7}%)`; c.fillRect(x * 32, y * 32, 32, 32); c.strokeStyle = "rgba(70,42,14,.35)"; c.lineWidth = 1.5; for (let k = 1; k < 4; k++) { c.beginPath(); if (v) { c.moveTo(x * 32, y * 32 + k * 8); c.lineTo(x * 32 + 32, y * 32 + k * 8); } else { c.moveTo(x * 32 + k * 8, y * 32); c.lineTo(x * 32 + k * 8, y * 32 + 32); } c.stroke(); } } }, true); weave.repeat.set(9, 9);
  const base = new Mesh(new CylinderGeometry(r, r, 0.012, 90), new MeshStandardMaterial({ map: weave, bumpMap: weave, bumpScale: 2, roughness: 0.85 })); base.position.y = 0.008; const w = new MeshStandardMaterial({ map: woodTex(), color: 0xe5c08a, roughness: 0.7 }); g.add(base, lathe([[r - 0.012, 0], [r + 0.012, 0], [r + 0.016, 0.062], [r - 0.012, 0.062], [r - 0.012, 0]], w, 100));
  return shade(g);
}
export function makeVinegar() { const g = new Group(), pot = new MeshPhysicalMaterial({ color: 0xf6f3ea, roughness: 0.2, clearcoat: 0.8 }); g.add(lathe([[0, 0.004], [0.045, 0.004], [0.085, 0.05], [0.09, 0.052], [0.05, 0], [0, 0]].reverse() as [number, number][], pot, 60)); const v = cyl(0.074, 0.074, 0.003, new MeshPhysicalMaterial({ color: 0x9a5a1c, transparent: true, opacity: 0.8, roughness: 0.05, clearcoat: 1 }) as unknown as Mat, 0, 0.04, 0, 50); g.add(v); const q = rnd(3); for (let i = 0; i < 9; i++) { const a = q() * 6.28, r = 0.055 * Math.sqrt(q()), c = cyl(0.007, 0.007, 0.004, std(i % 3 ? 0xd8281c : 0x3f9a36, 0.35), Math.cos(a) * r, 0.0425, Math.sin(a) * r, 14); g.add(c); } for (const [x, z] of [[0.13, 0.03], [0.15, -0.05], [0.1, 0.1]]) { const s = new Mesh(new SphereGeometry(0.024, 24, 18), std(0x4f9a30, 0.4)); s.position.set(x, 0.023, z); g.add(s); } return shade(g); }

/** A bed with someone's blanket on it, the pillow at +x, and a nightstand with a clock. */
export class Bed {
  root = new Group(); blanket: Mesh; clock = new Group(); private base: Float32Array;
  constructor() {
    const wood = new MeshStandardMaterial({ map: woodTex(), roughness: 0.55 }), sheet = std(0xe9ecf2, 0.9), g = this.root;
    g.add(box(2.08, 0.12, 1.12, wood, 0, 0.24, 0, 0.015), box(2.0, 0.2, 1.04, sheet, 0, 0.4, 0, 0.06), box(0.07, 0.98, 1.16, wood, 1.05, 0.5, 0, 0.02), box(0.06, 0.5, 1.16, wood, -1.05, 0.29, 0, 0.02)); for (const [x, z] of [[-1, 0.5], [-1, -0.5], [1, 0.5], [1, -0.5]]) g.add(box(0.07, 0.2, 0.07, wood, x, 0.1, z));
    const pillow = new Mesh(new CapsuleGeometry(0.12, 0.56, 12, 28), sheet); pillow.rotation.x = Math.PI / 2; pillow.scale.set(1.5, 1, 0.62); pillow.rotation.set(Math.PI / 2, 0, 0); pillow.position.set(0.74, 0.56, 0); g.add(pillow);
    const p = new PlaneGeometry(1.5, 1.36, 70, 60); p.rotateX(-Math.PI / 2); this.base = new Float32Array(p.attributes.position.array); this.blanket = new Mesh(p, new MeshStandardMaterial({ roughness: 0.95, side: DoubleSide, map: canvasTex(512, 512, (c) => { c.fillStyle = "#2f5fa8"; c.fillRect(0, 0, 512, 512); c.fillStyle = "#e9ecf2"; for (let i = 0; i < 8; i++) { c.globalAlpha = 0.85; c.fillRect(i * 64 + 6, 0, 10, 512); c.fillRect(0, i * 64 + 6, 512, 10); c.globalAlpha = 0.3; c.fillRect(i * 64 + 24, 0, 24, 512); c.fillRect(0, i * 64 + 24, 512, 24); } }, true) })); this.blanket.position.x = -0.27; g.add(this.blanket);
    const night = std(0x6b4a2c, 0.5); this.root.add(box(0.44, 0.5, 0.42, new MeshStandardMaterial({ map: woodTex(), roughness: 0.55, color: 0xd9b48c }), 0.42, 0.25, 0.8, 0.015), box(0.36, 0.15, 0.012, night, 0.42, 0.36, 1.015, 0.004), disc(0.014, 0.02, std(0xe0b030, 0.3, 0.9), 0.42, 0.36, 1.028));
    const face = new Mesh(new PlaneGeometry(0.2, 0.085), new MeshBasicMaterial({ toneMapped: false, map: print(560, 238, "#140506", [{ text: "4:00", size: 175, y: 124, color: "#ff3b24" }]) })); face.position.z = 0.0515; this.clock.add(box(0.24, 0.12, 0.1, std(0x17181b, 0.35), 0, 0, 0, 0.02), face); this.clock.position.set(0.36, 0.56, 0.84); this.clock.rotation.y = -0.95; this.clock.scale.setScalar(1.25); g.add(this.clock); shade(g);
  }
  /** The blanket over a sleeper; `off` 0..1 as he sits up and it slides to his lap. */
  set(t: number, off: number) {
    const p = this.blanket.geometry.attributes.position as BufferAttribute, b = this.base;
    for (let i = 0; i < p.count; i++) { const x0 = b[i * 3], z = b[i * 3 + 2], u = (x0 + 0.75) / 1.5, x = mix(-0.75, 0.75 - 0.42 * off, u), body = Math.exp(-((z / 0.25) ** 4)), top = 0.512 + body * (0.19 + 0.03 * Math.sin(u * 5) + 0.012 * wave(t, 1.6) * u + 0.05 * Math.exp(-(((u - 0.04) / 0.08) ** 2))) + 0.008 * Math.sin(x * 23 + z * 9) + 0.007 * Math.sin(z * 31 - x * 7) + off * 0.02 * Math.sin(u * 46), edge = clamp((Math.abs(z) - 0.525) / 0.155), y = edge > 0 ? 0.512 - 0.3 * edge + 0.006 * Math.sin(x * 40) : top; p.setXYZ(i, x, y, Math.sign(z) * Math.min(Math.abs(z), 0.545 + 0.012 * Math.sin(x * 26) * edge)); }
    p.needsUpdate = true; this.blanket.geometry.computeVertexNormals();
  }
}

/** Paper falling: thrown from `at`, or simply in the air of a box. */
export class Confetti {
  root: InstancedMesh; private q: number[][] = [];
  constructor(private n = 260) { this.root = new InstancedMesh(new PlaneGeometry(0.032, 0.02), new MeshStandardMaterial({ side: DoubleSide, roughness: 0.5, emissive: 0xffffff, emissiveIntensity: 0.05 }), n); this.root.frustumCulled = false; const r = rnd(41), c = new Color(); for (let i = 0; i < n; i++) { this.q.push([r(), r(), r(), r(), r()]); this.root.setColorAt(i, c.set(FOIL[i % 5])); } }
  private place(i: number, x: number, y: number, z: number, t: number, s: number) { const m = new Matrix4().makeRotationY(t * 3 + i).multiply(new Matrix4().makeRotationX(t * (4 + (i % 5)) + i * 2)).scale(new Vector3(s, s, s)); m.setPosition(x, y, z); this.root.setMatrixAt(i, m); }
  burst(s: number, at: V3, dir: V3, power: number) { this.root.visible = s > 0; this.q.forEach(([a, b, c, d, e], i) => { const v = power * (0.35 + 0.65 * d), k = (1 - Math.exp(-s * 2.2)) / 2.2, x = at[0] + (dir[0] + (a - 0.5) * 1.1) * v * k, y = at[1] + (dir[1] + (b - 0.5) * 1.1 + 0.25) * v * k - 0.55 * s * s * (0.6 + e), z = at[2] + (dir[2] + (c - 0.5) * 1.1) * v * k; this.place(i, x, Math.max(0.01 + 0.001 * (i % 9), y), z, y > 0.02 ? s : 1.3, 1); }); this.root.instanceMatrix.needsUpdate = true; }
  rain(t: number, w: number, h: number, d: number) { this.root.visible = true; this.q.forEach(([a, b, c, e, f], i) => this.place(i, (a - 0.5) * w + 0.08 * Math.sin(t * 2 + i), h * (1 - ((b + t * (0.16 + 0.12 * e)) % 1)), (c - 0.5) * d, t + f * 9, 1)); this.root.instanceMatrix.needsUpdate = true; }
}

/** CHECKPOINT: a sign on a drum, and a barrier arm that lifts. The arm lies along z from its post. */
export class Checkpoint {
  root = new Group(); arm = new Group();
  constructor() {
    const white = std(0xf4f1ea, 0.5), red = std(0xd9281f, 0.45), dark = std(0x2a2c30, 0.5); this.arm.add(box(0.05, 0.09, 2.7, white, 0, 0, -1.3, 0.008)); for (let i = 0; i < 5; i++) this.arm.add(box(0.053, 0.093, 0.27, red, 0, 0, -0.27 - i * 0.54, 0.008)); this.arm.add(box(0.12, 0.2, 0.34, dark, 0, 0, 0.2, 0.02)); this.arm.position.set(0, 0.92, 0); this.root.add(box(0.2, 0.9, 0.2, std(0xf0a818, 0.45), 0, 0.45, 0, 0.02), box(0.3, 0.05, 0.3, dark, 0, 0.025, 0, 0.01), this.arm); shade(this.root);
  }
  set(up: number) { this.arm.rotation.x = up * 1.2; }
}
export const makeDrum = (c = 0xe8671a) => { const w = std(0xf4f1ea, 0.4); return shade(new Group().add(lathe([[0, 0], [0.2, 0], [0.205, 0.02], [0.2, 0.2], [0.207, 0.21], [0.2, 0.22], [0.2, 0.4], [0.207, 0.41], [0.2, 0.42], [0.2, 0.6], [0.205, 0.62], [0, 0.62]], std(c, 0.5), 60), cyl(0.2025, 0.2025, 0.13, w, 0, 0.31, 0, 60))); };
/** Sticks of hotdog and marshmallow, as at every children's party. */
export function makeStick() { const g = new Group(), dog = std(0xd2402a, 0.3), mal = std(0xfdf6f0, 0.8); const s = cyl(0.0032, 0.0032, 0.3, std(0xd9b27a, 0.7), 0, 0, 0, 10); s.rotation.z = Math.PI / 2; g.add(s); for (let i = 0; i < 5; i++) { const m = i % 2 ? new Mesh(new CylinderGeometry(0.0175, 0.0175, 0.026, 24), mal) : new Mesh(new CapsuleGeometry(0.0145, 0.018, 8, 20), dog); m.rotation.z = Math.PI / 2; m.position.x = -0.12 + i * 0.037; g.add(m); } return shade(g); }
/** The flag of Romania on a pole. */
export function makeFlag() { const g = new Group(), p = new PlaneGeometry(0.9, 0.6, 24, 1), a = p.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, 0.05 * Math.sin((a.getX(i) + 0.45) * 8)); p.computeVertexNormals(); const f = new Mesh(p, new MeshStandardMaterial({ side: DoubleSide, roughness: 0.75, map: canvasTex(300, 200, (c) => { ["#002B7F", "#FCD116", "#CE1126"].forEach((k, i) => { c.fillStyle = k; c.fillRect(i * 100, 0, 100, 200); }); }, true) })); f.position.set(0.47, 1.75, 0); g.add(f, cyl(0.018, 0.018, 2.1, std(0xc9ced4, 0.3, 0.8), 0, 1.05, 0, 14)); return shade(g); }
/** A tape measure run out along the road from x = 0 to `len`. */
export function makeTape(len: number) { const map = canvasTex(512, 128, (c) => { c.fillStyle = "#ffd21f"; c.fillRect(0, 0, 512, 128); c.fillStyle = "#17181b"; for (let i = 0; i < 10; i++) c.fillRect(i * 51.2, 0, 5, i % 5 ? 40 : 128); }, true); map.repeat.set(len, 1); const m = new Mesh(new PlaneGeometry(len, 0.2), new MeshStandardMaterial({ map, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -4 })); m.rotation.x = -Math.PI / 2; m.position.set(len / 2, 0.006, 0); m.receiveShadow = true; return new Group().add(m); }
export { box, cyl, lathe };
