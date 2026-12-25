// The rotonda: a two-lane ring at dusk with four roads, a golden rooster in the middle and Christmas lights. Metres, the ring's middle at the origin.
// Seen from above with -z up, angle `a` runs counter-clockwise from +x, and so does the traffic: south is -90°, the first exit from there is east (0°).
import { BackSide, BoxGeometry, BufferAttribute, CatmullRomCurve3, CircleGeometry, Color, Euler, ExtrudeGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, type Object3D, PlaneGeometry, Quaternion, RepeatWrapping, RingGeometry, Shape, SphereGeometry, type Texture, Vector3 } from "three";
import { canvasTex, clamp, mix, rnd, shade, std, type V3 } from "../../../moto-gas/util";
import { Rooster } from "../../../moto-gas/rooster";
import { board, box, cyl } from "../../lib/props";
import { ball, ringOf } from "../../lib/props2";

export const RAD = Math.PI / 180, IN = 6.7, OUT = 9.4, EDGE = 11, SIDE = 1.9, NEAR = 26;
/** A spot on the ring. */
export const on = (R: number, a: number, y = 0): V3 => [R * Math.cos(a), y, -R * Math.sin(a)];
/** A spot on the road at angle e, d metres out; `side` + is the lane going out, - the lane coming in. */
export const arm = (e: number, d: number, side = 0, y = 0): V3 => [d * Math.cos(e) + side * Math.sin(e), y, -d * Math.sin(e) + side * Math.cos(e)];
/** In by the road at `from`, round the ring, out by the road at `to` (or round and round). `lane(a)`: metres from the middle. */
export class Route {
  private c: CatmullRomCurve3; readonly length: number;
  constructor(from: number, to: number, lane: (a: number) => number) {
    const p: V3[] = [40, 30, 21, 14].map((d) => arm(from, d, -SIDE)), a0 = from + 33 * RAD, a1 = to - 33 * RAD, n = Math.max(2, Math.round((a1 - a0) / 0.2)); for (let i = 0; i <= n; i++) { const a = mix(a0, a1, i / n); p.push(on(lane(a), a)); }
    this.c = new CatmullRomCurve3([...p, ...[14, 21, 30, 40].map((d) => arm(to, d, SIDE))].map((q) => new Vector3(...q)), false, "centripetal"); this.c.arcLengthDivisions = 600; this.length = this.c.getLength();
  }
  /** `s` metres along: where, which way (for `unit.place`) and how sharply it bends (+ left). */
  at(s: number): { at: V3; turn: number; bend: number } { const L = this.length, u = clamp(s / L, 0.001, 0.999), p = this.c.getPointAt(u), d = this.c.getTangentAt(u), e = this.c.getTangentAt(Math.min(1, u + 1 / L)); return { at: [p.x, 0, p.z], turn: Math.atan2(d.z, -d.x), bend: d.z * e.x - d.x * e.z }; }
  /** How far along it passes closest to a spot. */
  near(q: V3): number { let best = 0, m = 1e9; for (let i = 0; i <= 800; i++) { const p = this.c.getPointAt(i / 800), d = Math.hypot(p.x - q[0], p.z - q[2]); if (d < m) { m = d; best = i / 800; } } return best * this.length; }
}
const line = (color: number) => new MeshStandardMaterial({ color, roughness: 0.75, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
const flat = (g: Group, geo: PlaneGeometry | RingGeometry | CircleGeometry, m: MeshStandardMaterial, x = 0, z = 0, turn = 0, y = -0.004) => { const o = new Mesh(geo, m); o.rotation.set(-Math.PI / 2, 0, turn); o.position.set(x, y, z); g.add(o); return o; };

export class Rotonda {
  near = new Group(); far = new Group(); private bulbs: InstancedMesh; private hues: Color[] = []; private n: number; lamps: V3[] = [];
  constructor(asphalt: Texture, rooster: Object3D) {
    const N = this.near, a = asphalt.clone(); a.wrapS = a.wrapT = RepeatWrapping; a.repeat.set(14, 14); a.needsUpdate = true; const tar = std(0xa9a6a8, 0.92, 0, { map: a, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }), white = line(0xf6f3ea), yellow = line(0xf2b81a);
    flat(N, new CircleGeometry(NEAR, 96), tar, 0, 0, 0, -0.006); for (let i = 0; i < 24; i++) flat(N, new RingGeometry(7.98, 8.12, 8, 1, i * 15 * RAD, 7.5 * RAD), white); flat(N, new RingGeometry(5.16, 5.3, 128), yellow);
    const trees: V3[] = []; for (let q = 0; q < 4; q++) { const e = q * 90 * RAD, at = (d: number, s: number) => arm(e, d, s);
      flat(N, new RingGeometry(10.8, 10.94, 24, 1, e + 26 * RAD, 38 * RAD), white); for (const s of [-0.09, 0.09]) { const p = at(20.2, s); flat(N, new PlaneGeometry(11.6, 0.08), yellow, p[0], p[2], e); }
      for (let i = 0; i < 5; i++) { const p = at(12.0, -0.55 - i * 0.68), t = new Mesh(new CircleGeometry(0.3, 3), white); t.rotation.set(-Math.PI / 2, 0, e); t.position.set(p[0], -0.004, p[2]); N.add(t); } // give way
      for (let i = 0; i < 9; i++) { const p = at(15.4, -3.1 + i * 0.775); flat(N, new PlaneGeometry(1.7, 0.4), white, p[0], p[2], e); }
      // The pavement between two roads.
      const s = new Shape(), c = 28 * RAD, r = 11.35, W = 3.75; s.moveTo(NEAR, W); s.lineTo(15.4, W); s.quadraticCurveTo(12.6, W, r * Math.cos(c), r * Math.sin(c)); s.absarc(0, 0, r, c, Math.PI / 2 - c, false); s.quadraticCurveTo(W, 12.6, W, 15.4); s.lineTo(W, NEAR); s.lineTo(NEAR, NEAR); s.closePath();
      const walk = new Mesh(new ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: false, curveSegments: 24 }), [std(0x9d968e, 0.95), std(0xe9e4d6, 0.8)]); walk.rotation.set(-Math.PI / 2, 0, e); walk.receiveShadow = true; N.add(walk);
      const g2 = new Shape(); g2.moveTo(23, 6); g2.quadraticCurveTo(12.5, 7, 11.6, 11.6); g2.quadraticCurveTo(7, 12.5, 6, 23); g2.lineTo(23, 23); const lawn = new Mesh(new ExtrudeGeometry(g2, { depth: 0.19, bevelEnabled: false, curveSegments: 20 }), std(0x4f8a3c, 1)); lawn.rotation.set(-Math.PI / 2, 0, e); lawn.receiveShadow = true; N.add(lawn);
      const m = e + 45 * RAD, L = on(14.6, m), post = std(0x3b4048, 0.4, 0.6), top = on(13.2, m, 5.6); N.add(cyl(0.06, 0.09, 5.6, post, L[0], 2.8, L[2], 14)); const k = box(1.7, 0.07, 0.07, post, (L[0] + top[0]) / 2, 5.6, (L[2] + top[2]) / 2); k.rotation.y = m; const hd = box(0.5, 0.07, 0.2, std(0xfff2d0, 0.4, 0, { emissive: 0xffd9a0, emissiveIntensity: 2.4 }), top[0], 5.55, top[2]); hd.rotation.y = m; N.add(k, hd); this.lamps.push(top);
      const qn = rnd(3 + q); for (const [d, off] of [[17.5, 0.22], [18.6, -0.24], [21.5, 0.05]]) { const p = on(d, m + off), h = 0.9 + 0.5 * qn(); N.add(cyl(0.1 * h, 0.15 * h, 2.2 * h, std(0x6d5038, 0.9), p[0], 1.1 * h, p[2], 10)); trees.push([p[0], h, p[2]]); }
    }
    { const n = 520, m = new InstancedMesh(new SphereGeometry(0.19, 8, 6), std(0xffffff, 0.95), n * trees.length), M = new Matrix4(), z = rnd(77), c = new Color(), Q = new Quaternion(), E = new Euler(); trees.forEach(([x, h, y], k) => { for (let i = 0; i < n; i++) { const u = z() * 6.283, v = z() * 2 - 1, R = (1.25 + 0.35 * Math.sin(u * 3 + k)) * Math.cbrt(0.35 + 0.65 * z()), f = Math.sqrt(1 - v * v); Q.setFromEuler(E.set(z() * 6, z() * 6, z() * 6)); M.compose(new Vector3(x + R * f * Math.cos(u) * h, (2.85 + 0.85 * R * v) * h, y + R * f * Math.sin(u) * h), Q, new Vector3(1, 0.6, 1).multiplyScalar(h * (0.7 + 0.7 * z()))); m.setMatrixAt(k * n + i, M); m.setColorAt(k * n + i, c.setHSL(0.27 + 0.05 * z(), 0.55, 0.035 + 0.07 * (0.5 + 0.5 * v) + 0.03 * z())); } }); m.frustumCulled = false; N.add(m); }
    // The island: a kerb in black and yellow, grass, flowers, the bird of the barangay on its pedestal.
    const grass = std(0x5a9a42, 1), kY = std(0xf2b81a, 0.7), kK = std(0x1e2024, 0.7), stone = std(0xe6dfd0, 0.8), gold = std(0xe6a81c, 0.24, 0.85, { envMapIntensity: 1.7 }); for (let i = 0; i < 32; i++) { const p = on(4.98, (i + 0.5) * 11.25 * RAD, 0.12), b = box(0.22, 0.24, 0.985, i % 2 ? kY : kK, ...p, 0.02); b.rotation.y = (i + 0.5) * 11.25 * RAD; N.add(b); }
    const mound = new Mesh(new SphereGeometry(4.95, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2), grass); mound.scale.y = 0.13; N.add(mound); const qf = rnd(9), fl = [0xe8315b, 0xffc928, 0xffffff, 0xf2762e].map((c) => std(c, 0.8)); for (let i = 0; i < 90; i++) { const u = (i / 90) * 6.283, R = 4.1 + 0.35 * qf(); N.add(ball(0.09 + 0.05 * qf(), fl[Math.floor(i / 5) % 4], ...on(R, u, 0.36 + 0.06 * qf()))); }
    N.add(cyl(1.75, 1.95, 0.5, stone, 0, 0.75, 0, 8), cyl(1.15, 1.35, 1.9, stone, 0, 1.9, 0, 8), cyl(1.4, 1.2, 0.2, stone, 0, 2.93, 0, 8)); for (let i = 0; i < 4; i++) { const p = on(1.27, (45 + i * 90) * RAD, 1.95), s = board(["MABUHAY!", "BRGY. PAIKOT"], 1.75, 0.8, "#a3161b", "#ffe9a8", 0.6, "#ffe9a8"); s.position.set(...p); s.rotation.y = (135 + i * 90) * RAD; N.add(s); }
    const bird = new Rooster(rooster); bird.pose({ at: [0, 3.0, 0] }); bird.root.scale.setScalar(5.6); bird.root.traverse((o) => { const m = o as Mesh; if (m.isMesh) m.material = gold; }); this.bird = bird.root; N.add(bird.root);
    shade(N);
    // Christmas lights from over the bird to eight posts on the kerb.
    const pts: V3[] = [], post = std(0x4a4f58, 0.5, 0.5); for (let i = 0; i < 8; i++) { const A = (22.5 + i * 45) * RAD, p = on(4.55, A), h = 2.9; N.add(cyl(0.035, 0.045, h, post, p[0], h / 2, p[2], 10)); for (let k = 0; k <= 13; k++) { const u = k / 13, R = mix(0.12, 4.55, u); pts.push(on(R, A, mix(6.6, h, u) - 2.3 * u * (1 - u))); } const B = A + 45 * RAD; for (let k = 1; k < 9; k++) { const u = k / 9, P = on(4.55, A), Q = on(4.55, B); pts.push([mix(P[0], Q[0], u), h - 1.5 * u * (1 - u), mix(P[2], Q[2], u)]); } }
    this.n = pts.length; this.bulbs = new InstancedMesh(new SphereGeometry(0.052, 10, 8), new MeshBasicMaterial({ toneMapped: false }), this.n); const M = new Matrix4(); pts.forEach((p, i) => { M.setPosition(...p); this.bulbs.setMatrixAt(i, M); this.hues.push(new Color([0xff3b30, 0xffc21a, 0x2fd66a, 0x3aa0ff, 0xff5fb0][i % 5])); }); this.bulbs.frustumCulled = false; N.add(this.bulbs);
    // ---- behind, out of focus: the sky, the town ----
    const S = this.far, g = new SphereGeometry(100, 32, 48), P = g.attributes.position, col = new Float32Array(P.count * 3), sky: [number, Color][] = [[0, new Color(0xffb27a)], [0.1, new Color(0xf58a6a)], [0.26, new Color(0xa8618f)], [0.5, new Color(0x45468f)], [1, new Color(0x1a2358)]], c = new Color(); for (let i = 0; i < P.count; i++) { const u = clamp(P.getY(i) / 85); let k = 0; while (k < sky.length - 2 && u > sky[k + 1][0]) k++; c.copy(sky[k][1]).lerp(sky[k + 1][1], clamp((u - sky[k][0]) / (sky[k + 1][0] - sky[k][0]))); col.set([c.r, c.g, c.b], i * 3); }
    g.setAttribute("color", new BufferAttribute(col, 3)); const dome = new Mesh(g, new MeshBasicMaterial({ vertexColors: true, side: BackSide, fog: false, toneMapped: false })); dome.renderOrder = -5; S.add(dome); flat(S, new CircleGeometry(95, 64), std(0x9d968e, 1), 0, 0, 0, -0.05); for (let k = 0; k < 4; k++) { const e = k * 90 * RAD, p = arm(e, 55); flat(S, new PlaneGeometry(72, 7.5), std(0x4a474c, 0.95), p[0], p[2], e, -0.03); flat(S, new PlaneGeometry(72, 0.26), yellow, p[0], p[2], e, -0.02); }
    const q = rnd(21), walls = [0xd9b48a, 0xc9735c, 0x7f9cc0, 0xd8a24a, 0x9db08a, 0xb9a9b8], win = [0, 1, 2].map((s) => { const pic = (lit: boolean) => canvasTex(256, 256, (x) => { x.fillStyle = lit ? "#000" : "#fff"; x.fillRect(0, 0, 256, 256); const z = rnd(30 + s); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const L = z() < 0.62; x.fillStyle = lit ? (L ? ["#ffcf7a", "#ffe3ae", "#ffb65a"][Math.floor(z() * 3)] : "#000") : "#59606e"; x.fillRect(16 + i * 62, 18 + j * 62, 38, 34); } }, true); return [pic(false), pic(true)] as const; });
    const house = (p: V3, turn: number, i: number, h: number) => { const [m, e] = win[i % 3], o = new Mesh(new BoxGeometry(5, h, 4.4), new MeshStandardMaterial({ color: walls[Math.floor(q() * 6)], roughness: 0.9, map: m, emissive: 0xffffff, emissiveMap: e, emissiveIntensity: 1.15 })); o.position.set(p[0], h / 2, p[2]); o.rotation.y = turn; S.add(o); };
    for (let i = 0; i < 52; i++) { const A = (i / 52) * 6.283, k = Math.abs(((A / RAD + 45) % 90) - 45); if (k > 13) house(on(31 + q() * 10, A), A, i, 5 + q() * 9 * (i % 3 ? 1 : 1.7)); } for (let k = 0; k < 4; k++) for (const s of [-1, 1]) for (let i = 0; i < 8; i++) house(arm(k * 90 * RAD, 30 + i * 5.4, s * 8.2), k * 90 * RAD, i + k, 4 + q() * 7);
    for (let k = 0; k < 4; k++) for (const s of [-1, 1]) for (const d of [30, 42]) { const p = arm(k * 90 * RAD, d, s * 4.6); S.add(ball(0.32, new MeshStandardMaterial({ color: 0xffe3b0, emissive: 0xffcf8a, emissiveIntensity: 3 }), p[0], 5.6, p[2])); }
  }
  bird!: Object3D;
  /** The Christmas lights chase each other. */
  twinkle(t: number) { const c = new Color(); for (let i = 0; i < this.n; i++) this.bulbs.setColorAt(i, c.copy(this.hues[i]).multiplyScalar(0.35 + 0.85 * clamp(0.5 + 0.9 * Math.sin(t * 6 + i * 1.3)))); this.bulbs.instanceColor!.needsUpdate = true; }
}
/** Words lying on the road, bright enough for dusk; up the picture is -z at turn 0. */
export function sulat(text: string, w: number, l: number, color: string) { const W = 1024, H = Math.round((W * l) / w), m = new Mesh(new PlaneGeometry(w, l), new MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -6, map: canvasTex(W, H, (c) => { c.clearRect(0, 0, W, H); c.fillStyle = color; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `900 ${H * 0.86}px "Arial Black", Arial`; c.fillText(text, W / 2, H * 0.53, W * 0.97); }, true) })); m.rotation.x = -Math.PI / 2; m.position.y = 0.01; m.renderOrder = 4; const g = new Group(); g.add(m); return g; }
/** A string of Christmas lights over the XRM, a parol on its tail. */
export class Pamasko { root = new Group(); parol = new Group(); private m: MeshStandardMaterial[];
  constructor() { this.m = [0xff2a20, 0xffc21a, 0x24d060, 0x2f8dff].map((c) => std(c, 0.3, 0, { emissive: c, emissiveIntensity: 0 })); for (const s of [-1, 1]) for (let i = 0; i < 26; i++) { const u = i / 25, x = mix(-0.55, 0.9, u), y = (u < 0.35 ? mix(0.92, 0.6, u / 0.35) : mix(0.6, 0.8, (u - 0.35) / 0.65)) - 0.05 * Math.abs(Math.sin(u * 15)), z = s * (0.15 + 0.045 * Math.sin(u * 3.1)); this.root.add(ball(0.019, this.m[i % 4], x, y, z)); }
    const st = new Shape(); for (let i = 0; i < 10; i++) { const a = i * 36 * RAD + Math.PI / 2, r = i % 2 ? 0.1 : 0.24; st[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } const star = new Mesh(new ExtrudeGeometry(st, { depth: 0.03, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.02 }), this.m[1]); star.position.z = -0.015; this.parol.add(star, ringOf(0.25, 0.012, this.m[0])); this.parol.children[1].rotation.x = 0; for (const s of [-1, 1]) for (let i = 0; i < 6; i++) this.parol.add(box(0.012, 0.2, 0.006, this.m[(i % 3) + 1], s * (0.1 + 0.012 * i), -0.3, 0, 0.001)); }
  set(t: number, on: boolean) { this.m.forEach((m, i) => { const k = on && Math.floor(t * 5 + i) % 2 === 0 ? 1 : 0; m.emissiveIntensity = k ? 1.9 : 0; }); } }
