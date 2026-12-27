// The old Honda underbone every barangay has (Dream / EX5 family): photo scan "SYM E-SR 110 Moped (Honda EX5)" by Bandit.545,
// Sketchfab, CC BY 4.0. Changed: true size, handlebar set straight (it was parked turned), spinning wheels, stand and floor cut off.
// Its wheels are modelled here, spoked as on the real one: the scanned ones came apart as they turned.
import { type BufferAttribute, type Mesh, type Object3D, Vector3 } from "three";
import { bring, keep } from "./from";
import type { Model } from "./types";
import { spoked } from "./wheel";
export const file = "dream.glb";
const step = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Turns the bars, fender and front wheel back by `deg` about the steering head. The scan: nose +z, up -y (before its own matrix). */
function straighten(glb: Object3D, deg: number) {
  const axis = new Vector3(0.387, 0.74, 0).normalize(), at = new Vector3(-0.754, 0.312, 0.03), v = new Vector3(), q = new Vector3();
  glb.updateWorldMatrix(true, true);
  glb.traverse((x) => { const m = x as Mesh; if (!m.isMesh || m.geometry.userData.straight) return; const g = (m.geometry = m.geometry.clone()), P = g.attributes.position as BufferAttribute, W = m.matrixWorld, I = W.clone().invert(); g.userData.straight = true;
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(W); q.set(-v.z, v.y, v.x); const w = Math.max(step(0.93, 0.97, q.y), q.y < 0.85 ? step(-0.49, -0.52, q.x) * step(0.8, 0.74, q.y) : 0); if (!w) continue; q.sub(at).applyAxisAngle(axis, (w * deg * Math.PI) / 180).add(at); v.set(q.z, q.y, -q.x).applyMatrix4(I); P.setXYZ(i, v.x, v.y, v.z); }
    g.deleteAttribute("normal"); g.computeVertexNormals(); });
}
export function make(glb?: Object3D): Model {
  straighten(glb!, -11.5);
  const m = bring(glb!, { turn: -90, front: [-0.754, 0.312, 0.297], rear: [0.568, 0.302, 0.297], z: 0.005, base: 1.22, half: 0.055, cut: "triangles", drop: (p) => p.max.y < 0.012 || (p.max.y < 0.17 && p.min.x > -0.3 && p.max.x < 0.27) || (p.max.y < 0.09 && p.min.x > -0.4 && p.max.x < 0.4),
    mat: (_, old) => keep(old, { rough: 0.5 }), fit: { hip: [0.18, 0.85, 0], hand: [-0.27, 0.97, 0.28], foot: [0.03, 0.27, 0.2], lean: 0.12, down: [0.02, 0, 0.36], back: [0.5, 0.87, 0], backFoot: [0.3, 0.34, 0.2] } });
  m.front.clear(); m.rear.clear(); m.front.add(spoked(m.r[0], 0.032, { drum: 0.062 })); m.rear.add(spoked(m.r[1], 0.035, { drum: 0.068 })); return m;
}
