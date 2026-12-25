// Props for the chain film: a roller chain that can lie along any path and be dirty or clean, its rubber rings, a mileage counter,
// a manual, spray cans, brushes, briefs on a line. Metres; things stand on y = 0 and face +z, as in ../../lib/props.
import {
  type BufferAttribute, type BufferGeometry, Color, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, Quaternion, Shape, SphereGeometry, TorusGeometry, Vector3,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { clamp, gritTex, mix, print, rnd, shade, std, type V3 } from "../../../moto-gas/util";
import { board, box, cyl, lathe, tube } from "../../lib/props";
import { ball, chrome, ringOf } from "../../lib/props2";

const HALF = Math.PI / 2, RUST = new Color(0x7a3f1b), GRIME = new Color(0x2a1a10);
/** A road through points: `at(s)` metres along it (past the ends it runs straight on). */
export function daan(p: V3[]) { const v = p.map((q) => new Vector3(...q)), l = [0]; for (let i = 1; i < v.length; i++) l.push(l[i - 1] + v[i].distanceTo(v[i - 1])); const total = l[l.length - 1]; return { total, at: (s: number) => { let i = 1; while (i < v.length - 1 && l[i] < s) i++; return v[i - 1].clone().lerp(v[i], (s - l[i - 1]) / (l[i] - l[i - 1])); } }; }
/** A hanging line from a to b that droops `sag` in the middle. */
export const lundo = (a: V3, b: V3, sag: number, n = 40): V3[] => Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [mix(a[0], b[0], u), mix(a[1], b[1], u) - 4 * sag * u * (1 - u), mix(a[2], b[2], u)] as V3; });

/** A roller chain of `n` links, pitch `p`. `lay` puts it on a path, run on by `u` metres; `dirt(s)` 0 clean … 1 rust and mud. `gold` for the neck. */
export class Tanikala {
  root = new Group(); private inn: InstancedMesh; private out: InstancedMesh; private mud: InstancedMesh; private clean: Color; private q: number[] = [];
  constructor(public n: number, public p: number, o: { gold?: boolean; rings?: boolean } = {}) {
    const fig = () => { const s = new Shape(), R = 0.45; s.absarc(-0.5, 0, R, HALF * 0.86, Math.PI * 1.57, false); s.quadraticCurveTo(0, -0.24, 0.5 - R * Math.sin(0.22), -R * Math.cos(0.22)); s.absarc(0.5, 0, R, -HALF * 0.86, HALF * 0.86, false); s.quadraticCurveTo(0, 0.24, -0.5 + R * Math.sin(0.22), R * Math.cos(0.22)); return s; };
    const plate = (z: number): BufferGeometry => { const g = new ExtrudeGeometry(fig(), { depth: 0.1, bevelEnabled: true, bevelSize: 0.022, bevelThickness: 0.022, bevelSegments: 2, curveSegments: 14 }); g.translate(0, 0, z - 0.05); return g; }, rod = (x: number, r: number, l: number): BufferGeometry => { const g = new CylinderGeometry(r, r, l, 22).toNonIndexed(); g.rotateX(HALF); g.translate(x, 0, 0); return g; };
    const mat = o.gold ? new MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.14, metalness: 1, clearcoat: 1, envMapIntensity: 2 }) : new MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.3, metalness: 0.72, clearcoat: 0.35, bumpMap: gritTex(), bumpScale: 0.4, envMapIntensity: 1.5 });
    this.clean = new Color(o.gold ? 0xffb62e : 0x9aa2ad);
    this.inn = new InstancedMesh(mergeGeometries([plate(0.33), plate(-0.33), rod(-0.5, 0.31, 0.56), rod(0.5, 0.31, 0.56)])!, mat, Math.ceil(n / 2)); this.out = new InstancedMesh(mergeGeometries([plate(0.52), plate(-0.52), rod(-0.5, 0.15, 1.26), rod(0.5, 0.15, 1.26)])!, mat, Math.ceil(n / 2));
    const s = new SphereGeometry(1, 9, 7); this.mud = new InstancedMesh(s, new MeshStandardMaterial({ color: 0x3a2413, roughness: 0.95, bumpMap: gritTex(), bumpScale: 2 }), n * 5); const r = rnd(8); for (let i = 0; i < n * 5 * 4; i++) this.q.push(r());
    for (const m of [this.inn, this.out, this.mud]) { m.frustumCulled = false; m.castShadow = m.receiveShadow = true; this.root.add(m); } this.root.scale.setScalar(1);
  }
  lay(path: { at(s: number): Vector3 }, u = 0, dirt: (s: number) => number = () => 0, side: V3 = [0, 0, 1]) {
    const M = new Matrix4(), B = new Matrix4(), S = new Vector3(this.p, this.p, this.p), Z = new Vector3(...side), c = new Color(), two = 2 * this.p, off = ((u % two) + two) % two, turn = Math.round((u - off) / this.p);
    for (let i = 0; i < this.n; i++) {
      const s = i * this.p + off, a = path.at(s), b = path.at(s + this.p), x = b.clone().sub(a).normalize(), z = Z.clone().addScaledVector(x, -Z.dot(x)).normalize(), y = z.clone().cross(x), m = a.clone().add(b).multiplyScalar(0.5), k = clamp(dirt(s)); B.makeBasis(x, y, z); const Q = new Quaternion().setFromRotationMatrix(B); M.compose(m, Q, S);
      const to = i % 2 ? this.out : this.inn; to.setMatrixAt(i >> 1, M); const id = (((i - turn) % 997) + 997) % 997, j = (Math.sin(id * 12.9) + 1) / 2; c.copy(this.clean).multiplyScalar(i % 2 ? 0.62 : 1).lerp(new Color().copy(RUST).lerp(GRIME, 0.25 + 0.6 * j), Math.min(1, k * 1.05)); to.setColorAt(i >> 1, c);
      for (let e = 0; e < 5; e++) { const h = ((id * 5 + e) * 4) % (this.q.length - 4), q = this.q, r = k * k * (0.05 + 0.13 * q[h]); M.makeScale(this.p * r * 1.3, this.p * r, this.p * r); const v = new Vector3((q[h + 1] - 0.5) * 0.95, (q[h + 2] < 0.5 ? -1 : 1) * (0.12 + 0.28 * q[h + 2]), (q[h + 3] < 0.35 ? -1 : 1) * 0.58).multiplyScalar(this.p).applyQuaternion(Q).add(m); M.setPosition(v); this.mud.setMatrixAt(i * 5 + e, M); }
    }
    for (const m of [this.inn, this.out]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } this.mud.instanceMatrix.needsUpdate = true;
  }
}

