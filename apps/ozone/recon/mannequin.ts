// A mannequin drawn as one continuous body (mock, 2026-12-04: the user, "mannequins are ok I just dont like how you
// draw it"; the capsule figure was "too capsuly or roundy"; then "they look robotic not human" and "no need to be
// dressed. can we generate more mannequin designs so i can select"). The body is a signed distance field: flattened
// ellipsoids and rounded boxes for chest, hips and shoulders, tapered limbs, blended smoothly only where two connected
// bones meet (so a hand hanging by the hip never fuses to it). Surface nets turn it into a mesh; each vertex is weighted
// to the bones whose shapes it lies on, and `skin` bends it with figure.ts's bone matrices (same rig, same motions).
// Four bodies to choose from (`Build`), each a man's or a woman's. Feet at y 0, facing +z, left on +x.
import { BufferAttribute, BufferGeometry, Matrix4, Vector3 } from "three";
import { BONES, type Bone, type Joints, LEG, type Root, boneMatrices } from "./figure";

type V = [number, number, number];
type Sdf = (x: number, y: number, z: number) => number;

const ell = (c: V, r: V): Sdf => (x, y, z) => {
  const px = (x - c[0]) / r[0], py = (y - c[1]) / r[1], pz = (z - c[2]) / r[2];
  const k0 = Math.hypot(px, py, pz), k1 = Math.hypot(px / r[0], py / r[1], pz / r[2]);
  return k1 === 0 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1;
};
const rbox = (c: V, h: V, r: number): Sdf => (x, y, z) => {
  const qx = Math.abs(x - c[0]) - h[0] + r, qy = Math.abs(y - c[1]) - h[1] + r, qz = Math.abs(z - c[2]) - h[2] + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r;
};
/** A tapered limb from a (radius r1) to b (radius r2): Inigo Quilez's round cone. */
const cone = (a: V, b: V, r1: number, r2: number): Sdf => {
  const ba = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l2 = ba[0] ** 2 + ba[1] ** 2 + ba[2] ** 2, rr = r1 - r2, a2 = l2 - rr * rr, il2 = 1 / l2;
  return (x, y, z) => {
    const pa = [x - a[0], y - a[1], z - a[2]], yy = pa[0] * ba[0] + pa[1] * ba[1] + pa[2] * ba[2], zz = yy - l2;
    const wx = pa[0] * l2 - ba[0] * yy, wy = pa[1] * l2 - ba[1] * yy, wz = pa[2] * l2 - ba[2] * yy;
    const x2 = wx * wx + wy * wy + wz * wz, y2 = yy * yy * l2, z2 = zz * zz * l2, k = Math.sign(rr) * rr * rr * x2;
    if (Math.sign(zz) * a2 * z2 > k) return Math.sqrt(x2 + z2) * il2 - r2;
    if (Math.sign(yy) * a2 * y2 < k) return Math.sqrt(x2 + y2) * il2 - r1;
    return (Math.sqrt(x2 * a2 * il2) + yy * rr) * il2 - r1;
  };
};
const smin = (a: number, b: number, k: number) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const blend = (parts: Sdf[], k: number): Sdf => (x, y, z) => parts.reduce((d, f) => smin(d, f(x, y, z), k), 1e9);
const grow = (f: Sdf, t: number): Sdf => (x, y, z) => f(x, y, z) - t;
/** `f` scaled by `k` about the point (0, cy, 0), then raised by `lift`. */
const scaleAbout = (f: Sdf, k: number, cy: number, lift: number): Sdf => (x, y, z) => f(x / k, (y - cy - lift) / k + cy, z / k) * k;

/** The four bodies on the design sheet:
 *  - smooth: a display mannequin, plain planes, a skull with brow, nose and ears;
 *  - sculpted: the same with anatomy, chest and abdominal planes, collarbones, biceps, the muscles of thigh and calf;
 *  - fashion: slim and long, a small head on a long neck, no ears;
 *  - everyman: an ordinary body, a belly, soft round shoulders, a thicker neck. */
