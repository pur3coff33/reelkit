// What the hospital episode adds to the motorcycle films' props: the stretcher, the oil drip, the heart monitor, the
// blanket, Dr. Manok's clothes, and the things from the memories. Metres; the motorcycle's front is at -x, left at +z.
import { type BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, CylinderGeometry, DoubleSide, Float32BufferAttribute, Group, LatheGeometry, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, type Object3D, PlaneGeometry, SphereGeometry, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector2, Vector3 } from "three";
import { box, cyl, lathe, tube } from "../moto-muffler/props";
import { HEAD } from "../moto-muffler/rooster";
import { canvasTex, clamp, print, rnd, shade, std, type V3 } from "../moto-muffler/util";

export const DECK = 0.42;
const chrome = () => std(0xc9ced3, 0.22, 0.95), P = Math.PI;
const put = <T extends Object3D>(o: T, at: V3, rot: V3 = [0, 0, 0]) => { o.position.set(...at); o.rotation.set(...rot); return o; };

export class Stretcher {
  root = new Group(); private wheels: Object3D[] = [];
  constructor() {
    const g = this.root, st = chrome(), sheet = std(0xe8edf0, 0.92), dark = std(0x26282c, 0.7), blue = std(0x2f6f9c, 0.6);
    g.add(box(2.16, 0.085, 0.7, blue, 0, DECK - 0.05, 0, 0.03), box(2.18, 0.018, 0.715, sheet, 0, DECK - 0.004, 0, 0.008));
    for (const s of [1, -1]) {
      g.add(tube([[-1.1, DECK - 0.11, s * 0.34], [0, DECK - 0.11, s * 0.34], [1.1, DECK - 0.11, s * 0.34]], 0.016, st), tube([[-0.8, DECK - 0.11, s * 0.31], [0.75, 0.13, s * 0.31]], 0.014, st), tube([[0.8, DECK - 0.11, s * 0.31], [-0.75, 0.13, s * 0.31]], 0.014, st));
      g.add(tube([[-0.42, DECK - 0.1, s * 0.375], [-0.42, DECK + 0.17, s * 0.375], [-0.34, DECK + 0.21, s * 0.375], [0.55, DECK + 0.21, s * 0.375], [0.63, DECK + 0.17, s * 0.375], [0.63, DECK - 0.1, s * 0.375]], 0.012, st, 90)); for (let i = 0; i < 4; i++) g.add(cyl(0.007, 0.007, 0.28, st, -0.2 + i * 0.21, DECK + 0.06, s * 0.375, 10));
      for (const x of [-0.8, 0.8]) { const w = cyl(0.07, 0.07, 0.035, dark, x, 0.07, s * 0.31, 28); w.rotation.x = P / 2; const hub = cyl(0.03, 0.03, 0.04, st, 0, 0, 0, 6); w.add(hub); g.add(w, box(0.05, 0.09, 0.05, st, x, 0.14, s * 0.31, 0.008)); this.wheels.push(w); }
    }
    g.add(tube([[1.1, DECK - 0.11, 0.34], [1.24, DECK + 0.12, 0.3], [1.28, DECK + 0.2, 0], [1.24, DECK + 0.12, -0.3], [1.1, DECK - 0.11, -0.34]], 0.014, st));
    const pillow = new Mesh(new SphereGeometry(1, 40, 24), sheet); pillow.scale.set(0.26, 0.075, 0.29); pillow.position.set(-0.8, DECK + 0.045, 0); g.add(pillow); shade(g);
  }
  roll(d: number) { for (const w of this.wheels) w.rotation.set(P / 2, 0, 0), w.rotateY(d / 0.07); }
}

