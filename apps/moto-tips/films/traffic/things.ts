// What the traffic film needs besides vehicles (those are in props.ts, which other films use too): a wide avenue, the ring of 22 toy cars
// and the model that jams it, a ghost, a stoplight, a podium, a durian. Metres; things stand on y = 0 and face +z unless they say otherwise.
import { BackSide, BufferAttribute, type BufferGeometry, CircleGeometry, Color, ConeGeometry, CylinderGeometry, DoubleSide, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, Object3D, PlaneGeometry, Quaternion, RepeatWrapping, RingGeometry, SphereGeometry, type Texture, TorusGeometry, Vector3 } from "three";
import { canvasTex, clamp, gritTex, mix, print, rnd, shade, std, type V3 } from "../../../moto-gas/util";
import { board, box, cyl, tube } from "../../lib/props";
import { ball, ringOf } from "../../lib/props2";
import type { Model } from "../../lib/bikes/types";
import { car, type Car } from "./props";

// ---- how 22 cars jam themselves ----
/** Cars on a ring follow the one ahead (optimal-velocity model); one starts a hair late. Speeds in m/s, places in metres of road. */
export function ring(N = 22, L = 230, time = 120, dt = 0.05, every = 2) {
  const len = 5.8, V = (h: number) => (h < len ? 0 : (15 * (Math.tanh(0.28 * (h - 10)) + Math.tanh(0.28 * (10 - len)))) / (1 + Math.tanh(0.28 * (10 - len)))), x = Array.from({ length: N }, (_, i) => (i * L) / N), v = x.map(() => V(L / N)), X: number[][] = [], S: number[][] = []; x[0] -= 0.03;
  for (let s = 0; s * dt <= time; s++) { if (s % every === 0) { X.push([...x]); S.push([...v]); } const h = x.map((q, i) => (((x[(i + 1) % N] - q) % L) + L) % L), a = v.map((q, i) => 1.6 * (V(h[i]) - q)); for (let i = 0; i < N; i++) { v[i] = clamp(v[i] + a[i] * dt, 0, Math.max(0, (h[i] - len) / 0.4)); x[i] += v[i] * dt; } }
  const step = dt * every; return { N, L, V0: V(L / N), at(t: number, i: number) { const f = clamp(t / step, 0, X.length - 1.001), k = Math.floor(f), u = f - k; return { x: mix(X[k][i], X[k + 1][i], u), v: mix(S[k][i], S[k + 1][i], u) }; } };
}
/** Colour of a road tile: 0 flowing green, 1 stopped red. */
const FLOW = [new Color(0x2fd66a), new Color(0xffc21a), new Color(0xff2412)]; const flow = (k: number, to: Color) => { const u = clamp(k) * 2, i = Math.min(1, Math.floor(u)); return to.copy(FLOW[i]).lerp(FLOW[i + 1], u - i); };
/** Lit patches of road under cars, coloured by how stuck they are. */
export class Tiles {
  root: InstancedMesh; private o = new Object3D(); private c = new Color();
  constructor(private n: number, opacity = 0.85) { const g = new PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); this.root = new InstancedMesh(g, new MeshBasicMaterial({ transparent: true, opacity, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4 }), n); this.root.frustumCulled = false; this.root.renderOrder = 2; for (let i = 0; i < n; i++) this.set(i, 0, 0, 0, 0, 0); }
  set(i: number, x: number, z: number, l: number, w: number, k: number, turn = 0, y = 0.012) { if (i >= this.n) return; this.o.position.set(x, y, z); this.o.rotation.set(0, turn, 0); this.o.scale.set(Math.max(1e-4, l), 1, Math.max(1e-4, w)); this.o.updateMatrix(); this.root.setMatrixAt(i, this.o.matrix); this.root.setColorAt(i, flow(k, this.c)); this.root.instanceMatrix.needsUpdate = true; this.root.instanceColor!.needsUpdate = true; }
  clear(from = 0) { for (let i = from; i < this.n; i++) this.set(i, 0, 0, 0, 0, 0); }
}
/** The test track as a toy: a ring road 1 m in radius, 22 cars, patches that turn red. */
export class Track {
  root = new Group(); cars: Car[]; sim = ring(); private tiles = new Tiles(22, 0.95);
  constructor(readonly R = 1) {
    const grey = std(0x4c5058, 0.85, 0, { bumpMap: gritTex(), bumpScale: 0.6 }), white = std(0xf4f2ea, 0.6), flat = (a: number, b: number, m: MeshStandardMaterial, y: number) => { const o = new Mesh(new RingGeometry(a, b, 160), m); o.rotation.x = -Math.PI / 2; o.position.y = y; o.receiveShadow = true; this.root.add(o); }; flat(R - 0.12, R + 0.12, grey, 0.003); for (const e of [-0.122, 0.116]) flat(R + e, R + e + 0.007, white, 0.0045);
    const c = [0xf2f2ee, 0xd8302a, 0x2a6fd0, 0xf2b81a, 0x2f9e5b, 0xf2f2ee, 0x7b3fb0, 0xe8742a]; this.cars = Array.from({ length: 22 }, (_, i) => { const k = car((["sedan", "hatch", "suv", "hatch", "van"] as const)[i % 5], c[(i * 3) % c.length]); k.root.scale.setScalar(0.0315); this.root.add(k.root); return k; }); this.tiles.root.position.y = 0; this.root.add(this.tiles.root);
  }
  /** `t`: seconds on the test's own clock. Returns how stuck each car is. */
  set(t: number) { const { sim, R } = this; return this.cars.map((c, i) => { const q = sim.at(t, i), a = (q.x / sim.L) * Math.PI * 2, k = 1 - clamp((q.v - 0.6) / (sim.V0 * 0.72)); c.root.position.set(R * Math.cos(a), 0.004, -R * Math.sin(a)); c.root.rotation.y = a - Math.PI / 2; c.tail.emissiveIntensity = 0.15 + 3.4 * k; for (const w of c.wheels) w.rotation.z = q.x / 0.34; this.tiles.set(i, R * Math.cos(a), -R * Math.sin(a), 0.205, 0.17, k, a + Math.PI / 2, 0.0075); return k; }); }
}
// ---- a wave in a lane ----
const sp = (x: number, k = 0.2) => k * Math.log1p(Math.exp(clamp(x / k, -60, 60))), sg = (x: number, k = 0.2) => 1 / (1 + Math.exp(-clamp(x / k, -60, 60)));
/** Car `i` of a lane rolling at `v` (13 m apart) into a stop-and-go wave that travels backwards just as fast; stops 6.5 m apart for `stay` seconds. `s`: metres forward, `k`: 1 when stopped. The wave's middle is at −v·t. */
export function queue(i: number, t: number, v = 5.5, stay = 1.7) { const T = 6.5 / v, u = t - i * T; return { s: v * t - i * 13 - v * (sp(u) - sp(u - stay)), k: sg(u) - sg(u - stay) }; }

