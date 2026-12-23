// The cutaway single-cylinder engine (modelled for the engine oil film), with fuel mist, spark and flame. Its own units: the
// bore is 0.88 in radius, piston crown at 3.49 at the top, 2.05 at the bottom. The cut face looks to +z.
import { BufferAttribute, Color, Group, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, type Object3D, PointLight, SphereGeometry, Vector3 } from "three";
import { type Kind, surface } from "./textures";
import { clamp, fireColor, type Puffs, rnd } from "./util";

const R_CRANK = 0.72, L_ROD = 2.25, ROOF = 3.92, CROWN = 0.52;
const KIND: Record<string, [Kind, number, number, number]> = { cast_alu: ["cast", 1.8, 0.4, 0.8], dark_alu: ["cast", 1.6, 0.45, 0.7], honed_steel: ["honed", 1.2, 0.24, 0.95], machined_steel: ["brushed", 1.1, 0.2, 0.95], forged_steel: ["brushed", 1.3, 0.27, 0.93], piston_alu: ["brushed", 1, 0.24, 0.92], copper: ["brushed", 0.9, 0.24, 0.94], exhaust_steel: ["brushed", 1.2, 0.3, 0.88] };
function dress(m: Mesh) {
  const old = m.material as MeshStandardMaterial, k = KIND[old.name], mat = new MeshStandardMaterial({ color: old.color, roughness: k?.[2] ?? old.roughness, metalness: k?.[3] ?? old.metalness, envMapIntensity: 1.15 });
  if (k) {
    const t = surface(k[0]), g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry, p = g.attributes.position, uv = new Float32Array(p.count * 2), v = [new Vector3(), new Vector3(), new Vector3()];
    for (let i = 0; i < p.count; i += 3) { v.forEach((q, j) => q.fromBufferAttribute(p, i + j)); const n = v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0])), ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z); v.forEach((q, j) => { const [a, b] = ay >= ax && ay >= az ? [q.x, q.z] : az >= ax ? [q.x, q.y] : [q.z, q.y]; uv[(i + j) * 2] = a / k[1]; uv[(i + j) * 2 + 1] = b / k[1]; }); }
    g.setAttribute("uv", new BufferAttribute(uv, 2)); m.geometry = g; mat.map = t.map; mat.bumpMap = t.bump; mat.bumpScale = 0.6;
  }
  m.material = mat; m.castShadow = m.receiveShadow = true;
}
export class Engine {
  root = new Group(); light = new PointLight(0xff8a30, 0, 9, 1.6); private part: Record<string, Object3D> = {}; private piston = new Group(); private valves: { v: Object3D; s: Object3D }[] = []; private mist: InstancedMesh; private spots: [number, number, number, number][] = [];
  constructor(moving: Object3D, still: Object3D) {
    for (const src of [moving, still]) src.traverse((o) => { if ((o as Mesh).isMesh) { this.part[o.name] = o; } });
    for (const o of Object.values(this.part)) dress(o as Mesh);
    const P = (n: string) => { const o = this.part[n].clone(); o.position.set(0, 0, 0); return o; };
    for (const n of ["bearing_boss", "crankcase", "cylinder_barrel", "cylinder_head", "cylinder_liner", "exhaust_stub", "head_gasket", "intake_stub", "spark_ceramic", "spark_metal"]) this.root.add(P(n));
    this.part = { crankshaft: P("crankshaft"), conrod: P("conrod"), camshaft: P("camshaft"), valve: P("valve"), spring: P("valve_spring"), p1: P("piston"), p2: P("piston_rings"), p3: P("wrist_pin") };
    this.piston.add(this.part.p1, this.part.p2, this.part.p3); this.part.camshaft.position.set(0, 4.74, -0.04); this.root.add(this.part.crankshaft, this.part.conrod, this.part.camshaft, this.piston);
    for (const [x, r] of [[-0.46, 0.3], [0.46, -0.3]]) { const g = new Group(); g.position.set(x, 3.66, -0.02); g.rotation.z = r; const v = this.part.valve.clone(), s = this.part.spring.clone(); g.add(v, s); this.valves.push({ v, s }); this.root.add(g); }
    const q = rnd(5); for (let i = 0; i < 340; i++) { const a = q() * 6.283, r = 0.8 * Math.sqrt(q()); this.spots.push([Math.cos(a) * r, q(), Math.sin(a) * r * 0.9, q()]); }
    this.mist = new InstancedMesh(new SphereGeometry(0.026, 10, 8), new MeshStandardMaterial({ roughness: 0.2 }), 340); this.mist.frustumCulled = false; const c = new Color(); for (let i = 0; i < 340; i++) this.mist.setColorAt(i, c.set(i % 3 ? 0x9fd4ff : 0xffa22e)); this.root.add(this.mist, this.light); this.light.position.set(0, 3.2, 0.7);
  }
  static pistonY(th: number) { const x = R_CRANK * Math.sin(th); return R_CRANK * Math.cos(th) + Math.sqrt(L_ROD * L_ROD - x * x); }
  /** th: crank angle from the top. mistK: how much of the charge is there. shake: the piston's rattle. burnt: where the flame has eaten. */
  set(th: number, t: number, mistK: number, shake: number, intake: number, burnt: (x: number, y: number) => number) {
    const x = R_CRANK * Math.sin(th), y = R_CRANK * Math.cos(th), py = Engine.pistonY(th); this.part.crankshaft.rotation.z = -th; this.part.conrod.position.set(x, y, 0); this.part.conrod.rotation.z = Math.asin(x / L_ROD);
    this.piston.position.set(shake * 0.035 * Math.sin(t * 131), py + shake * 0.03 * Math.sin(t * 97), 0); this.piston.rotation.z = shake * 0.035 * Math.sin(t * 113); this.part.camshaft.rotation.z = -th / 2;
    const v = this.valves[0]; v.v.position.y = -0.2 * intake; v.s.scale.y = 1 - 0.2 * intake * 0.55;
    const lo = py + CROWN + 0.04, h = ROOF - lo, m = new Matrix4();
    this.spots.forEach(([sx, u, sz, o], i) => { const yy = lo + h * clamp(u + 0.02 * Math.sin(t * 4 + i)), px = sx + 0.03 * Math.sin(t * 5 + i * 1.7), s = (o < mistK ? 1 : 0) * (1 - burnt(px, yy)); m.makeScale(s, s, s); m.setPosition(px, yy, sz); this.mist.setMatrixAt(i, m); }); this.mist.instanceMatrix.needsUpdate = true;
    return { lo, h };
  }
  /** A ball of flame in the chamber: centre x, y and how far it has spread. */
  flame(p: Puffs, t: number, cx: number, cy: number, spread: number, power: number, lo: number, seed = 2) {
    const q = rnd(seed); if (power <= 0) return;
    for (let i = 0; i < 46; i++) { const a = q() * 6.283, r = Math.sqrt(q()) * spread, sx = clamp(cx + Math.cos(a) * r, -0.72, 0.72), sy = clamp(cy + Math.sin(a) * r, lo + 0.08, ROOF - 0.08), s = 0.26 + 0.34 * q(); p.put([sx + 0.03 * Math.sin(t * 17 + i), sy + 0.03 * Math.cos(t * 19 + i), 0.05 + 0.5 * q() - 0.3], s * (0.6 + 0.4 * spread), fireColor(clamp(r / Math.max(0.3, spread) * 0.75 + 0.1 * Math.sin(t * 23 + i))), 0.6 * power); }
  }
}
