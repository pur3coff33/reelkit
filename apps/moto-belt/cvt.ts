// The scooter's belt drive (CVT), built from its real geometry. 1 unit = 10 cm. Seen from the scooter's left (+z towards
// the viewer, front of the scooter at -x): the engine's pulley at x = -HALF, the rear wheel's at x = +HALF.
// The front pulley's inner half slides as the rollers ("flyballs") fly outward, the belt climbs, and because its length
// is fixed it sinks in the rear pulley: r2 is solved from r1.
import {
  BufferAttribute, BufferGeometry, CanvasTexture, Color, CylinderGeometry, DoubleSide, DynamicDrawUsage, ExtrudeGeometry, Group,
  LatheGeometry, Mesh, MeshStandardMaterial, Plane, RepeatWrapping, Shape, ShapeGeometry, SRGBColorSpace, Vector2, Vector3,
} from "three";

export const HALF = 1.35;
const D = HALF * 2, TAN = Math.tan((14 * Math.PI) / 180);
export const R1_SLOW = 0.36, R1_FAST = 0.66;
const R2_SLOW = 0.72;
const BELT_W = 0.27, BELT_IN = 0.19, BELT_H = 0.125;

/** Belt length for pulley radii r1 (front) and r2 (rear), open belt. */
const lengthOf = (r1: number, r2: number) => {
  const b = Math.asin((r1 - r2) / D);
  return 2 * D * Math.cos(b) + r1 * (Math.PI + 2 * b) + r2 * (Math.PI - 2 * b);
};
export const LENGTH = lengthOf(R1_SLOW, R2_SLOW);
export function rearRadius(r1: number) {
  let lo = 0.1, hi = 1.2;
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (lengthOf(r1, m) < LENGTH) lo = m; else hi = m; }
  return (lo + hi) / 2;
}

export type P2 = { x: number; y: number; nx: number; ny: number; z?: number };
/** The belt's closed path at arc length s: from the top of the rear pulley forward along the top run, round the front
 *  pulley, back along the bottom, round the rear one. n points outward (the belt's flat back). */
export function beltPath(r1: number, r2: number) {
  const b = Math.asin((r1 - r2) / D), run = D * Math.cos(b);
  const front = r1 * (Math.PI + 2 * b), rear = r2 * (Math.PI - 2 * b), total = 2 * run + front + rear;
  const a0 = Math.PI / 2 - b, a1 = -a0;
  return (s0: number): P2 => {
    let s = ((((s0 / LENGTH) % 1) + 1) % 1) * total;
    if (s < run) {
      const t = s / run, nx = Math.cos(a0), ny = Math.sin(a0);
      const ax = HALF + r2 * nx, ay = r2 * ny, bx = -HALF + r1 * nx, by = r1 * ny;
      return { x: ax + (bx - ax) * t, y: ay + (by - ay) * t, nx, ny };
    }
    s -= run;
    if (s < front) { const a = a0 + s / r1; return { x: -HALF + r1 * Math.cos(a), y: r1 * Math.sin(a), nx: Math.cos(a), ny: Math.sin(a) }; }
    s -= front;
    if (s < run) {
      const t = s / run, nx = Math.cos(a1), ny = Math.sin(a1);
      const ax = -HALF + r1 * nx, ay = r1 * ny, bx = HALF + r2 * nx, by = r2 * ny;
      return { x: ax + (bx - ax) * t, y: ay + (by - ay) * t, nx, ny };
    }
    s -= run;
    const a = a1 + s / r2;
    return { x: HALF + r2 * Math.cos(a), y: r2 * Math.sin(a), nx: Math.cos(a), ny: Math.sin(a) };
  };
}

// ---- textures ----
export const rnd = (seed: number) => { let s = seed >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };
export function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = false) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = SRGBColorSpace; return t;
}
/** Concentric lathe marks (a lathe's u runs round, v across it). */
let turned: CanvasTexture | undefined;
const turnedTex = () => (turned ??= canvasTex(8, 512, (g) => { const r = rnd(5); for (let y = 0; y < 512; y++) { const v = 150 + r() * 80; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(0, y, 8, 1); } }));
let grit: CanvasTexture | undefined;
export const gritTex = () => (grit ??= canvasTex(512, 512, (g) => {
  const r = rnd(9); g.fillStyle = "#888"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 26000; i++) { const v = 90 + r() * 120; g.fillStyle = `rgba(${v},${v},${v},.5)`; g.fillRect(r() * 512, r() * 512, 1 + r() * 2.2, 1 + r() * 2.2); }
}));