/** A pole with a bag of engine oil; the hose ends in the filler. `set(level, drop)`: 0..1 each. */
export class Drip {
  root = new Group(); bag = new Group(); private oil: Mesh; private bead: Mesh; readonly at: V3 = [0.3, 1.62, -0.42];
  constructor(filler: V3) {
    const st = chrome(), [x, y, z] = this.at, clear = new MeshPhysicalMaterial({ color: 0xdfeaf0, transparent: true, opacity: 0.32, roughness: 0.08, clearcoat: 1, depthWrite: false, side: DoubleSide }), amber = new MeshPhysicalMaterial({ color: 0xb8660a, roughness: 0.08, clearcoat: 1, emissive: 0x5a2600, emissiveIntensity: 0.5 });
    this.root.add(cyl(0.011, 0.011, 1.62, st, x, DECK + 0.72, z, 14), tube([[x, y + 0.24, z], [x - 0.06, y + 0.28, z], [x - 0.12, y + 0.25, z + 0.02], [x - 0.12, y + 0.2, z + 0.03]], 0.006, st, 30));
    this.bag.position.set(x - 0.12, y, z + 0.03); const shell = box(0.17, 0.3, 0.05, clear as never, 0, 0.03, 0, 0.024); shell.renderOrder = 5; this.oil = box(0.155, 0.28, 0.036, amber as never, 0, 0, 0, 0.016);
    const label = new Mesh(new PlaneGeometry(0.115, 0.13), new MeshStandardMaterial({ roughness: 0.6, map: print(460, 520, "#f6f4ec", [{ text: "LANGIS", size: 104, y: 92, color: "#b3261e" }, { text: "10W-40", size: 96, y: 212, color: "#1c1d20" }, { text: "PARA SA MOTOR", size: 44, y: 318, color: "#1c1d20" }, { text: "regular na palit sana", size: 36, y: 420, color: "#1c1d20", font: "italic 700 38px Arial" }], (g) => { g.strokeStyle = "#1c1d20"; g.lineWidth = 4; g.strokeRect(14, 14, 432, 492); g.fillStyle = "#1c1d20"; g.fillRect(40, 362, 380, 3); }) })); label.position.set(0, 0.05, 0.0275); label.renderOrder = 6;
    const chamber = cyl(0.016, 0.014, 0.075, clear as never, 0, -0.19, 0, 24); chamber.renderOrder = 7; this.bead = new Mesh(new SphereGeometry(0.0062, 18, 14), amber); this.bag.add(shell, this.oil, label, chamber, cyl(0.007, 0.007, 0.045, std(0xf2f2ee, 0.4), 0, -0.14, 0, 12), box(0.026, 0.035, 0.02, std(0x2f7fd0, 0.5), 0, -0.34, 0, 0.004), this.bead);
    const hose = tube([[x - 0.12, y - 0.23, z + 0.03], [x - 0.12, y - 0.42, z + 0.03], [x - 0.02, y - 0.75, z + 0.06], [filler[0] + 0.08, filler[1] + 0.12, filler[2] - 0.05], filler], 0.0055, new MeshPhysicalMaterial({ color: 0xc98a3a, transparent: true, opacity: 0.75, roughness: 0.15 }) as never, 90);
    shade(this.root); this.root.add(this.bag, hose);
  }
  set(level: number, drop: number, sway = 0) { const h = Math.max(0.02, level); this.oil.scale.y = h; this.oil.position.y = -0.125 + 0.14 * h; this.bag.rotation.set(sway * 0.5, 0, sway); this.bead.visible = drop >= 0; const d = clamp(drop), grow = clamp(d / 0.6), fall = clamp((d - 0.6) / 0.4); this.bead.scale.set(grow * (1 - 0.2 * fall), grow * (1 + 0.5 * fall), grow); this.bead.position.set(0, -0.163 - 0.055 * fall * fall, 0); }
}

/** A flowery blanket over the seat. */
export function makeKumot(top: (x: number) => number, x0: number, x1: number, hang = 0.5) {
  const nx = 90, nv = 70, g = new PlaneGeometry(1, 1, nx, nv), p = g.attributes.position as BufferAttribute, W = 0.15;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) + 0.5, v = p.getY(i) * 2, s = Math.abs(v) * (W + hang), x = x0 + (x1 - x0) * u, over = Math.max(0, s - W), k = clamp(over / hang), sg = Math.sign(v) || 1, fold = Math.sin(x * 24 + sg * 1.3) * 0.028 + Math.sin(x * 11 + 2) * 0.022;
    const round = clamp(s / W); p.setXYZ(i, x + 0.03 * k * Math.sin(x * 9), top(x) - 0.03 * round ** 3 - over * 0.97 + 0.008 * Math.sin(x * 31 + v * 5) + 0.02 * k * Math.sin(x * 13), sg * (Math.min(s, W) + 0.035 * clamp(over / 0.1) + 0.05 * k + fold * k));
  }
  g.computeVertexNormals();
  const map = canvasTex(1024, 1024, (c) => {
    const q = rnd(8); c.fillStyle = "#e9a2b4"; c.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? "rgba(255,255,255,.2)" : "rgba(176,60,96,.13)"; c.fillRect(i * 64, 0, 40, 1024); }
    for (let i = 0; i < 30; i++) { const x = ((i % 5) + 0.5 * (Math.floor(i / 5) % 2)) * 205 + 60 + q() * 30, y = Math.floor(i / 5) * 171 + 80 + q() * 20, r = 44 + q() * 16; for (let l = 0; l < 4; l++) { const a = q() * 6.3; c.fillStyle = l % 2 ? "#4f7d4a" : "#7fa663"; c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.ellipse(r * 1.25, 0, r * 0.62, r * 0.25, 0, 0, 7); c.fill(); c.restore(); } for (let l = 0; l < 6; l++) { const a = (l / 6) * 6.3; c.fillStyle = l % 2 ? "#c8344f" : "#d94f68"; c.beginPath(); c.arc(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, r * 0.52, 0, 7); c.fill(); } c.fillStyle = "#a81f3c"; c.beginPath(); c.arc(x, y, r * 0.42, 0, 7); c.fill(); c.strokeStyle = "rgba(255,190,200,.7)"; c.lineWidth = 4; c.beginPath(); c.arc(x, y, r * 0.24, 0.4, 5); c.stroke(); }
  }, true);
  return shade(new Group().add(new Mesh(g, new MeshStandardMaterial({ map, roughness: 0.95, side: DoubleSide }))));
}

