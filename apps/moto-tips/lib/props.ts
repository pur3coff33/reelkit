// Props shared by the motorcycle shorts, modelled here. Metres. (More, from the gasoline short: ../../moto-gas/props.)
import {
  type BufferAttribute, BufferGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, Float32BufferAttribute, Group, IcosahedronGeometry, InstancedMesh, Matrix4, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, type Object3D,
  PlaneGeometry, Quaternion, Raycaster, Shape, SphereGeometry, TorusGeometry, Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { box, cyl, glass, lathe, tube } from "../../moto-gas/props";
import { canvasTex, clamp, gritTex, mix, print, ramp, rnd, shade, std, type V3 } from "../../moto-gas/util";

export { box, cyl, glass, lathe, tube };
export const oilMat = (color = 0xe59a12, opacity = 0.93) => new MeshPhysicalMaterial({ color, roughness: 0.07, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.4, transparent: opacity < 1, opacity, side: DoubleSide });

/** A litre of oil; the brand is made up. Stands on y = 0, 0.3 m tall, label to +z. */
export class Bottle {
  root = new Group(); cap = new Group(); label: Mesh; static H = 0.3;
  constructor(grade: string, body: number, paper: string, ink: string, sub = "4T MOTOR OIL", brand = "KUYA LUBE") {
    const s = new Shape(); s.moveTo(-0.078, 0); s.lineTo(0.078, 0); s.quadraticCurveTo(0.088, 0, 0.088, 0.012); s.lineTo(0.088, 0.185); s.bezierCurveTo(0.088, 0.232, 0.034, 0.232, 0.026, 0.256); s.lineTo(-0.026, 0.256); s.bezierCurveTo(-0.034, 0.232, -0.088, 0.232, -0.088, 0.185); s.lineTo(-0.088, 0.012); s.quadraticCurveTo(-0.088, 0, -0.078, 0);
    const g = new ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.018, bevelSegments: 8, curveSegments: 24 }); g.translate(0, 0.01, -0.025); this.root.add(new Mesh(g, new MeshPhysicalMaterial({ color: body, roughness: 0.36, clearcoat: 0.5, clearcoatRoughness: 0.25 })));
    const dark = std(0x1a1b1e, 0.5); this.root.add(cyl(0.021, 0.021, 0.03, std(body, 0.45), 0, 0.272, 0)); this.cap.add(cyl(0.0265, 0.0265, 0.032, dark, 0, 0.287, 0, 48)); for (let i = 0; i < 28; i++) { const a = (i / 28) * 6.283; this.cap.add(box(0.0022, 0.028, 0.0022, dark, Math.cos(a) * 0.027, 0.287, Math.sin(a) * 0.027)); } this.root.add(this.cap);
    this.label = new Mesh(new PlaneGeometry(0.168, 0.165), new MeshStandardMaterial({ roughness: 0.5, map: print(1024, 1006, paper, [{ text: brand, size: 118, y: 150, color: "#fff" }, { text: grade, size: 330, y: 500, color: ink }, { text: sub, size: 92, y: 830, color: ink }], (c) => { c.fillStyle = "#c4161c"; c.fillRect(0, 50, 1024, 200); c.fillStyle = ink; c.fillRect(70, 700, 884, 14); }) })); this.label.position.set(0, 0.1, 0.0436); this.root.add(this.label); shade(this.root);
  }
}
export const oil10 = () => new Bottle("10W-40", 0x24262b, "#f7c51e", "#16171a");
export const oil20 = () => new Bottle("20W-40", 0x1b57ad, "#f4f1e8", "#123a78");

/** A flat sign with thickness; text centred. */
export function board(lines: string[], w: number, h: number, bg: string, ink = "#fff", size = 0.62, rim?: string) {
  const g = new Group(), W = 1024, H = Math.round((W * h) / w), n = lines.length, face = new Mesh(new PlaneGeometry(w, h), new MeshStandardMaterial({ roughness: 0.55, map: print(W, H, bg, lines.map((text, i) => ({ text, size: (H / n) * size, y: (H / n) * (i + 0.53), color: ink })), rim ? (c) => { c.strokeStyle = rim; c.lineWidth = 26; c.strokeRect(20, 20, W - 40, H - 40); } : undefined) }));
  face.position.z = 0.0132 + 0.006 * Math.max(0, w - 0.45); g.add(box(w, h, 0.026, std(bg, 0.55), 0, 0, 0, 0.008), face); return shade(g);
}