export type Build = "smooth" | "sculpted" | "fashion" | "everyman";
export type Look = { sex: "m" | "f"; build: Build };

/** The body, bone by bone, in the rest pose (world metres). `s` mirrors a left-side shape to the right. */
function shapes({ sex, build }: Look): Record<Bone, Sdf> {
  const fem = sex === "f", sculpt = build === "sculpted", slim = build === "fashion", soft = build === "everyman";
  const ar = (fem ? 0.86 : 1) * (slim ? 0.84 : soft ? 1.08 : sculpt ? 1.04 : 1), lr = slim ? 0.86 : soft ? 1.1 : sculpt ? 1.04 : 1;
  const side = (s: 1 | -1) => {
    // A flat deltoid that runs down the arm, not a ball on the shoulder.
    const upperArm = blend([
      ell([0.205 * s, 1.315, -0.004], [0.05 * ar, 0.085, 0.056 * ar]), cone([0.215 * s, 1.33, 0], [0.215 * s, 1.07, 0.004], 0.045 * ar, 0.035 * ar),
      ...(sculpt ? [ell([0.215 * s, 1.19, 0.016], [0.037 * ar, 0.072, 0.038 * ar]), ell([0.215 * s, 1.215, -0.018], [0.036 * ar, 0.08, 0.034 * ar])] : []),
    ], 0.04);
    const fk = sculpt ? 1.12 : 1;
    const forearm = blend([cone([0.215 * s, 1.05, 0.004], [0.215 * s, 0.79, 0.012], 0.038 * ar, 0.026 * ar), ell([0.215 * s, 0.975, 0.008], [0.04 * ar * fk, 0.085, 0.039 * ar * fk])], 0.022);
    const hand = blend([rbox([0.216 * s, 0.712, 0.014], [0.0125, 0.062 * (fem ? 0.9 : 1), 0.04 * (fem ? 0.9 : 1)], 0.0115), cone([0.208 * s, 0.765, 0.042], [0.203 * s, 0.712, 0.056], 0.013, 0.01)], 0.022);
    const thigh = blend([
      cone([0.09 * s, 0.86, 0], [0.09 * s, 0.47, 0.006], (fem ? 0.088 : 0.084) * lr, (fem ? 0.05 : 0.054) * lr), ell([0.093 * s, 0.67, 0.016], [0.07 * lr, 0.16, 0.068 * lr]),
      // The teardrop above the inside of the knee and the outer sweep of the thigh.
      ...(sculpt ? [ell([0.072 * s, 0.53, 0.032], [0.042, 0.07, 0.04]), ell([0.118 * s, 0.66, 0.01], [0.045, 0.14, 0.055])] : []),
    ], 0.04);
    const calf = blend([
      ell([0.09 * s, 0.44, 0.014], [0.05, 0.052, 0.05]),
      cone([0.09 * s, 0.42, 0.004], [0.09 * s, 0.085, -0.004], 0.049 * ar, 0.031 * ar),
      ell([0.09 * s, sculpt ? 0.31 : 0.3, -0.017], [0.052 * lr * fk, 0.112, 0.054 * lr * fk]),
    ], 0.035);
    const fs = fem ? 0.9 : 1, foot = blend([rbox([0.09 * s, 0.034, 0.052 * fs], [0.037 * fs, 0.03, 0.112 * fs], 0.024), ell([0.09 * s, 0.052, -0.032], [0.034, 0.042, 0.036])], 0.035);
    return { upperArm, lowerArm: blend([forearm, hand], 0.022), thigh, shin: blend([calf, foot], 0.035) };
  };
  const L = side(1), R = side(-1);

  const pelvis = grow(fem
    ? blend([ell([0, 0.9, 0], [0.168, 0.115, 0.105]), rbox([0, 0.86, -0.004], [0.14, 0.06, 0.074], 0.05), ell([0.068, 0.84, -0.048], [0.078, 0.09, 0.072]), ell([-0.068, 0.84, -0.048], [0.078, 0.09, 0.072])], 0.04)
    : blend([ell([0, 0.9, 0], [0.152, 0.11, 0.1]), rbox([0, 0.86, -0.004], [0.128, 0.06, 0.07], 0.05), ell([0.064, 0.84, -0.042], [0.072, 0.085, 0.066]), ell([-0.064, 0.84, -0.042], [0.072, 0.085, 0.066])], 0.04),
  soft ? 0.012 : slim ? -0.008 : 0);

  // Shoulders slope from the neck (trapezius), so the arm meets a line, not a cap.
  const traps = (w: number, r: number) => [cone([0.03, 1.45, -0.016], [w, 1.36, -0.008], r, r * 0.9), cone([-0.03, 1.45, -0.016], [-w, 1.36, -0.008], r, r * 0.9)];
  const pair = (c: V, r: V) => [ell(c, r), ell([-c[0], c[1], c[2]], r)];
  const collarbones = [cone([0.02, 1.398, 0.046], [0.15, 1.388, 0.018], 0.011, 0.011), cone([-0.02, 1.398, 0.046], [-0.15, 1.388, 0.018], 0.011, 0.011)];
  const waist: V = fem ? (slim ? [0.094, 0.12, 0.068] : soft ? [0.125, 0.13, 0.098] : [0.104, 0.12, 0.076]) : (slim ? [0.108, 0.13, 0.074] : soft ? [0.14, 0.14, 0.105] : sculpt ? [0.112, 0.13, 0.08] : [0.122, 0.13, 0.082]);
  const ribs: V = fem ? (slim ? [0.125, 0.15, 0.084] : soft ? [0.142, 0.155, 0.096] : [0.134, 0.155, 0.09]) : (slim ? [0.142, 0.16, 0.09] : soft ? [0.158, 0.16, 0.105] : sculpt ? [0.155, 0.165, 0.098] : [0.152, 0.165, 0.1]);
  const trunk = blend([
    ell([0, fem ? 1.05 : 1.04, 0], waist), ell([0, 1.235, fem ? 0 : 0.004], ribs),
    rbox([0, 1.345, -0.006], fem ? [0.13, 0.028, 0.052] : [slim ? 0.145 : 0.15, 0.03, 0.056], 0.03),
    ...traps(fem ? 0.165 : 0.17, (fem ? 0.038 : 0.042) * (soft ? 1.2 : slim ? 0.9 : 1)),
    ...(fem ? pair([0.054, 1.215, 0.044], slim ? [0.048, 0.045, 0.036] : soft ? [0.062, 0.056, 0.046] : [0.056, 0.052, 0.042]) : []),
    // Sculpted: flat plates of the chest, the abdominal block, the lats that make the V, collarbones.
    ...(sculpt && !fem ? [...pair([0.066, 1.255, 0.066], [0.072, 0.05, 0.036]), rbox([0, 1.075, 0.062], [0.055, 0.095, 0.02], 0.018), ...pair([0.11, 1.2, -0.02], [0.05, 0.11, 0.07]), ...collarbones] : []),
    ...(sculpt && fem ? [rbox([0, 1.06, 0.052], [0.045, 0.08, 0.016], 0.016), ...collarbones] : []),
    ...(slim ? collarbones : []),
    // Everyman: a belly, love handles, a soft chest.
    ...(soft ? [ell([0, fem ? 1.0 : 1.02, 0.045], fem ? [0.11, 0.09, 0.07] : [0.12, 0.1, 0.078]), ...pair([0.1, 0.99, -0.005], [0.06, 0.06, 0.07]), ...(fem ? [] : pair([0.06, 1.23, 0.058], [0.065, 0.05, 0.042]))] : []),
  ], 0.05);
  const nr = (fem ? 0.043 : 0.05) * (soft ? 1.12 : slim ? 0.86 : sculpt ? 1.06 : 1);
  const neck = cone([0, 1.4, -0.012], [0, slim ? 1.55 : 1.53, 0.002], nr, nr * 0.88);

  // Faceless (no eyes, no mouth), but a skull, a brow, a nose, ears, a jaw and a chin: not an egg.
  const skull = ell([0, 1.6, -0.016], [fem ? 0.072 : 0.076, 0.09, 0.094]);
  const face = blend([skull, ell([0, 1.535, 0.024], [(fem ? 0.05 : 0.056) * (soft ? 1.1 : 1), 0.064, 0.068]), ell([0, 1.497, 0.06], [0.024, 0.021, 0.025]), ell([0, 1.605, 0.06], [0.06, 0.019, 0.03])], 0.035);
  const nose = cone([0, 1.588, 0.08], [0, 1.554, 0.097], 0.008, slim ? 0.009 : 0.012);
  const ears = slim ? [] : [ell([0.076, 1.57, -0.008], [0.012, 0.029, 0.021]), ell([-0.076, 1.57, -0.008], [0.012, 0.029, 0.021])];
  const head0: Sdf = (x, y, z) => { let d = smin(face(x, y, z), nose(x, y, z), 0.014); for (const e of ears) d = Math.min(d, e(x, y, z)); return d; };
  const head = slim ? scaleAbout(head0, 0.92, 1.56, 0.02) : head0;

  return {
    pelvis, torso: blend([trunk, neck], 0.05), head,
    upperArmL: L.upperArm, lowerArmL: L.lowerArm, upperArmR: R.upperArm, lowerArmR: R.lowerArm,
    thighL: L.thigh, shinL: L.shin, thighR: R.thigh, shinR: R.shin,
  };
}