/** The heart monitor on its stand. Its screen is drawn for each moment. */
export class Monitor {
  root = new Group(); private c = document.createElement("canvas"); private tex: CanvasTexture;
  constructor() {
    this.c.width = 640; this.c.height = 480; this.tex = new CanvasTexture(this.c); this.tex.colorSpace = SRGBColorSpace;
    const st = chrome(), body = std(0xdcdfda, 0.5), dark = std(0x24272b, 0.6), g = this.root; g.add(cyl(0.016, 0.016, 1.0, st, 0, 0.55, -0.06, 14), box(0.5, 0.39, 0.13, body, 0, 1.2, 0, 0.022), box(0.45, 0.345, 0.01, dark, 0, 1.205, 0.064, 0.004), box(0.3, 0.02, 0.24, body, 0, 0.72, -0.04, 0.008));
    for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283, leg = tube([[0, 0.09, -0.06], [0.24 * Math.cos(a), 0.06, -0.06 + 0.24 * Math.sin(a)]], 0.013, dark, 6), w = new Mesh(new SphereGeometry(0.028, 16, 12), dark); w.position.set(0.24 * Math.cos(a), 0.028, -0.06 + 0.24 * Math.sin(a)); g.add(leg, w); } shade(g);
    const s = new Mesh(new PlaneGeometry(0.43, 0.3225), new MeshBasicMaterial({ map: this.tex, toneMapped: false })); s.position.set(0, 1.205, 0.0705); g.add(s);
  }
  /** `dead` seconds since the heart stopped (negative: still going). */
  draw(t: number, dead: number, pulse = 38, oil = 0) {
    const c = this.c.getContext("2d")!, W = 640, beat = (u: number) => { const x = ((u % 1) + 1) % 1; return x < 0.1 ? 0.16 * Math.sin(x * 31.4) : x < 0.16 ? 0 : x < 0.18 ? -0.18 * ((x - 0.16) / 0.02) : x < 0.21 ? -0.18 + 1.18 * ((x - 0.18) / 0.03) : x < 0.25 ? 1 - 1.35 * ((x - 0.21) / 0.04) : x < 0.28 ? -0.35 + 0.35 * ((x - 0.25) / 0.03) : x > 0.38 && x < 0.55 ? 0.25 * Math.sin(((x - 0.38) / 0.17) * P) : 0; };
    c.fillStyle = "#04100c"; c.fillRect(0, 0, W, 480); c.strokeStyle = "rgba(60,140,110,.18)"; c.lineWidth = 1; for (let i = 0; i <= 16; i++) { c.beginPath(); c.moveTo(i * 40, 0); c.lineTo(i * 40, 480); c.stroke(); } for (let i = 0; i <= 12; i++) { c.beginPath(); c.moveTo(0, i * 40); c.lineTo(W, i * 40); c.stroke(); }
    const sweep = 2.4, head = ((t / sweep) % 1) * W, stop = t - dead, col = dead > 0 ? "#ff4b3e" : "#43ff9a"; c.lineWidth = 6; c.lineJoin = "round"; c.shadowColor = col; c.shadowBlur = 14; c.strokeStyle = col;
    for (const [a, b] of [[0, head], [head + 34, W]]) { c.beginPath(); for (let x = a; x <= b; x += 3) { const at = t - ((head - x + W) % W) / W * sweep, y = 190 - 118 * (at < stop ? beat(at / (pulse > 38 ? 0.55 : 0.92)) * (dead > 0 ? Math.max(0, 1 - dead / 0.3) : 1) : 0); x === a ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); }
    c.shadowBlur = 0; c.font = "900 92px 'Arial Black', Arial"; c.textAlign = "left"; c.fillStyle = col; c.fillText(dead > 0 ? "0" : String(pulse), 34, 430); c.font = "700 30px Arial"; c.fillText("PULSO", 36, 340); c.textAlign = "right"; c.fillStyle = oil >= 100 ? "#43ff9a" : "#ffc13a"; c.font = "900 92px 'Arial Black', Arial"; c.fillText(`${oil}%`, 606, 430); c.font = "700 30px Arial"; c.fillText("LANGIS", 604, 340);
    this.tex.needsUpdate = true;
  }
}