// ---- the avenue ----
export const LANE = 3.2, STEP = 48;
/** Six lanes under a train line, repeating every 48 m; x along the road, lanes at z = −6.4 … 9.6. */
export class Avenue {
  root = new Group(); private roll1 = new Group(); private air = new MeshBasicMaterial({ vertexColors: true, side: BackSide, fog: false });
  constructor(asphalt: Texture) {
    const a = asphalt.clone(); a.wrapS = a.wrapT = RepeatWrapping; a.repeat.set(80, 9); a.needsUpdate = true; const S = this.roll1, road = new Mesh(new PlaneGeometry(STEP * 4, 21), std(0xb4b2b0, 0.93, 0, { map: a })); road.rotation.x = -Math.PI / 2; road.position.z = 1.6; road.receiveShadow = true; S.add(road);
    const paint = std(0xf0ece0, 0.8, 0, { polygonOffset: true, polygonOffsetFactor: -2 }), yellow = std(0xf0b91c, 0.8, 0, { polygonOffset: true, polygonOffsetFactor: -2 }), one = new PlaneGeometry(1.9, 0.14); one.rotateX(-Math.PI / 2); const n = 5 * 48, dash = new InstancedMesh(one, paint, n), M = new Matrix4(); for (let i = 0; i < n; i++) { M.setPosition(-96 + (i % 48) * 4, 0.005, -4.8 + Math.floor(i / 48) * LANE); dash.setMatrixAt(i, M); } dash.receiveShadow = true; S.add(dash);
    for (const z of [-8.1, 11.3]) S.add(box(STEP * 4, 0.012, 0.16, yellow, 0, 0, z)); const kerb = std(0xc9c4b8, 0.9), walk = std(0xb3aca0, 0.95), grass = std(0x79a552, 1); S.add(box(STEP * 4, 0.2, 0.3, kerb, 0, 0.1, -9, 0.02), box(STEP * 4, 0.18, 5, walk, 0, 0.09, -11.6), box(STEP * 4, 0.2, 0.3, kerb, 0, 0.1, 12.2, 0.02), box(STEP * 4, 0.18, 9, grass, 0, 0.09, 16.8));
    const conc = std(0xcfcac0, 0.9), dark = std(0x5b6068, 0.7), q = rnd(8), glassM = std(0x3a4d60, 0.2, 0.3), walls = [0xe8dcc4, 0xd98c78, 0x9bb7d4, 0xe9c46a, 0xb8c9a4, 0xd7d9de]; for (let k = -2; k < 2; k++) { const X = k * STEP + STEP / 2; // four copies of one stretch
      for (let i = 0; i < 4; i++) { const x = X - 18 + i * 12; S.add(cyl(0.55, 0.65, 6.2, conc, x, 3.1, -11.4, 20), box(1.2, 0.8, 5.4, conc, x, 6.3, -11.4, 0.05)); }
      S.add(box(STEP, 0.9, 5, conc, X, 7.1, -11.4), box(STEP, 0.7, 0.16, conc, X, 7.9, -8.95), box(STEP, 0.1, 0.1, dark, X, 7.5, -8.86));
      const r = rnd(5); for (let i = 0; i < 5; i++) { const h = 9 + r() * 13, x = X - 19 + i * 9.6, wm = std(walls[(i * 5 + 1) % 6], 0.85); S.add(box(8.6, h, 8, wm, x, h / 2, -21)); for (let y = 1; y * 2.6 < h - 1; y++) S.add(box(7.4, 1.25, 0.1, glassM, x, y * 2.6 + 0.4, -16.97)); }
      for (let i = 0; i < 5; i++) { const x = X - 20 + i * 9.7 + q() * 2, s = 0.9 + q() * 0.5, g1 = std([0x5f9e3f, 0x6fae4a, 0x4f8e3a][i % 3], 0.95); S.add(cyl(0.13 * s, 0.18 * s, 2.4 * s, std(0x7a5b3e, 0.9), x, 1.2 * s, 15.6, 10)); for (const [a, b, c, d] of [[0, 3, 0, 1.5], [0.9, 2.5, 0.4, 1.1], [-0.8, 2.6, -0.3, 1.15]]) S.add(ball(d * s, g1, x + a * s, b * s, 15.6 + c * s)); }
      const lamp = std(0x8b929b, 0.4, 0.6); for (const x of [X - 12, X + 12]) { S.add(cyl(0.07, 0.1, 8.4, lamp, x, 4.2, 12.6, 12), tube([[x, 8.3, 12.6], [x, 8.9, 12.0], [x, 9.0, 10.4]], 0.05, lamp), box(0.32, 0.1, 0.7, lamp, x, 8.95, 10.2, 0.03)); } }
    shade(S); this.root.add(S);
    const g = new SphereGeometry(100, 32, 24), p = g.attributes.position, col = new Float32Array(p.count * 3), low = new Color(0xe9eef0), high = new Color(0x6fa9dc), c = new Color(); for (let i = 0; i < p.count; i++) { c.copy(low).lerp(high, clamp((p.getY(i) - 6) / 55)); col.set([c.r, c.g, c.b], i * 3); } g.setAttribute("color", new BufferAttribute(col, 3)); const m = new Mesh(g, this.air); m.castShadow = m.receiveShadow = false; m.renderOrder = -5; this.root.add(m);
  }
  /** The sky: 0 day … 1 night. */
  sky(k: number) { this.air.color.setRGB(mix(1, 0.05, k), mix(1, 0.07, k), mix(1, 0.13, k)); }
  roll(pos: number) { this.roll1.position.x = ((pos % STEP) + STEP) % STEP; }
}
/** Words on the road, read from behind (up the picture is −x). */
export function painted(text: string, w: number, l: number, color: string) { const m = new Mesh(new PlaneGeometry(w, l), new MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, map: canvasTex(512, Math.round((512 * l) / w), (c) => { c.clearRect(0, 0, 512, 5000); c.fillStyle = color; c.textAlign = "center"; c.textBaseline = "middle"; c.font = '900 200px "Arial Black", Arial'; c.fillText(text, 256, (256 * l) / w, 490); }, true) })); m.renderOrder = 4; m.rotation.set(-Math.PI / 2, 0, Math.PI / 2); const g = new Group(); g.add(m); return g; }