const steel = (color: number, rough = 0.32, metal = 0.95) => new MeshStandardMaterial({ color, roughness: rough, metalness: metal, bumpMap: turnedTex(), bumpScale: 0.5, side: DoubleSide, envMapIntensity: 1.1 });
const MAT = {
  alu: () => steel(0xb4bac3, 0.27), plate: () => steel(0x858c97, 0.42), dark: () => steel(0x666e79, 0.36), gold: () => steel(0xc99a3f, 0.34),
  cut: () => new MeshStandardMaterial({ color: 0xd2452f, roughness: 0.55, metalness: 0.1, side: DoubleSide }),
  nylon: () => new MeshStandardMaterial({ color: 0xf07f1c, roughness: 0.45, metalness: 0 }),
};

/** Smooth normals only across shallow angles, so turned parts keep crisp edges. */
function crease(geo: BufferGeometry, limit = Math.cos(0.6)) {
  geo.computeVertexNormals();
  const p = geo.attributes.position as BufferAttribute, n = geo.attributes.normal as BufferAttribute;
  const face: [number, number, number][] = [], at = new Map<string, number[]>();
  for (let i = 0; i < p.count; i++) {
    face.push([n.getX(i), n.getY(i), n.getZ(i)]);
    const k = `${Math.round(p.getX(i) * 1e4)},${Math.round(p.getY(i) * 1e4)},${Math.round(p.getZ(i) * 1e4)}`;
    if (!at.has(k)) at.set(k, []);
    at.get(k)!.push(i);
  }
  for (const ids of at.values()) for (const i of ids) {
    const f = face[i]; let x = 0, y = 0, z = 0;
    for (const j of ids) { const q = face[j]; if (f[0] * q[0] + f[1] * q[1] + f[2] * q[2] > limit) { x += q[0]; y += q[1]; z += q[2]; } }
    const l = Math.hypot(x, y, z) || 1; n.setXYZ(i, x / l, y / l, z / l);
  }
}

/** A part turned about z. `profile` is [radius, z] round the solid. Cut: only its rear half (x >= 0), with the section
 *  faces painted red like a workshop training model. */
function turnedPart(profile: [number, number][], mat: MeshStandardMaterial, cut: boolean) {
  const g = new Group();
  const pts = [...profile, profile[0]].map(([r, z]) => new Vector2(r, z));
  const lathe = new LatheGeometry(pts, cut ? 72 : 128, 0, cut ? Math.PI : Math.PI * 2);
  lathe.rotateX(Math.PI / 2);
  const geo = lathe.toNonIndexed(); crease(geo);
  const m = new Mesh(geo, mat); m.castShadow = m.receiveShadow = true; g.add(m);
  if (cut) {
    const shape = new Shape(profile.map(([r, z]) => new Vector2(r, z)));
    for (const s of [1, -1]) {
      const cap = new ShapeGeometry(shape), p = cap.attributes.position as BufferAttribute;
      for (let i = 0; i < p.count; i++) p.setXYZ(i, -0.001, s * p.getX(i), p.getY(i));
      cap.computeVertexNormals();
      const nn = cap.attributes.normal as BufferAttribute; for (let i = 0; i < nn.count; i++) nn.setXYZ(i, s, 0, 0); // drawn from its back for s = 1, which flips it
      const c = new Mesh(cap, MAT.cut()); (c.material as MeshStandardMaterial).side = DoubleSide; c.receiveShadow = true; g.add(c);
    }
  }
  return g;
}

const RIM = 0.86;
/** How far a cone face opens at radius r. */
const cone = (r: number) => (r - 0.2) * TAN;

function fins(n: number, r0: number, r1: number, h: number, mat: MeshStandardMaterial) {
  const g = new Group();
  for (let i = 0; i < n; i++) {
    const s = new Shape(); s.moveTo(r0, -0.012); s.quadraticCurveTo((r0 + r1) / 2, 0.05, r1, 0.09); s.lineTo(r1, 0.12); s.quadraticCurveTo((r0 + r1) / 2, 0.08, r0, 0.016); s.closePath();
    const m = new Mesh(new ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 5 }), mat);
    m.rotation.z = (i / n) * Math.PI * 2; m.castShadow = true; g.add(m);
  }
  return g;
}