/** Rings along a path → one cloth surface, open underneath by `gap` radians each side. */
function cloth(rings: { at: [number, number]; n: [number, number]; ry: number; rz: number }[], gap: number, mat: MeshStandardMaterial, cz: number) {
  const N = 44, R = rings.length, sub = 6, pos: number[] = [], idx: number[] = [], rows = (R - 1) * sub + 1, cur = (f: (r: (typeof rings)[number]) => number, u: number) => { const i = Math.min(R - 2, Math.floor(u)), k = u - i, a = f(rings[Math.max(0, i - 1)]), b = f(rings[i]), c = f(rings[i + 1]), d = f(rings[Math.min(R - 1, i + 2)]); return b + 0.5 * k * (c - a + k * (2 * a - 5 * b + 4 * c - d + k * (3 * (b - c) + d - a))); };
  for (let r = 0; r < rows; r++) { const u = Math.min(R - 1.0001, r / sub), nx = cur((q) => q.n[0], u), ny = cur((q) => q.n[1], u), l = Math.hypot(nx, ny), dx = ny / l, dy = -nx / l; for (let i = 0; i <= N; i++) { const a = gap + (i / N) * (2 * P - 2 * gap), wr = 1 + 0.018 * Math.sin(a * 9 + u * 2.6) + 0.014 * Math.sin(u * 7 + a * 3), ry = cur((q) => q.ry, u) * wr, rz = cur((q) => q.rz, u) * wr, c = -Math.cos(a) * ry; pos.push(cur((q) => q.at[0], u) + dx * c * Math.sign(-nx || 1) * (dy < 0 ? -1 : 1), cur((q) => q.at[1], u) + Math.abs(dy) * c, cz + Math.sin(a) * rz); } }
  for (let r = 0; r < rows - 1; r++) for (let i = 0; i < N; i++) { const a = r * (N + 1) + i; idx.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); }
  const g = new BufferGeometry(); g.setAttribute("position", new Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return new Mesh(g, mat);
}