/** A wall thermometer a metre tall, −30 to 40 °C. */
export class Thermo {
  root = new Group(); private col: Mesh; static y = (c: number) => 0.2 + ((c + 30) / 70) * 0.74;
  constructor(place = "") {
    const T = 1024, H = 4096, Y = (c: number) => H - (Thermo.y(c) / 1.06) * H, red = new MeshStandardMaterial({ color: 0xd81f1c, roughness: 0.25, emissive: 0xd81f1c, emissiveIntensity: 0.18 });
    const tex = print(T, H, "#fbf7ea", [{ text: "°C", size: 170, y: 170, color: "#22242a" }, { text: place, size: 150, y: H - 190, color: "#22242a" }], (c) => { c.strokeStyle = "#22242a"; c.lineWidth = 26; c.strokeRect(30, 30, T - 60, H - 60); c.textAlign = "right"; c.textBaseline = "middle"; for (let d = -30; d <= 40; d += 2) { const big = d % 10 === 0, l = big ? 150 : 80; c.fillStyle = d < 0 ? "#1f62b8" : "#22242a"; c.fillRect(T * 0.5 + 90, Y(d) - (big ? 9 : 5), l, big ? 18 : 10); if (big) { c.font = '900 150px "Arial Black", Arial'; c.fillText(d < 0 ? `−${-d}` : `${d}`, T * 0.5 - 90, Y(d)); } } });
    const face = new Mesh(new PlaneGeometry(0.265, 1.06), new MeshStandardMaterial({ map: tex, roughness: 0.6 })); face.position.set(0, 0.53, 0.0162);
    const gl = cyl(0.0125, 0.0125, 0.8, glass({ opacity: 0.35 }), 0, 0.56, 0.026); this.col = cyl(0.0085, 0.0085, 1, red, 0, 0, 0.026); const bulb = new Mesh(new SphereGeometry(0.03, 32, 24), red); bulb.position.set(0, 0.145, 0.026);
    this.root.add(box(0.275, 1.07, 0.03, std(0xb8783c, 0.6), 0, 0.53, 0, 0.012), face, this.col, bulb, gl); shade(this.root); gl.castShadow = false; this.set(28);
  }
  set(c: number) { const y0 = 0.145, h = Thermo.y(c) - y0; this.col.scale.y = h; this.col.position.y = y0 + h / 2; }
}

/** Clear ice round whatever is put in `root`. Stands on y = 0. */
export class Ice {
  root = new Group();
  constructor(w: number, h: number, d: number, seed = 1, what?: Object3D, solid = 0.32) {
    const m = new MeshPhysicalMaterial({ color: 0x9fd6f5, transparent: true, opacity: solid, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.12, bumpMap: gritTex(), bumpScale: 1.2, envMapIntensity: 1.6, depthWrite: false }), b = new Mesh(new RoundedBoxGeometry(w, h, d, 6, Math.min(w, h, d) * 0.1), m); b.position.y = h / 2; b.renderOrder = 9; b.castShadow = true;
    if (what) this.root.add(what); this.root.add(b);
    const q = rnd(seed), n = 90, bub = new InstancedMesh(new SphereGeometry(1, 8, 6), new MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.65, roughness: 0.2 }), n), M = new Matrix4(); for (let i = 0; i < n; i++) { const s = 0.0015 + 0.004 * q() ** 2; M.makeScale(s, s * 1.8, s); M.setPosition((q() - 0.5) * w * 0.9, h * (0.05 + 0.9 * q()), (q() - 0.5) * d * 0.9); bub.setMatrixAt(i, M); } bub.renderOrder = 8; this.root.add(bub);
    // Two cracks: thin white sheets inside.
    for (let k = 0; k < 2; k++) { const p = new PlaneGeometry(w * 0.55, h * 0.6, 10, 10), a = p.attributes.position as BufferAttribute; for (let i = 0; i < a.count; i++) a.setZ(i, 0.02 * Math.sin(a.getX(i) * 40 + k) * Math.cos(a.getY(i) * 30)); p.computeVertexNormals(); const c = new Mesh(p, new MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.16, roughness: 0.3, side: DoubleSide, depthWrite: false })); c.position.set((q() - 0.5) * w * 0.3, h * (0.35 + 0.3 * q()), -d * 0.2 + k * d * 0.2); c.rotation.set(0.3, 0.7 - k * 1.5, 0.5 * k); c.renderOrder = 8; this.root.add(c); }
  }
}