const TEETH = 44, SUB = 20, SEG = TEETH * SUB, RING = 12;
export type BeltState = { offset: number; wear: number; heat: number; at: (s: number) => P2; open?: boolean };

const C = { base: new Color(0x2b2d31), glaze: new Color(0x453e38), cord: new Color(0xc98a45), hot: new Color(0xff5a1e), dark: new Color(0x050505) };

export class Cvt {
  root = new Group(); front = new Group(); rear = new Group(); belt: Mesh; rollers: Mesh[] = [];
  private slideF = new Group(); private slideR = new Group(); private geo = new BufferGeometry(); private caps: Mesh[] = []; private fray: Mesh[] = [];

  constructor(readonly cutaway = false) {
    const c = cutaway;
    // Front, outer half: fixed on the crank, with the cooling fan cast on its back (towards the viewer).
    this.front.add(turnedPart([[0.12, 0], [0.2, 0], [RIM, cone(RIM)], [RIM, cone(RIM) + 0.05], [0.34, 0.16], [0.12, 0.2]], MAT.plate(), c));
    if (!c) { const f = fins(18, 0.36, 0.83, 0.2, MAT.alu()); f.position.z = 0.13; this.front.add(f); }
    // Front, inner half: slides on the shaft; its back is the ramp the rollers push against.
    this.slideF.add(turnedPart([[0.16, 0], [0.2, 0], [RIM, -cone(RIM)], [RIM, -0.6], [0.8, -0.6], [0.8, -0.46], [0.74, -0.43], [0.3, -0.21], [0.24, -0.42], [0.16, -0.42]], MAT.dark(), c));
    this.front.add(this.slideF, turnedPart([[0.12, -0.72], [0.72, -0.72], [0.76, -0.66], [0.76, -0.64], [0.12, -0.64]], MAT.gold(), c));
    const cyl = (r: number, h: number, z: number, mat: MeshStandardMaterial, n = 32) => { const m = new Mesh(new CylinderGeometry(r, r, h, n), mat); m.rotation.x = Math.PI / 2; m.position.z = z; m.castShadow = true; return m; };
    this.front.add(cyl(0.12, 1.35, -0.42, MAT.alu()), cyl(0.2, 0.12, 0.27, MAT.dark(), 6));
    for (let i = 0; i < 6; i++) {
      const m = new Mesh(new CylinderGeometry(0.105, 0.105, 0.2, 32), MAT.nylon());
      m.add(new Mesh(new CylinderGeometry(0.06, 0.06, 0.208, 20), MAT.gold()));
      m.castShadow = true; this.rollers.push(m); this.front.add(m);
    }
    // Rear, inner half fixed; the outer half slides; the clutch bell sits outside it.
    this.rear.add(turnedPart([[0.12, 0], [0.2, 0], [RIM, -cone(RIM)], [RIM, -cone(RIM) - 0.05], [0.3, -0.14], [0.12, -0.14]], MAT.alu(), false));
    this.slideR.add(turnedPart([[0.16, 0], [0.2, 0], [RIM, cone(RIM)], [RIM, cone(RIM) + 0.05], [0.32, 0.14], [0.16, 0.14]], MAT.alu(), false));
    this.rear.add(this.slideR, turnedPart([[0.12, 0.64], [0.72, 0.64], [0.78, 0.59], [0.78, 0.44], [0.74, 0.44], [0.74, 0.58], [0.12, 0.58]], MAT.dark(), false));
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, h = cyl(0.085, 0.02, 0.632, new MeshStandardMaterial({ color: 0x15171a, roughness: 0.9 })); h.position.x = 0.46 * Math.cos(a); h.position.y = 0.46 * Math.sin(a); this.rear.add(h); }
    this.rear.add(cyl(0.12, 1.3, 0, MAT.alu()), cyl(0.2, 0.12, 0.69, MAT.gold(), 6));
    this.front.position.x = -HALF; this.rear.position.x = HALF;
    this.root.add(this.front, this.rear);

