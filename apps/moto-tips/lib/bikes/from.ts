// Turns somebody's motorcycle model (CC BY, see each bike's file) into a Model: nose to -x, true size, tyres on the road, and
// wheels cut out so they spin.
import { type BufferAttribute, BufferGeometry, Color, Float32BufferAttribute, Group, Matrix4, Mesh, MeshStandardMaterial, type Object3D, type Texture, Vector3 } from "three";
import type { V3 } from "../../../moto-gas/util";
import type { Fit, Model } from "./types";

type Mat = MeshStandardMaterial;
/** A piece of the model as it is being sorted: its box in final metres, its old material and mesh names. */
export type Piece = { min: Vector3; max: Vector3; mat: string; mesh: string; tris: number };
export type Bring = {
  /** degrees about y that bring the nose to -x (nose at -z: 90, at +z: -90, at +x: 180) */ turn: number; /** put right first: degrees about x, z in the turned model */ tip?: [number, number];
  /** the axles in the turned model, in its own units: [x, y, tyre radius] */ front: V3; rear: V3; /** its middle line */ z?: number; /** true wheelbase, metres */ base: number;
  /** half width of the wheels, metres; how they are cut: whole loose parts inside the tyre's circle, or (scans) triangle by triangle */ half?: number; cut?: "parts" | "triangles"; /** what lies inside a wheel's circle but doesn't turn */ still?: (p: Piece, front: boolean) => boolean;
  drop?: (p: Piece) => boolean; mat: (name: string, old: Mat, mesh: string) => Mat; fit: Fit;
};
/** The old material with its picture, in this film's light. */
export const keep = (old: Mat, o: { rough?: number; metal?: number; color?: number; side?: 0 | 2 } = {}) => { const m = new MeshStandardMaterial({ map: old.map, color: o.color ?? old.color, roughness: o.rough ?? 0.55, metalness: o.metal ?? 0, side: (o.side ?? 2) as 0 | 2, transparent: old.transparent, opacity: old.opacity, alphaTest: old.alphaTest }); if (old.map) (old.map as Texture).anisotropy = 8; return m; };