/** Dr. Manok: white coat, stethoscope, head mirror, a mask that comes down, and the dipstick under his wing. */
export class Doctor {
  mask: Group; stick = new Group();
  constructor(tilt: Group) {
    const [x, y, z] = HEAD, white = std(0xf3f5f4, 0.86, 0, { side: DoubleSide }), off = new Group(); off.position.set(0.055, -0.205, -0.015);
    off.add(cloth([{ at: [-0.137, 0.372], n: [-0.35, 0.94], ry: 0.055, rz: 0.055 }, { at: [-0.118, 0.33], n: [-0.45, 0.9], ry: 0.076, rz: 0.077 }, { at: [-0.082, 0.284], n: [-0.7, 0.7], ry: 0.106, rz: 0.1 }, { at: [-0.03, 0.253], n: [-0.96, 0.28], ry: 0.106, rz: 0.106 }, { at: [0.03, 0.262], n: [-1, 0], ry: 0.108, rz: 0.1 }, { at: [0.085, 0.275], n: [-1, -0.12], ry: 0.112, rz: 0.094 }], 0.62, white, 0.013));
    const collar = lathe([[0.056, 0], [0.066, 0.018], [0.07, 0.016], [0.06, -0.008]], white, 40); collar.position.set(-0.139, 0.372, 0.013); collar.rotation.z = 0.34; off.add(collar);
    const tag = new Mesh(new PlaneGeometry(0.052, 0.02), new MeshStandardMaterial({ roughness: 0.5, map: print(416, 160, "#14539a", [{ text: "DR. MANOK", size: 62, y: 60 }, { text: "MOTOR-OLOGIST", size: 38, y: 118 }]) })); tag.position.set(-0.075, 0.305, 0.1145); tag.rotation.y = -0.18; off.add(tag);
    const pen = cyl(0.0022, 0.0022, 0.03, std(0x1f5fc0, 0.4), -0.03, 0.31, 0.12, 8); off.add(pen);
    const black = std(0x1c1e22, 0.45), st = chrome(); off.add(tube([[-0.1, 0.365, 0.07], [-0.13, 0.345, 0.078], [-0.176, 0.3, 0.06], [-0.193, 0.255, 0.025], [-0.176, 0.3, -0.035], [-0.13, 0.345, -0.05], [-0.1, 0.365, -0.045]], 0.0042, black, 90), tube([[-0.193, 0.255, 0.025], [-0.196, 0.225, 0.028], [-0.186, 0.19, 0.036]], 0.0038, black, 30)); const bell = cyl(0.015, 0.015, 0.009, st, -0.186, 0.178, 0.038, 30); bell.rotation.z = P / 2 - 0.3; off.add(bell); shade(off);
    const mirror = new Group(), band = new Mesh(new TorusGeometry(0.041, 0.0042, 10, 40), black), dish = new Mesh(new LatheGeometry([[0.003, 0.004], [0.014, 0.0015], [0.021, -0.003], [0.0225, -0.002], [0.0225, 0.001], [0.012, 0.006], [0.003, 0.007]].map(([r, h]) => new Vector2(r, h)), 40), std(0xf2f5f7, 0.06, 1, { side: DoubleSide })); band.rotation.x = P / 2; band.scale.set(1.05, 0.86, 1); dish.rotation.z = P / 2; dish.position.set(-0.045, 0.011, 0.014); mirror.add(band, dish); mirror.position.set(x + 0.006, y + 0.022, z); mirror.rotation.z = 0.1; shade(mirror);
    this.mask = new Group(); const blue = std(0x8cc4d8, 0.9, 0, { side: DoubleSide }), cup = new Mesh(new SphereGeometry(0.036, 28, 20, 0, P * 2, 0, P * 0.56), blue); cup.rotation.z = P / 2; cup.scale.set(0.95, 1.2, 0.92); this.mask.add(cup); for (let i = 0; i < 2; i++) { const pl = new Mesh(new TorusGeometry(0.0325 - i * 0.006, 0.0012, 6, 40), blue); pl.rotation.y = P / 2; pl.position.x = -0.016 - i * 0.012; this.mask.add(pl); } for (const s of [1, -1]) this.mask.add(tube([[-0.002, 0.012, s * 0.031], [0.035, 0.014, s * 0.037], [0.062, 0.004, s * 0.02]], 0.0013, std(0xf4f6f6, 0.8), 20)); shade(this.mask);
    const steel = std(0xc3c8cc, 0.25, 0.95); this.stick.add(box(0.006, 0.44, 0.0022, steel, 0, 0.22, 0)); const loop = new Mesh(new TorusGeometry(0.021, 0.0052, 12, 36), std(0xf2b90f, 0.4)); loop.position.y = -0.018; const gunk = lathe([[0, 0.448], [0.0062, 0.436], [0.0075, 0.4], [0.0066, 0.34], [0.004, 0.318], [0, 0.316]], std(0x0c0906, 0.14), 20); this.stick.add(loop, gunk); shade(this.stick);
    tilt.add(off, mirror, this.mask, this.stick); this.set(1, 0);
  }
  /** `off`: 0 mask on the beak, 1 under the chin. `stick`: 0 hidden, 1 held up. */
  set(off: number, stick: number) { const [x, y, z] = HEAD; this.mask.position.set(x - 0.034 + 0.022 * off, y - 0.012 - 0.072 * off + 0.0 * off, z); this.mask.rotation.z = 0.75 * off; this.stick.visible = stick > 0; this.stick.scale.setScalar(1.15); this.stick.position.set(-0.1, -0.02 + 0.08 * stick, 0.15); this.stick.rotation.set(0.14, 0.9, 0.9 - 0.75 * stick); }
}

/** The plastic chair of every Filipino waiting room and party. */
export function makeMonobloc(color = 0xf2f1ec) {
  const g = new Group(), m = std(color, 0.42), P0 = 0.43; g.add(box(0.44, 0.022, 0.42, m, 0, P0, 0, 0.01), box(0.42, 0.045, 0.014, m, 0, P0 - 0.03, 0.2, 0.006));
  for (const x of [-0.2, 0.2]) { const f = box(0.045, 0.45, 0.04, m, x * 1.06, P0 / 2, 0.2, 0.008), b = box(0.045, 0.45, 0.04, m, x * 1.06, P0 / 2, -0.21, 0.008), up = box(0.042, 0.47, 0.024, m, x, P0 + 0.22, -0.235, 0.008); f.rotation.set(-0.06, 0, Math.sign(x) * 0.05); b.rotation.set(0.09, 0, Math.sign(x) * 0.05); up.rotation.x = -0.17; g.add(f, b, up, tube([[x * 1.1, P0 + 0.01, 0.17], [x * 1.18, P0 + 0.2, 0.15], [x * 1.18, P0 + 0.22, -0.05], [x * 1.05, P0 + 0.23, -0.24]], 0.017, m, 30)); }
  g.add(box(0.44, 0.06, 0.024, m, 0, P0 + 0.45, -0.275, 0.01)); for (let i = -2; i <= 2; i++) { const s = box(0.04, 0.38, 0.012, m, i * 0.072, P0 + 0.24, -0.238, 0.005); s.rotation.x = -0.17; g.add(s); } return shade(g);
}