/** Falling snow filling a box w × h × d round `at`. */
export class Snow {
  root: InstancedMesh; private q: number[][] = [];
  constructor(private n: number, private w: number, private h: number, private d: number, size = 0.011) { this.root = new InstancedMesh(new IcosahedronGeometry(size, 1), new MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, emissive: 0xdfeaff, emissiveIntensity: 0.35 }), n); this.root.frustumCulled = false; const r = rnd(77); for (let i = 0; i < n; i++) this.q.push([r(), r(), r(), 0.5 + r(), r() * 6.28]); }
  set(t: number, at: V3, wind = 0.25, speed = 0.75) { const M = new Matrix4(), f = (x: number) => x - Math.floor(x); this.q.forEach(([a, b, c, s, p], i) => { const x = f(a + (wind * t * s) / this.w + (0.05 * Math.sin(t * 1.7 + p)) / this.w), y = f(b - (speed * t * (0.7 + 0.5 * s)) / this.h), z = f(c + (0.06 * Math.cos(t * 1.3 + p)) / this.d); M.makeScale(s, s, s); M.setPosition(at[0] + (x - 0.5) * this.w, at[1] + y * this.h, at[2] + (z - 0.5) * this.d); this.root.setMatrixAt(i, M); }); this.root.instanceMatrix.needsUpdate = true; }
}
/** Snow lying on top of `what` (as it stands now, in world space): soft lumps wherever a ray from above lands on a flattish top. */
export class SnowCover {
  root: InstancedMesh; private bits: { p: Vector3; s: number; o: number }[] = [];
  constructor(what: Object3D, x: [number, number], z: [number, number], step: number, skip: (p: Vector3) => boolean = () => false, seed = 5) {
    what.updateWorldMatrix(true, true); const ray = new Raycaster(), r = rnd(seed), down = new Vector3(0, -1, 0);
    for (let a = x[0]; a <= x[1]; a += step) for (let b = z[0]; b <= z[1]; b += step) { ray.set(new Vector3(a + (r() - 0.5) * step, 2.5, b + (r() - 0.5) * step), down); const h = ray.intersectObject(what, true)[0]; if (!h?.face) continue; const n = h.face.normal.clone().transformDirection(h.object.matrixWorld); if (Math.abs(n.y) < 0.6 || h.point.y < 0.3 || skip(h.point)) continue; this.bits.push({ p: h.point.clone(), s: step * (0.85 + 0.5 * r()), o: r() * 0.5 }); }
    this.root = new InstancedMesh(new IcosahedronGeometry(1, 2), snowMat(), Math.max(1, this.bits.length)); this.root.castShadow = this.root.receiveShadow = true; this.root.frustumCulled = false;
  }
  set(k: number) { const M = new Matrix4(); this.bits.forEach((b, i) => { const s = b.s * ramp(k, b.o, b.o + 0.5); M.makeScale(s, s * 0.62, s); M.setPosition(b.p.x, b.p.y, b.p.z); this.root.setMatrixAt(i, M); }); this.root.instanceMatrix.needsUpdate = true; }
}
export const snowMat = () => new MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, bumpMap: gritTex(), bumpScale: 0.8, emissive: 0xbcd4f5, emissiveIntensity: 0.12 });
/** A drift: a cap of lumps over the top of a ball of radius r (helmets, shoulders, mirrors). */
export function snowCap(r: number, reach: number, n: number, seed = 3) {
  const q = rnd(seed), g = new InstancedMesh(new IcosahedronGeometry(1, 2), snowMat(), n), M = new Matrix4(); for (let i = 0; i < n; i++) { const a = q() * 6.283, b = reach * Math.sqrt(q()), s = r * (0.3 + 0.12 * q()) * (1 - 0.35 * (b / reach)); M.makeScale(s, s * 0.8, s); M.setPosition(Math.cos(a) * Math.sin(b) * r, Math.cos(b) * r, Math.sin(a) * Math.sin(b) * r); g.setMatrixAt(i, M); } g.castShadow = true; g.frustumCulled = false; return g;
}