/** Bones that meet at a joint: only these blend into each other. */
const LINKS: [Bone, Bone][] = [["pelvis", "torso"], ["torso", "head"], ["torso", "upperArmL"], ["torso", "upperArmR"], ["upperArmL", "lowerArmL"], ["upperArmR", "lowerArmR"], ["pelvis", "thighL"], ["pelvis", "thighR"], ["thighL", "shinL"], ["thighR", "shinR"]];
const ORDER = BONES.map((b) => b.bone);
/** The pose the mesh is made in: limbs apart (+z swings a left limb out, −z a right one). */
const BUILD: Joints = { upperArmL: [0, 0, 0.52], upperArmR: [0, 0, -0.52], thighL: [0, 0, 0.12], thighR: [0, 0, -0.12], shinL: [0, 0, -0.12], shinR: [0, 0, 0.12] };

export type Body = { pos: Float32Array; nrm: Float32Array; index: Uint32Array; bone: Uint8Array; weight: Float32Array; rest: Matrix4[] };

/** Meshes a person at grid step `h` (m): 0.012 close up, 0.018 for a crowd. */
export function buildBody(look: Look, h = 0.012): Body {
  // Meshed in a spread pose (arms 30° out, legs a little apart) so a hand never lies within a cell of the hip, nor a
  // thigh of the other: shapes that close would be bridged by the mesh and stretch into strings once the body moves.
  const rest0 = boneMatrices({}, { y: LEG, pitch: 0, roll: 0 }, new Matrix4());
  const build = boneMatrices(BUILD, { y: LEG, pitch: 0, roll: 0 }, new Matrix4());
  const S = shapes(look), links = LINKS.map(([a, b]) => [ORDER.indexOf(a), ORDER.indexOf(b)]);
  const parts: Sdf[] = ORDER.map((b) => {
    const f = S[b], t = rest0[b].clone().multiply(build[b].clone().invert()).elements;
    return (x, y, z) => f(t[0] * x + t[4] * y + t[8] * z + t[12], t[1] * x + t[5] * y + t[9] * z + t[13], t[2] * x + t[6] * y + t[10] * z + t[14]);
  });
  const d = new Float64Array(parts.length);
  const field = (x: number, y: number, z: number) => {
    let m = 1e9;
    for (let i = 0; i < parts.length; i++) { d[i] = parts[i](x, y, z); if (d[i] < m) m = d[i]; }
    for (const [a, b] of links) m = Math.min(m, smin(d[a], d[b], 0.03));
    return m;
  };
  const x0 = -0.62, y0 = -0.03, z0 = -0.2, nx = Math.ceil(1.24 / h) + 1, ny = Math.ceil(1.8 / h) + 1, nz = Math.ceil(0.42 / h) + 1;
  const f = new Float32Array(nx * ny * nz), at = (i: number, j: number, k: number) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) f[at(i, j, k)] = field(x0 + i * h, y0 + j * h, z0 + k * h);

  // Surface nets: one vertex per cell the surface crosses, at the mean of its edge crossings; a quad per crossed edge.
  const cell = new Int32Array((nx - 1) * (ny - 1) * (nz - 1)).fill(-1), cAt = (i: number, j: number, k: number) => i + (nx - 1) * (j + (ny - 1) * k);
  const pos: number[] = [];
  const C = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const v = C.map(([a, b, c]) => f[at(i + a, j + b, k + c)]);
    const inside = v.filter((q) => q < 0).length;
    if (inside === 0 || inside === 8) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of E) {
      if (v[a] < 0 === v[b] < 0) continue;
      const t = v[a] / (v[a] - v[b]);
      sx += C[a][0] + (C[b][0] - C[a][0]) * t; sy += C[a][1] + (C[b][1] - C[a][1]) * t; sz += C[a][2] + (C[b][2] - C[a][2]) * t; n++;
    }
    cell[cAt(i, j, k)] = pos.length / 3;
    pos.push(x0 + (i + sx / n) * h, y0 + (j + sy / n) * h, z0 + (k + sz / n) * h);
  }
  const grad = (x: number, y: number, z: number): V => {
    const e = h * 0.5, gx = field(x + e, y, z) - field(x - e, y, z), gy = field(x, y + e, z) - field(x, y - e, z), gz = field(x, y, z + e) - field(x, y, z - e), l = Math.hypot(gx, gy, gz) || 1;
    return [gx / l, gy / l, gz / l];
  };
  const index: number[] = [];
  const p = (q: number) => new Vector3(pos[q * 3], pos[q * 3 + 1], pos[q * 3 + 2]);
  /** How well triangle a b c faces `out` (its normal's cosine with it). */
  const facing = (a: number, b: number, c: number, out: V) => {
    const n = p(b).sub(p(a)).cross(p(c).sub(p(a))), l = n.length() || 1;
    return (n.x * out[0] + n.y * out[1] + n.z * out[2]) / l;
  };
  const quad = (a: number, b: number, c: number, e: number, out: V) => {
    if (a < 0 || b < 0 || c < 0 || e < 0) return;
    const m = p(a).add(p(b)).add(p(c)).add(p(e)).multiplyScalar(0.25), g = grad(m.x, m.y, m.z);
    if (g[0] * out[0] + g[1] * out[1] + g[2] * out[2] > 0) out = g;
    // Wind each quad so it faces out of the body, then split it along the diagonal that keeps both triangles facing out
    // (a folded quad split the other way turns one triangle inward: culled, it shows as a pinhole).
    if (facing(a, b, c, out) + facing(a, c, e, out) < 0) { const t = b; b = e; e = t; }
    if (Math.min(facing(a, b, c, out), facing(a, c, e, out)) >= Math.min(facing(a, b, e, out), facing(b, c, e, out))) index.push(a, b, c, a, c, e);
    else index.push(a, b, e, b, c, e);
  };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const v0 = f[at(i, j, k)];
    const cross = (v1: number) => v0 < 0 !== v1 < 0;
    const out = (axis: 0 | 1 | 2): V => { const g: V = [0, 0, 0]; g[axis] = v0 < 0 ? 1 : -1; return g; };
    if (i < nx - 1 && cross(f[at(i + 1, j, k)])) quad(cell[cAt(i, j - 1, k - 1)], cell[cAt(i, j, k - 1)], cell[cAt(i, j, k)], cell[cAt(i, j - 1, k)], out(0));
    if (j < ny - 1 && cross(f[at(i, j + 1, k)])) quad(cell[cAt(i - 1, j, k - 1)], cell[cAt(i, j, k - 1)], cell[cAt(i, j, k)], cell[cAt(i - 1, j, k)], out(1));
    if (k < nz - 1 && cross(f[at(i, j, k + 1)])) quad(cell[cAt(i - 1, j - 1, k)], cell[cAt(i, j - 1, k)], cell[cAt(i, j, k)], cell[cAt(i - 1, j, k)], out(2));
  }

  // Normals from the field; weights to the bones whose shapes the vertex lies on (soft only where bones meet).
  const nv = pos.length / 3, nrm = new Float32Array(nv * 3), bone = new Uint8Array(nv * 2), weight = new Float32Array(nv * 2);
  for (let q = 0; q < nv; q++) {
    const [x, y, z] = [pos[q * 3], pos[q * 3 + 1], pos[q * 3 + 2]];
    nrm.set(grad(x, y, z), q * 3);
    for (let i = 0; i < parts.length; i++) d[i] = parts[i](x, y, z);
    const order = [...d.keys()].sort((a, b) => d[a] - d[b]), [a, b] = order;
    const linked = links.some(([p, r]) => (p === a && r === b) || (p === b && r === a));
    const wb = linked ? Math.exp(-90 * Math.max(0, d[b] - d[a])) : 0;
    bone[q * 2] = a; bone[q * 2 + 1] = b;
    weight[q * 2] = 1 / (1 + wb); weight[q * 2 + 1] = wb / (1 + wb);
  }
  return { pos: new Float32Array(pos), nrm, index: new Uint32Array(index), bone, weight, rest: ORDER.map((b) => build[b].clone().invert()) };
}