export function makePayong() {
  const g = new Group(), n = 8, cols = ["#d8362f", "#f4c21c", "#2c7fc4", "#3f9d4e"], pts: number[] = [], uv: number[] = [], R = 0.62, H = 0.2, rows = 10;
  const at = (a: number, k: number): V3 => { const seg = (a / (2 * P)) * n, f = seg - Math.floor(seg), dip = 1 - 0.055 * Math.sin(f * P) * k, r = R * Math.sin(k * 1.25) / Math.sin(1.25) * dip; return [r * Math.cos(a), H * (Math.cos(k * 1.25) - Math.cos(1.25)) / (1 - Math.cos(1.25)) + 0.018 * Math.sin(f * P) * k * k, r * Math.sin(a)]; };
  for (let i = 0; i < n * 8; i++) for (let j = 0; j < rows; j++) { const a = (i / (n * 8)) * 2 * P, b = ((i + 1) / (n * 8)) * 2 * P, c = Math.floor(i / 8) % 4, U = (c + 0.5) / 4; for (const [q, k] of [[a, j], [b, j + 1], [a, j + 1], [a, j], [b, j], [b, j + 1]] as const) { pts.push(...at(q, k / rows)); uv.push(U, 0.5); } }
  const geo = new BufferGeometry(); geo.setAttribute("position", new Float32BufferAttribute(pts, 3)); geo.setAttribute("uv", new Float32BufferAttribute(uv, 2)); geo.computeVertexNormals();
  g.add(new Mesh(geo, new MeshStandardMaterial({ map: canvasTex(4, 1, (c) => cols.forEach((k, i) => { c.fillStyle = k; c.fillRect(i, 0, 1, 1); }), true), roughness: 0.5, side: DoubleSide })), cyl(0.0065, 0.0065, 0.84, chrome(), 0, -0.2, 0, 12), cyl(0.005, 0.002, 0.05, chrome(), 0, 0.225, 0, 10), cyl(0.016, 0.016, 0.11, std(0x1b1c1f, 0.5), 0, -0.62, 0, 16)); return shade(g);
}

/** Fishballs on a stick, the tip at -x. */
export function makeFishball(n = 3) { const g = new Group(), s = cyl(0.0028, 0.0028, 0.26, std(0xd9b27a, 0.7), 0.05, 0, 0, 8); s.rotation.z = P / 2; g.add(s); for (let i = 0; i < n; i++) { const b = new Mesh(new SphereGeometry(0.021, 26, 18), new MeshPhysicalMaterial({ color: [0xd99a4a, 0xcf8b3c, 0xe0a658][i % 3], roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.25 })), k = new Mesh(new SphereGeometry(0.0217, 26, 12, 0, 2 * P, 0, 1.15), new MeshPhysicalMaterial({ color: 0x8a2f12, roughness: 0.12, clearcoat: 1 })); b.scale.set(0.8, 1, 1); k.scale.copy(b.scale); b.position.x = k.position.x = -0.065 + i * 0.036; g.add(b, k); } return shade(g); }