    const mat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.74, metalness: 0, bumpMap: gritTex(), bumpScale: 1.2, side: DoubleSide });
    if (c) {
      mat.clippingPlanes = [new Plane(new Vector3(1, 0, 0), HALF)];
      const sh = new Shape([[-BELT_W / 2, 0.0375], [BELT_W / 2, 0.0375], [BELT_W / 2, 0], [BELT_IN / 2, -0.1], [-BELT_IN / 2, -0.1], [-BELT_W / 2, 0]].map(([a, b]) => new Vector2(a, b)));
      for (let i = 0; i < 2; i++) { const m = new Mesh(new ShapeGeometry(sh), new MeshStandardMaterial({ color: 0x3a3d42, roughness: 0.9, side: DoubleSide })); m.rotation.y = -Math.PI / 2; this.caps.push(m); this.root.add(m); }
    }
    const nV = (SEG + 1) * RING, uv = new Float32Array(nV * 2), idx: number[] = [];
    this.geo.setAttribute("position", new BufferAttribute(new Float32Array(nV * 3), 3).setUsage(DynamicDrawUsage));
    this.geo.setAttribute("color", new BufferAttribute(new Float32Array(nV * 3), 3).setUsage(DynamicDrawUsage));
    for (let i = 0; i <= SEG; i++) for (let k = 0; k < RING; k++) { const q = (i * RING + k) * 2; uv[q] = (i / SEG) * 26; uv[q + 1] = k * 0.17; }
    for (let i = 0; i < SEG; i++) for (let k = 0; k < RING; k += 2) { const a = i * RING + k, b = a + 1, e = a + RING, d = e + 1; idx.push(a, e, b, b, e, d); }
    this.geo.setAttribute("uv", new BufferAttribute(uv, 2)); this.geo.setIndex(idx);
    this.belt = new Mesh(this.geo, mat); this.belt.castShadow = this.belt.receiveShadow = true; this.belt.frustumCulled = false;
    this.root.add(this.belt);
  }

  /** Torn cords at both ends of a broken belt. */
  private tear(st: BeltState, z0: number) {
    if (!this.fray.length) { const g = new CylinderGeometry(0.0035, 0.002, 1, 5); g.translate(0, 0.5, 0); const m = new MeshStandardMaterial({ color: 0xd8a262, roughness: 0.9 }); for (let i = 0; i < 44; i++) { const f = new Mesh(g, m); this.fray.push(f); this.root.add(f); } }
    const r = rnd(31), up = new Vector3(0, 1, 0), d = new Vector3();
    this.fray.forEach((f, i) => {
      f.visible = !!st.open; if (!st.open) return;
      const e = i % 2, p = st.at(e ? LENGTH : 0), q = st.at(e ? LENGTH - 0.05 : 0.05), a = r(), b = r(), c = r();
      f.position.set(p.x, p.y, z0 + (p.z ?? 0) + (a - 0.5) * BELT_W * 0.85);
      d.set(p.x - q.x, p.y - q.y, (p.z ?? 0) - (q.z ?? 0)).normalize(); d.x += p.nx * (b - 0.5) * 1.1; d.y += p.ny * (b - 0.5) * 1.1; d.z += (c - 0.5) * 0.9;
      f.quaternion.setFromUnitVectors(up, d.normalize()); f.scale.set(1, 0.04 + 0.11 * c, 1);
    });
  }

  /** Belt centre z: its outer edge rides on the front pulley's fixed face. */
  beltZ(r1: number) { return cone(r1) - BELT_W / 2; }

  /** r1: the belt's radius on the front pulley. a1, a2: how far the pulleys have turned (radians). */
  pose(r1: number, a1: number, a2: number) {
    const r2 = rearRadius(r1), zc = this.beltZ(r1), w = BELT_W / 2;
    this.slideF.position.z = zc - w + cone(r1);
    this.rear.position.z = zc - w + cone(r2);
    this.slideR.position.z = BELT_W - 2 * cone(r2);
    if (!this.cutaway) this.front.rotation.z = a1;
    this.rear.rotation.z = a2;
    // The rollers fly out as the ratio changes, pinched between the ramp and the back plate.
    const k = (r1 - R1_SLOW) / (R1_FAST - R1_SLOW);
    this.rollers.forEach((m, i) => {
      const a = Math.PI / 2 + (i / 6) * Math.PI * 2, rr = 0.36 + 0.3 * k;
      m.position.set(rr * Math.cos(a), rr * Math.sin(a), -0.535);
      m.rotation.set(0, 0, a); m.rotateY(-k * 4);
      m.visible = !this.cutaway || Math.cos(a) > -0.1;
    });
    this.caps.forEach((m, i) => { m.position.set(-HALF - 0.001, (i ? -1 : 1) * r1, zc); m.scale.y = i ? -1 : 1; });
    return r2;
  }

  setBelt(st: BeltState, z0: number) {
    const pos = this.geo.attributes.position as BufferAttribute, col = this.geo.attributes.color as BufferAttribute, c = new Color();
    for (let i = 0; i <= SEG; i++) {
      const s = (i / SEG) * LENGTH, p = st.at(st.open ? s : s + st.offset);
      // Cogs: a rounded tooth profile under the belt; wear thins the rubber and opens cracks at the roots.
      const tooth = Math.min(1, Math.max(0, 1.9 * Math.sin((Math.PI * (i % SUB)) / SUB)));
      const id = Math.floor(i / SUB) % TEETH, wob = Math.abs(Math.sin(id * 12.9898) * 43758.5453) % 1;
      // A crack opens at a root (widest there) and, on the worst teeth, a second one splits the cog itself.
      const j = i % SUB, near = Math.min(j, SUB - j), wobR = Math.abs(Math.sin((Math.round(i / SUB) % TEETH) * 12.9898) * 43758.5453) % 1, split = 6 + Math.floor(wob * 8);
      const crack = near <= 1 ? Math.max(0, st.wear * 1.7 - wobR * 0.6) * (near ? 0.35 : 1) : j === split && wob > 0.45 ? Math.max(0, st.wear * 1.3 - 0.5) : 0, thin = 1 - 0.22 * st.wear;
      const top = BELT_H * 0.3 * thin, line = -0.004, cogs = -BELT_H * (0.32 + 0.5 * tooth * (1 - 0.3 * st.wear * wob)) * thin;
      const root = cogs + Math.min(tooth > 0.5 ? 0.075 : 0.05, crack * 0.075);
      const wT = (BELT_W / 2) * (1 - 0.1 * st.wear), wM = wT - 0.006, wB = (BELT_IN / 2) * (1 - 0.1 * st.wear), z = z0 + (p.z ?? 0);
      // Four faces and two cord strips, each with its own vertices: back, strip, side, underside, side, strip.
      const P: [number, number][] = [[-wT, top], [wT, top], [wT, top], [wM, line], [wM, line], [wB, root], [wB, root], [-wB, root], [-wB, root], [-wM, line], [-wM, line], [-wT, top]];
      for (let k = 0; k < RING; k++) {
        const [dz, h] = P[k], q = i * RING + k;
        pos.setXYZ(q, p.x + p.nx * h, p.y + p.ny * h, z + dz);
        c.copy(C.base);
        if (k === 3 || k === 10) c.lerp(C.cord, 0.8);
        if (k >= 4 && k <= 9) c.lerp(C.glaze, st.wear * 0.7 * (0.5 + 0.5 * wob));
        if (k >= 3 && k <= 10 && crack > 0) c.lerp(C.dark, Math.min(1, crack * (k === 3 || k === 10 ? 1.1 : 2.5)));
        c.lerp(C.hot, st.heat * (k >= 4 && k <= 9 ? 0.34 : 0.05));
        col.setXYZ(q, c.r, c.g, c.b);
      }
    }
    this.tear(st, z0);
    pos.needsUpdate = col.needsUpdate = true;
    this.geo.computeVertexNormals();
    if (!st.open) { // one smooth loop across the seam
      const n = this.geo.attributes.normal as BufferAttribute;
      for (let k = 0; k < RING; k++) {
        const b = SEG * RING + k, x = n.getX(k) + n.getX(b), y = n.getY(k) + n.getY(b), z = n.getZ(k) + n.getZ(b), l = Math.hypot(x, y, z) || 1;
        n.setXYZ(k, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l);
      }
    }
  }
}