/** The body bent into a pose, placed by `place`: a fresh geometry (positions and normals skinned on the CPU). */
export function skin(body: Body, j: Joints, root: Root, place: Matrix4): BufferGeometry {
  const m = boneMatrices(j, root, place), mats = ORDER.map((b, i) => m[b].clone().multiply(body.rest[i]));
  const e = mats.map((x) => x.elements), n = body.pos.length / 3, P = new Float32Array(n * 3), N = new Float32Array(n * 3);
  for (let q = 0; q < n; q++) {
    const x = body.pos[q * 3], y = body.pos[q * 3 + 1], z = body.pos[q * 3 + 2], nx = body.nrm[q * 3], ny = body.nrm[q * 3 + 1], nz = body.nrm[q * 3 + 2];
    let px = 0, py = 0, pz = 0, qx = 0, qy = 0, qz = 0;
    for (let s = 0; s < 2; s++) {
      const w = body.weight[q * 2 + s];
      if (w < 1e-4) continue;
      const a = e[body.bone[q * 2 + s]];
      px += w * (a[0] * x + a[4] * y + a[8] * z + a[12]); py += w * (a[1] * x + a[5] * y + a[9] * z + a[13]); pz += w * (a[2] * x + a[6] * y + a[10] * z + a[14]);
      qx += w * (a[0] * nx + a[4] * ny + a[8] * nz); qy += w * (a[1] * nx + a[5] * ny + a[9] * nz); qz += w * (a[2] * nx + a[6] * ny + a[10] * nz);
    }
    const l = Math.hypot(qx, qy, qz) || 1;
    P[q * 3] = px; P[q * 3 + 1] = py; P[q * 3 + 2] = pz; N[q * 3] = qx / l; N[q * 3 + 1] = qy / l; N[q * 3 + 2] = qz / l;
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(P, 3));
  g.setAttribute("normal", new BufferAttribute(N, 3));
  g.setIndex(new BufferAttribute(body.index, 1));
  return g;
}