/** The fishball cart: a glass case, a wok of oil, a bulb, an umbrella. */
export function makeKariton() {
  const g = new Group(), blue = std(0x2a72b5, 0.6), wood = std(0x9a6b3e, 0.8), steel = std(0xb5babd, 0.35, 0.8); g.add(box(1.5, 0.62, 0.72, blue, 0, 0.62, 0, 0.02), box(1.62, 0.05, 0.84, wood, 0, 0.95, 0, 0.01)); for (const x of [-0.55, 0.55]) { const w = new Mesh(new TorusGeometry(0.27, 0.03, 12, 40), std(0x1d1e20, 0.8)); w.position.set(x, 0.3, 0.4); g.add(w); for (let i = 0; i < 6; i++) { const s = box(0.5, 0.012, 0.012, steel, x, 0.3, 0.4); s.rotation.z = (i * P) / 6; g.add(s); } }
  const sign = new Mesh(new PlaneGeometry(1.36, 0.34), new MeshStandardMaterial({ roughness: 0.6, map: print(1088, 272, "#f6cf2a", [{ text: "FISHBALL", size: 132, y: 98, color: "#c3241c" }, { text: "KIKIAM · KWEK-KWEK · SAMALAMIG", size: 50, y: 212, color: "#143f77" }]) })); sign.position.set(0, 0.7, 0.366); g.add(sign);
  const wok = lathe([[0.02, 0], [0.16, 0.03], [0.25, 0.1], [0.27, 0.11], [0.26, 0.12]], std(0x2a2b2d, 0.4, 0.6, { side: DoubleSide }), 40); wok.position.set(-0.4, 0.98, 0.05); const oil = cyl(0.235, 0.235, 0.004, std(0xc98a1e, 0.1), -0.4, 1.07, 0.05); g.add(wok, oil); const q = rnd(4); for (let i = 0; i < 22; i++) { const b = new Mesh(new SphereGeometry(0.021, 12, 8), std(0xe2ab5c, 0.5)), a = q() * 6.3, r = 0.2 * Math.sqrt(q()); b.position.set(-0.4 + r * Math.cos(a), 1.077, 0.05 + r * Math.sin(a)); g.add(b); }
  for (let i = 0; i < 4; i++) g.add(cyl(0.055, 0.048, 0.17, std([0x7a2410, 0xe8d9a8, 0xb5381a, 0xd98f1f][i], 0.2), 0.12 + i * 0.16, 1.06, 0.12, 24)); g.add(cyl(0.018, 0.018, 1.5, steel, 0.1, 1.7, -0.25, 12)); const u = lathe([[0.02, 0.34], [0.5, 0.2], [1.02, 0], [1.03, -0.1]], std(0xe04a2a, 0.75, 0, { side: DoubleSide }), 10); u.position.set(0.1, 2.2, -0.1); g.add(u);
  const bulb = new Mesh(new SphereGeometry(0.045, 16, 12), new MeshBasicMaterial({ color: 0xffe9b8, toneMapped: false })); bulb.position.set(-0.35, 1.75, 0.1); g.add(bulb); return shade(g);
}

/** The rooster's phone, charging. */
export function makePhone() { const g = new Group(), s = new Mesh(new PlaneGeometry(0.128, 0.262), new MeshBasicMaterial({ toneMapped: false, map: print(512, 1048, "#0b1016", [{ text: "3%", size: 210, y: 330, color: "#ffffff" }, { text: "Nagcha-charge…", size: 58, y: 690, color: "#69e08a" }], (c) => { c.strokeStyle = "#fff"; c.lineWidth = 12; c.strokeRect(136, 470, 220, 110); c.fillStyle = "#fff"; c.fillRect(362, 502, 16, 46); c.fillStyle = "#ff4b3e"; c.fillRect(150, 484, 24, 82); }) })); s.position.z = 0.0085; g.add(box(0.14, 0.28, 0.016, std(0x1a1c20, 0.3, 0.4), 0, 0, 0, 0.007), s); return shade(g); }
export function makePlug() { const g = new Group(), w = std(0xf1f1ec, 0.45); g.add(box(0.05, 0.05, 0.045, w, 0, 0, 0.03, 0.01), box(0.004, 0.022, 0.03, std(0xd0a94a, 0.3, 0.9), -0.01, 0, -0.005), box(0.004, 0.022, 0.03, std(0xd0a94a, 0.3, 0.9), 0.01, 0, -0.005)); return shade(g); }