// ---- the ghost ----
/** Makes a vehicle see-through and pale: only its nearest skin shows, brighter where it turns away. */
export function haunt(m: Model) {
  const skins: MeshPhysicalMaterial[] = [], list: Mesh[] = []; m.root.traverse((o) => { if ((o as Mesh).isMesh) list.push(o as Mesh); }); const depth = new MeshBasicMaterial({ colorWrite: false });
  for (const o of list) { const old = o.material as MeshStandardMaterial, k = new MeshPhysicalMaterial({ color: 0xc8ecff, map: old.map, emissive: 0x58b8ff, emissiveIntensity: 0.75, transparent: true, opacity: 0.7, roughness: 0.4, depthWrite: false }); k.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", "float rimG = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), 2.0); outgoingLight += vec3(0.45, 0.8, 1.0) * rimG * 1.2; diffuseColor.a *= 0.75 + 0.6 * rimG;\n#include <opaque_fragment>"); }; o.material = k; skins.push(k); o.castShadow = o.receiveShadow = false; o.renderOrder = 12; const d = new Mesh(o.geometry, depth); d.renderOrder = 11; o.add(d); }
  return { m, /** 0 gone, 1 there */ set(k: number) { for (const s of skins) s.opacity = 0.74 * k; m.root.visible = k > 0.02; } };
}

