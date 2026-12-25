// Tools for building motorcycles in code: moulded panels cut from smooth surfaces, swept solids, plates, tyres, chains, decals. Metres.
import {
  type BufferAttribute, BufferGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, Float32BufferAttribute, Group, InstancedMesh, LatheGeometry, type Material, Matrix4, Mesh, type Object3D, Path, Quaternion, Shape, TubeGeometry, Vector2, Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { canvasTex, gritTex, std, type V3 } from "../../../moto-gas/util";

// ---- shells: moulded panels cut out of smooth surfaces ----
export type P2 = [number, number];
/** An outline point; a third number 1 lets the curve run smoothly through it, otherwise it is a corner. */
export type Pt = [number, number, number?];
export type At = (a: number, b: number) => V3;
export const vec = (p: V3) => new Vector3(...p);

/** A closed outline as evenly spaced points. */
export function trace(p: Pt[], step = 0.007): P2[] {
  const n = p.length, c = p.map((q, i) => (q[2] ? -1 : i)).filter((i) => i >= 0), out: P2[] = [];
  const run = (q: Pt[], loop: boolean) => { const k = new CatmullRomCurve3(q.map(([x, y]) => new Vector3(x, y, 0)), loop, "centripetal"), m = Math.max(1, Math.round(k.getLength() / step)); for (const v of k.getSpacedPoints(m).slice(0, -1)) out.push([v.x, v.y]); };
  if (!c.length) run(p, true); else c.forEach((a, i) => { const b = c[(i + 1) % c.length], q = [p[a]]; for (let j = (a + 1) % n; ; j = (j + 1) % n) { q.push(p[j]); if (j === b) break; } run(q, false); });
  return out;
}
/** A smooth surface z(x, y) through the given points (thin-plate spline). */
export function through(c: V3[], soft = 1e-7) {
  const n = c.length, N = n + 3, U = (r: number) => (r < 1e-12 ? 0 : r * Math.log(r)), M = c.map((p, i) => [...c.map((q, j) => U((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2) + (i === j ? soft : 0)), 1, p[0], p[1], p[2]]);
  for (let k = 0; k < 3; k++) M.push([...c.map((q) => (k ? q[k - 1] : 1)), 0, 0, 0, 0]);
  for (let i = 0; i < N; i++) { let b = i; for (let r = i + 1; r < N; r++) if (Math.abs(M[r][i]) > Math.abs(M[b][i])) b = r; [M[i], M[b]] = [M[b], M[i]]; for (let r = 0; r < N; r++) if (r !== i) { const f = M[r][i] / M[i][i]; if (f) for (let k = i; k <= N; k++) M[r][k] -= f * M[i][k]; } }
  const w = M.map((r, i) => r[N] / r[i]);
  return (x: number, y: number) => { let z = w[n] + w[n + 1] * x + w[n + 2] * y; for (let i = 0; i < n; i++) z += w[i] * U((x - c[i][0]) ** 2 + (y - c[i][1]) ** 2); return z; };
}
export type Height = (x: number, y: number) => number;
/** Bends a surface along the line a-b: left of it, it rises by `slope` per metre. */
export const fold = (f: Height, a: P2, b: P2, slope: number): Height => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, k = 0.0012; return (x, y) => { const s = (x - a[0]) * nx + (y - a[1]) * ny; return f(x, y) + slope * (s > 20 * k ? s : k * Math.log(1 + Math.exp(s / k))); }; };

function delaunay(pts: P2[]) {
  const n = pts.length, p = pts.map(([x, y]) => [x * 1000, y * 1000]), xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), D = Math.max(x1 - x0, y1 - y0) || 1, mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  p.push([mx - 20 * D, my - D], [mx, my + 20 * D], [mx + 20 * D, my - D]);
  const ring = (a: number, b: number, c: number) => { const [ax, ay] = p[a], bx = p[b][0] - ax, by = p[b][1] - ay, cx = p[c][0] - ax, cy = p[c][1] - ay, d = 2 * (bx * cy - by * cx), B = bx * bx + by * by, C = cx * cx + cy * cy, x = (cy * B - by * C) / d, y = (bx * C - cx * B) / d; return { a, b, c, x: ax + x, y: ay + y, r: x * x + y * y }; };
  let open = [ring(n, n + 1, n + 2)]; const done: typeof open = [], ids = pts.map((_, i) => i).sort((a, b) => p[a][0] - p[b][0]);
  for (const i of ids) {
    const e: [number, number][] = [], keep: typeof open = [];
    for (const t of open) { const dx = p[i][0] - t.x, dy = p[i][1] - t.y; if (dx > 0 && dx * dx > t.r) done.push(t); else if (dx * dx + dy * dy - t.r > 1e-9) keep.push(t); else e.push([t.a, t.b], [t.b, t.c], [t.c, t.a]); }
    const seen = new Map<number, number>(), key = (u: number, v: number) => Math.min(u, v) * 1e6 + Math.max(u, v); for (const [u, v] of e) seen.set(key(u, v), (seen.get(key(u, v)) ?? 0) + 1);
    open = keep; for (const [u, v] of e) if (seen.get(key(u, v)) === 1) open.push(ring(u, v, i));
  }
  return [...done, ...open].filter((t) => t.a < n && t.b < n && t.c < n).map((t) => [t.a, t.b, t.c]);
}
const inside = (l: P2[], x: number, y: number) => { let c = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) { const [xi, yi] = l[i], [xj, yj] = l[j]; if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
const area = (l: P2[]) => l.reduce((s, p, i) => { const q = l[(i + 1) % l.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;

export type Skin = { /** mesh size */ step?: number; /** radius of the rounded edge */ roll?: number; /** depth of the edge */ deep?: number; /** creases to follow */ lines?: P2[][]; holes?: Pt[][]; uv?: (a: number, b: number, p: V3) => P2; flip?: boolean };
/** Cuts the outline out of the surface `at`, with rounded edges that turn inwards like a moulded panel. */
export function shell(outline: P2[], at: At, o: Skin = {}): BufferGeometry {
  const { step = 0.013, roll = 0.004, deep = 0.008 } = o, S = o.flip ? -1 : 1, edge = area(outline) > 0 ? outline : [...outline].reverse(), holes = (o.holes ?? []).map((h) => { const l = trace(h, 0.004); return area(l) < 0 ? l : l.reverse(); }), loops = [edge, ...holes], P: P2[] = [], D: number[] = [], E: P2[] = [];
  const segs = loops.flatMap((l) => l.map((p, i) => [p, l[(i + 1) % l.length]] as [P2, P2])), xs = edge.map((p) => p[0]), ys = edge.map((p) => p[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const near = (x: number, y: number) => { let d = 1e9, ex = 0, ey = 0; for (const [a, b] of segs) { const ux = b[0] - a[0], uy = b[1] - a[1], k = Math.min(1, Math.max(0, ((x - a[0]) * ux + (y - a[1]) * uy) / (ux * ux + uy * uy || 1))), dx = a[0] + ux * k - x, dy = a[1] + uy * k - y, q = dx * dx + dy * dy; if (q < d) { d = q; ex = dx; ey = dy; } } d = Math.sqrt(d); return { d, e: [ex / (d || 1), ey / (d || 1)] as P2 }; };
  const ok = (x: number, y: number) => inside(edge, x, y) && !holes.some((h) => inside(h, x, y));
  const start: number[] = []; for (const l of loops) { start.push(P.length); l.forEach((p, i) => { const a = l[(i + l.length - 1) % l.length], b = l[(i + 1) % l.length]; let u = b[1] - a[1], v = a[0] - b[0]; const m = Math.hypot(u, v) || 1; P.push(p); D.push(0); E.push([u / m, v / m]); }); }
  const nb = P.length, cell = new Set<string>(), key = (x: number, y: number) => `${Math.round(x / (step * 0.33))},${Math.round(y / (step * 0.33))}`;
  const add = (x: number, y: number, min: number, sparse = false) => { if (!ok(x, y)) return; const k = key(x, y); if (sparse && cell.has(k)) return; const n = near(x, y); if (n.d < min) return; cell.add(k); P.push([x, y]); D.push(n.d); E.push(n.e); };
  for (const r of [0.35, 1.02]) for (let i = 0; i < nb; i++) add(P[i][0] - E[i][0] * roll * r, P[i][1] - E[i][1] * roll * r, roll * r * 0.93);
  for (const l of o.lines ?? []) for (let i = 0; i + 1 < l.length; i++) { const [a, b] = [l[i], l[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.ceil(L / 0.009), nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L; for (let k = 0; k <= m; k++) for (const s of [-0.0025, 0.0025]) add(a[0] + ((b[0] - a[0]) * k) / m + nx * s, a[1] + ((b[1] - a[1]) * k) / m + ny * s, roll * 1.3); }
  for (let y = Math.min(...ys), r = 0; y < Math.max(...ys); y += step * 0.866, r++) for (let x = Math.min(...xs) + (r % 2) * step * 0.5; x < Math.max(...xs); x += step) add(x + 1e-5 * Math.sin(r * 7 + x * 900), y + 1e-5 * Math.cos(x * 800), roll + step * 0.35, true);
  const h = 0.0005, pos: number[] = [], nor: number[] = [], uv: number[] = [], sk: Vector3[] = [], N = new Vector3(), A = new Vector3(), B = new Vector3(), e3 = new Vector3();
  P.forEach(([x, y], i) => {
    const px = x + (cx - x) * 0.006, py = y + (cy - y) * 0.006; A.copy(vec(at(px + h, py))).sub(vec(at(px - h, py))); B.copy(vec(at(px, py + h))).sub(vec(at(px, py - h))); N.crossVectors(A, B).normalize().multiplyScalar(S);
    e3.copy(A).multiplyScalar(E[i][0]).addScaledVector(B, E[i][1]); e3.addScaledVector(N, -e3.dot(N)).normalize(); const t = Math.max(0, 1 - D[i] / roll), c = Math.sqrt(1 - t * t), p0 = at(x, y), p = vec(p0).addScaledVector(N, -roll * (1 - c));
    pos.push(p.x, p.y, p.z); nor.push(N.x * c + e3.x * t, N.y * c + e3.y * t, N.z * c + e3.z * t); uv.push(...(o.uv ? o.uv(x, y, p0) : [x, y])); if (i < nb) sk.push(p.clone().addScaledVector(N, -deep));
  });
  const id: number[] = []; for (const [a, b, c] of delaunay(P)) { const mx = (P[a][0] + P[b][0] + P[c][0]) / 3, my = (P[a][1] + P[b][1] + P[c][1]) / 3; if (!ok(mx, my)) continue; const w = (P[b][0] - P[a][0]) * (P[c][1] - P[a][1]) - (P[b][1] - P[a][1]) * (P[c][0] - P[a][0]); if (Math.abs(w) < 1e-11) continue; if (w * S > 0) id.push(a, b, c); else id.push(a, c, b); }
  const base = P.length; for (let i = 0; i < nb; i++) { pos.push(sk[i].x, sk[i].y, sk[i].z); nor.push(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]); uv.push(uv[i * 2], uv[i * 2 + 1]); }
  loops.forEach((l, q) => l.forEach((_, i) => { const a = start[q] + i, b = start[q] + ((i + 1) % l.length); if (S > 0) id.push(a, base + a, base + b, a, base + b, b); else id.push(a, base + b, base + a, a, b, base + b); }));
  const g = new BufferGeometry(); g.setAttribute("position", new Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new Float32BufferAttribute(nor, 3)); g.setAttribute("uv", new Float32BufferAttribute(uv, 2)); g.setIndex(id); return g;
}
/** The same panel on the other side of the bike. */
export function flip(g: BufferGeometry) {
  const m = g.clone(), p = m.attributes.position as BufferAttribute, n = m.attributes.normal as BufferAttribute, i = m.index!.array; for (let k = 0; k < p.count; k++) { p.setZ(k, -p.getZ(k)); n.setZ(k, -n.getZ(k)); }
  const j = Array.from(i); for (let k = 0; k < j.length; k += 3) [j[k + 1], j[k + 2]] = [j[k + 2], j[k + 1]]; m.setIndex(j); return m;
}
const table = (c: V3[]) => { const k = new CatmullRomCurve3(c.map(vec), false, "centripetal"), q = c.length === 1 ? Array.from({ length: 97 }, () => vec(c[0])) : k.getSpacedPoints(96), L = c.length === 1 ? 0 : k.getLength(); return { L, at: (t: number) => { const x = Math.min(1, Math.max(0, t)) * 96, i = Math.min(95, Math.floor(x)); return q[i].clone().lerp(q[i + 1], x - i); } }; };
/** Straight runs with tight corners, for a curve that would otherwise round its points off. */
export const kink = (p: V3[], k = 0.1): V3[] => p.flatMap((q, i) => { const o: V3[] = [], mid = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; o.push(q); if (i + 1 < p.length) o.push(mid(q, p[i + 1], k), mid(q, p[i + 1], 1 - k)); return o; });
/** The left half of a curve that starts on the middle line, made whole: right to left. */
export const whole = (c: V3[]): V3[] => [...c.slice(1).reverse().map(([x, y, z]) => [x, y, -z] as V3), ...c];
/** A patch between four curves: c0 and c1 run along a, d0 and d1 (straight if left out) join their ends. `puff` lifts its middle by that much. */
export function patch(c0: V3[], c1: V3[], d0?: V3[], d1?: V3[], puff = 0): { edge: P2[]; at: At } {
  const A0 = table(c0), A1 = table(c1), B0 = table(d0 ?? [c0[0], c1[0]]), B1 = table(d1 ?? [c0[c0.length - 1], c1[c1.length - 1]]), La = Math.max(A0.L, A1.L), Lb = Math.max(B0.L, B1.L), m = B0.at(0), n = B1.at(0), r = B0.at(1), s = B1.at(1);
  const flat = (u: number, v: number) => { const p = A0.at(u).multiplyScalar(1 - v).addScaledVector(A1.at(u), v).addScaledVector(B0.at(v), 1 - u).addScaledVector(B1.at(v), u); return p.addScaledVector(m, -(1 - u) * (1 - v)).addScaledVector(n, -u * (1 - v)).addScaledVector(r, -(1 - u) * v).addScaledVector(s, -u * v); };
  const mid = new Vector3().crossVectors(flat(0.6, 0.5).sub(flat(0.4, 0.5)), flat(0.5, 0.6).sub(flat(0.5, 0.4))).normalize().multiplyScalar(puff);
  return { edge: trace([[0, 0], [La, 0], [La, Lb], [0, Lb]]), at: (a, b) => { const u = a / La, v = b / Lb, p = flat(u, v); if (puff) { const U = Math.min(1, Math.max(0, u)), V = Math.min(1, Math.max(0, v)); p.addScaledVector(mid, 16 * U * (1 - U) * V * (1 - V)); } return [p.x, p.y, p.z]; } };
}
/** A swept solid. Each knot: x, y, z, half-width along `side`, half-height across it. `e`: 2 round, 6 nearly square. */
export function beam(k: number[][], o: { side?: V3; e?: number; n?: number; seg?: number; cap?: number; line?: boolean } = {}) {
  const { side = [0, 0, 1], e = 2, n = 16, cap = 0.003 } = o, seg = o.seg ?? Math.max(1, (k.length - 1) * (k.length > 2 && !o.line ? 5 : 1)), C = new CatmullRomCurve3(k.map((q) => new Vector3(q[0], q[1], q[2])), false, "catmullrom", 0.5), W = new CatmullRomCurve3(k.map((q) => new Vector3(q[3], q[4] ?? q[3], 0)), false, "catmullrom", 0.5), pos: number[] = [], uv: number[] = [], id: number[] = [], L = C.getLength();
  const get = (c: CatmullRomCurve3, t: number) => { if (!o.line && k.length > 2) return c.getPoint(t); const x = t * (k.length - 1), i = Math.min(k.length - 2, Math.floor(x)); return c.points[i].clone().lerp(c.points[i + 1], x - i); };
  const rings: { c: Vector3; T: Vector3; w: number; h: number; t: number }[] = [], dir = (t: number) => get(C, Math.min(1, t + 0.004)).sub(get(C, Math.max(0, t - 0.004))).normalize(), end = (t: number, s: number) => { const c = get(C, t), T = dir(t), d = get(W, t); const all = [[0, 1], [0.3, 0.3]].map(([x, y]) => ({ c: c.clone().addScaledVector(T, s * x * cap), T, w: Math.max(1e-5, d.x - y * cap), h: Math.max(1e-5, d.y - y * cap), t })); return s > 0 ? all : all.reverse(); };
  if (cap) rings.push(...end(0, 1)); for (let i = 0; i <= seg; i++) { const t = i / seg, d = get(W, t), c = get(C, t), T = dir(t); if (cap && i === 0) c.addScaledVector(T, cap); if (cap && i === seg) c.addScaledVector(T, -cap); rings.push({ c, T, w: d.x, h: d.y, t }); } if (cap) rings.push(...end(1, -1));
  const Sd = vec(side); for (const r of rings) { const s = Sd.clone().addScaledVector(r.T, -Sd.dot(r.T)).normalize(), u = new Vector3().crossVectors(r.T, s); for (let j = 0; j < n; j++) { const a = (j / n) * Math.PI * 2 + 0.0001, x = Math.cos(a), y = Math.sin(a), p = r.c.clone().addScaledVector(s, r.w * Math.sign(x) * Math.abs(x) ** (2 / e)).addScaledVector(u, r.h * Math.sign(y) * Math.abs(y) ** (2 / e)); pos.push(p.x, p.y, p.z); uv.push(r.t * L, (j / n) * 0.2); } }
  for (let i = 0; i + 1 < rings.length; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + ((j + 1) % n); id.push(a, b, b + n, a, b + n, a + n); }
  if (cap) for (const [i, s] of [[0, 1], [rings.length - 1, 0]]) { const c = pos.length / 3, q = rings[i].c; pos.push(q.x, q.y, q.z); uv.push(0, 0); for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + ((j + 1) % n); if (s) id.push(c, b, a); else id.push(c, a, b); } }
  const g = new BufferGeometry(); g.setAttribute("position", new Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new Float32BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals(); return g;
}
/** A flat plate cut to an outline, from z0 to z1 with a small bevel. */
export function slab(p: Pt[] | P2[], z0: number, z1: number, holes: P2[][] = [], bevel = 0.0015, step = 0.009) {
  const s = new Shape((step ? trace(p as Pt[], step) : (p as P2[])).map(([x, y]) => new Vector2(x, y))); for (const h of holes) s.holes.push(new Path(h.map(([x, y]) => new Vector2(x, y))));
  const g = new ExtrudeGeometry(s, { depth: Math.max(1e-4, z1 - z0 - 2 * bevel), bevelEnabled: bevel > 0, bevelSize: bevel, bevelOffset: -bevel, bevelThickness: bevel, bevelSegments: 1 }); g.translate(0, 0, z0 + bevel); return g;
}
/** The inside of a panel, `d` behind its face. */
export function lining(g: BufferGeometry, d = 0.005) {
  const m = g.clone(), p = m.attributes.position as BufferAttribute, n = m.attributes.normal as BufferAttribute; for (let k = 0; k < p.count; k++) { p.setXYZ(k, p.getX(k) - n.getX(k) * d, p.getY(k) - n.getY(k) * d, p.getZ(k) - n.getZ(k) * d); n.setXYZ(k, -n.getX(k), -n.getY(k), -n.getZ(k)); }
  const j = Array.from(m.index!.array); for (let k = 0; k < j.length; k += 3) [j[k + 1], j[k + 2]] = [j[k + 2], j[k + 1]]; m.setIndex(j); return m;
}
/** A round tube through points. */
export const hose = (p: V3[], r: number, m: Material, n = 30, k = 8) => new Mesh(new TubeGeometry(new CatmullRomCurve3(p.map(vec)), n, r, k), m);
/** A small block with softened edges. */
export const brick = (w: number, h: number, d: number, m: Material, x = 0, y = 0, z = 0, r = 0.002) => { const o = new Mesh(new RoundedBoxGeometry(w, h, d, 1, r), m); o.position.set(x, y, z); return o; };
export const ringOf = (x: number, y: number, r: number, n = 12): P2[] => Array.from({ length: n }, (_, i) => [x + r * Math.cos((i / n) * 2 * Math.PI), y + r * Math.sin((i / n) * 2 * Math.PI)]);
/** A turned part: [radius, height] profile along `dir` from `at`. */
export function turned(prof: P2[], m: Material, at: V3 = [0, 0, 0], dir: V3 = [0, 0, 1], n = 32) { const o = new Mesh(new LatheGeometry(prof.map(([r, y]) => new Vector2(Math.max(r, 1e-5), y)), n), m); o.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), vec(dir).normalize()); o.position.set(...at); return o; }
export const bolt = (m: Material, at: V3, dir: V3 = [0, 0, 1], r = 0.006) => turned([[r * 0.42, r * 0.35], [r * 0.5, r * 0.8], [r * 0.95, r * 0.8], [r, r * 0.25], [r * 1.35, r * 0.2], [r * 1.35, -r * 0.3]].reverse() as P2[], m, at, dir, 8);
/** Joins everything in `g` that never moves on its own into one mesh per material. */
export function fuse(g: Group, keep: Object3D[] = []) {
  g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), by = new Map<Material, BufferGeometry[]>(), gone: Mesh[] = [];
  const walk = (o: Object3D) => { if (keep.includes(o)) return; const m = o as Mesh; if (m.isMesh && !(m as InstancedMesh).isInstancedMesh && !Array.isArray(m.material)) { let q = m.geometry.clone().applyMatrix4(new Matrix4().multiplyMatrices(inv, m.matrixWorld)); if (!q.index) q.setIndex(Array.from({ length: q.attributes.position.count }, (_, i) => i)); for (const k of Object.keys(q.attributes)) if (!["position", "normal", "uv"].includes(k)) q.deleteAttribute(k); q.clearGroups(); by.set(m.material, [...(by.get(m.material) ?? []), q]); gone.push(m); } for (const c of [...o.children]) walk(c); };
  walk(g); for (const m of gone) m.removeFromParent(); for (const [m, l] of by) { const o = new Mesh(mergeGeometries(l), m); o.renderOrder = (m as Material & { order?: number }).order ?? 0; g.add(o); } return g;
}

// ---- letters: angular capitals for the big decals, drawn as outlines in a box one high ----
const R: P2[][] = [[[0, 0], [0.24, 0], [0.24, 0.34], [0.4, 0.34], [0.6, 0], [0.9, 0], [0.66, 0.4], [0.82, 0.54], [0.82, 0.86], [0.68, 1], [-0.2, 1], [-0.08, 0.78], [0, 0.78]], [[0.24, 0.54], [0.58, 0.54], [0.58, 0.79], [0.24, 0.79]]];
const GLYPH: Record<string, [number, P2[][]]> = {
  R: [0.94, R], A: [0.88, [[[0, 0], [0.24, 0], [0.24, 0.24], [0.58, 0.24], [0.58, 0], [0.82, 0], [0.82, 1], [0.46, 1], [0, 0.56]], [[0.24, 0.43], [0.58, 0.43], [0.58, 0.79], [0.52, 0.79], [0.24, 0.52]]]], I: [0.32, [[[0, 0], [0.24, 0], [0.24, 1], [0, 1]]]],
  D: [0.88, [[[0, 0], [0.62, 0], [0.82, 0.2], [0.82, 0.8], [0.62, 1], [0, 1]], [[0.24, 0.21], [0.5, 0.21], [0.58, 0.29], [0.58, 0.71], [0.5, 0.79], [0.24, 0.79]]]], E: [0.8, [[[0, 0], [0.74, 0], [0.74, 0.21], [0.24, 0.21], [0.24, 0.4], [0.64, 0.4], [0.64, 0.6], [0.24, 0.6], [0.24, 0.79], [0.74, 0.79], [0.74, 1], [0, 1]]]],
  1: [0.44, [[[0.1, 0], [0.36, 0], [0.36, 1], [0.12, 1], [-0.04, 0.84], [-0.04, 0.72], [0.1, 0.72]]]], 5: [0.88, [[[0, 0], [0.64, 0], [0.82, 0.16], [0.82, 0.46], [0.66, 0.62], [0.24, 0.62], [0.24, 0.79], [0.78, 0.79], [0.78, 1], [0, 1], [0, 0.42], [0.58, 0.42], [0.58, 0.21], [0, 0.21]]]], 0: [0.88, [[[0.16, 0], [0.66, 0], [0.82, 0.16], [0.82, 0.84], [0.66, 1], [0.16, 1], [0, 0.84], [0, 0.16]], [[0.24, 0.21], [0.58, 0.21], [0.58, 0.79], [0.24, 0.79]]]],
  S: [0.94, [[[0, 0], [0.72, 0], [0.88, 0.14], [0.88, 0.46], [0.74, 0.6], [0.26, 0.6], [0.26, 0.77], [0.86, 0.77], [0.86, 1], [0.16, 1], [0, 0.86], [0, 0.54], [0.14, 0.4], [0.62, 0.4], [0.62, 0.23], [0, 0.23]]]], U: [0.94, [[[0, 1], [0.26, 1], [0.26, 0.23], [0.62, 0.23], [0.62, 1], [0.88, 1], [0.88, 0.14], [0.72, 0], [0.16, 0], [0, 0.14]]]],
  Z: [0.92, [[[0, 1], [0.86, 1], [0.86, 0.75], [0.36, 0.23], [0.86, 0.23], [0.86, 0], [0, 0], [0, 0.25], [0.5, 0.77], [0, 0.77]]]], K: [0.94, [[[0, 0], [0.26, 0], [0.26, 0.36], [0.56, 0], [0.92, 0], [0.48, 0.5], [0.88, 1], [0.54, 1], [0.26, 0.66], [0.26, 1], [0, 1]]]],
  X: [0.98, [[[0, 0], [0.3, 0], [0.46, 0.3], [0.62, 0], [0.92, 0], [0.63, 0.5], [0.92, 1], [0.62, 1], [0.46, 0.7], [0.3, 1], [0, 1], [0.29, 0.5]]]], M: [1.04, [[[0, 0], [0.23, 0], [0.23, 0.58], [0.48, 0.24], [0.73, 0.58], [0.73, 0], [0.96, 0], [0.96, 1], [0.73, 1], [0.48, 0.64], [0.23, 1], [0, 1]]]],
  2: [0.88, [[[0, 0], [0.82, 0], [0.82, 0.21], [0.38, 0.21], [0.82, 0.5], [0.82, 0.86], [0.66, 1], [0, 1], [0, 0.79], [0.58, 0.79], [0.58, 0.6], [0, 0.22]]]],
};
export type Decal = { poly: (p: P2[], fill: string) => void; word: (s: string, x: number, y: number, h: number, deg: number, fill: string, o?: { slant?: number; wide?: number; rim?: string; lw?: number }) => void; type: (s: string, x: number, y: number, h: number, deg: number, fill: string, slant?: number) => void; clip: (p: P2[], draw: () => void) => void };
/** A canvas over the side of the bike, drawn in metres: x0…x1, y0…y1. `right`: words are turned round so they read from the right side. */
export function sideArt(b: [number, number, number, number], px: number, right: boolean, draw: (d: Decal) => void) {
  const k = px / (b[1] - b[0]); return canvasTex(px, Math.round((b[3] - b[2]) * k), (g) => {
    const go = (p: P2[], ox = 0, s = 1) => { p.forEach(([x, y], i) => (i ? g.lineTo((x + ox) * s, -y * s) : g.moveTo((x + ox) * s, -y * s))); g.closePath(); }, put = (x: number, y: number, deg: number, slant: number, f: () => void) => { g.save(); g.translate(x, -y); g.rotate((-deg * Math.PI) / 180); if (right) g.scale(-1, 1); g.transform(1, 0, -slant, 1, 0, 0); f(); g.restore(); };
    g.setTransform(k, 0, 0, k, -b[0] * k, b[3] * k); draw({
      poly: (p, fill) => { g.fillStyle = fill; g.beginPath(); go(p); g.fill(); }, clip: (p, f) => { g.save(); g.beginPath(); go(p); g.clip(); f(); g.restore(); },
      word: (s, x, y, h, deg, fill, o = {}) => put(x, y, deg, o.slant ?? 0.3, () => { const W = [...s].reduce((q, c) => q + (GLYPH[c]?.[0] ?? 0.4), 0) - 0.08; g.scale(o.wide ?? 1, 1); let q = -W / 2; g.beginPath(); for (const c of s) { for (const l of GLYPH[c]?.[1] ?? []) go(l.map(([a, e]) => [a, e - 0.5]), q, h); q += GLYPH[c]?.[0] ?? 0.4; } if (o.rim) { g.strokeStyle = o.rim; g.lineWidth = o.lw ?? h * 0.2; g.lineJoin = "miter"; g.stroke(); } g.fillStyle = fill; g.fill("evenodd"); }),
      type: (s, x, y, h, deg, fill, slant = 0.25) => put(x, y, deg, slant, () => { g.scale(h / 100, h / 100); g.font = '900 100px "Arial Black", Arial'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = fill; g.fillText(s, 0, 0); }),
    });
  }, true);
}

// ---- wheels, chain ----
/** Tyre with its rim, axle at the origin, turning about z. `r` radius, `w` width. */
export function tyre(r: number, w: number, m: Material, seat = 0.219) {
  const p: P2[] = [], h = r - seat, z = w / 2; for (const [a, b] of [[0, 0.62], [0.06, 0.74], [0.2, 0.9], [0.42, 1], [0.58, 0.97], [0.72, 0.84], [0.84, 0.64], [0.93, 0.4], [0.98, 0.2], [1, 0]]) p.push([seat + h * a, -z * b]); const c = new CatmullRomCurve3([...p, ...p.slice(0, -1).reverse().map(([a, b]) => [a, -b] as P2)].map(([a, b]) => new Vector3(a, b, 0))).getPoints(30);
  const g = new LatheGeometry(c.map((q) => new Vector2(q.x, q.y)), 96); g.rotateX(Math.PI / 2); return new Mesh(g, m);
}
/** A chain of `T1` and `T2` teeth between two shafts; it runs when the wheel turns. userData.sag: droop of the lower run in metres. */
export function makeChain(front: V3, rear: V3, T1: number, T2: number, wheel: Object3D, m: { link: Material; plate: Material; gear: Material; small: Material }, sag = 0.012) {
  const P = 0.0127, r1 = P / 2 / Math.sin(Math.PI / T1), r2 = P / 2 / Math.sin(Math.PI / T2), g = new Group(); g.userData.sag = sag;
  const gear = (T: number, r: number, t: number, hole: number, cut: P2[][], mat: Material) => { const p: P2[] = []; for (let i = 0; i < T; i++) for (const [a, d] of [[-0.5, -0.0044], [-0.3, -0.0028], [-0.16, 0.0014], [-0.05, 0.0034], [0.05, 0.0034], [0.16, 0.0014], [0.3, -0.0028]]) { const f = ((i + a) / T) * 2 * Math.PI; p.push([(r + d) * Math.cos(f), (r + d) * Math.sin(f)]); } const o = new Group(); o.add(new Mesh(slab(p, -t / 2, t / 2, [ringOf(0, 0, hole, 24), ...cut], 0.0006, 0), mat)); return o; };
  const big = gear(T2, r2, 0.0062, 0.034, Array.from({ length: 5 }, (_, i) => { const a = (i / 5) * 2 * Math.PI, l: P2[] = []; for (let j = 0; j <= 8; j++) l.push([(0.052 + 0.0025 * j) * Math.cos(a + j * 0.095), (0.052 + 0.0025 * j) * Math.sin(a + j * 0.095)]); for (let j = 8; j >= 0; j--) l.push([(0.043 + 0.0018 * j) * Math.cos(a + 0.09 + j * 0.095), (0.043 + 0.0018 * j) * Math.sin(a + 0.09 + j * 0.095)]); return l; }), m.gear), small = gear(T1, r1, 0.0066, 0.009, [], m.small);
  big.position.set(...rear); small.position.set(...front); g.add(big, small); for (let i = 0; i < 5; i++) { const a = ((i + 0.72) / 5) * 2 * Math.PI; big.add(bolt(m.small, [0.047 * Math.cos(a), 0.047 * Math.sin(a), 0.003], [0, 0, 1], 0.0055)); }
  const link = (inner: boolean) => { const l: P2[] = [], R1 = 0.0056, q: BufferGeometry[] = []; for (let i = 0; i <= 5; i++) { const a = Math.PI / 2 + (i / 5) * Math.PI; l.push([-P / 2 + R1 * Math.cos(a), R1 * Math.sin(a)]); } l.push([0, -R1 * 0.66]); for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + (i / 5) * Math.PI; l.push([P / 2 + R1 * Math.cos(a), R1 * Math.sin(a)]); } l.push([0, R1 * 0.66]); const z = inner ? 0.0042 : 0.0062; for (const s of [-1, 1]) q.push(slab(l, s * z - 0.0008, s * z + 0.0008, [], 0, 0)); for (const s of [-1, 1]) { const c = new CylinderGeometry(inner ? 0.0043 : 0.0019, inner ? 0.0043 : 0.0019, inner ? 0.0078 : 0.0156, 8); c.rotateX(Math.PI / 2); c.translate((s * P) / 2, 0, 0); q.push(c.toNonIndexed()); } return mergeGeometries(q); };
  const dx = rear[0] - front[0], dy = rear[1] - front[1], C = Math.hypot(dx, dy), th = Math.atan2(dy, dx), al = Math.asin((r2 - r1) / C), run = C * Math.cos(al), a1 = Math.PI - 2 * al, a2 = Math.PI + 2 * al, total = 2 * run + r1 * a1 + r2 * a2, n = 2 * Math.round(total / P / 2), step = total / n, inn = new InstancedMesh(link(true), m.link, n / 2), out = new InstancedMesh(link(false), m.plate, n / 2); g.add(inn, out); inn.frustumCulled = out.frustumCulled = false; inn.castShadow = out.castShadow = true;
  // Where the chain is after `s` metres: top run from the big wheel forward, round the small one, back along the bottom, round the big one.
  const up = th + Math.PI / 2 + al, lo = th - Math.PI / 2 - al, on = (c: V3, r: number, a: number): P2 => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
  const at = (s: number): P2 => { s = ((s % total) + total) % total; if (s < run) { const a = on(rear, r2, up), b = on(front, r1, up), t = s / run; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 4 * 0.12 * g.userData.sag * t * (1 - t)]; } s -= run; if (s < r1 * a1) return on(front, r1, up + s / r1); s -= r1 * a1; if (s < run) { const a = on(front, r1, lo), b = on(rear, r2, lo), t = s / run; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 4 * g.userData.sag * t * (1 - t)]; } s -= run; return on(rear, r2, lo + s / r2); };
  let was = NaN, sg = NaN; const Q = new Quaternion(), Z = new Vector3(0, 0, 1), one = new Vector3(1, 1, 1), M = new Matrix4(), set = () => { const a = wheel.rotation.z; if (a === was && g.userData.sag === sg) return; was = a; sg = g.userData.sag; big.rotation.z = a; small.rotation.z = (a * T2) / T1; for (let i = 0; i < n; i++) { const s = i * step + a * r2, p = at(s), q = at(s + step); M.compose(new Vector3((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, front[2]), Q.setFromAxisAngle(Z, Math.atan2(q[1] - p[1], q[0] - p[0])), one); (i % 2 ? out : inn).setMatrixAt(i >> 1, M); } inn.instanceMatrix.needsUpdate = out.instanceMatrix.needsUpdate = true; };
  set(); const old = g.updateMatrixWorld.bind(g); g.updateMatrixWorld = (f?: boolean) => { set(); old(f); }; return g;
}
export const spring = (a: V3, b: V3, r: number, wire: number, turns: number, m: Material) => { const A = vec(a), d = vec(b).sub(A), T = d.clone().normalize(), s = new Vector3(0, 0, 1).addScaledVector(T, -T.z).normalize(), u = new Vector3().crossVectors(T, s), p: V3[] = []; for (let i = 0; i <= turns * 14; i++) { const f = (i / 14) * 2 * Math.PI, q = A.clone().addScaledVector(d, i / (turns * 14)).addScaledVector(s, r * Math.cos(f)).addScaledVector(u, r * Math.sin(f)); p.push([q.x, q.y, q.z]); } return new Mesh(new TubeGeometry(new CatmullRomCurve3(p.map(vec)), turns * 12, wire, 7), m); };
/** The side of a swept solid as a height |z| over (x, y), `off` outside it: for shields and labels lying on it. Same knots and `e` as its beam. */
export function onBeam(k: number[][], e: number, off: number): Height {
  const ax = k.map((q, i) => { const a = k[Math.max(0, i - 1)], b = k[Math.min(k.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { q, n: [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] }; });
  return (x, y) => { const past = (j: number) => (x - ax[j].q[0]) * ax[j].n[1] - (y - ax[j].q[1]) * ax[j].n[0]; let i = 0; while (i < k.length - 2 && past(i + 1) > 0) i++; const u = past(i), w = -past(i + 1), t = Math.min(1, Math.max(0, u / (u + w))), m = (f: number) => k[i][f] + (k[i + 1][f] - k[i][f]) * t, d = Math.abs((x - m(0)) * ax[i].n[0] + (y - m(1)) * ax[i].n[1]), v = Math.min(0.975, d / (m(4) + off)); return Math.abs(m(2)) + (m(3) + off) * (1 - v ** e) ** (1 / e); };
}
/** Shorthands for a bike that is the same on both sides. `uv`: how panels with a [left, right] pair of materials take their decals. */
export function bench(uv?: Skin["uv"]) {
  const add = (to: Group, g: BufferGeometry, m: Material) => { to.add(new Mesh(g, m)); return g; };
  return {
    add,
    /** A side panel: its outline in side view, `z` how far out it stands. */
    side: (to: Group, p: Pt[], z: Height, m: Material | [Material, Material], o: Skin & { back?: Material } = {}) => { const g = shell(trace(p, o.step ? o.step * 0.6 : 0.007), (x, y) => [x, y, z(x, y)], { uv: Array.isArray(m) ? uv : undefined, ...o }), [a, b] = Array.isArray(m) ? m : [m, m]; add(to, g, a); add(to, flip(g), b); if (o.back) { const q = lining(g); add(to, q, o.back); add(to, flip(q), o.back); } },
    /** A patch, on both sides unless `both` is false; `back` lines its inside. */
    quad: (to: Group, q: { edge: P2[]; at: At }, m: Material, o: Skin & { back?: Material } = {}, both = true) => { const g = shell(q.edge, q.at, o), l = [g, ...(o.back ? [lining(g)] : [])]; l.forEach((x, i) => { add(to, x, i ? o.back! : m); if (both) add(to, flip(x), i ? o.back! : m); }); },
    pair: (to: Group, k: number[][], m: Material, o = {}) => { const g = beam(k, o); add(to, g, m); add(to, flip(g), m); },
    bolts: (to: Group, m: Material, l: [number, number, number, number?][], both = true) => { for (const [x, y, z, r] of l) { to.add(bolt(m, [x, y, z], [0, 0, 1], r ?? 0.006)); if (both) to.add(bolt(m, [x, y, -z], [0, 0, -1], r ?? 0.006)); } },
  };
}
/** Rubber, plastic, metal and seat materials shared by the bikes. */
export function stuff() {
  const grit = (n: number) => { const t = gritTex().clone(); t.repeat.set(n, n); t.needsUpdate = true; return t; }, g1 = grit(9), g2 = grit(5);
  const tread = canvasTex(512, 512, (g) => { g.fillStyle = "#fff"; g.fillRect(0, 0, 512, 512); g.strokeStyle = "#000"; g.lineCap = "round"; for (const [s, o] of [[1, 0], [-1, 256]]) { const X = (v: number) => 256 + s * v; for (let i = -1; i < 3; i++) { const y = i * 256 + o; g.lineWidth = 13; g.beginPath(); g.moveTo(y + 20, X(6)); g.quadraticCurveTo(y + 120, X(26), y + 214, X(74)); g.stroke(); g.lineWidth = 9; g.beginPath(); g.moveTo(y + 90, X(44)); g.lineTo(y + 160, X(86)); g.stroke(); } } });
  tread.repeat.set(16, 1);
  return {
    plastic: std(0x292a2d, 0.62, 0, { bumpMap: g1, bumpScale: 0.35 }), dark: std(0x17181a, 0.5), grey: std(0x34363b, 0.58, 0.05, { bumpMap: g1, bumpScale: 0.25 }), cast: std(0x26272a, 0.42, 0.4, { bumpMap: g2, bumpScale: 0.3 }), alloy: std(0xb9bcc0, 0.38, 0.85, { bumpMap: g2, bumpScale: 0.15 }), chrome: std(0xe8eaed, 0.09, 1), steel: std(0x9b9da0, 0.32, 0.95),
    zinc: std(0xc9cccf, 0.3, 0.9), rubber: std(0x18191a, 0.86, 0, { bumpMap: g1, bumpScale: 0.5 }), seat: std(0x222326, 0.6, 0, { bumpMap: g1, bumpScale: 0.6 }), tyre: std(0x1b1b1c, 0.85, 0, { bumpMap: tread, bumpScale: 3 }), link: std(0x3a3b3d, 0.42, 0.85), plate: std(0x55575a, 0.36, 0.9), spring: std(0x202226, 0.4, 0.3), red: std(0xc8201c, 0.35, 0.1), fins: std(0x7d8186, 0.45, 0.8, { bumpMap: canvasTex(64, 256, (g) => { g.fillStyle = "#222"; g.fillRect(0, 0, 64, 256); g.fillStyle = "#fff"; for (let i = 0; i < 16; i++) g.fillRect(0, i * 16, 64, 7); }), bumpScale: 4 }),
  };
}