export function bring(glb: Object3D, o: Bring): Model {
  const [fx, fy, fr] = o.front, [rx, ry, rr] = o.rear, s = o.base / Math.hypot(rx - fx, ry - fy), Z = o.z ?? 0;
  // Both tyres on y = 0: turn the line between the axles until it rises by the difference of the radii.
  const now = Math.atan2(ry - fy, rx - fx), want = Math.asin(((rr - fr) * s) / o.base), M = new Matrix4().makeRotationY((o.turn * Math.PI) / 180);
  if (o.tip) M.premultiply(new Matrix4().makeRotationX((o.tip[0] * Math.PI) / 180)).premultiply(new Matrix4().makeRotationZ((o.tip[1] * Math.PI) / 180));
  M.premultiply(new Matrix4().makeTranslation(-fx, -fy, -Z)).premultiply(new Matrix4().makeRotationZ(want - now)).premultiply(new Matrix4().makeScale(s, s, s));
  const c = Math.cos(want) * o.base; M.premultiply(new Matrix4().makeTranslation(-c / 2, fr * s, 0));
  const F: V3 = [-c / 2, fr * s, 0], R: V3 = [c / 2, rr * s, 0], root = new Group(), front = new Group(), rear = new Group(), half = o.half ?? 0.09; front.position.set(...F); rear.position.set(...R); root.add(front, rear); glb.updateWorldMatrix(true, true);
  const mats = new Map<Mat, Mat>(), v = new Vector3();
  glb.traverse((x) => {
    const m = x as Mesh; if (!m.isMesh || (m as unknown as { isLine?: boolean }).isLine) return; const old = m.material as Mat, src = m.geometry, W = M.clone().multiply(m.matrixWorld), P = src.attributes.position as BufferAttribute, n = P.count, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { v.fromBufferAttribute(P, i).applyMatrix4(W); pos.set([v.x, v.y, v.z], i * 3); }
    const g = new BufferGeometry(); g.setAttribute("position", new Float32BufferAttribute(pos, 3)); if (src.attributes.uv) g.setAttribute("uv", src.attributes.uv); if (src.attributes.normal) { const N = src.attributes.normal as BufferAttribute, nm = new Float32Array(n * 3), k = new Matrix4().extractRotation(W); for (let i = 0; i < n; i++) { v.fromBufferAttribute(N, i).applyMatrix4(k).normalize(); nm.set([v.x, v.y, v.z], i * 3); } g.setAttribute("normal", new Float32BufferAttribute(nm, 3)); }
    const idx = src.index ? Array.from(src.index.array) : Array.from({ length: n }, (_, i) => i), T = idx.length / 3, lists: number[][] = [[], [], []];
    const piece = (tri: number[]): Piece => { const p = { min: new Vector3(1e9, 1e9, 1e9), max: new Vector3(-1e9, -1e9, -1e9), mat: old.name, mesh: `${x.parent?.name ?? ""}/${x.name}`, tris: tri.length }; for (const t of tri) for (let k = 0; k < 3; k++) { const i = idx[t * 3 + k] * 3; v.set(pos[i], pos[i + 1], pos[i + 2]); p.min.min(v); p.max.max(v); } return p; };
    const inside = (a: V3, r: number, p: Piece) => { if (Math.max(-p.min.z, p.max.z) > half) return false; const dx = Math.max(a[0] - p.min.x, p.max.x - a[0]), dy = Math.max(a[1] - p.min.y, p.max.y - a[1]); return dx < r * 1.04 && dy < r * 1.04; };
    const side = (tri: number[]) => { const p = piece(tri); if (o.drop?.(p)) return -1; if (inside(F, F[1], p) && !o.still?.(p, true)) return 1; if (inside(R, R[1], p) && !o.still?.(p, false)) return 2; return 0; };
    if (o.cut === "triangles") for (let t = 0; t < T; t++) { const w = side([t]); if (w >= 0) lists[w].push(idx[t * 3], idx[t * 3 + 1], idx[t * 3 + 2]); }
    else { // loose parts: join triangles that share a point in space
      const id = new Map<string, number>(), rep = new Int32Array(n), up: number[] = []; for (let i = 0; i < n; i++) { const k = `${Math.round(pos[i * 3] * 5000)},${Math.round(pos[i * 3 + 1] * 5000)},${Math.round(pos[i * 3 + 2] * 5000)}`; let j = id.get(k); if (j === undefined) { j = up.length; up.push(j); id.set(k, j); } rep[i] = j; }
      const find = (a: number) => { while (up[a] !== a) a = up[a] = up[up[a]]; return a; }; for (let t = 0; t < T; t++) { const a = find(rep[idx[t * 3]]); for (const k of [1, 2]) { const b = find(rep[idx[t * 3 + k]]); if (a !== b) up[b] = a; } }
      const parts = new Map<number, number[]>(); for (let t = 0; t < T; t++) { const a = find(rep[idx[t * 3]]); let l = parts.get(a); if (!l) parts.set(a, (l = [])); l.push(t); }
      for (const l of parts.values()) { const w = side(l); if (w >= 0) for (const t of l) lists[w].push(idx[t * 3], idx[t * 3 + 1], idx[t * 3 + 2]); }
    }
    let mt = mats.get(old); if (!mt) mats.set(old, (mt = o.mat(old.name, old, x.name)));
    lists.forEach((l, k) => { if (!l.length) return; const q = new BufferGeometry(); for (const a of Object.keys(g.attributes)) q.setAttribute(a, g.attributes[a]); q.setIndex(l); if (!q.attributes.normal) q.computeVertexNormals(); const y = new Mesh(q, mt!); y.name = x.name; y.castShadow = !mt!.transparent; y.receiveShadow = true; if (k) { const a = k === 1 ? F : R; y.position.set(-a[0], -a[1], -a[2]); (k === 1 ? front : rear).add(y); } else root.add(y); });
  });
  return { root, front, rear, r: [F[1], R[1]], fit: o.fit };
}
/** A copy of a picture with some colours changed: `f` gets hue 0..1, saturation, lightness of a pixel and may return new ones. */
export function recolor(t: Texture, f: (h: number, s: number, l: number) => [number, number, number] | undefined): Texture {
  const im = t.image as CanvasImageSource & { width: number; height: number }, c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const g = c.getContext("2d")!; g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), a = d.data, k = new Color(), hsl = { h: 0, s: 0, l: 0 }, memo = new Map<number, number>();
  for (let i = 0; i < a.length; i += 4) { const key = ((a[i] >> 1) << 14) | ((a[i + 1] >> 1) << 7) | (a[i + 2] >> 1); let v = memo.get(key); if (v === undefined) { k.setRGB(a[i] / 255, a[i + 1] / 255, a[i + 2] / 255).getHSL(hsl); const r = f(hsl.h, hsl.s, hsl.l); if (r) { k.setHSL(...r); v = (Math.round(k.r * 255) << 16) | (Math.round(k.g * 255) << 8) | Math.round(k.b * 255); } else v = -1; memo.set(key, v); } if (v >= 0) { a[i] = v >> 16; a[i + 1] = (v >> 8) & 255; a[i + 2] = v & 255; } }
  g.putImageData(d, 0, 0); const o = t.clone(); o.image = c; o.needsUpdate = true; o.anisotropy = 8; return o;
}
export { Color };
