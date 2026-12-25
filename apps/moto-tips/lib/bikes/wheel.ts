// A spoked wheel: tyre with ribs, chrome rim, 36 crossed spokes, a drum. Origin at the axle, spins about z.
import { CylinderGeometry, Group, InstancedMesh, Matrix4, Mesh, Quaternion, TorusGeometry, Vector3 } from "three";
import { gritTex, std } from "../../../moto-gas/util";
import { cyl, lathe } from "../props";
export function spoked(r: number, w = 0.035, o: { rim?: number; drum?: number; hub?: number } = {}) {
  const g = new Group(), rub = std(0x1b1c1e, 0.85, 0, { bumpMap: gritTex(), bumpScale: 1 }), ch = std(o.rim ?? 0xc9ced4, 0.2, 1), al = std(o.hub ?? 0xa9afb6, 0.38, 0.8), t = new Mesh(new TorusGeometry(r - w, w, 20, 90), rub); t.scale.z = 1.05; g.add(t);
  for (const k of [-0.55, 0, 0.55]) { const x = new Mesh(new TorusGeometry(r - w + Math.cos(k) * w, 0.003, 6, 90), rub); x.position.z = Math.sin(k) * w; g.add(x); }
  const ri = r - w * 1.75, rim = lathe([[ri, -w * 0.62], [ri + 0.007, -w * 0.62], [ri - 0.006, -w * 0.25], [ri - 0.008, 0], [ri - 0.006, w * 0.25], [ri + 0.007, w * 0.62], [ri, w * 0.62], [ri - 0.013, w * 0.25], [ri - 0.015, 0], [ri - 0.013, -w * 0.25], [ri, -w * 0.62]], ch); rim.rotation.x = Math.PI / 2; g.add(rim);
  const d = o.drum ?? 0.062; for (const [a, h, z] of [[d, 0.045, 0], [d * 1.07, 0.006, 0.022], [d * 1.07, 0.006, -0.022], [0.02, 0.11, 0]] as const) { const c = cyl(a, a, h, al, 0, 0, z, 48); c.rotation.x = Math.PI / 2; g.add(c); }
  const n = 36, s = new InstancedMesh(new CylinderGeometry(0.0013, 0.0013, 1, 6), ch, n), M = new Matrix4(), Q = new Quaternion(), up = new Vector3(0, 1, 0); for (let i = 0; i < n; i++) { const side = i % 2 ? 1 : -1, a = (i / n) * 6.283, b = a + (i % 4 < 2 ? 0.42 : -0.42), A = new Vector3(Math.cos(b) * d, Math.sin(b) * d, side * 0.02), B = new Vector3(Math.cos(a) * (ri - 0.01), Math.sin(a) * (ri - 0.01), side * 0.003), v = B.clone().sub(A), l = v.length(); Q.setFromUnitVectors(up, v.normalize()); s.setMatrixAt(i, M.compose(A.add(B).multiplyScalar(0.5), Q, new Vector3(1, l, 1))); }
  g.add(s); g.traverse((x) => { x.castShadow = x.receiveShadow = true; }); return g;
}