// ---- signs ----
const carIcon = (c: CanvasRenderingContext2D, x: number, y: number, s: number, flip = 1) => { c.save(); c.translate(x, y); c.scale(s * flip, s); c.beginPath(); c.moveTo(-100, 30); c.lineTo(-100, -5); c.lineTo(-62, -14); c.lineTo(-36, -52); c.lineTo(34, -52); c.lineTo(66, -14); c.lineTo(100, -4); c.lineTo(100, 30); c.closePath(); c.fill(); c.globalCompositeOperation = "source-over"; const ink = c.fillStyle; c.fillStyle = "#ffffff"; c.fillRect(-26, -40, 26, 24); c.fillRect(8, -40, 24, 24); c.fillStyle = ink; for (const w of [-56, 56]) { c.beginPath(); c.arc(w, 32, 22, 0, 7); c.fill(); } c.restore(); };
const icon = (draw: (c: CanvasRenderingContext2D) => void) => { const g = new Group(), f = new Mesh(new PlaneGeometry(1, 1), new MeshStandardMaterial({ roughness: 0.5, map: print(800, 800, "#ffffff", [], (c) => { c.strokeStyle = "#16171a"; c.lineWidth = 34; c.strokeRect(30, 30, 740, 740); c.fillStyle = "#16171a"; draw(c); }) })); f.position.z = 0.022; g.add(box(1, 1, 0.04, std(0xffffff, 0.5), 0, 0, 0, 0.01), f); return shade(g); };
/** Two cars nose to nose and a bang. */
export const crashIcon = () => icon((c) => { carIcon(c, 205, 520, 1.5); carIcon(c, 595, 520, 1.5, -1); c.fillStyle = "#e0301e"; c.beginPath(); for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.283 - 1.57, r = i % 2 ? 62 : 150; c.lineTo(400 + Math.cos(a) * r, 330 + Math.sin(a) * r); } c.closePath(); c.fill(); });
/** A car with its bonnet up and a spanner. */
export const brokenIcon = () => icon((c) => { carIcon(c, 440, 540, 2.5); c.lineWidth = 30; c.lineCap = "round"; c.beginPath(); c.moveTo(285, 500); c.lineTo(150, 330); c.stroke(); c.strokeStyle = "#8a9099"; c.lineWidth = 24; for (const [x, y] of [[190, 250], [250, 190]]) { c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x - 50, y - 40, x + 50, y - 80, x, y - 130); c.stroke(); } c.save(); c.translate(560, 220); c.rotate(0.7); c.fillStyle = "#2a6fd0"; c.fillRect(-24, -40, 48, 210); c.beginPath(); c.arc(0, -70, 66, 0, 7); c.fill(); c.fillStyle = "#ffffff"; c.fillRect(-24, -150, 48, 86); c.restore(); });
/** A big red X. */
export function ekis(size = 1) { const g = new Group(), m = new MeshPhysicalMaterial({ color: 0xd8180f, roughness: 0.25, clearcoat: 1 }); for (const s of [-1, 1]) { const b = box(size * 1.25, size * 0.12, size * 0.07, m, 0, 0, 0, size * 0.03); b.rotation.z = (s * Math.PI) / 4; g.add(b); } return shade(g); }
/** The flag of Japan on a board. */
export function hapon(w: number) { const g = new Group(), f = new Mesh(new PlaneGeometry(w, w * 0.667), new MeshStandardMaterial({ roughness: 0.6, map: print(900, 600, "#ffffff", [], (c) => { c.fillStyle = "#bc002d"; c.beginPath(); c.arc(450, 300, 180, 0, 7); c.fill(); }) })); f.position.z = w * 0.022; g.add(box(w, w * 0.667, w * 0.04, std(0xffffff, 0.6), 0, 0, 0, w * 0.008), f); return shade(g); }
/** A board that changes what it says. */
export class Flip { root = new Group(); private f: Mesh; private m: MeshStandardMaterial[]; constructor(texts: string[], w: number, h: number, bg: string, ink: string, size = 0.7) { const W = 768, H = Math.round((W * h) / w); this.m = texts.map((t) => new MeshStandardMaterial({ roughness: 0.55, map: print(W, H, bg, [{ text: t, size: H * size, y: H * 0.54, color: ink }]) })); this.f = new Mesh(new PlaneGeometry(w, h), this.m[0]); this.f.position.z = 0.016 + 0.01 * w; this.root.add(box(w * 1.03, h * 1.06, 0.03, std(bg, 0.5), 0, 0, 0, 0.01), this.f); shade(this.root); } set(i: number) { this.f.material = this.m[clamp(Math.floor(i), 0, this.m.length - 1)]; } }