/** A light bulb screwed on where a cap would go; y = 0 is the seat. */
export class Bulb {
  root = new Group(); private gl: Group = new Group(); private hot: MeshStandardMaterial; private shell: MeshPhysicalMaterial; private bits: InstancedMesh; private q: number[][] = [];
  constructor() {
    const brass = std(0xd0a84a, 0.28, 0.95), dark = std(0x1b1c1f, 0.6); this.root.add(cyl(0.0235, 0.022, 0.04, brass, 0, 0.02, 0)); for (let i = 0; i < 4; i++) { const t = new Mesh(new TorusGeometry(0.0235, 0.0022, 8, 40), brass); t.rotation.x = Math.PI / 2 + 0.06; t.position.y = 0.007 + i * 0.0085; this.root.add(t); } this.root.add(cyl(0.021, 0.0235, 0.008, dark, 0, 0.043, 0));
    this.shell = new MeshPhysicalMaterial({ color: 0xfff6e0, transparent: true, opacity: 0.25, roughness: 0.03, clearcoat: 1, envMapIntensity: 1.8, side: DoubleSide, depthWrite: false, emissive: 0xffc35a, emissiveIntensity: 0 }); this.hot = new MeshStandardMaterial({ color: 0x3a3a3a, emissive: 0xffc24a, emissiveIntensity: 0 });
    const g = lathe([[0.02, 0.046], [0.023, 0.06], [0.036, 0.08], [0.05, 0.105], [0.0535, 0.125], [0.05, 0.146], [0.039, 0.163], [0.022, 0.1745], [0, 0.178]], this.shell); g.renderOrder = 9; const wire: V3[] = []; for (let i = 0; i <= 24; i++) wire.push([-0.018 + i * 0.0015, 0.112 + 0.005 * Math.sin(i * 1.3), 0.004 * Math.cos(i * 1.3)]);
    this.gl.add(g, tube([[-0.006, 0.046, 0], [-0.009, 0.08, 0], [-0.018, 0.112, 0]], 0.0009, std(0x888888, 0.3, 0.9)), tube([[0.006, 0.046, 0], [0.009, 0.08, 0], [0.018, 0.112, 0]], 0.0009, std(0x888888, 0.3, 0.9)), tube(wire, 0.0013, this.hot, 160)); this.root.add(this.gl);
    const tri = new BufferGeometry(); tri.setAttribute("position", new Float32BufferAttribute([0, 0.011, 0, -0.008, -0.006, 0.002, 0.009, -0.005, 0], 3)); tri.computeVertexNormals(); const r = rnd(31); this.bits = new InstancedMesh(tri, new MeshPhysicalMaterial({ color: 0xe8f3f6, transparent: true, opacity: 0.75, roughness: 0.05, side: DoubleSide, envMapIntensity: 2.4 }), 90); this.bits.frustumCulled = false; for (let i = 0; i < 90; i++) this.q.push([r() * 6.283, r(), r(), 0.5 + r(), r() * 9]); this.root.add(this.bits);
  }
  /** glow 0..1+; `since`: seconds since it burst (negative: whole). `floor`: where the shards stop, below the seat. */
  set(glow: number, since: number, floor: number) {
    this.gl.visible = since < 0; this.hot.emissiveIntensity = 5 * glow; this.shell.emissiveIntensity = 0.9 * glow; this.shell.opacity = 0.25 + 0.5 * clamp(glow); this.bits.visible = since >= 0; if (since < 0) return;
    const M = new Matrix4(), Q = new Quaternion(), ax = new Vector3(); this.q.forEach(([a, u, v, s, w], i) => { const out = 0.35 + 0.9 * u, up = 0.2 + 1.5 * v, land = (up + Math.sqrt(up * up + 4 * 4.9 * (0.12 - floor))) / 9.8, T = Math.min(since, land); Q.setFromAxisAngle(ax.set(Math.sin(w), Math.cos(w * 2), Math.sin(w * 3)).normalize(), T * 14 * s); M.compose(new Vector3(Math.cos(a) * out * T, Math.max(floor + 0.002, 0.12 + up * T - 4.9 * T * T), Math.sin(a) * out * T), Q, new Vector3(s, s, s)); this.bits.setMatrixAt(i, M); }); this.bits.instanceMatrix.needsUpdate = true;
  }
}

