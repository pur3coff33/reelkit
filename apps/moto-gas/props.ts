// Everything on the set that isn't a scooter, the rider, the rooster or the engine. Metres unless noted; real-world shapes.
import {
  BoxGeometry, type BufferAttribute, CatmullRomCurve3, CylinderGeometry, DoubleSide, Group, IcosahedronGeometry, InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshPhysicalMaterial, MeshStandardMaterial,
  PlaneGeometry, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { canvasTex, clamp, gritTex, mix, print, ramp, rnd, shade, std, type V3, woodTex } from "./util";

const box = (w: number, h: number, d: number, m: MeshStandardMaterial | MeshStandardMaterial[], x = 0, y = 0, z = 0, r = 0) => { const o = new Mesh(r ? new RoundedBoxGeometry(w, h, d, 4, r) : new BoxGeometry(w, h, d), m); o.position.set(x, y, z); return o; };
const cyl = (r0: number, r1: number, h: number, m: MeshStandardMaterial, x = 0, y = 0, z = 0, n = 40) => { const o = new Mesh(new CylinderGeometry(r0, r1, h, n), m); o.position.set(x, y, z); return o; };
const lathe = (p: [number, number][], m: MeshStandardMaterial, n = 64) => new Mesh(new LatheGeometry(p.map(([r, y]) => new Vector2(r, y)), n), m);
export const glass = (more = {}) => new MeshPhysicalMaterial({ color: 0xc4dbe2, transparent: true, opacity: 0.27, roughness: 0.04, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.7, side: DoubleSide, depthWrite: false, ...more });
export const FUEL = { "91": 0x2fa352, "95": 0xd8352a, "97": 0x2d6fd0 } as const;
export type Ron = keyof typeof FUEL;
const fuelMat = (c: number) => new MeshPhysicalMaterial({ color: c, transparent: true, opacity: 0.86, roughness: 0.08, clearcoat: 1, envMapIntensity: 1.1 });
const tube = (pts: V3[], r: number, m: MeshStandardMaterial, n = 60) => new Mesh(new TubeGeometry(new CatmullRomCurve3(pts.map((p) => new Vector3(...p))), n, r, 12), m);

/** A fuel nozzle, spout tip at the origin pointing down -y, handle towards +x. */
export function makeNozzle(color: number) {
  const g = new Group(), steel = std(0xc3c8ce, 0.25, 0.95), grip = std(color, 0.45), black = std(0x17181b, 0.7);
  g.add(tube([[0, 0, 0], [0, 0.1, 0], [0.02, 0.17, 0], [0.075, 0.225, 0]], 0.0105, steel), box(0.15, 0.062, 0.05, grip, 0.14, 0.245, 0, 0.02), box(0.17, 0.034, 0.036, black, 0.24, 0.235, 0, 0.014));
  const guard = tube([[0.09, 0.22, 0], [0.12, 0.165, 0], [0.24, 0.155, 0], [0.3, 0.215, 0]], 0.0065, black); g.add(guard);
  const lever = tube([[0.12, 0.215, 0], [0.18, 0.19, 0], [0.27, 0.195, 0]], 0.0055, steel); g.add(lever, cyl(0.02, 0.024, 0.05, steel, 0.075, 0.228, 0));
  return shade(g);
}

export type Shop = { name: string; body: string; trim: string; sign: string; big: number };
export const SHOPS: Shop[] = [
  { name: "TITO BOY GAS", body: "#f3efe4", trim: "#0f8a7a", sign: "MAS TIPID!", big: 1 },
  { name: "KUYA FUEL", body: "#f7f1df", trim: "#e07b1a", sign: "SUPER TIPID!!", big: 1.45 },
  { name: "ALING BABY GAS", body: "#fdf2f4", trim: "#b0246b", sign: "PINAKA TIPID!!!", big: 2.05 },
];
export function makePump(s: Shop) {
  const g = new Group(), body = std(s.body, 0.38), trim = std(s.trim, 0.4), dark = std(0x1b1d21, 0.5), rubber = std(0x121315, 0.7);
  g.add(box(0.72, 0.16, 0.5, std(0xa9a69e, 0.9), 0, 0.08, 0), box(0.6, 1.5, 0.4, body, 0, 0.9, 0, 0.03), box(0.62, 0.3, 0.42, trim, 0, 1.78, 0, 0.04), box(0.62, 0.1, 0.42, trim, 0, 0.24, 0, 0.02));
  const head = new MeshStandardMaterial({ map: print(512, 200, s.trim, [{ text: s.name, size: 70, y: 104 }]), roughness: 0.45 }); const h = new Mesh(new PlaneGeometry(0.56, 0.22), head); h.position.set(0, 1.78, 0.2115); g.add(h);
  g.add(box(0.44, 0.3, 0.02, dark, 0, 1.38, 0.2, 0.008));
  const lcd = canvasTex(400, 240, (c) => { c.fillStyle = "#b9c7a4"; c.fillRect(0, 0, 400, 240); c.fillStyle = "#20261b"; c.textAlign = "right"; c.font = "700 84px Consolas, monospace"; c.fillText("3.27", 300, 100); c.fillText("95", 300, 205); c.font = "700 34px Arial"; c.fillText("LITRO", 390, 98); c.fillText("RON", 390, 203); }, true);
  const scr = new Mesh(new PlaneGeometry(0.38, 0.23), new MeshStandardMaterial({ map: lcd, roughness: 0.25, emissive: 0xffffff, emissiveMap: lcd, emissiveIntensity: 0.25 })); scr.position.set(0, 1.385, 0.2125); g.add(scr);
  (["91", "95", "97"] as Ron[]).forEach((n, i) => {
    const x = -0.18 + i * 0.18, c = `#${FUEL[n].toString(16).padStart(6, "0")}`, b = new Mesh(new PlaneGeometry(0.15, 0.15), new MeshStandardMaterial({ map: print(128, 128, c, [{ text: n, size: 76, y: 68 }]), roughness: 0.5 })); b.position.set(x, 1.1, 0.2035); g.add(b);
    g.add(box(0.1, 0.2, 0.04, dark, x, 0.86, 0.205, 0.01));
    if (n !== "95") { const z = makeNozzle(FUEL[n]); z.rotation.set(0, Math.PI / 2 + 0, 0); z.scale.setScalar(0.9); z.position.set(x, 0.72, 0.235); z.rotation.y = -Math.PI / 2; g.add(z, tube([[x, 0.93, 0.5], [x, 0.55, 0.52], [x + 0.02, 0.32, 0.36], [x, 0.42, 0.2]], 0.013, rubber)); }
  });
  return shade(g);
}
/** A whole small station: canopy, columns, shop, two pumps and its boast on the roof. Front to +z. */
export function makeStation(s: Shop) {
  const g = new Group(), white = std(0xf4f2ec, 0.6), trim = std(s.trim, 0.45), col = std(0xd9d6cf, 0.6), wall = std(s.body, 0.8);
  g.add(box(4.6, 0.1, 3.4, std(0xb5b2aa, 0.95), 0, 0.05, 0));
  for (const x of [-1.9, 1.9]) g.add(box(0.2, 2.9, 0.2, col, x, 1.5, 0.3), box(0.22, 0.5, 0.22, trim, x, 0.4, 0.3));
  g.add(box(4.5, 0.4, 2.6, white, 0, 3.05, 0.2, 0.03));
  const band = new Mesh(new PlaneGeometry(4.5, 0.4), new MeshStandardMaterial({ map: print(1440, 128, s.trim, [{ text: s.name, size: 92, y: 68 }]), roughness: 0.45 })); band.position.set(0, 3.05, 1.504); g.add(band);
  for (const x of [-1, 1]) { const p = makePump(s); p.position.set(x, 0.1, 0.25); g.add(p); }
  g.add(box(4.2, 2.6, 0.2, wall, 0, 1.35, -1.55), box(1.5, 1.3, 0.05, std(0x27333c, 0.15, 0.3), -0.9, 1.45, -1.43), box(0.9, 2, 0.05, std(0x5c3b28, 0.6), 1.1, 1.05, -1.43));
  const w = 2.1 * s.big ** 0.75, h = 0.72 * s.big, sg = new Group(); sg.position.set(0, 3.25, 0.9);
  const yellow = std(0xffd21f, 0.5), face = new Mesh(new PlaneGeometry(w, h), new MeshStandardMaterial({ map: print(1024, Math.round((1024 * h) / w), "#ffd21f", [{ text: s.sign, size: 190, y: (512 * h) / w, color: "#c4161c" }], (c) => { c.strokeStyle = "#c4161c"; c.lineWidth = 22; c.strokeRect(18, 18, 988, (1024 * h) / w - 36); }), roughness: 0.55 }));
  face.position.set(0, h / 2 + 0.12, 0.062); sg.add(box(w, h, 0.11, yellow, 0, h / 2 + 0.12, 0, 0.02), face); for (const x of [-w * 0.35, w * 0.35]) sg.add(box(0.06, 0.4, 0.06, col, x, 0, -0.04)); g.add(sg); g.userData.sign = sg;
  return shade(g);
}

/** The third shop's sign as an inflatable; `air` 1 = tight, 0 = a heap. */
export class Balloon {
  root = new Group(); private geo: PlaneGeometry[] = []; private base: Float32Array[] = []; w = 3.5; h = 1.55;
  constructor() {
    const map = print(1400, 620, "#ffd21f", [{ text: "PINAKA", size: 250, y: 205, color: "#c4161c" }, { text: "TIPID!!!", size: 270, y: 430, color: "#c4161c" }], (c) => { c.strokeStyle = "#c4161c"; c.lineWidth = 26; c.strokeRect(38, 38, 1324, 544); });
    for (const s of [1, -1]) { const g = new PlaneGeometry(this.w, this.h, 84, 40); this.geo.push(g); this.base.push(Float32Array.from(g.attributes.position.array)); const m = new Mesh(g, s > 0 ? new MeshPhysicalMaterial({ map, roughness: 0.38, clearcoat: 0.6, side: DoubleSide }) : new MeshPhysicalMaterial({ color: 0xf2b90f, roughness: 0.38, side: DoubleSide })); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; this.root.add(m); }
  }
  set(air: number, t: number) {
    const d = 1 - air, W = this.w, H = this.h;
    this.geo.forEach((g, k) => {
      const p = g.attributes.position as BufferAttribute, b = this.base[k], s = k ? -1 : 1;
      for (let i = 0; i < p.count; i++) {
        const u = b[i * 3] / W, v = b[i * 3 + 1] / H + 0.5, eu = 1 - Math.abs(2 * u) ** 6, ev = 1 - Math.abs(2 * v - 1) ** 5, puff = Math.sqrt(Math.max(0, eu * ev));
        // Letting air out: the top folds over forwards, first one side, wrinkles run through it.
        const side = clamp(d * 1.7 - (0.5 + u) * 0.55), tall = H * (1 - 0.86 * side), fold = side * v * v * 0.75, crumple = side * (0.07 * Math.sin(u * 31 + v * 9) + 0.05 * Math.sin(u * 17 - v * 23 + 2));
        const flap = d > 0.01 && d < 0.97 ? 0.05 * Math.sin(t * 34 + u * 14 + v * 6) * v * Math.sin(d * Math.PI) : 0;
        p.setXYZ(i, u * W * (1 + 0.06 * side) + crumple * 0.6 + flap, v * tall + 0.02 + crumple * 0.7 * v + 0.012 * Math.sin(t * 2.1 + u * 5) * air, s * puff * mix(0.05, 0.24, air) + fold + crumple * (0.4 + v) + flap);
      }
      p.needsUpdate = true; g.computeVertexNormals();
    });
  }
}

/** A corked lab bottle of fuel with a printed label; `level` 0..1. */
export class Jar {
  root = new Group(); private fuel: Mesh; private top: Mesh; stream: Mesh; label: Mesh; seal: Mesh;
  constructor(label: string, sub: string, color: number, paper = "#f6f1e4") {
    const r = 0.1, h = 0.26, gl = lathe([[0, 0], [r - 0.012, 0], [r, 0.012], [r, h - 0.04], [r - 0.012, h - 0.01], [0.062, h + 0.012], [0.058, h + 0.05], [0.066, h + 0.055], [0.066, h + 0.065], [0.052, h + 0.065]], glass()); gl.renderOrder = 6;
    this.fuel = lathe([[0, 0], [r - 0.018, 0], [r - 0.007, 0.012], [r - 0.007, 1], [0, 1]], fuelMat(color)); this.fuel.position.y = 0.008; this.fuel.renderOrder = 3;
    this.top = cyl(r - 0.0072, r - 0.0072, 0.0015, std(color, 0.15)); this.stream = cyl(0.006, 0.0045, 1, fuelMat(color)); this.stream.renderOrder = 2;
    const lab = new Mesh(new CylinderGeometry(r + 0.0012, r + 0.0012, 0.13, 48, 1, true, -0.95, 1.9), new MeshStandardMaterial({ map: print(760, 520, paper, [{ text: label, size: label.length > 3 ? 120 : 330, y: sub ? 225 : 262, color: `#${color.toString(16).padStart(6, "0")}` }, { text: sub, size: 78, y: 440, color: "#2b2b2b" }], (c) => { c.strokeStyle = "#2b2b2b"; c.lineWidth = 10; c.strokeRect(20, 20, 720, 480); }), roughness: 0.8 })); lab.position.y = 0.125; lab.renderOrder = 7; this.label = lab;
    this.seal = new Mesh(new CylinderGeometry(r + 0.0026, r + 0.0026, 0.1, 40, 1, true, -0.75, 1.5), new MeshStandardMaterial({ transparent: true, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -4, map: canvasTex(760, 500, (c) => { c.clearRect(0, 0, 760, 500); c.translate(380, 250); c.rotate(-0.16); c.strokeStyle = c.fillStyle = "#c4161c"; c.lineWidth = 24; c.strokeRect(-330, -125, 660, 250); c.font = "900 160px Arial Black, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("PASADO", 0, 8, 600); }, true) })); this.seal.position.y = 0.125; this.seal.renderOrder = 8; this.seal.visible = false;
    this.root.add(this.fuel, this.top, this.stream, gl, lab, this.seal); lab.castShadow = true; this.fuel.castShadow = true;
    this.set(1, 0);
  }
  set(level: number, pour: number) {
    const h = Math.max(0.0005, 0.205 * level); this.fuel.scale.y = h; this.fuel.visible = this.top.visible = level > 0.003; this.top.position.y = h + 0.009;
    this.stream.visible = pour > 0; this.stream.scale.y = 0.42 - h; this.stream.position.y = h + (0.42 - h) / 2;
  }
}

/** The fairground strength tester. Puck height 0..1. */
export class Tower {
  root = new Group(); puck: Mesh;
  constructor() {
    const red = std(0xb8261f, 0.45), wood = new MeshStandardMaterial({ map: woodTex(), roughness: 0.65 }), gold = std(0xf0b834, 0.3, 0.45);
    const scale = print(200, 1600, "#f7edd2", [{ text: "LAKAS", size: 58, y: 70, color: "#b8261f" }], (c) => { for (let i = 0; i <= 14; i++) { c.fillStyle = "#2b2b2b"; const y = 1530 - i * 98; c.fillRect(0, y, i % 2 ? 40 : 66, 9); c.fillRect(200 - (i % 2 ? 40 : 66), y, 66, 9); } const g = c.createLinearGradient(0, 1600, 0, 130); g.addColorStop(0, "rgba(46,160,80,.55)"); g.addColorStop(0.5, "rgba(250,200,30,.55)"); g.addColorStop(1, "rgba(220,40,30,.65)"); c.fillStyle = g; c.fillRect(70, 130, 60, 1470); });
    const face = new Mesh(new PlaneGeometry(0.24, 1.9), new MeshStandardMaterial({ map: scale, roughness: 0.6 })); face.position.set(0, 1.12, 0.041);
    const bell = lathe([[0, 0.12], [0.03, 0.118], [0.06, 0.095], [0.072, 0.05], [0.1, 0.005], [0.105, 0], [0.09, 0.004]], gold); bell.position.set(0, 2.14, 0.06);
    this.puck = cyl(0.036, 0.036, 0.03, gold, 0, 0.22, 0.06); this.puck.rotation.x = Math.PI / 2;
    this.root.add(box(0.3, 2.1, 0.07, red, 0, 1.13, 0, 0.012), face, bell, box(0.9, 0.1, 0.8, wood, 0, 0.05, 0.22, 0.015), box(0.42, 0.05, 0.3, red, 0, 0.13, 0.42, 0.015), cyl(0.1, 0.11, 0.05, std(0x1b1c1f, 0.7), 0, 0.17, 0.42), this.puck);
    shade(this.root);
  }
  set(k: number) { this.puck.position.y = 0.24 + 1.86 * k; }
}

/** A glass cylinder on a labelled foot with a steel plunger; `gap` is the height left for the fuel mist. */
export class Press {
  root = new Group(); private rod = new Group(); mist: InstancedMesh; private spots: V3[] = []; glow: Mesh; static R = 0.105;
  constructor(n: Ron, seed: number) {
    const R = Press.R, steel = std(0xb9bfc7, 0.25, 0.95), dark = std(0x2a2d33, 0.4, 0.6);
    const g = lathe([[R, 0.12], [R, 0.86], [R + 0.012, 0.86], [R + 0.012, 0.12]], glass({ opacity: 0.17 })); g.renderOrder = 9;
    const plate = new Mesh(new PlaneGeometry(0.17, 0.1), new MeshStandardMaterial({ map: print(340, 200, `#${FUEL[n].toString(16).padStart(6, "0")}`, [{ text: n, size: 150, y: 106 }]), roughness: 0.45 })); plate.position.set(0, 0.06, 0.1315);
    this.root.add(box(0.26, 0.115, 0.26, dark, 0, 0.0575, 0, 0.014), plate, cyl(R + 0.02, R + 0.02, 0.02, steel, 0, 0.12, 0), cyl(R + 0.022, R + 0.022, 0.026, steel, 0, 0.865, 0), g);
    this.rod.add(cyl(R - 0.003, R - 0.003, 0.07, steel, 0, 0.035, 0, 56), cyl(0.024, 0.024, 0.75, steel, 0, 0.44, 0), cyl(0.075, 0.075, 0.03, dark, 0, 0.82, 0)); for (const y of [0.02, 0.045]) { const o = new Mesh(new TorusGeometry(R - 0.003, 0.0035, 8, 56), std(0x111214, 0.7)); o.rotation.x = Math.PI / 2; o.position.y = y; this.rod.add(o); }
    this.root.add(this.rod); shade(this.root); g.castShadow = false;
    const q = rnd(seed); for (let i = 0; i < 170; i++) { const a = q() * 6.28, r = R * 0.92 * Math.sqrt(q()); this.spots.push([Math.cos(a) * r, q(), Math.sin(a) * r]); }
    this.mist = new InstancedMesh(new SphereGeometry(0.0062, 10, 8), std(FUEL[n], 0.2), 170); this.mist.frustumCulled = false; this.root.add(this.mist);
    this.glow = cyl(R * 0.97, R * 0.97, 1, new MeshStandardMaterial({ color: 0, emissive: 0xff5a14, emissiveIntensity: 1, transparent: true, opacity: 0, depthWrite: false })); this.glow.renderOrder = 8; this.root.add(this.glow);
  }
  set(gap: number, t: number, heat: number, burnt: number) {
    this.rod.position.y = 0.13 + gap; const m = new Matrix4();
    this.spots.forEach(([x, u, z], i) => { const w = 1 - burnt, y = 0.137 + (gap - 0.014) * clamp(u + 0.03 * Math.sin(t * 5 + i)); m.makeScale(w, w, w); m.setPosition(x + 0.004 * Math.sin(t * 7 + i * 2), y, z + 0.004 * Math.cos(t * 6 + i)); this.mist.setMatrixAt(i, m); }); this.mist.instanceMatrix.needsUpdate = true;
    this.glow.scale.y = gap; this.glow.position.y = 0.13 + gap / 2; (this.glow.material as MeshStandardMaterial).opacity = heat;
  }
}

/** The owner's manual; `open` 0..1 swings the cover. Lies in the x-y plane, spine at x = 0, pages to +x. */
export class Manual {
  root = new Group(); private cover = new Group();
  constructor(n: "91" | "95") {
    const W = 0.3, H = 0.42, cov = n === "91" ? "#1f4f8f" : "#7a1f2b", c = std(cov, 0.55);
    const art = print(600, 840, cov, [{ text: "MANUAL", size: 118, y: 190 }, { text: "NG MOTOR MO", size: 56, y: 280 }], (g) => { // a scooter, in line
      g.strokeStyle = "#fff"; g.lineWidth = 13; g.lineCap = "round"; for (const x of [170, 430]) { g.beginPath(); g.arc(x, 640, 52, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(170, 640); g.lineTo(215, 440); g.lineTo(170, 420); g.moveTo(205, 500); g.lineTo(240, 610); g.lineTo(340, 610); g.quadraticCurveTo(360, 520, 480, 520); g.lineTo(490, 600); g.stroke(); });
    const col = `#${FUEL[n].toString(16)}`, page = print(600, 840, "#fbf8ef", [{ text: "GASOLINA", size: 82, y: 130, color: "#222" }, { text: n, size: 330, y: 400, color: col }, { text: "RON o mas mataas", size: 56, y: 610, color: "#222", font: "700 56px Arial" }], (g) => { g.strokeStyle = col; g.lineWidth = 16; g.strokeRect(90, 235, 420, 320); g.fillStyle = "#c9c4b6"; for (let i = 0; i < 4; i++) g.fillRect(90, 680 + i * 30, 420 - (i % 3) * 60, 9); });
    const text = print(600, 840, "#fbf8ef", [{ text: "MAKINA", size: 60, y: 110, color: "#222" }], (g) => { g.fillStyle = "#c9c4b6"; for (let i = 0; i < 19; i++) g.fillRect(70, 190 + i * 30, 460 - ((i * 37) % 90), 9); });
    const pg = new Mesh(new PlaneGeometry(W - 0.012, H - 0.02), new MeshStandardMaterial({ map: page, roughness: 0.9 })); pg.position.set(W / 2, 0, 0.0245);
    this.root.add(box(W, H, 0.006, c, W / 2, 0, 0), box(W - 0.01, H - 0.018, 0.021, std(0xefeadd, 0.95), W / 2, 0, 0.0135), pg);
    const f = new Mesh(new PlaneGeometry(W, H), new MeshStandardMaterial({ map: art, roughness: 0.45 })); f.position.set(W / 2, 0, 0.0036); const b = new Mesh(new PlaneGeometry(W - 0.012, H - 0.02), new MeshStandardMaterial({ map: text, roughness: 0.9 })); b.rotation.y = Math.PI; b.position.set(W / 2, 0, -0.0036);
    this.cover.add(box(W, H, 0.006, c, W / 2, 0, 0), f, b); this.cover.position.z = 0.028; this.root.add(this.cover); shade(this.root);
  }
  set(open: number) { this.cover.rotation.y = -open * 3.0; this.cover.position.z = mix(0.028, 0.004, open); }
}

/** Play money: paper with a leaf, not a copy of any real note. */
function noteTex(i: number) {
  const [a, b] = [["#8fbf9a", "#2c6b41"], ["#e7b07a", "#9a4f1c"], ["#a9b9e0", "#33478c"], ["#d9a3b8", "#8c2f55"]][i];
  return print(640, 270, a, [{ text: "₱", size: 150, y: 138, color: b, font: "900 170px Arial" }], (g) => { g.strokeStyle = b; g.lineWidth = 9; g.strokeRect(16, 16, 608, 238); g.lineWidth = 2; for (let k = 0; k < 26; k++) { g.beginPath(); g.ellipse(320, 135, 30 + k * 11, 12 + k * 4.6, 0, 0, 7); g.globalAlpha = 0.35; g.stroke(); } g.globalAlpha = 1; for (const x of [92, 548]) { g.beginPath(); g.ellipse(x, 135, 20, 52, 0.5, 0, 7); g.fillStyle = b; g.fill(); } });
}
export class Wallet {
  root = new Group(); private lid = new Group(); bills: Mesh[] = [];
  constructor() {
    const hide = new MeshStandardMaterial({ color: 0x6b3a20, roughness: 0.62, bumpMap: gritTex(), bumpScale: 1.5 }), seam = std(0xd9b98a, 0.8), W = 0.24, H = 0.19;
    const half = (g: Group, s: number) => { const b = box(W, H, 0.02, hide, 0, H / 2, 0.012 * s, 0.009); g.add(b); for (let i = 0; i < 17; i++) for (const y of [0.012, H - 0.012]) g.add(box(0.0085, 0.002, 0.0015, seam, -W / 2 + 0.018 + i * 0.0128, y, 0.0225 * s)); };
    half(this.root, -1); half(this.lid, 1); this.root.add(this.lid); shade(this.root);
    const mats = [0, 1, 2, 3].map((i) => new MeshStandardMaterial({ map: noteTex(i), roughness: 0.85, side: DoubleSide }));
    for (let i = 0; i < 15; i++) { const m = new Mesh(new PlaneGeometry(0.16, 0.0675, 16, 4), mats[i % 4]); m.castShadow = true; this.bills.push(m); this.root.add(m); }
  }
  /** t: seconds since it opened. */
  set(t: number) {
    this.lid.rotation.x = 0.5 * ramp(t, 0.05, 0.3);
    this.bills.forEach((b, i) => {
      const q = rnd(i * 7 + 3), a = q(), c = q(), d = q(), go = t - 0.18 - i * 0.065, k = Math.max(0, go), side = (a - 0.5) * 2, flap = Math.sin(k * (20 + c * 8) + i);
      b.visible = go > -0.1; b.position.set(side * (0.03 + 0.42 * k), 0.12 + k * (0.75 + 0.5 * c) + 0.02 * flap, 0.02 + (d - 0.35) * 0.5 * k); b.rotation.set(-0.35 * Math.min(1, k * 3) + 0.2 * flap, side * 0.9 * Math.min(1, k * 2), side * -0.5 * Math.min(1, k * 2) + 0.15 * Math.sin(k * 5 + i));
      const p = b.geometry.attributes.position as BufferAttribute; for (let j = 0; j < p.count; j++) { const x = p.getX(j); p.setZ(j, Math.min(1, k * 5) * (0.32 + 0.55 * flap) * Math.abs(x) ** 1.35); } p.needsUpdate = true; b.geometry.computeVertexNormals(); // wings
    });
  }
}

/** An intake valve, head down; `dirt` 0..1 grows a carbon crust on the neck. */
export class Valve {
  root = new Group(); private crust: InstancedMesh; private bits: { p: Vector3; s: number; o: number; r: Matrix4 }[] = [];
  constructor(seed: number) {
    const m = new MeshStandardMaterial({ color: 0xc3c9d1, roughness: 0.22, metalness: 0.96 });
    const prof: [number, number][] = [[0, 0], [0.19, 0], [0.2, 0.01], [0.2, 0.028], [0.172, 0.05]]; const neck = (y: number) => 0.026 + 0.146 * Math.exp(-(y - 0.05) * 13.5); for (let y = 0.07; y <= 0.5; y += 0.02) prof.push([neck(y), y]); prof.push([0.026, 0.95], [0.02, 0.96], [0.02, 0.975], [0.026, 0.985], [0.026, 1.02], [0, 1.024]);
    this.root.add(lathe(prof, m, 96)); shade(this.root);
    const q = rnd(seed), g = new IcosahedronGeometry(1, 2), p = g.attributes.position as BufferAttribute; for (let i = 0; i < p.count; i++) { const v = new Vector3().fromBufferAttribute(p, i), n = 1 + 0.24 * Math.sin(v.x * 5 + v.y * 3) * Math.cos(v.z * 6 + v.x) + 0.12 * Math.sin(v.y * 13 + v.z * 9); p.setXYZ(i, v.x * n, v.y * n, v.z * n); } g.computeVertexNormals();
    const N = 620; this.crust = new InstancedMesh(g, new MeshStandardMaterial({ color: 0x1d1915, roughness: 0.95, bumpMap: gritTex(), bumpScale: 3 }), N); this.crust.castShadow = this.crust.receiveShadow = true; this.crust.frustumCulled = false; this.root.add(this.crust);
    for (let i = 0; i < N; i++) { const y = 0.055 + 0.36 * q() ** 1.5, a = q() * 6.283, r = neck(y) * 0.98; this.bits.push({ p: new Vector3(Math.cos(a) * r, y, Math.sin(a) * r), s: (0.014 + 0.026 * q() ** 2) * (1 - 0.45 * (y / 0.42)), o: q() * 0.75, r: new Matrix4().makeRotationY(q() * 6).multiply(new Matrix4().makeRotationX(q() * 6)) }); }
  }
  set(dirt: number) { const m = new Matrix4(); this.crust.visible = dirt > 0.001; this.bits.forEach((b, i) => { const s = b.s * ramp(dirt, b.o, b.o + 0.25); m.copy(b.r).scale(new Vector3(s, s * 0.8, s)); m.setPosition(b.p); this.crust.setMatrixAt(i, m); }); this.crust.instanceMatrix.needsUpdate = true; }
}
export function makeBrush() {
  const g = new Group(), h = std(0x1e88c9, 0.35), n = 11 * 4, b = new InstancedMesh(new CylinderGeometry(0.0075, 0.0075, 0.1, 7), std(0xf4f6f7, 0.6), n), m = new Matrix4();
  for (let i = 0; i < n; i++) { m.setPosition(-0.13 + (i % 11) * 0.026, -0.06, -0.036 + Math.floor(i / 11) * 0.024); b.setMatrixAt(i, m); }
  g.add(box(0.34, 0.036, 0.12, h, 0, 0, 0, 0.016), box(0.62, 0.03, 0.06, h, 0.46, 0.012, 0, 0.014), b); b.castShadow = true; return shade(g);
}

/** The scooter's tank, see-through, and the slice a "better" gasoline might save. */
export class Tank {
  root = new Group(); slice: Mesh; private fuel: Mesh;
  static W = 0.46; static H = 0.26; static D = 0.26;
  constructor() {
    const { W, H, D } = Tank, cap = std(0x202226, 0.4, 0.4), c = fuelMat(0xe39a1c); c.opacity = 0.9;
    const shell = new Mesh(new RoundedBoxGeometry(W + 0.022, H + 0.05, D + 0.022, 8, 0.045), glass({ opacity: 0.16 })); shell.position.y = H / 2 + 0.012; shell.renderOrder = 9;
    this.fuel = box(W, H * 0.965, D, c, 0, 0.01 + (H * 0.965) / 2, 0, 0.03); this.slice = box(W, H * 0.035, D, new MeshPhysicalMaterial({ color: 0xff2f1c, roughness: 0.1, clearcoat: 1, emissive: 0xff2f1c, emissiveIntensity: 0 }), 0, 0, 0, 0.004);
    this.root.add(this.fuel, this.slice, shell, cyl(0.038, 0.038, 0.05, cap, 0.12, H + 0.055, 0), cyl(0.05, 0.05, 0.028, cap, 0.12, H + 0.09, 0, 24)); this.fuel.castShadow = this.slice.castShadow = true; this.set(0, 0);
  }
  set(lit: number, lift: number) { const y = 0.012 + Tank.H * 0.983; this.slice.position.y = y + lift; (this.slice.material as MeshPhysicalMaterial).emissiveIntensity = 0.55 * lit; (this.slice.material as MeshPhysicalMaterial).color.set(lit > 0.02 ? 0xff2f1c : 0xe39a1c); }
}
/** A drinking glass (about 250 ml); fill 0..1. */
export class Tumbler {
  root = new Group(); private f: Mesh;
  constructor() { const g = lathe([[0, 0.0], [0.03, 0], [0.038, 0.12], [0.0355, 0.12], [0.028, 0.008], [0, 0.008]], glass({ opacity: 0.26 })); g.renderOrder = 9; this.f = lathe([[0, 0], [0.0282, 0], [0.0352, 1], [0, 1]], new MeshPhysicalMaterial({ color: 0xff2f1c, roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.92 })); this.f.position.y = 0.0085; this.f.castShadow = true; this.root.add(this.f, g); this.set(0); }
  set(k: number) { this.f.visible = k > 0.005; this.f.scale.set(0.87 + 0.13 * k, Math.max(0.001, 0.108 * k), 0.87 + 0.13 * k); }
}

/** A front door in the wall of a cylinder. Hinge on the left. */
export class Door {
  root = new Group(); leaf = new Group();
  constructor() {
    const wood = new MeshStandardMaterial({ map: woodTex(), roughness: 0.55 }), dark = new MeshStandardMaterial({ map: woodTex(), roughness: 0.6, color: 0x9a7a5c }), brass = std(0xd6a43a, 0.25, 0.95), iron = new MeshStandardMaterial({ color: 0x9aa1aa, roughness: 0.34, metalness: 0.9, side: DoubleSide }), W = 0.46, H = 0.78;
    // The honed bore, curving away on both sides, with the hole for the door; hot light behind it.
    const R = 1.6, th = W / 2 / R + 0.006, wall = (a: number, w: number, y: number, h: number) => { const m = new Mesh(new CylinderGeometry(R, R, h, 40, 1, true, a, w), iron); m.position.set(0, y, -R); return m; };
    // Seen from outside the barrel: it bulges towards us.
    this.root.add(wall(th, 1.5, 0.5, 3.6), wall(-th - 1.5, 1.5, 0.5, 3.6), wall(-th, 2 * th, 0.8 + 0.75, 1.5), wall(-th, 2 * th, -0.65, 1.3));
    for (const y of [-0.12, 0.98, 1.16, 1.34, 1.52, 1.7]) { const f = new Mesh(new CylinderGeometry(R + 0.13, R + 0.13, 0.05, 96, 1, false), iron); f.position.set(0, y, -R - 0.0); this.root.add(f); }
    const y0 = 0.02; for (const x of [-1, 1]) this.root.add(box(0.055, H + 0.06, 0.09, dark, x * (W / 2 + 0.024), y0 + H / 2, 0.0, 0.008)); this.root.add(box(W + 0.13, 0.06, 0.1, dark, 0, y0 + H + 0.025, 0, 0.008), box(W + 0.16, 0.035, 0.16, dark, 0, y0 - 0.02, 0.03, 0.008));
    this.leaf.position.set(-W / 2, y0, 0.02); const c = W / 2; this.leaf.add(box(W, H, 0.034, wood, c, H / 2, 0, 0.005)); for (const [y, h] of [[0.2, 0.28], [0.56, 0.3]]) for (const x of [-0.1, 0.1]) this.leaf.add(box(0.155, h, 0.014, dark, c + x, y, 0.016, 0.006), box(0.12, h - 0.04, 0.02, wood, c + x, y, 0.017, 0.006));
    const k = new Mesh(new SphereGeometry(0.019, 24, 18), brass); k.position.set(W - 0.045, 0.37, 0.045); this.leaf.add(k, cyl(0.0085, 0.0085, 0.03, brass, W - 0.045, 0.37, 0.026)); this.leaf.children[this.leaf.children.length - 1].rotation.x = Math.PI / 2;
    const mat = box(0.5, 0.012, 0.24, std(0x7d5a34, 1), 0, 0.006, 0.24); this.root.add(this.leaf, mat); shade(this.root);
    const hot = new Mesh(new PlaneGeometry(1.2, 1.4), new MeshStandardMaterial({ color: 0, emissive: 0xff7a22, emissiveIntensity: 1.1 })); hot.position.set(0, 0.5, -0.9); this.root.add(hot);
  }
}

/** The booster strapped on the back, nozzle to +x. */
export function makeRocket() {
  const g = new Group(), red = std(0xc92a22, 0.3), white = std(0xf1efe9, 0.35), steel = std(0x8e959e, 0.3, 0.95);
  const b = lathe([[0, -0.42], [0.022, -0.39], [0.05, -0.33], [0.075, -0.25]], red, 48), c = lathe([[0.075, -0.25], [0.082, -0.2], [0.082, 0.2], [0.07, 0.25]], white, 48), n = lathe([[0.045, 0.24], [0.04, 0.27], [0.066, 0.35], [0.06, 0.35], [0.034, 0.27]], new MeshStandardMaterial({ color: 0x6d737c, roughness: 0.35, metalness: 0.95, side: DoubleSide }), 48);
  g.add(b, c, n); for (const y of [-0.12, 0.12]) { const r = new Mesh(new TorusGeometry(0.083, 0.007, 8, 48), steel); r.rotation.x = Math.PI / 2; r.position.y = y; g.add(r); }
  for (let i = 0; i < 4; i++) { const f = new Group(); f.add(box(0.1, 0.13, 0.008, red, 0.12, 0.17, 0, 0.003)); f.rotation.y = (i / 4) * Math.PI * 2 + Math.PI / 4; g.add(f); }
  g.rotation.z = -Math.PI / 2; const o = new Group(); o.add(g); return shade(o);
}
/** The finishing arch. */
export function makeFinish() {
  const g = new Group(), check = (w: number, h: number) => canvasTex(w, h, (c) => { for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 32) { c.fillStyle = (x + y) / 32 % 2 ? "#111" : "#f4f2ec"; c.fillRect(x, y, 32, 32); } }, true);
  const line = new Mesh(new PlaneGeometry(0.5, 5), new MeshStandardMaterial({ map: check(64, 640), roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -4 })); line.rotation.x = -Math.PI / 2; line.position.y = 0.004; line.receiveShadow = true;
  const red = std(0xc4161c, 0.5), ban = new Mesh(new BoxGeometry(0.06, 0.62, 5), [std(0xc4161c), std(0xc4161c), red, red, red, red]);
  const face = print(1600, 200, "#c4161c", [{ text: "FINISH", size: 165, y: 106 }], (c) => { for (let x = 0; x < 1600; x += 50) { c.fillStyle = (x / 50) % 2 ? "#111" : "#fff"; c.fillRect(x, 0, 50, 18); c.fillRect(x + 50, 182, 50, 18); } }); for (const s of [1, -1]) { const f = new Mesh(new PlaneGeometry(5, 0.62), new MeshStandardMaterial({ map: face, roughness: 0.55 })); f.rotation.y = (s * Math.PI) / 2; f.position.set(s * 0.032, 2.6, 0); g.add(f); } ban.position.y = 2.6;
  g.add(line, ban); for (const z of [-2.45, 2.45]) g.add(cyl(0.05, 0.05, 2.9, std(0xe8e5dd, 0.4), 0, 1.45, z)); return shade(g);
}
export const plate = (n: Ron) => { const m = new Mesh(new CylinderGeometry(0.115, 0.115, 0.012, 48), [std(0xffffff), new MeshStandardMaterial({ map: print(256, 256, `#${FUEL[n].toString(16).padStart(6, "0")}`, [{ text: n, size: 140, y: 134 }]), roughness: 0.45 }), std(0xffffff)]); m.rotation.z = Math.PI / 2; m.rotation.order = "ZXY"; m.castShadow = true; return m; };
export const floorMat = (c: string) => std(c, 0.7);
export { box, cyl, lathe, tube };
