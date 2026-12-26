// A small two-stroke of no particular make, in the style of the ones that pulled the country's tricycles: the model of tmx.ts in dark blue,
// with a short finned barrel and a fat expansion chamber, hung on the side the camera sees. trike2t.ts puts a sidecar on it.
import { CatmullRomCurve3, type Material, Mesh, type Object3D, TubeGeometry, Vector3 } from "three";
import { shade, std, type V3 } from "../../../moto-gas/util";
import { box, cyl, tube } from "../props";
import { file, make as tmx } from "./tmx";
import type { Model } from "./types";
export { file };
/** A pipe along `p` whose radius changes on the way: `r(u)`, u from 0 to 1. */
export function chamber(p: V3[], r: (u: number) => number, m: Material, seg = 120, n = 32) {
  const c = new CatmullRomCurve3(p.map((q) => new Vector3(...q))), g = new TubeGeometry(c, seg, 1, n), a = g.attributes.position, o = new Vector3(), v = new Vector3();
  for (let i = 0; i <= seg; i++) { c.getPointAt(i / seg, o); const k = r(i / seg); for (let j = 0; j <= n; j++) { const x = i * (n + 1) + j; v.fromBufferAttribute(a, x).sub(o).multiplyScalar(k).add(o); a.setXYZ(x, v.x, v.y, v.z); } }
  g.computeVertexNormals(); return new Mesh(g, m);
}
/** How fat an expansion chamber is along its length: a thin header, a belly, a stinger, a small silencer. */
export const tiyan = (u: number) => { const P: [number, number][] = [[0, 0.019], [0.28, 0.022], [0.46, 0.05], [0.62, 0.05], [0.76, 0.014], [0.8, 0.013], [0.805, 0.026], [0.985, 0.026], [1, 0.012]]; let i = 1; while (i < P.length - 1 && P[i][0] < u) i++; const [a, x] = P[i - 1], [b, y] = P[i]; return x + (y - x) * Math.min(1, Math.max(0, (u - a) / (b - a))); };
/** Where the smoke leaves it. */
export const BUGA: V3 = [0.93, 0.36, 0.19];
export function make(glb?: Object3D): Model {
  const m = tmx(glb, (h, s, l) => (s > 0.25 && h > 0.55 && h < 0.75 ? [0.6, Math.min(1, s * 1.15), l * 0.42] : s > 0.4 && h > 0.22 && h < 0.45 ? [0, 0, 0.45 + l * 0.5] : undefined)), alu = std(0xb9bec4, 0.42, 0.8), steel = std(0xc7ccd2, 0.2, 0.95);
  for (let i = 0; i < 8; i++) m.root.add(box(0.2 - 0.004 * i, 0.007, 0.21, alu, -0.13, 0.47 + i * 0.021, 0, 0.003)); m.root.add(box(0.12, 0.17, 0.13, std(0x7f858c, 0.5, 0.7), -0.13, 0.54, 0, 0.01), cyl(0.012, 0.012, 0.05, std(0xf4f1ea, 0.3), -0.13, 0.665, 0, 20));
  m.root.add(chamber([[-0.2, 0.5, 0.05], [-0.3, 0.42, 0.09], [-0.27, 0.27, 0.13], [-0.1, 0.2, 0.155], [0.12, 0.2, 0.175], [0.4, 0.25, 0.185], [0.66, 0.31, 0.19], BUGA], tiyan, steel), tube([[0.52, 0.29, 0.17], [0.52, 0.42, 0.11]], 0.008, alu), tube([[0.76, 0.35, 0.19], [0.72, 0.5, 0.13]], 0.008, alu));
  shade(m.root); return m;
}