/** Oil running down a board: local x across, y up the slope, z out of it. The head is thick and round, the tail thin. */
export class Flow {
  mesh: Mesh; private nu = 28; private nv = 90; private pos: BufferAttribute;
  constructor(m: MeshStandardMaterial = oilMat()) { const g = new PlaneGeometry(1, 1, this.nu, this.nv); this.pos = g.attributes.position as BufferAttribute; this.mesh = new Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.castShadow = this.mesh.receiveShadow = true; }
  /** From y0 down `len`, `w` half-width, `thick` height. */
  set(y0: number, len: number, w: number, thick: number, t: number) {
    const R = Math.min(w * 1.1, len * 0.6); this.mesh.visible = len > 0.004; let i = 0;
    for (let v = 0; v <= this.nv; v++) for (let u = 0; u <= this.nu; u++, i++) { const a = (u / this.nu) * 2 - 1, d = (v / this.nv) ** 0.8 * len, r = clamp((d - (len - R)) / R), nose = Math.sqrt(Math.max(0, 1 - r * r)), half = w * (0.62 + 0.38 * ramp(d, len - 3.2 * w, len - w)) * nose * (0.75 + 0.25 * ramp(d, 0, 0.03)) * (1 + 0.03 * Math.sin(d * 31 + t * 2)); this.pos.setXYZ(i, a * half + 0.004 * Math.sin(d * 17), y0 - d, thick * Math.sqrt(Math.max(0, 1 - a * a)) * (0.45 + 0.75 * ramp(d, len - 3 * w, len - 0.6 * w)) * Math.sqrt(nose) + 0.0005); }
    this.pos.needsUpdate = true; this.mesh.geometry.computeVertexNormals();
  }
}

/** A fried egg, and the shell it falls from. `cook` 0..1. */
export class Egg {
  root = new Group(); private white: Mesh; private yolk: Mesh; private halves: Mesh[] = []; private wm: MeshPhysicalMaterial;
  constructor() {
    this.wm = new MeshPhysicalMaterial({ color: 0xfffdf4, transparent: true, opacity: 0.95, roughness: 0.32, clearcoat: 0.6, side: DoubleSide }); const nr = 16, na = 72, p: number[] = [], id: number[] = [];
    for (let r = 0; r <= nr; r++) for (let a = 0; a < na; a++) { const u = r / nr, th = (a / na) * 6.283, e = 0.082 * (1 + 0.13 * Math.sin(th * 3 + 1) + 0.07 * Math.sin(th * 7) + 0.04 * Math.sin(th * 13 + 2)); p.push(Math.cos(th) * u * e, 0.0075 * (1 - u ** 5) + 0.0022 * Math.sin(th * 9 + u * 14) * u * (1 - u) * 2, Math.sin(th) * u * e); if (r < nr) { const A = r * na + a, B = r * na + ((a + 1) % na); id.push(A, B, A + na, B, B + na, A + na); } }
    const g = new BufferGeometry(); g.setAttribute("position", new Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals(); this.white = new Mesh(g, this.wm); this.yolk = new Mesh(new SphereGeometry(0.0255, 40, 28), new MeshPhysicalMaterial({ color: 0xffa514, roughness: 0.12, clearcoat: 1 })); this.root.add(this.white, this.yolk);
    for (const s of [0, 1]) { const h = new Mesh(new SphereGeometry(0.03, 32, 20, 0, 6.283, s ? Math.PI / 2 : 0, Math.PI / 2), new MeshStandardMaterial({ color: 0xe9c9a4, roughness: 0.7, side: DoubleSide })); h.scale.y = 1.25; this.halves.push(h); this.root.add(h); } for (const m of [this.white, this.yolk, ...this.halves]) m.castShadow = m.receiveShadow = true;
  }
  /** t: seconds since it cracks, `drop` metres above the pan. */
  set(t: number, drop: number, cook: number) {
    const fall = clamp(t / 0.28), y = t < 0 ? drop : drop * (1 - fall * fall), open = ramp(t, -0.02, 0.18), gone = ramp(t, 0.5, 0.95); this.halves.forEach((h, i) => { const s = i ? -1 : 1; h.position.set(s * 0.05 * open, drop + 0.03 * open + 0.5 * gone, 0); h.rotation.z = -s * 1.5 * open; });
    const land = ramp(t, 0.24, 0.5), wob = Math.exp(-Math.max(0, t - 0.28) * 5) * Math.sin((t - 0.28) * 30) * (t > 0.28 ? 1 : 0); this.yolk.visible = t > 0; this.yolk.position.y = y + mix(0, 0.012, land); this.yolk.scale.set(1 + 0.12 * land + 0.1 * wob, mix(1, 0.72, land) - 0.12 * wob, 1 + 0.12 * land + 0.1 * wob); this.white.visible = t > 0.2; const k = 0.25 + 0.75 * ramp(t, 0.22, 0.9); this.white.scale.set(k, 1, k); this.wm.opacity = mix(0.55, 0.97, cook);
  }
}
export { CylinderGeometry };