/** One joint taken apart along x: plates, bush, pin and four rubber rings. `set(1)` apart … `set(0)` together. */
export class Dugtungan {
  root = new Group(); rings: Singsing[] = []; private part: [Group, number, number][] = [];
  constructor() {
    const st = std(0xb9bfc8, 0.25, 0.9), dk = std(0x8a9099, 0.3, 0.9), fig = (): Shape => { const s = new Shape(); s.absarc(0, 0.08, 0.078, 0, Math.PI, false); s.quadraticCurveTo(-0.045, 0, -0.078, -0.08); s.absarc(0, -0.08, 0.078, Math.PI, 0, false); s.quadraticCurveTo(0.045, 0, 0.078, 0.08); return s; };
    const plate = (m: MeshStandardMaterial) => { const g = new Group(), e = new ExtrudeGeometry(fig(), { depth: 0.018, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2, curveSegments: 24 }); e.translate(0, 0, -0.009); const p = new Mesh(e, m); p.rotation.y = HALF; g.add(p); return g; }, bar = (r: number, l: number, m: MeshStandardMaterial) => { const g = new Group(); for (const y of [0.08, -0.08]) { const c = cyl(r, r, l, m, 0, y, 0, 36); c.rotation.z = HALF; g.add(c); } return g; };
    const add = (g: Group, near: number, far: number) => { this.part.push([g, near, far]); this.root.add(shade(g)); }; add(plate(dk), -0.112, -0.33); add(plate(st), -0.068, -0.15); add(bar(0.055, 0.115, st), 0, 0); add(plate(st), 0.068, 0.15); { const g = plate(dk); g.add(...bar(0.024, 0.24, dk).children.map((c) => { c.position.x = -0.115; return c; })); add(g, 0.112, 0.39); }
    for (const [n, f] of [[-0.09, -0.24], [0.09, 0.235]]) for (const y of [0.08, -0.08]) { const s = new Singsing(0.04, 0.0115); s.root.rotation.y = HALF; const g = new Group(); g.add(s.root); s.root.position.y = y; this.rings.push(s); add(g, n, f); }
  }
  set(k: number) { for (const [g, a, b] of this.part) g.position.x = mix(a, b, k); }
}
/** A rubber ring facing +z, radius r. `set(swell, crack)`: grows soft and pale, then falls in pieces. */
export class Singsing {
  root = new Group(); private s: Mesh[] = []; private m = new MeshPhysicalMaterial({ color: 0xe0251b, roughness: 0.4, clearcoat: 0.4, bumpMap: gritTex(), bumpScale: 0.2 }); private n = 6;
  constructor(private r: number, d: number) { for (let i = 0; i < this.n; i++) { const g = new TorusGeometry(r, d, 18, 22, 6.2832 / this.n + 0.004); g.rotateZ((i / this.n) * 6.2832); const x = new Mesh(g, this.m); x.castShadow = x.receiveShadow = true; this.s.push(x); this.root.add(x); } }
  set(swell: number, crack = 0) { const w = 1 + 0.16 * swell; this.m.color.setHex(0xe0251b).lerp(new Color(0x8a5a4a), swell * 0.75); this.m.roughness = mix(0.4, 0.95, swell); this.m.bumpScale = 0.2 + 5 * swell; const g = new Vector3(); this.s.forEach((x, i) => { const a = ((i + 0.5) / this.n) * 6.2832, o = crack * this.r * (0.22 + 0.16 * ((i * 7) % 5) / 4); g.set(Math.cos(a) * o, Math.sin(a) * o - crack * crack * this.r * 0.25, 0); x.position.copy(g); x.scale.set(w, w, 1 + 0.6 * swell); x.rotation.z = crack * 0.16 * (i % 2 ? 1 : -1); }); }
}

