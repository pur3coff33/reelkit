// Wheels for the bikes whose own are missing, torn (photo scans) or many-sided. Origin at the axle, they spin about z.
import { CylinderGeometry, Group, InstancedMesh, Matrix4, Mesh, Quaternion, TorusGeometry, Vector3 } from "three";
import { gritTex, std } from "../../../moto-gas/util";
import { box, cyl, lathe } from "../props";
import { stuff, tyre } from "./shell";
let goma: ReturnType<typeof stuff>["tyre"] | undefined;
/** Only a round treaded tyre, to put over a rim of radius `seat`. */
export const rubber = (r: number, w: number, seat: number) => { const t = tyre(r, w, (goma ??= stuff().tyre), seat); t.castShadow = t.receiveShadow = true; return t; };
/** An alloy wheel: tyre, rim, `n` pairs of spokes that open towards the rim. `lip`: colour of the thin line round the rim. */
export function mags(r: number, w: number, o: { seat?: number; color?: number; lip?: number; n?: number; open?: number; hub?: number } = {}) {
  const g = new Group(), ri = o.seat ?? r * 0.72, m = std(o.color ?? 0x24262a, 0.42, 0.45), l = o.lip === undefined ? m : std(o.lip, 0.35, 0.3), z = w * 0.36, n = o.n ?? 5, hub = o.hub ?? 0.036; g.add(rubber(r, w, ri));
  const rim = lathe([[ri + 0.004, -z], [ri - 0.007, -z], [ri - 0.012, -z * 0.8], [ri - 0.022, -z * 0.45], [ri - 0.026, 0], [ri - 0.022, z * 0.45], [ri - 0.012, z * 0.8], [ri - 0.007, z], [ri + 0.004, z], [ri + 0.004, -z]], m, 120); rim.rotation.x = Math.PI / 2; g.add(rim);
  for (const s of [-1, 1]) { const e = new Mesh(new TorusGeometry(ri - 0.004, 0.0032, 10, 120), l); e.position.z = s * z; g.add(e); }
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const a = (i / n) * 6.2832, b = a + (s * (o.open ?? 0.34)) / 2, p = [Math.cos(a) * hub * 0.6, Math.sin(a) * hub * 0.6], q = [Math.cos(b) * (ri - 0.018), Math.sin(b) * (ri - 0.018)], L = Math.hypot(q[0] - p[0], q[1] - p[1]), k = box(L, 0.017, 0.022, m, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0, 0.005); k.rotation.z = Math.atan2(q[1] - p[1], q[0] - p[0]); g.add(k); }
  for (const [a, h] of [[hub, 0.05], [hub * 0.45, 0.09]] as const) { const c = cyl(a, a, h, m, 0, 0, 0, 40); c.rotation.x = Math.PI / 2; g.add(c); }
  g.traverse((x) => { x.castShadow = x.receiveShadow = true; }); return g;
}
/** A spoked wheel: tyre with ribs, chrome rim, 36 crossed spokes, a drum. */
export function spoked(r: number, w = 0.035, o: { rim?: number; drum?: number; hub?: number } = {}) {
  const g = new Group(), rub = std(0x1b1c1e, 0.85, 0, { bumpMap: gritTex(), bumpScale: 1 }), ch = std(o.rim ?? 0xc9ced4, 0.2, 1), al = std(o.hub ?? 0xa9afb6, 0.38, 0.8), t = new Mesh(new TorusGeometry(r - w, w, 20, 90), rub); t.scale.z = 1.05; g.add(t);
  for (const k of [-0.55, 0, 0.55]) { const x = new Mesh(new TorusGeometry(r - w + Math.cos(k) * w, 0.003, 6, 90), rub); x.position.z = Math.sin(k) * w; g.add(x); }
  const ri = r - w * 1.75, rim = lathe([[ri, -w * 0.62], [ri + 0.007, -w * 0.62], [ri - 0.006, -w * 0.25], [ri - 0.008, 0], [ri - 0.006, w * 0.25], [ri + 0.007, w * 0.62], [ri, w * 0.62], [ri - 0.013, w * 0.25], [ri - 0.015, 0], [ri - 0.013, -w * 0.25], [ri, -w * 0.62]], ch); rim.rotation.x = Math.PI / 2; g.add(rim);
  const d = o.drum ?? 0.062; for (const [a, h, z] of [[d, 0.045, 0], [d * 1.07, 0.006, 0.022], [d * 1.07, 0.006, -0.022], [0.02, 0.11, 0]] as const) { const c = cyl(a, a, h, al, 0, 0, z, 48); c.rotation.x = Math.PI / 2; g.add(c); }
  const n = 36, s = new InstancedMesh(new CylinderGeometry(0.0013, 0.0013, 1, 6), ch, n), M = new Matrix4(), Q = new Quaternion(), up = new Vector3(0, 1, 0); for (let i = 0; i < n; i++) { const side = i % 2 ? 1 : -1, a = (i / n) * 6.283, b = a + (i % 4 < 2 ? 0.42 : -0.42), A = new Vector3(Math.cos(b) * d, Math.sin(b) * d, side * 0.02), B = new Vector3(Math.cos(a) * (ri - 0.01), Math.sin(a) * (ri - 0.01), side * 0.003), v = B.clone().sub(A), l = v.length(); Q.setFromUnitVectors(up, v.normalize()); s.setMatrixAt(i, M.compose(A.add(B).multiplyScalar(0.5), Q, new Vector3(1, l, 1))); }
  g.add(s); g.traverse((x) => { x.castShadow = x.receiveShadow = true; }); return g;
}