// ---- the snap: a rope parted in the middle of the top run, simulated once and replayed ----
const NODES = 130, STEP = 1 / 960;
export type Snap = { frames: { x: Float32Array; y: Float32Array; z: Float32Array }[]; dt: number };
export function simulateSnap(r1: number, speed: number, seconds: number): Snap {
  const r2 = rearRadius(r1), path = beltPath(r1, r2), l = LENGTH / (NODES - 1);
  const A = () => new Float64Array(NODES), x = A(), y = A(), z = A(), px = A(), py = A(), pz = A();
  const cut = 1.15; // where along the top run it parts
  for (let i = 0; i < NODES; i++) {
    const s = cut + i * l * 0.9995, a = path(s), b = path(s + speed * STEP);
    x[i] = a.x; y[i] = a.y; px[i] = a.x - (b.x - a.x); py[i] = a.y - (b.y - a.y);
    // The parted ends spring back, up and out.
    const e0 = Math.max(0, 1 - i / 18), e1 = Math.max(0, 1 - (NODES - 1 - i) / 18);
    py[i] -= (e0 * 7 + e1 * 8) * STEP; px[i] -= (e0 * -7 + e1 * 8) * STEP; pz[i] = -(e0 * 1.6 + e1 * 2.6) * STEP;
  }
  const frames: Snap["frames"] = [], dt = 1 / 120, per = Math.round(dt / STEP);
  const keep = () => frames.push({ x: Float32Array.from(x), y: Float32Array.from(y), z: Float32Array.from(z) });
  const link = (a: number, b: number, len: number, stiff: number) => {
    const dx = x[b] - x[a], dy = y[b] - y[a], dz = z[b] - z[a], d = Math.hypot(dx, dy, dz) || 1e-6, q = ((d - len) / d) * 0.5 * stiff;
    x[a] += dx * q; y[a] += dy * q; z[a] += dz * q; x[b] -= dx * q; y[b] -= dy * q; z[b] -= dz * q;
  };
  keep();
  for (let f = 0; f < seconds / dt; f++) {
    for (let k = 0; k < per; k++) {
      for (let i = 0; i < NODES; i++) {
        const vx = (x[i] - px[i]) * 0.9985, vy = (y[i] - py[i]) * 0.9985, vz = (z[i] - pz[i]) * 0.998;
        px[i] = x[i]; py[i] = y[i]; pz[i] = z[i];
        x[i] += vx; y[i] += vy - 55 * STEP * STEP; z[i] += vz;
      }
      for (let it = 0; it < 12; it++) {
        for (let i = 0; i < NODES - 1; i++) link(i, i + 1, l, 1);
        for (let i = 0; i < NODES - 5; i++) if (Math.hypot(x[i + 5] - x[i], y[i + 5] - y[i]) < l * 4.6) link(i, i + 5, l * 4.6, 0.15); // the belt resists folding
        for (let i = 0; i < NODES; i++) {
          for (const cx of [-HALF, HALF]) { const dx = x[i] - cx, d = Math.hypot(dx, y[i]); if (d < 0.26) { x[i] = cx + (dx / d) * 0.26; y[i] = (y[i] / d) * 0.26; } }
          if (y[i] < -1.05) { y[i] = -1.05; px[i] += (x[i] - px[i]) * 0.2; }
          y[i] = Math.min(1.5, y[i]); x[i] = Math.max(-2.5, Math.min(2.5, x[i])); z[i] = Math.max(-0.05, Math.min(0.9, z[i]));
        }
      }
    }
    keep();
  }
  return { frames, dt };
}
/** The broken belt's path t seconds after the snap (its back stays outward). */
export function snapPath(snap: Snap, t: number) {
  const f = Math.min(snap.frames.length - 1.001, Math.max(0, t / snap.dt)), i0 = Math.floor(f), k = f - i0, A = snap.frames[i0], B = snap.frames[i0 + 1];
  const X = (i: number) => A.x[i] + (B.x[i] - A.x[i]) * k, Y = (i: number) => A.y[i] + (B.y[i] - A.y[i]) * k, Z = (i: number) => A.z[i] + (B.z[i] - A.z[i]) * k;
  return (s: number): P2 => {
    const u = Math.min(NODES - 1.001, Math.max(0, (s / LENGTH) * (NODES - 1))), i = Math.floor(u), q = u - i;
    const p0 = Math.max(0, i - 1), p3 = Math.min(NODES - 1, i + 2);
    const cat = (F: (i: number) => number) => { const a = F(p0), b = F(i), c = F(i + 1), d = F(p3); return b + 0.5 * q * (c - a + q * (2 * a - 5 * b + 4 * c - d + q * (3 * (b - c) + d - a))); };
    const der = (F: (i: number) => number) => { const a = F(p0), b = F(i), c = F(i + 1), d = F(p3); return 0.5 * (c - a) + q * (2 * a - 5 * b + 4 * c - d) + 1.5 * q * q * (3 * (b - c) + d - a); };
    const tx = der(X), ty = der(Y), l = Math.hypot(tx, ty) || 1;
    return { x: cat(X), y: cat(Y), z: cat(Z), nx: ty / l, ny: -tx / l };
  };
}