/** The counter of kilometres: five drums. `set(km)`. Middle at the origin, 0.62 wide. */
export class Odo {
  root = new Group(); private d: Group[] = [];
  constructor() { const map = print(2000, 220, "#f7f4ea", [], (c) => { c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#16171a"; c.font = '900 165px "Arial Black", Arial'; for (let i = 0; i <= 10; i++) { c.save(); c.translate(i * 200, 110); c.rotate(-HALF); c.fillText(`${i % 10}`, 0, 8); c.restore(); } for (let i = 0; i < 10; i++) { c.fillStyle = "rgba(0,0,0,.16)"; c.fillRect(i * 200 + 98, 0, 4, 220); } }), m = new MeshStandardMaterial({ map, roughness: 0.4 });
    for (let i = 0; i < 5; i++) { const o = new Group(), c = new Mesh(new CylinderGeometry(0.15, 0.15, 0.108, 80, 1, true), m); c.rotation.z = -HALF; o.add(c); o.position.set(0.23 - i * 0.115, 0, -0.09); this.d.push(o); this.root.add(o); } const k = std(0x17181b, 0.4, 0.4), r = chrome(); this.root.add(box(0.74, 0.1, 0.16, k, 0, 0.145, 0, 0.02), box(0.74, 0.1, 0.16, k, 0, -0.145, 0, 0.02), box(0.075, 0.3, 0.16, k, 0.34, 0, 0, 0.01), box(0.075, 0.3, 0.16, k, -0.34, 0, 0, 0.01), box(0.74, 0.36, 0.02, k, 0, 0, -0.26, 0.01), box(0.76, 0.014, 0.17, r, 0, 0.1, 0.002, 0.004), box(0.76, 0.014, 0.17, r, 0, -0.1, 0.002, 0.004));
    const l = board(["KM"], 0.16, 0.066, "#17181b", "#ffd21f", 0.9); l.position.set(0.27, -0.148, 0.084); l.scale.z = 0.3; this.root.add(l); shade(this.root); }
  set(km: number) { this.d.forEach((o, i) => { const c = (km / 10 ** i) % 10, w = Math.floor(c), f = c - w, up = i ? clamp((f - (1 - 1 / 10 ** i)) * 10 ** i) : f; o.rotation.x = -((w + up) / 10) * 6.2832; }); }
}

/** A manual, 0.36 × 0.5, spine on the left at x = 0. `open(k)`. */
export class Aklat {
  root = new Group(); private c = new Group();
  constructor(cover: string[], bg: string, page: [string, number, string][], ink = "#fff") {
    const f = (map: ReturnType<typeof print>, x: number, z: number, back = false) => { const m = new Mesh(new PlaneGeometry(0.35, 0.49), new MeshStandardMaterial({ map, roughness: 0.6 })); m.position.set(x, 0, z); if (back) m.rotation.y = Math.PI; return m; }, H = 1428, sum = page.reduce((a, l) => a + l[1] * 1.22, 0); let y = (H - sum) / 2;
    this.root.add(box(0.36, 0.5, 0.034, std(0xf4f1e6, 0.8), 0.18, 0, 0, 0.004), box(0.366, 0.508, 0.008, std(bg, 0.5), 0.181, 0, -0.022, 0.003), f(print(1020, H, "#fbf8ee", page.map(([text, size, color]) => { y += size * 0.61; const l = { text, size, y, color }; y += size * 0.61; return l; })), 0.18, 0.0185));
    this.c.add(box(0.366, 0.508, 0.01, std(bg, 0.45), 0.183, 0, 0, 0.003), f(print(1020, H, bg, cover.map((text, i) => ({ text, size: [230, 120, 120, 150][i] ?? 110, y: [330, 520, 1080, 1230][i] ?? 700, color: ink })), (c) => { c.strokeStyle = ink; c.lineWidth = 16; for (const [x, r] of [[360, 95], [660, 95]]) { c.beginPath(); c.arc(x, 800, r, 0, 7); c.stroke(); } c.beginPath(); c.moveTo(360, 800); c.lineTo(450, 690); c.lineTo(600, 690); c.lineTo(660, 800); c.moveTo(450, 690); c.lineTo(520, 800); c.lineTo(660, 800); c.moveTo(420, 650); c.lineTo(450, 690); c.stroke(); }), 0.183, 0.0058), f(print(1020, H, "#fbf8ee", [], (c) => { c.fillStyle = "#c9c6bb"; for (let i = 0; i < 22; i++) c.fillRect(110, 150 + i * 54, i % 6 === 5 ? 420 : 800, 12); }), 0.183, -0.0058, true)); this.c.position.z = 0.024; this.root.add(this.c); shade(this.root);
  }
  open(k: number) { this.c.rotation.y = -2.75 * k; }
}

/** A spray can 0.3 tall, nozzle at the top pointing to -x with a red straw; label to +z. The straw's end is at (-0.13, 0.302, 0). */
export function lata(lines: string[], bg: string, ink = "#fff", tip = "#c4161c") {
  const g = new Group(), m = new MeshStandardMaterial({ roughness: 0.3, metalness: 0.35, map: print(1400, 900, bg, [], (c) => { c.fillStyle = ink; c.fillRect(0, 60, 1400, 16); c.fillRect(0, 824, 1400, 16); c.textAlign = "center"; c.textBaseline = "middle"; c.save(); c.translate(700, 450); c.fillStyle = tip; c.fillRect(-300, 170, 600, 130); c.fillStyle = ink; lines.forEach((t, i) => { c.font = `900 ${i < 2 ? 175 : 84}px "Arial Black", Arial`; c.fillText(t, 0, i < 2 ? -210 + i * 190 : 238, 520); }); c.restore(); }) }), b = new Mesh(new CylinderGeometry(0.052, 0.052, 0.22, 64, 1, true), m); b.position.y = 0.118; b.rotation.y = Math.PI; g.add(b, lathe([[0, 0], [0.05, 0], [0.053, 0.008]], chrome()), lathe([[0.053, 0.228], [0.05, 0.24], [0.028, 0.262], [0.018, 0.268], [0.018, 0.278], [0, 0.278]], chrome()), cyl(0.012, 0.014, 0.03, std(0xf4f2ec, 0.4), 0, 0.294, 0, 24)); const s = cyl(0.0028, 0.0028, 0.125, std(0xe0251b, 0.35), -0.07, 0.302, 0, 10); s.rotation.z = HALF; g.add(s); return shade(g);
}
/** A brush along x: bristles at the -x end pointing down (-y), 0.3 long at size 1; the bristles' tips are at y = 0. */
export function sipilyo(color: number, hair: number, soft = 1, tufts = 11, worn = 0) {
  const g = new Group(), h = std(color, 0.3), b = std(hair, 0.85), q = rnd(5); g.add(tube([[-0.15, 0.056, 0], [-0.04, 0.056, 0], [0.02, 0.064, 0], [0.09, 0.075, 0], [0.16, 0.08, 0]], 0.0105, h), box(0.115, 0.014, 0.036, h, -0.1, 0.052, 0, 0.006)); for (let i = 0; i < tufts; i++) for (let j = -1; j <= 1; j++) for (let k = 0; k < 5; k++) { const x = -0.148 + (i / (tufts - 1)) * 0.096, l = 0.046, c = cyl(0.0014 * soft, 0.002 * soft, l, b, x + (q() - 0.5) * 0.006, 0.023, j * 0.0115 + (q() - 0.5) * 0.007, 5); c.rotation.set((q() - 0.5) * (0.1 + worn) + j * worn * 0.8, 0, (q() - 0.5) * (0.12 + worn * 1.4)); g.add(c); } return shade(g);
}
/** A mug with a name on it, 0.11 tall, r 0.05. */
export function baso(name: string, color = "#1b57ad") { const g = new Group(), m = new Mesh(new CylinderGeometry(0.05, 0.045, 0.11, 56, 1, true), [new MeshPhysicalMaterial({ roughness: 0.2, clearcoat: 1, side: DoubleSide, map: print(1400, 480, color, [{ text: name, size: 135, y: 245 }]) })]); m.geometry.clearGroups(); m.geometry.addGroup(0, Infinity, 0); m.position.y = 0.055; m.rotation.y = Math.PI; const h = new Mesh(new TorusGeometry(0.028, 0.0065, 12, 30, Math.PI), std(color, 0.25)); h.rotation.z = -HALF; h.position.set(0.048, 0.055, 0); g.add(m, cyl(0.045, 0.045, 0.004, std(color, 0.4), 0, 0.002, 0, 40), h); return shade(g); }

/** Briefs, waist 0.44 wide, on two pegs. `set(sag, t)`: the garter has given up. Waistband ends at (±0.22, 0). */
export class Brip {
  root = new Group(); private m: Mesh; private b: Mesh; private nx = 30; private ny = 26;
  constructor() { this.m = new Mesh(new PlaneGeometry(1, 1, this.nx, this.ny), new MeshStandardMaterial({ roughness: 0.95, side: DoubleSide, bumpMap: gritTex(), bumpScale: 0.6, map: print(1024, 1024, "#fbf9f3", [], (c) => { c.strokeStyle = "#8f8a7d"; c.lineWidth = 9; c.setLineDash([26, 12]); for (const o of [0, 26]) { c.beginPath(); c.moveTo(330 + o, 0); c.quadraticCurveTo(400 + o, 380, 512 + o * 0.4, 520); c.lineTo(512 + o * 0.4, 1000); c.stroke(); c.beginPath(); c.moveTo(694 - o, 0); c.quadraticCurveTo(624 - o, 380, 512 + o * 0.4, 520); c.stroke(); } c.setLineDash([]); c.strokeStyle = "#d21f2a"; c.lineWidth = 34; c.beginPath(); c.moveTo(6, 330); c.lineTo(6, 1024); c.moveTo(1018, 330); c.lineTo(1018, 1024); c.stroke(); }) })); this.b = new Mesh(new PlaneGeometry(1, 1, this.nx * 2, 3), new MeshStandardMaterial({ roughness: 0.7, side: DoubleSide, map: print(2048, 180, "#d21f2a", [], (c) => { c.fillStyle = "#ffffff"; c.font = '900 105px "Arial Black", Arial'; c.textAlign = "center"; c.textBaseline = "middle"; for (let i = 0; i < 4; i++) c.fillText("KUYA", 256 + i * 512, 92); c.fillRect(0, 14, 2048, 10); c.fillRect(0, 156, 2048, 10); }) })); this.root.add(this.m, this.b); const w = std(0xd9a860, 0.7); for (const s of [-1, 1]) for (const d of [-1, 1]) { const p = box(0.012, 0.07, 0.012, w, s * 0.215, 0.012, d * 0.008, 0.002); p.rotation.x = d * 0.12; this.root.add(p); } shade(this.root); for (const x of [this.m, this.b]) x.castShadow = x.receiveShadow = true; }
  set(sag: number, t: number) {
    const top = (x: number) => -sag * (1 - (x / 0.22) ** 2) ** 0.8, rip = (x: number, y: number) => 0.012 * Math.sin(x * 34 + y * 9 + t * 1.6) * (0.4 + sag * 6), half = (v: number) => (v < 0.3 ? 0.22 : 0.07 + 0.15 * (1 - ((v - 0.3) / 0.7) ** 0.5));
    const put = (m: Mesh, ny: number, f: (u: number, v: number) => V3, nx: number) => { const p = m.geometry.attributes.position as BufferAttribute; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) p.setXYZ(j * (nx + 1) + i, ...f((i / nx) * 2 - 1, j / ny)); p.needsUpdate = true; m.geometry.computeVertexNormals(); };
    put(this.m, this.ny, (u, v) => { const x = clamp(u, -1, 1) * half(v); return [x, top(clamp(x, -0.2199, 0.2199)) - 0.03 - v * 0.29, 0.025 * Math.cos(u * HALF) + rip(x, v)]; }, this.nx); put(this.b, 3, (u, v) => { const x = u * 0.222; return [x, top(clamp(x, -0.2199, 0.2199)) - v * 0.045 + 0.007 * sag * 6 * Math.sin(u * 26 + t), 0.029 * Math.cos(u * HALF) + rip(x, 0) + 0.004]; }, this.nx * 2);
  }
}
/** A washing line with two poles, 1.7 m apart, the line at 0.86. */
export function sampayan() { const g = new Group(), w = std(0x8a5a30, 0.8); for (const s of [-1, 1]) g.add(cyl(0.016, 0.02, 0.98, w, s * 0.85, 0.49, 0, 16)); g.add(tube([[-0.85, 0.88, 0], [-0.22, 0.858, 0], [0.22, 0.858, 0], [0.85, 0.88, 0]], 0.0035, std(0xe9e4d2, 0.8))); return shade(g); }

/** A ballot box with a slot, 0.3 wide, 0.32 tall, and one ballot. */
export function balota() { const g = new Group(), y = std(0xf2c21a, 0.35), l = board(["BALOTA"], 0.26, 0.085, "#1457a8", "#fff", 0.84); l.position.set(0, 0.15, 0.106); l.scale.z = 0.4; g.add(box(0.3, 0.3, 0.21, y, 0, 0.15, 0, 0.012), box(0.32, 0.03, 0.23, std(0xc4161c, 0.4), 0, 0.31, 0, 0.008), box(0.17, 0.003, 0.016, std(0x0d0e10, 0.9), 0, 0.326, 0, 0.001), l); return shade(g); }
export function boto() { const m = new Mesh(new PlaneGeometry(0.13, 0.2), new MeshStandardMaterial({ side: DoubleSide, roughness: 0.8, map: print(520, 800, "#fdfbf4", [{ text: "✓ MANOK", size: 92, y: 300, color: "#1a7f3c" }], (c) => { c.fillStyle = "#1457a8"; c.fillRect(0, 0, 520, 120); c.fillStyle = "#c9c6bb"; for (let i = 0; i < 4; i++) c.fillRect(70, 450 + i * 80, 380, 14); }) })); m.castShadow = true; return m; }

/** A clinic front, 0.8 wide, 0.72 tall: a sign, windows, a door. */
export function ospital() { const g = new Group(), w = std(0xf4f6f8, 0.8), b = std(0x7fc4e6, 0.15, 0.2, { emissive: 0x7fc4e6, emissiveIntensity: 0.15 }), h = board(["H"], 0.17, 0.17, "#1457a8", "#fff", 0.95), s = board(["OSPITAL"], 0.5, 0.11, "#1457a8", "#fff", 0.84); g.add(box(0.8, 0.6, 0.24, w, 0, 0.3, 0, 0.008), box(0.84, 0.03, 0.28, std(0x9fb3c4, 0.6), 0, 0.61, 0, 0.004), box(0.16, 0.24, 0.02, std(0x3f6f94, 0.2), 0, 0.12, 0.118, 0.003), box(0.3, 0.02, 0.12, std(0x1457a8, 0.5), 0, 0.27, 0.17, 0.004)); for (const x of [-0.29, 0.29]) for (const y of [0.14, 0.32]) g.add(box(0.13, 0.11, 0.02, b, x, y, 0.116, 0.004)); s.position.set(0, 0.48, 0.13); h.position.set(0, 0.725, 0.02); g.add(s, h); return shade(g); }
/** A white bandage round a fingertip that points up; for a finger of radius r. */
export function benda(r: number) { const g = new Group(), m = std(0xfdfcf8, 0.95, 0, { bumpMap: gritTex(), bumpScale: 1 }); g.add(lathe([[r * 1.02, -r * 2.75], [r * 1.22, -r * 2.7], [r * 1.16, -r * 0.35], [r * 0.75, r * 0.2], [0, r * 0.32]], m)); for (let i = 0; i < 4; i++) { const t = ringOf(r * 1.17, r * 0.05, m, -r * (0.6 + i * 0.6)); t.rotation.y = 0.1 * i; g.add(t); } return shade(g); }

/** A phone to look through: only the frame, 0.62 × 1.12, middle at the origin, and its shutter button. */
export function silip() { const g = new Group(), k = std(0x101114, 0.3, 0.4), a = 0.62, b = 1.12, d = 0.035; g.add(box(a, d, 0.03, k, 0, b / 2, 0, 0.012), box(a, d * 2.6, 0.03, k, 0, -b / 2, 0, 0.012), box(d, b, 0.03, k, a / 2 - d / 2, 0, 0, 0.012), box(d, b, 0.03, k, -a / 2 + d / 2, 0, 0, 0.012)); const s = cyl(0.03, 0.03, 0.01, std(0xffffff, 0.3), 0, -b / 2, 0.018, 40); s.rotation.x = HALF; g.add(s); return shade(g); }
/** A clothespin for a beak or a nose, jaws at the origin, handles to +y. */
export function sipit(color = 0xffd21f) { const g = new Group(), m = std(color, 0.5); for (const s of [-1, 1]) { const b = box(0.012, 0.09, 0.014, m, 0, 0.03, s * 0.009, 0.003); b.rotation.x = s * 0.16; g.add(b); } g.add(ringOf(0.009, 0.0022, chrome(), 0.022)); return shade(g); }
/** A steel rule standing up, facing +z: 0 to 50 mm drawn `k` times life size, the band 20–30 green. */
export function panukat(k: number) { const W = 420, H = 1200, h = 0.06 * k, g = new Group(), m = new Mesh(new PlaneGeometry(h * (W / H), h), new MeshStandardMaterial({ roughness: 0.35, metalness: 0.1, map: print(W, H, "#f5f3ea", [], (c) => { const y = (mm: number) => H * (1 - (mm + 5) / 60); c.fillStyle = "#35c04a"; c.fillRect(0, y(30), W, y(20) - y(30)); c.fillStyle = "#16171a"; c.textAlign = "right"; c.textBaseline = "middle"; for (let i = 0; i <= 50; i++) { const l = i % 10 === 0 ? 150 : i % 5 === 0 ? 105 : 62; c.fillRect(0, y(i) - 3, l, 6); if (i % 10 === 0) { c.font = '900 88px "Arial Black", Arial'; c.fillText(`${i}`, W - 30, y(i)); } } }) })); m.position.z = 0.006; g.add(m, box(h * (W / H) * 1.04, h * 1.02, 0.01, std(0x9aa1a8, 0.3, 0.8), 0, 0, 0, 0.003)); return shade(g); }
export { ball };