// ---- street furniture ----
/** A stoplight: lamps from the top down, facing +x (the drivers coming at it). `pole` hangs it on a mast from the side. */
export class Stoplight {
  root = new Group(); head = new Group(); private l: MeshStandardMaterial[];
  constructor(pole = true, mast = 0) { const k = std(0x1b1d21, 0.5), y = std(0xf2b81a, 0.5), g = std(0x7d848d, 0.4, 0.5); this.l = [0xff2a18, 0xffb31a, 0x2cff6e].map((c) => std(c, 0.3, 0, { emissive: c, emissiveIntensity: 0 })); this.head.add(box(0.26, 1.36, 0.5, k, 0, 0, 0, 0.05), box(0.03, 1.5, 0.64, y, -0.12, 0, 0, 0.02)); this.l.forEach((m, i) => { const b = cyl(0.17, 0.17, 0.05, m, 0.14, 0.42 - i * 0.42, 0, 32); b.rotation.z = Math.PI / 2; const h = new Mesh(new CylinderGeometry(0.19, 0.19, 0.2, 28, 1, true, -1.7, 3.4), std(0x1b1d21, 0.5, 0, { side: DoubleSide })); h.rotation.z = -Math.PI / 2; h.position.set(0.22, 0.42 - i * 0.42, 0); this.head.add(b, h); }); if (pole) { this.root.add(cyl(0.09, 0.12, 5.9, g, -0.2, 2.95, -4.9), cyl(0.06, 0.07, 5.6, g, -0.2, 5.75, -2.2)); this.root.children[1].rotation.x = Math.PI / 2; } else if (mast) this.root.add(cyl(0.06, 0.06, mast, g, -0.05, -mast / 2 - 0.6, 0)); this.head.position.y = pole ? 4.95 : 0; this.root.add(this.head); shade(this.root); }
  set(s: "red" | "amber" | "green" | "off") { this.l.forEach((m, i) => { const on = ["red", "amber", "green"][i] === s; m.emissive.setHex([0xff0600, 0xff8a00, 0x00e03c][i]); m.emissiveIntensity = on ? [1.05, 1.1, 0.8][i] : 0; m.color.setHex([0xff2a18, 0xffb31a, 0x2cff6e][i]).multiplyScalar(on ? 0.22 : 0.06); }); }
}
/** A striped road barrier. */
export function harang(w = 1.2) { const g = new Group(), r = std(0xd8302a, 0.5), h = std(0xf4f2ec, 0.5); for (let i = 0; i < 6; i++) g.add(box(w / 6, 0.2, 0.05, i % 2 ? h : r, -w / 2 + (i + 0.5) * (w / 6), 0.62, 0, 0.004)); for (const s of [-1, 1]) for (const z of [-0.14, 0.14]) { const l = box(0.05, 0.76, 0.05, std(0xf2b81a, 0.5), s * w * 0.36, 0.36, z / 2, 0.006); l.rotation.x = z * 1.2; g.add(l); } return shade(g); }
/** A hollow-block wall with a sign every wall has. */
export function pader(lines: string[]) { const g = new Group(), f = new Mesh(new PlaneGeometry(6, 3), std(0xffffff, 0.95, 0, { map: print(1200, 600, "#b9b4aa", [], (c) => { const q = rnd(3); for (let y = 0; y < 10; y++) for (let x = -1; x < 16; x++) { const v = 172 + q() * 26; c.fillStyle = `rgb(${v},${v - 4},${v - 12})`; c.fillRect(x * 80 + (y % 2) * 40 + 2, y * 60 + 2, 76, 56); } }) })), s = board(lines, 1.9, 1.0, "#fbf7ea", "#c4161c", 0.62, "#c4161c"); f.position.z = 0.101; s.position.set(1.25, 1.75, 0.12); g.add(box(6, 3, 0.2, std(0xaaa69c, 0.95), 0, 1.5, 0), f, s); f.position.y = 1.5; return shade(g); }
/** A cobweb in a corner, spreading left and down from the origin. */
export function web(size = 0.3) { const g = new Group(), m = std(0xffffff, 0.5, 0, { emissive: 0xffffff, emissiveIntensity: 0.35, transparent: true, opacity: 0.85 }), t = size * 0.0075; for (let i = 0; i < 7; i++) { const a = (i / 6) * 1.7 + Math.PI * 0.95; g.add(tube([[0, 0, 0], [Math.cos(a) * size, Math.sin(a) * size, 0]], t, m, 1)); } for (let r = 1; r < 6; r++) { const p: V3[] = []; for (let i = 0; i <= 24; i++) { const a = (i / 24) * 1.7 + Math.PI * 0.95, d = r * 0.18 * size * (1 - 0.14 * Math.abs(Math.sin((i / 24) * 6 * Math.PI))); p.push([Math.cos(a) * d, Math.sin(a) * d, 0]); } g.add(tube(p, t * 0.8, m, 48)); } return g; }
/** A full cup of coffee. */
export function kape() { const g = new Group(), w = std(0xfdfbf4, 0.25); g.add(cyl(0.05, 0.038, 0.085, w, 0, 0.05, 0, 40), cyl(0.044, 0.044, 0.004, std(0x4a2a14, 0.12), 0, 0.0925, 0, 36), cyl(0.075, 0.05, 0.008, w, 0, 0.005, 0, 40)); const h = new Mesh(new TorusGeometry(0.026, 0.007, 12, 28), w); h.position.set(0.058, 0.052, 0); g.add(h); return shade(g); }
/** A long white beard for the chin of a helmet facing +z: curls, hanging from the origin. */
export function balbas() { const g = new Group(), w = std(0xf8f6f0, 0.95), q = rnd(7), n = 150, m = new InstancedMesh(new SphereGeometry(0.017, 12, 10), w, n), M = new Matrix4(); for (let i = 0; i < n; i++) { const v = i / n, half = 0.095 * (1 - 0.75 * v * v), a = (q() * 2 - 1) * half, s = 0.8 + 0.7 * q(); M.makeScale(s, s * 1.25, s); M.setPosition(a, -0.3 * v - 0.012 * q(), 0.075 + 0.03 * Math.cos((a / 0.1) * 1.4) + 0.012 * (q() - 0.5)); m.setMatrixAt(i, M); } m.frustumCulled = false; m.castShadow = true; g.add(m); for (const s of [-1, 1]) { const b = tube([[0, 0.012, 0.118], [s * 0.035, 0.02, 0.122], [s * 0.075, 0.0, 0.108], [s * 0.1, 0.03, 0.09]], 0.012, w); g.add(b); } return shade(g); }