const oilMat = (color: number, glow = 0) => new MeshPhysicalMaterial({ color, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.05, emissive: color, emissiveIntensity: glow });
export const OLD_OIL = 0x120b06, NEW_OIL = 0xd98a12;
/** The basin of every Filipino bathroom. `fill` 0..1 raises the black oil in it. */
export function makePalanggana() {
  const g = new Group(), m = std(0x1f6fd0, 0.32, 0, { side: DoubleSide }); g.add(lathe([[0, 0.004], [0.13, 0.004], [0.142, 0.01], [0.2, 0.098], [0.228, 0.104], [0.232, 0.098], [0.206, 0.09], [0.15, 0.002], [0, 0]], m, 72)); for (let i = 0; i < 3; i++) { const r = new Mesh(new TorusGeometry(0.158 + i * 0.016, 0.0022, 8, 72), m); r.rotation.x = P / 2; r.position.y = 0.034 + i * 0.024; g.add(r); }
  const oil = new Mesh(new CylinderGeometry(1, 1, 0.004, 60), oilMat(OLD_OIL)); g.add(oil); shade(g); return { root: g, fill: (k: number) => { oil.visible = k > 0.01; const y = 0.012 + 0.045 * k, r = 0.146 + (y - 0.01) * 0.62; oil.position.y = y; oil.scale.set(r, 1, r); } };
}
/** A bottle of new oil, its cap off; the neck points up. */
export function makeBottle() {
  const g = new Group(), y = std(0xf2b705, 0.3); g.add(box(0.12, 0.2, 0.066, y, 0, 0.1, 0, 0.02), lathe([[0.03, 0.195], [0.027, 0.215], [0.0165, 0.228], [0.0165, 0.25], [0.0135, 0.25], [0.0135, 0.23]], y, 32)); const label = new Mesh(new PlaneGeometry(0.1, 0.125), new MeshStandardMaterial({ roughness: 0.5, map: print(480, 600, "#f7f5ee", [{ text: "LANGIS", size: 112, y: 120, color: "#b3261e" }, { text: "BAGO", size: 150, y: 300, color: "#1c1d20" }, { text: "PARA SA MOTOR", size: 46, y: 470, color: "#1c1d20" }]) })); label.position.set(0, 0.095, 0.0335); const back = label.clone(); back.rotation.y = P; back.position.z = -0.0335; g.add(label, back); return shade(g);
}
/** Oil falling from `a` to `b`: thin, a little unsteady. `from`/`to` 0..1 is the part of the fall it fills. */
export class Stream {
  root = new Group(); private m: Mesh;
  constructor(color: number, private r = 0.008) { this.m = new Mesh(new BufferGeometry(), oilMat(color, color === NEW_OIL ? 0.35 : 0)); this.m.castShadow = true; this.root.add(this.m); }
  set(a: V3, b: V3, from: number, to: number, t: number, out = 0) {
    this.root.visible = to > from + 0.02; if (!this.root.visible) return; const at = (u: number) => new Vector3(a[0] + (b[0] - a[0]) * (out ? Math.sqrt(u) * out + u * (1 - out) : u) + 0.0022 * u * Math.sin(t * 21 - u * 9), a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u + 0.0022 * u * Math.sin(t * 17 - u * 7));
    this.m.geometry.dispose(); const g = new TubeGeometry(new CatmullRomCurve3([0, 0.2, 0.4, 0.6, 0.8, 1].map((k) => at(from + (to - from) * k))), 40, this.r, 12), p = g.attributes.position; for (let i = 0; i <= 40; i++) { const u = from + (to - from) * (i / 40), c = at(u), k = 1.25 - 0.55 * u + 0.1 * Math.sin(t * 26 - i * 0.7); for (let j = 0; j <= 12; j++) { const q = i * 13 + j; p.setXYZ(q, c.x + (p.getX(q) - c.x) * k, p.getY(q), c.z + (p.getZ(q) - c.z) * k); } } this.m.geometry = g;
  }
}
export const makeRag = () => { const g = new Group(), p = new PlaneGeometry(0.2, 0.16, 14, 12), a = p.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, 0.012 * Math.sin(a.getX(i) * 50) + 0.01 * Math.sin(a.getY(i) * 60 + 1)); p.computeVertexNormals(); const m = new Mesh(p, std(0xf2d13a, 1, 0, { side: DoubleSide })); g.add(m); return shade(g); };
/** A pail of suds and its dipper. */
export function makeTimba() { const g = new Group(), m = std(0xd8322e, 0.35, 0, { side: DoubleSide }); g.add(lathe([[0, 0], [0.11, 0], [0.145, 0.25], [0.152, 0.25], [0.15, 0.262], [0.139, 0.25], [0.105, 0.008], [0, 0.008]], m, 48), tube([[-0.146, 0.24, 0], [-0.11, 0.35, 0.06], [0, 0.39, 0.09], [0.11, 0.35, 0.06], [0.146, 0.24, 0]], 0.004, chrome(), 40)); const q = rnd(3), w = std(0xffffff, 0.35); for (let i = 0; i < 40; i++) { const a = q() * 6.3, r = 0.125 * Math.sqrt(q()), b = new Mesh(new SphereGeometry(0.018 + q() * 0.028, 14, 10), w); b.position.set(r * Math.cos(a), 0.245 + q() * 0.035, r * Math.sin(a)); g.add(b); } return shade(g); }
export { CatmullRomCurve3, CylinderGeometry, put, TubeGeometry, Vector3 };