// ---- the podium ----
export function podium() { const g = new Group(), n = (t: string, w: number, h: number, x: number, c: string) => { const b = box(w, h, 0.34, std(c, 0.5), x, h / 2, 0, 0.008), f = new Mesh(new PlaneGeometry(0.16, 0.16), new MeshStandardMaterial({ transparent: true, map: canvasTex(256, 256, (k) => { k.clearRect(0, 0, 256, 256); k.fillStyle = "#fff"; k.textAlign = "center"; k.textBaseline = "middle"; k.font = '900 230px "Arial Black", Arial'; k.fillText(t, 128, 138); }, true) })); f.position.set(x, h - 0.1, 0.1715); g.add(b, f); }; n("1", 0.4, 0.34, 0, "#d9a21b"); n("2", 0.36, 0.22, 0.385, "#9aa3ae"); return shade(g); }
/** A crown of points, to sit on whatever is first. */
export function korona(r = 0.06) { const g = new Group(), m = std(0xf2c02a, 0.2, 0.9); const b = cyl(r, r * 0.92, r * 0.5, m, 0, r * 0.25, 0, 40); g.add(b); for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283, c = new Mesh(new ConeGeometry(r * 0.24, r * 0.75, 12), m); c.position.set(Math.cos(a) * r * 0.86, r * 0.8, Math.sin(a) * r * 0.86); g.add(c, ball(r * 0.11, std(0xd8302a, 0.2), Math.cos(a) * r * 0.86, r * 1.2, Math.sin(a) * r * 0.86)); } return shade(g); }
/** The king of fruits, about 2r across, with shades on; its middle at the origin. */
export function durian(r = 0.16) {
  const g = new Group(), skin = std(0x9a9a2e, 0.75), n = 420, cone = new ConeGeometry(r * 0.105, r * 0.24, 6) as BufferGeometry, sp1 = new InstancedMesh(cone, skin, n), M = new Matrix4(), up = new Vector3(0, 1, 0), q = rnd(4), c = new Color(); cone.translate(0, r * 0.1, 0);
  for (let i = 0; i < n; i++) { const y = 1 - (2 * (i + 0.5)) / n, a = i * 2.39996, s = Math.sqrt(1 - y * y), d = new Vector3(Math.cos(a) * s, y, Math.sin(a) * s); M.compose(d.clone().multiply(new Vector3(r, r * 1.18, r)), new Quaternion().setFromUnitVectors(up, d), new Vector3(1, 0.85 + 0.35 * q(), 1)); sp1.setMatrixAt(i, M); sp1.setColorAt(i, c.setHSL(0.165 + 0.035 * q(), 0.72, 0.2 + 0.1 * q())); } skin.color.set(0xffffff);
  const body = ball(r * 0.98, std(0x4f5414, 0.8)); body.scale.y = 1.18; const stem = tube([[0, r * 1.15, 0], [r * 0.05, r * 1.45, 0], [r * 0.22, r * 1.62, 0]], r * 0.09, std(0x6b4a26, 0.9)); g.add(body, sp1, stem);
  const k = std(0x0c0d10, 0.08, 0.3), z = r * 1.13; for (const s of [-1, 1]) { const l = ball(1, k, s * r * 0.36, r * 0.3, z); l.scale.set(r * 0.3, r * 0.22, r * 0.1); g.add(l); } g.add(box(r * 0.3, r * 0.05, r * 0.05, k, 0, r * 0.36, z + r * 0.03), box(r * 1.9, r * 0.05, r * 0.05, k, 0, r * 0.36, z - r * 0.12)); return shade(g);
}
/** A tin with a slot for coins. */
export function lata(text: string, r = 0.13, h = 0.26) { const g = new Group(), m = std(0x1457a8, 0.35), l = std(0xc9cdd2, 0.25, 0.9), lab = new Mesh(new CylinderGeometry(r + 0.001, r + 0.001, h * 0.62, 64, 1, true, -1.25, 2.5), new MeshStandardMaterial({ roughness: 0.5, map: print(900, 430, "#ffffff", [{ text, size: 330, y: 228, color: "#1457a8" }]) })); lab.position.y = h * 0.5; g.add(cyl(r, r, h, m, 0, h / 2, 0, 64), lab, cyl(r * 1.03, r * 1.03, 0.016, l, 0, h, 0, 64), cyl(r * 1.03, r * 1.03, 0.014, l, 0, 0.007, 0, 64), box(r * 0.75, 0.004, 0.014, std(0x101114, 0.8), 0, h + 0.009, 0)); return shade(g); }
/** A doormat for uninvited guests. */
export function mat3(text: string, w = 2.2, h = 1.0) { const g = new Group(), f = new Mesh(new PlaneGeometry(w, h), new MeshStandardMaterial({ roughness: 0.95, map: print(1100, 500, "#a8642c", [{ text, size: 190, y: 262, color: "#fff4d6" }], (c) => { c.strokeStyle = "#5d3414"; c.lineWidth = 34; c.strokeRect(24, 24, 1052, 452); }) })); f.rotation.set(-Math.PI / 2, 0, 0); f.position.y = 0.022; g.add(box(w, 0.03, h, std(0x7a4520, 0.95), 0, 0.005, 0, 0.01), f); return shade(g); }
/** A spanning arrow lying on the road, pointing along −x. */
export function palaso(l: number, w: number, color: number) { const g = new Group(), m = new MeshBasicMaterial({ color, transparent: true, opacity: 0.92, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -6 }), a = new Mesh(new PlaneGeometry(l * 0.66, w * 0.42), m), t = new Mesh(new CircleGeometry(w * 0.62, 3), m); a.rotation.x = -Math.PI / 2; a.position.x = l * 0.17; t.rotation.set(-Math.PI / 2, 0, Math.PI); t.position.x = -l * 0.28; g.add(a, t); return g; }
export { ringOf, SphereGeometry };
