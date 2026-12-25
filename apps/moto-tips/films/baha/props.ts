// Props for the flood film: brown water that waves, parts round wheels and takes rings from the rain; and what floats in it.
// Metres; things stand on y = 0 and face -x or +z, as in ../../lib/props.
import {
  BoxGeometry, type BufferAttribute, BufferGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, Float32BufferAttribute, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, Path, PlaneGeometry, Quaternion,
  RingGeometry, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3, CatmullRomCurve3,
} from "three";
import { canvasTex, clamp, gritTex, mix, print, rnd, shade, std, type V3 } from "../../../moto-gas/util";
import { board, box, cyl, glass, lathe, tube } from "../../lib/props";
import { ball, chrome, ringOf } from "../../lib/props2";

export const MUD = 0x7a5533;
/** Smooth tileable ripples, for bumps. */
const ripple = () => canvasTex(256, 256, (c) => {
  const d = c.createImageData(256, 256), q = rnd(17), w = Array.from({ length: 22 }, () => [Math.round((q() - 0.5) * 18), Math.round((q() - 0.5) * 18), q() * 6.28, 0.4 + q()]);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { let s = 0; for (const [a, b, p, k] of w) s += k * Math.sin(((a * x + b * y) / 256) * 6.2832 + p); const v = clamp(0.5 + s * 0.05) * 255, i = (y * 256 + x) * 4; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  c.putImageData(d, 0, 0);
});
export type Wake = { x: number; z: number; /** strength 0..1 */ v: number };

/** The flooded street. `fore` is sharp and fades out towards the shops, where `back` (in the blurred street) takes over. */
export class Flood {
  fore: Mesh; back: Mesh; rings: InstancedMesh; private pos: BufferAttribute; private t = 0; private road = 0; private wakes: Wake[] = []; private bump = ripple(); level = 0;
  constructor() {
    this.bump.repeat.set(10, 9);
    const m = new MeshPhysicalMaterial({ color: 0x74502c, roughness: 0.46, metalness: 0, bumpMap: this.bump, bumpScale: 1.4, envMapIntensity: 0.3, specularIntensity: 0.28, vertexColors: true, transparent: true, side: DoubleSide });
    const g = new PlaneGeometry(16, 13, 240, 195); g.rotateX(-Math.PI / 2); g.translate(0, 0, 2); this.pos = g.attributes.position as BufferAttribute;
    const c = new Float32Array(this.pos.count * 4); for (let i = 0; i < this.pos.count; i++) c.set([1, 1, 1, 0.94 * clamp((this.pos.getZ(i) + 4.3) / 1.7)], i * 4); g.setAttribute("color", new Float32BufferAttribute(c, 4));
    this.fore = new Mesh(g, m); this.fore.receiveShadow = true; this.fore.renderOrder = 5; this.fore.frustumCulled = false;
    this.back = new Mesh(new PlaneGeometry(90, 12), new MeshStandardMaterial({ color: 0x74502c, roughness: 0.34, bumpMap: this.bump, bumpScale: 1, envMapIntensity: 0.4 })); this.back.rotation.x = -Math.PI / 2; this.back.position.z = 1; this.back.receiveShadow = true;
    this.rings = new InstancedMesh(new RingGeometry(0.86, 1, 28).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: 0xf0e4d2, transparent: true, opacity: 0.4, depthWrite: false }), 150); this.rings.frustumCulled = false; this.rings.renderOrder = 6;
  }
  /** Height of the surface at a spot, for things that float. */
  h(x: number, z: number) {
    const t = this.t, u = x - this.road; let y = 0.011 * Math.sin(1.9 * u + 1.3 * z + t * 1.7) + 0.009 * Math.sin(3.7 * z - 2.3 * u + t * 2.3) + 0.004 * Math.sin(7 * u + 5 * z - t * 3.1);
    for (const w of this.wakes) {
      const a = x - w.x, b = Math.abs(z - w.z), arm = b - (0.1 + 0.42 * (a + 0.1)); y += 0.1 * w.v * Math.exp(-((a + 0.1) ** 2 / 0.035 + b * b / 0.05));
      if (a > -0.12) y += w.v * Math.exp(-a * 0.55) * (0.055 * Math.exp((-arm * arm) / (0.012 + 0.012 * a)) + (arm < 0 ? 0.016 * Math.sin(13 * u + 9 * z) * Math.sin(11 * z - 5 * t) - 0.02 : 0));
    }
    return this.level + y;
  }
  set(t: number, level: number, road = 0, wakes: Wake[] = [], rain = 1) {
    this.t = t; this.road = road; this.wakes = wakes; this.level = level; const p = this.pos; for (let i = 0; i < p.count; i++) p.setY(i, this.h(p.getX(i), p.getZ(i))); p.needsUpdate = true; this.fore.geometry.computeVertexNormals();
    this.back.position.y = level - 0.01; this.bump.offset.set((-road * 10) / 16 + t * 0.02, t * 0.035); this.fore.visible = this.back.visible = this.rings.visible = true;
    const M = new Matrix4(), q = rnd(31); for (let i = 0; i < 150; i++) { const o = q(), life = 0.55 + 0.4 * q(), n = Math.floor(t / life + o), u = (t / life + o) % 1, k = rnd(n * 97 + i * 13 + 5); k(); const x = (k() - 0.5) * 6, z = (k() - 0.5) * 5 - 0.2, s = i / 150 < rain ? 0.02 + 0.13 * u : 0; M.makeScale(s, 1, s * (1 - 0.3 * u)); M.setPosition(x + road % 6 * 0, this.h(x, z) + 0.006, z); this.rings.setMatrixAt(i, M); } this.rings.instanceMatrix.needsUpdate = true;
  }
}
/** Rain in a box w × h × d round `at`, slanting. */
export class Rain {
  root: InstancedMesh; private q: number[][] = [];
  constructor(private n = 420, private w = 5, private h = 4.2, private d = 5, thick = 0.0034, long = 0.3) { this.root = new InstancedMesh(new BoxGeometry(thick, long, thick), new MeshBasicMaterial({ color: 0xe8f0f8, transparent: true, opacity: 0.42, depthWrite: false }), n); this.root.frustumCulled = false; this.root.renderOrder = 15; const r = rnd(3); for (let i = 0; i < n; i++) this.q.push([r(), r(), r(), 0.85 + 0.3 * r()]); }
  set(t: number, at: V3, slant = 0.16, speed = 8.5, floor = 0) { const M = new Matrix4(), R = new Matrix4().makeRotationZ(-slant), f = (x: number) => x - Math.floor(x); this.q.forEach(([a, b, c, s], i) => { const y = f(b - (speed * s * t) / this.h) * this.h, x = (f(a) - 0.5) * this.w + y * Math.tan(slant); M.copy(R); M.setPosition(at[0] + x, floor + y, at[2] + (c - 0.5) * this.d); this.root.setMatrixAt(i, M); }); this.root.instanceMatrix.needsUpdate = true; this.root.visible = true; }
}
/** Drops thrown up from a spot, falling back: `dir` is where they go, m/s; `size` metres. */
export class Drops {
  root: InstancedMesh; constructor(private n = 70, color = 0xb99670, opacity = 0.92) { this.root = new InstancedMesh(new SphereGeometry(1, 10, 8), new MeshPhysicalMaterial({ color, roughness: 0.08, clearcoat: 1, transparent: opacity < 1, opacity }), n); this.root.frustumCulled = false; this.root.castShadow = true; this.root.renderOrder = 7; }
  /** power 0..1; with `once` ≥ 0 they fly a single time, `once` seconds ago. */
  set(t: number, at: V3, dir: V3, spread: number, size: number, power = 1, life = 0.6, once = -1, seed = 7) {
    const q = rnd(seed), M = new Matrix4(); for (let i = 0; i < this.n; i++) { const o = q(), u = once >= 0 ? clamp(once / (life * (0.6 + 0.6 * q()))) : (t / life + o) % 1, s0 = u * life, a = q() * 6.283, b = spread * Math.sqrt(q()), k = 0.6 + 0.6 * q(), s = power * size * (0.35 + 0.9 * q()) * (u >= 1 ? 0 : Math.min(1, (1 - u) * 5) * Math.min(1, u * 12 + 0.2)); M.makeScale(s, s * 1.15, s); M.setPosition(at[0] + (dir[0] * k + Math.cos(a) * b) * s0, at[1] + dir[1] * k * s0 - 4.9 * s0 * s0, at[2] + (dir[2] * k + Math.sin(a) * b) * s0); this.root.setMatrixAt(i, M); } this.root.instanceMatrix.needsUpdate = true; this.root.visible = power > 0.01;
  }
}

/** A swimming ring lying flat, red and white. */
export function salbabida(R = 0.27, r = 0.085) { const g = new Group(); for (let i = 0; i < 8; i++) { const m = new Mesh(new TorusGeometry(R, r, 24, 16, Math.PI / 4), std(i % 2 ? 0xffffff : 0xe0218a, 0.22)); m.rotation.set(-Math.PI / 2, 0, (i * Math.PI) / 4); g.add(m); } return shade(g); }
/** A closed outline through points, as a shape. */
const blob = (p: [number, number][]) => new Shape(new CatmullRomCurve3(p.map(([x, y]) => new Vector3(x, y, 0)), true).getPoints(90).map((v) => new Vector2(v.x, v.y)));
/** One slipper, toe to -x, 0.27 m long, sole on y = 0. */
export function tsinelas(band = 0x1b57ad, top = 0xf6f3ea) {
  const g = new Group(), s = blob([[-0.136, 0.012], [-0.116, 0.046], [-0.062, 0.053], [0, 0.043], [0.07, 0.037], [0.12, 0.033], [0.137, 0], [0.12, -0.033], [0.07, -0.037], [0, -0.039], [-0.062, -0.05], [-0.112, -0.038]]), sole = (h: number, y: number, c: number, k: number) => { const e = new ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: 0.0025, bevelThickness: 0.0025, bevelSegments: 3 }); e.rotateX(-Math.PI / 2); e.scale(k, 1, k); const m = new Mesh(e, std(c, 0.75, 0, { bumpMap: gritTex(), bumpScale: 0.3 })); m.position.y = y; return m; };
  g.add(sole(0.011, 0.0025, band, 1), sole(0.005, 0.0165, top, 0.985)); const b = std(band, 0.35), y0 = 0.022;
  for (const z of [-1, 1]) { const t = tube([[-0.074, y0 + 0.012, 0], [-0.055, y0 + 0.031, z * 0.012], [-0.005, y0 + 0.032, z * 0.034], [0.045, y0 + 0.004, z * 0.039]], 0.0075, b); g.add(t); } g.add(cyl(0.0055, 0.0055, 0.03, b, -0.074, y0 + 0.006, 0), ball(0.009, b, -0.074, y0 + 0.018, 0));
  return shade(g);
}
/** A rat on his back on a slipper, in sunglasses, a drink in one hand. Nose to -x, 0.3 m of him. */
export function daga() {
  const g = new Group(), fur = std(0x7d746b, 0.95, 0, { bumpMap: gritTex(), bumpScale: 2.2 }), pale = std(0xb9aea0, 0.95, 0, { bumpMap: gritTex(), bumpScale: 1.6 }), pink = std(0xe6a08f, 0.6), k = std(0x0c0d10, 0.06, 0.3, { envMapIntensity: 1.8 }), E = (r: V3, m: MeshStandardMaterial, p: V3, rz = 0) => { const b = ball(1, m, ...p); b.scale.set(...r); b.rotation.z = rz; g.add(b); return b; };
  E([0.078, 0.05, 0.054], fur, [0.0, 0.052, 0], 0.18); E([0.062, 0.036, 0.042], pale, [-0.006, 0.071, 0.004], 0.18); E([0.03, 0.03, 0.03], fur, [0.07, 0.076, 0]);
  const head = new Group(); head.position.set(0.098, 0.112, 0); head.rotation.z = -0.28; const skull = ball(1, fur, 0, 0, 0); skull.scale.set(0.038, 0.034, 0.033); const sn = lathe([[0, 0.062], [0.007, 0.06], [0.013, 0.05], [0.022, 0.028], [0.031, 0]], fur, 32); sn.rotation.z = Math.PI / 2; sn.position.set(-0.008, -0.006, 0); head.add(skull, sn, ball(0.0085, pink, -0.071, -0.005, 0)); for (const s of [-1, 1]) { const e = ball(1, pink, 0.013, 0.036, s * 0.027); e.scale.set(0.007, 0.022, 0.02); e.rotation.y = s * 0.4; const o = ball(1, fur, 0.0165, 0.037, s * 0.028); o.scale.set(0.006, 0.0245, 0.0225); o.rotation.y = s * 0.4; const l = ball(1, k, -0.029, 0.013, s * 0.0165); l.scale.set(0.006, 0.0125, 0.0165); l.rotation.y = s * -0.35; const arm = cyl(0.0014, 0.0014, 0.045, k, -0.008, 0.016, s * 0.034); arm.rotation.z = Math.PI / 2; head.add(e, o, l, arm); for (let i = 0; i < 3; i++) { const w = cyl(0.0005, 0.0005, 0.045, std(0xf2efe8, 0.6), -0.056, -0.009 + i * 0.004, s * 0.024); w.rotation.set(Math.PI / 2 - 0.2, 0, (i - 1) * 0.25); head.add(w); } } const br = cyl(0.0014, 0.0014, 0.012, k, -0.034, 0.016, 0); br.rotation.x = Math.PI / 2; const teeth = box(0.003, 0.009, 0.009, std(0xfff7dc, 0.3), -0.058, -0.02, 0, 0.001); head.add(br, teeth); g.add(head); g.userData.head = head;
  g.add(tube([[0.055, 0.088, 0.036], [0.075, 0.1, 0.07], [0.115, 0.108, 0.058], [0.128, 0.112, 0.022]], 0.0095, fur), tube([[0.045, 0.088, 0.036], [0.016, 0.112, 0.062], [-0.022, 0.122, 0.07]], 0.0095, fur), ball(0.012, pink, -0.026, 0.124, 0.071));
  const foot = (x: number, y: number, z: number) => { const f = ball(1, pink, x, y, z); f.scale.set(0.011, 0.027, 0.014); f.rotation.z = 0.25; g.add(f); }; g.add(tube([[-0.045, 0.05, 0.03], [-0.085, 0.088, 0.034], [-0.118, 0.058, 0.03]], 0.0125, fur), tube([[-0.045, 0.05, -0.03], [-0.08, 0.108, -0.02], [-0.13, 0.108, 0.02]], 0.0125, fur)); foot(-0.128, 0.07, 0.03); const top = new Group(); g.add(top); foot(-0.146, 0.12, 0.024);
  g.add(tube([[-0.055, 0.03, 0.01], [-0.11, 0.026, 0.06], [-0.13, 0.018, 0.1], [-0.09, -0.012, 0.14], [-0.03, -0.03, 0.15]], 0.0052, pink)); const cup = juice(); cup.position.set(-0.034, 0.112, 0.082); cup.rotation.z = 0.08; g.add(cup); return shade(g);
}
/** Calamansi juice with a paper umbrella, 0.07 tall. */
export function juice() { const g = new Group(), gl = lathe([[0, 0], [0.014, 0], [0.02, 0.05], [0.0185, 0.05], [0.0128, 0.003], [0, 0.003]], glass({ opacity: 0.3 }), 32); gl.renderOrder = 9; g.add(lathe([[0, 0.003], [0.0126, 0.003], [0.0172, 0.04], [0, 0.04]], std(0xd9e04a, 0.15), 32), gl); const u = new Group(); for (let i = 0; i < 8; i++) { const m = new Mesh(new CylinderGeometry(0.0006, 0.027, 0.012, 3, 1, true, (i / 8) * 6.283, 6.283 / 8), std(i % 2 ? 0xe0218a : 0xfff3dc, 0.7, 0, { side: DoubleSide })); m.position.y = 0.036; u.add(m); } u.add(cyl(0.0008, 0.0008, 0.07, std(0xd9b98a, 0.7), 0, 0.006, 0)); u.position.set(0.008, 0.048, 0); u.rotation.z = -0.35; g.add(u); return g; }
/** A captain's cap for a head of radius r, peak to -x. */
export function captain(r = 0.034) {
  const g = new Group(), w = std(0xffffff, 0.55, 0, { side: DoubleSide }), n = std(0x14284f, 0.5), k = std(0x101114, 0.12, 0.2, { side: DoubleSide }), go = std(0xe0b03a, 0.25, 0.9);
  const top = lathe([[r * 1.0, r * 0.5], [r * 1.28, r * 0.78], [r * 1.42, r * 1.08], [r * 1.34, r * 1.3], [r * 0.9, r * 1.46], [0, r * 1.5]], w); top.rotation.z = -0.1; g.add(cyl(r * 1.02, r * 1.0, r * 0.62, n, 0, r * 0.3, 0), top, ringOf(r * 1.03, r * 0.055, go, r * 0.56));
  const s = new Shape(); s.absellipse(0, 0, r * 1.05, r * 1.5, Math.PI / 2, Math.PI * 1.5, false); const e = new ExtrudeGeometry(s, { depth: r * 0.07, bevelEnabled: false, curveSegments: 30 }); e.rotateX(-Math.PI / 2); const p = new Mesh(e, k); p.position.set(-r * 0.42, r * 0.02, 0); p.rotation.z = 0.32; g.add(p, ball(r * 0.27, go, -r * 1.12, r * 0.82, 0), box(r * 0.08, r * 0.6, r * 0.12, go, -r * 1.12, r * 0.85, 0, r * 0.03)); return shade(g);
}

/** The scooter's air filter box, dressed for the sea: a diving mask and a snorkel. Front to +z, 0.3 wide. */
export class Airbox {
  root = new Group(); body = new Group();
  constructor(mask = true) {
    const k = std(0x1b1d21, 0.55, 0.1, { bumpMap: gritTex(), bumpScale: 0.3 }), e = std(0x2d3036, 0.5, 0.1); this.body.add(box(0.3, 0.19, 0.13, k, 0, 0.105, 0, 0.03), box(0.26, 0.15, 0.02, e, 0, 0.105, 0.064, 0.009)); for (let i = 0; i < 6; i++) this.body.add(box(0.22, 0.006, 0.006, k, 0, 0.052 + i * 0.021, 0.076, 0.002)); for (const x of [-0.13, 0.13]) for (const y of [0.03, 0.18]) { const s = cyl(0.007, 0.007, 0.012, chrome(), x, y, 0.07, 6); s.rotation.x = Math.PI / 2; this.body.add(s); }
    if (mask) {
      const o = std(0xff7a1a, 0.4), fr = new Mesh(new TorusGeometry(0.066, 0.013, 14, 48), o); fr.scale.set(1.35, 0.86, 1); fr.position.set(0, 0.125, 0.088); const gl = ball(1, new MeshPhysicalMaterial({ color: 0x9fdcff, roughness: 0.03, clearcoat: 1, transparent: true, opacity: 0.55, envMapIntensity: 2 }), 0, 0.125, 0.086); gl.scale.set(0.086, 0.054, 0.012); const nose = ball(1, std(0x17181b, 0.5), 0, 0.094, 0.098); nose.scale.set(0.02, 0.03, 0.018); this.body.add(fr, gl, nose);
      const strap = box(0.31, 0.022, 0.136, std(0x111214, 0.8), 0, 0.125, 0, 0.02); strap.scale.set(1.01, 1, 1.02); this.body.add(strap, tube([[0.05, 0.052, 0.1], [0.1, 0.04, 0.1], [0.165, 0.06, 0.08], [0.18, 0.14, 0.06], [0.18, 0.33, 0.05]], 0.0115, o), cyl(0.014, 0.014, 0.05, std(0xf7f3ea, 0.4), 0.18, 0.33, 0.05), ball(0.013, std(0x111214, 0.7), 0.05, 0.052, 0.098));
    }
    this.root.add(this.body); shade(this.root);
  }
  /** Breathing: k -1..1. */
  breathe(k: number) { this.body.scale.set(1 + 0.05 * k, 1 + 0.07 * k, 1 + 0.16 * k); }
}
/** An umbrella, open: handle's end at the origin, 0.85 tall. */
export function payong(r = 0.62) { const g = new Group(); for (let i = 0; i < 8; i++) { const m = new Mesh(new CylinderGeometry(0.012, r, 0.26, 4, 3, true, (i / 8) * 6.2832, 6.2832 / 8), std(i % 2 ? 0xffd21f : 0xe0218a, 0.6, 0, { side: DoubleSide })); m.position.y = 0.72; m.castShadow = true; g.add(m); } g.add(cyl(0.009, 0.009, 0.9, chrome(), 0, 0.42, 0), cyl(0.017, 0.017, 0.12, std(0x17181b, 0.5), 0, 0.02, 0)); return g; }
/** A flat arrow pointing to -x, `w` long, with a word on it. */
export function arrow(text: string, w = 0.36, bg = "#ffd21f", ink = "#16171a") { const g = new Group(), h = w * 0.42, s = new Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2 + h * 0.62, h / 2 + h * 0.12); s.lineTo(-w / 2 + h * 0.62, h * 0.34); s.lineTo(w / 2, h * 0.34); s.lineTo(w / 2, -h * 0.34); s.lineTo(-w / 2 + h * 0.62, -h * 0.34); s.lineTo(-w / 2 + h * 0.62, -h * 0.62); s.closePath(); const e = new Mesh(new ExtrudeGeometry(s, { depth: 0.018, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 3 }), std(bg, 0.45)), f = new Mesh(new PlaneGeometry(w * 0.7, h * 0.56), new MeshStandardMaterial({ roughness: 0.5, map: print(1024, Math.round((1024 * h * 0.56) / (w * 0.7)), bg, [{ text, size: 270, y: Math.round((512 * h * 0.56) / (w * 0.7)) + 8, color: ink }]) })); f.position.set(w * 0.13, 0, 0.0228); g.add(e, f); return shade(g); }
/** A big red cross-out, facing +z. */
export function ekis(r: number, color = 0xe01b22) { const g = new Group(), m = std(color, 0.35); for (const s of [-1, 1]) { const b = box(r * 2.5, r * 0.42, r * 0.16, m, 0, 0, 0, r * 0.07); b.rotation.z = s * 0.785; g.add(b); } return shade(g); }

/** Glass cylinder on a labelled foot with a plunger, holding air (dots) or water. `gap` 0..1 is what is left. */
export class Syringe {
  root = new Group(); rod = new Group(); private dots?: InstancedMesh; private q: number[][] = []; private water?: Mesh; static R = 0.1; static H = 0.4;
  constructor(what: "hangin" | "tubig") {
    const R = Syringe.R, st = std(0xb9bfc7, 0.25, 0.95), dk = std(0x26282d, 0.45, 0.4), air = what === "hangin", g = lathe([[R, 0.12], [R, 0.62], [R + 0.01, 0.62], [R + 0.01, 0.12]], glass({ opacity: 0.2 })); g.renderOrder = 9; const b = board([air ? "HANGIN" : "TUBIG"], 0.26, 0.085, air ? "#2a7fd0" : "#7a5533", "#fff", 0.78); b.position.set(0, 0.055, 0.122); this.root.add(box(0.27, 0.11, 0.24, dk, 0, 0.055, 0, 0.014), b, cyl(R + 0.02, R + 0.02, 0.018, st, 0, 0.118, 0), ringOf(R + 0.006, 0.009, st, 0.62), g);
    this.rod.add(cyl(R - 0.003, R - 0.003, 0.05, st, 0, 0.025, 0, 56), cyl(0.02, 0.02, 0.42, st, 0, 0.24, 0), cyl(0.075, 0.075, 0.026, std(0xd8241c, 0.4), 0, 0.455, 0)); for (const y of [0.012, 0.036]) this.rod.add(ringOf(R - 0.003, 0.0032, std(0x111214, 0.7), y)); this.root.add(this.rod); shade(this.root); g.castShadow = false;
    if (air) { const q = rnd(5); for (let i = 0; i < 90; i++) { const a = q() * 6.283, r = (R - 0.016) * Math.sqrt(q()); this.q.push([Math.cos(a) * r, q(), Math.sin(a) * r, q()]); } this.dots = new InstancedMesh(new SphereGeometry(0.0115, 14, 10), new MeshPhysicalMaterial({ color: 0x9fdcff, roughness: 0.1, clearcoat: 1 }), 90); this.dots.frustumCulled = false; this.root.add(this.dots); }
    else { this.water = cyl(R - 0.002, R - 0.002, 1, new MeshPhysicalMaterial({ color: MUD, roughness: 0.08, clearcoat: 1 }), 0, 0, 0, 56); this.root.add(this.water); this.water.castShadow = true; } this.set(1, 0);
  }
  set(gap: number, t: number, hot = 0) { const y = Syringe.H * gap; this.rod.position.y = 0.127 + y; if (this.water) { this.water.scale.y = y; this.water.position.y = 0.127 + y / 2; } if (this.dots) { const M = new Matrix4(); this.q.forEach(([x, u, z, o], i) => { const w = 0.012 * Math.sin(t * (6 + 9 * hot) + o * 40); M.makeTranslation(x + w * 0.5, 0.14 + (y - 0.024) * clamp(u + (w * 1.5) / Math.max(0.06, y)), z + w * 0.4); this.dots!.setMatrixAt(i, M); }); this.dots.instanceMatrix.needsUpdate = true; } }
}
/** A wooden mallet: handle along +x from the head at the origin; `head` can come off. */
export function maso() { const g = new Group(), head = new Group(), wd = std(0xb77a42, 0.6, 0, { bumpMap: gritTex(), bumpScale: 0.6 }), d = std(0x8a5527, 0.65); const h = cyl(0.085, 0.085, 0.22, wd, 0, 0, 0, 48); head.add(h, ringOf(0.0855, 0.006, std(0x3a3d42, 0.4, 0.7), 0.08), ringOf(0.0855, 0.006, std(0x3a3d42, 0.4, 0.7), -0.08)); const a = cyl(0.017, 0.021, 0.56, d, 0.32, 0, 0); a.rotation.z = Math.PI / 2; g.add(head, a); g.userData.head = head; return shade(g); }

const bendAll = (g: BufferGeometry, from: Float32Array, len: number, k: number) => { // bows a thing standing on y = 0 to +x, its length kept
  const p = g.attributes.position as BufferAttribute, th = Math.max(2e-3, 2 * k), R = len / th; for (let i = 0; i < p.count; i++) { const x = from[i * 3], y = from[i * 3 + 1], z = from[i * 3 + 2], a = (y / len - 0.5) * th; p.setXYZ(i, (R + x) * Math.cos(a) - R * Math.cos(th / 2), (R + x) * Math.sin(a) + R * Math.sin(th / 2), z); } p.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
};
/** A connecting rod standing on y = 0, small end up, `len` between the outer ends; `bend(k)`: 0 straight … 1 banana. */
export class Rod {
  root = new Group(); private g: ExtrudeGeometry; private base: Float32Array;
  constructor(private len = 0.5) {
    const L = len, R = L * 0.155, r = L * 0.09, w = (y: number) => mix(0.052, 0.036, y) * L, s = new Shape(), pts: [number, number][] = [], yb = R, yt = L - r; for (let i = 0; i <= 40; i++) { const a = -Math.PI * 0.32 - (i / 40) * Math.PI * 1.36; pts.push([Math.cos(a + Math.PI) * -R, yb + Math.sin(a + Math.PI) * -R]); }
    // Outline: right side up, round the small end, left side down, round the big end.
    const o: [number, number][] = [], N = 34, y0 = yb + R * 0.8, y1 = yt - r * 0.75; for (let i = 0; i <= N; i++) { const u = i / N, y = mix(y0, y1, u); o.push([w(u) + (R * 0.6 - w(0)) * Math.exp(-u * 11) + (r * 0.66 - w(1)) * Math.exp(-(1 - u) * 13), y]); } for (let i = 1; i < 24; i++) { const a = -0.85 + (i / 24) * (Math.PI + 1.7); o.push([Math.cos(a) * r, yt + Math.sin(a) * r]); } for (let i = N; i >= 0; i--) { const u = i / N, y = mix(y0, y1, u); o.push([-(w(u) + (R * 0.6 - w(0)) * Math.exp(-u * 11) + (r * 0.66 - w(1)) * Math.exp(-(1 - u) * 13)), y]); } for (let i = 1; i < 30; i++) { const a = Math.PI - 0.93 + (i / 30) * (Math.PI + 1.86); o.push([Math.cos(a) * R, yb + Math.sin(a) * R]); } void pts;
    o.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); for (const [y, q] of [[yb, R * 0.62], [yt, r * 0.55]]) { const h = new Path(); h.absarc(0, y, q, 0, 6.2832, true); s.holes.push(h); }
    this.g = new ExtrudeGeometry(s, { depth: L * 0.075, bevelEnabled: true, bevelSize: L * 0.008, bevelThickness: L * 0.008, bevelSegments: 3, curveSegments: 40 }); this.g.translate(0, 0, -L * 0.0375); this.base = Float32Array.from(this.g.attributes.position.array); const m = new Mesh(this.g, std(0xa9afb7, 0.3, 0.92, { bumpMap: gritTex(), bumpScale: 0.25 })); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; this.root.add(m);
  }
  bend(k: number) { bendAll(this.g, this.base, this.len, k * 0.95); }
}
/** A banana with the same bow. */
export function saging(len = 0.5) { const n = 40, p: [number, number][] = [[0, 0]]; for (let i = 0; i <= n; i++) { const u = i / n; p.push([len * (0.018 + 0.078 * Math.sin(Math.PI * clamp(u * 0.98 + 0.01)) ** 0.55) * (u > 0.9 ? 1 - (u - 0.9) * 7.2 : 1), u * len]); } p.push([0, len]); const m = new MeshStandardMaterial({ roughness: 0.55, map: canvasTex(256, 512, (c) => { const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, "#5c4a1c"); g.addColorStop(0.09, "#a9b13a"); g.addColorStop(0.2, "#ffd42a"); g.addColorStop(0.93, "#ffd42a"); g.addColorStop(0.97, "#4a3414"); c.fillStyle = g; c.fillRect(0, 0, 256, 512); const q = rnd(9); c.fillStyle = "rgba(90,55,20,.5)"; for (let i = 0; i < 46; i++) { c.beginPath(); c.ellipse(q() * 256, 70 + q() * 380, 1.5 + q() * 3, 3 + q() * 8, 0, 0, 7); c.fill(); } }, true) }), g = lathe(p, m, 5); (g.material as MeshStandardMaterial).flatShading = false; const geo = g.geometry; geo.scale(1, 1, 0.92); bendAll(geo, Float32Array.from(geo.attributes.position.array), len, 0.95); g.castShadow = g.receiveShadow = true; const r = new Group(); r.add(g); return r; }
/** A small white flag on a stick. */
export function bandila() { const g = new Group(), c = new Mesh(new PlaneGeometry(0.17, 0.11, 14, 4), new MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, side: DoubleSide })); c.position.set(0.085, 0.215, 0); c.castShadow = true; g.add(c, cyl(0.0045, 0.0045, 0.28, std(0xb8783c, 0.6), 0, 0.14, 0)); g.userData.wave = (t: number) => { const p = c.geometry.attributes.position as BufferAttribute; for (let i = 0; i < p.count; i++) p.setZ(i, 0.018 * Math.sin(p.getX(i) * 34 - t * 13) * ((p.getX(i) + 0.085) / 0.17)); p.needsUpdate = true; c.geometry.computeVertexNormals(); }; return g; }

/** The right-hand switches with the START button, looking at the rider (+x). The bar runs along z; the grip is at -z. */
export class Switches {
  root = new Group(); button: Group = new Group();
  constructor() {
    const k = std(0x191a1d, 0.5, 0.1, { bumpMap: gritTex(), bumpScale: 0.3 }), rub = std(0x101114, 0.85), bar = cyl(0.011, 0.011, 0.5, chrome(), 0, 0, 0.1); bar.rotation.x = Math.PI / 2; const grip = cyl(0.0175, 0.0175, 0.13, rub, 0, 0, -0.11); grip.rotation.x = Math.PI / 2; this.root.add(bar, grip); for (let i = 0; i < 10; i++) { const r = new Mesh(new TorusGeometry(0.0178, 0.0014, 8, 32), rub); r.position.z = -0.165 + i * 0.012; this.root.add(r); }
    this.root.add(box(0.05, 0.072, 0.078, k, 0.004, 0, 0.0, 0.012)); const red = std(0xe01b22, 0.3, 0, { emissive: 0xe01b22, emissiveIntensity: 0.25 }), b = cyl(0.0165, 0.0165, 0.012, red, 0, 0, 0); b.rotation.z = Math.PI / 2; const f = new Mesh(new PlaneGeometry(0.02, 0.02), new MeshStandardMaterial({ transparent: true, map: canvasTex(256, 256, (c) => { c.clearRect(0, 0, 256, 256); c.strokeStyle = "#fff"; c.lineWidth = 26; c.beginPath(); c.arc(128, 128, 84, 0.4, 5.6); c.stroke(); c.fillStyle = "#fff"; c.beginPath(); c.moveTo(150, 30); c.lineTo(86, 136); c.lineTo(126, 136); c.lineTo(104, 226); c.lineTo(172, 112); c.lineTo(132, 112); c.closePath(); c.fill(); }, true) })); f.rotation.y = Math.PI / 2; f.position.x = 0.0065; this.button.add(b, f); this.button.position.set(0.034, -0.012, 0.0); const ring = new Mesh(new TorusGeometry(0.0195, 0.0024, 10, 40), chrome()); ring.rotation.y = Math.PI / 2; ring.position.set(0.0295, -0.012, 0); const l = new Mesh(new PlaneGeometry(0.062, 0.016), new MeshStandardMaterial({ roughness: 0.6, map: print(620, 160, "#191a1d", [{ text: "START", size: 138, y: 84 }]) })); l.rotation.y = Math.PI / 2; l.position.set(0.0296, 0.021, 0); this.root.add(this.button, ring, l); shade(this.root);
  }
}
/** The flood gauge: what each depth means, 1.3 m tall, facing +z. Heights are true. */
export function gauge() {
  const H = 1.3, W = 0.5, T = 1024, P = Math.round((T * H) / W), Y = (inch: number) => P - ((inch * 0.0254) / H) * P, rows: [string, number, string][] = [["GUTTER", 8, "#1f9d49"], ["½ GULONG", 13, "#f2b90f"], ["TUHOD", 19, "#f07f13"], ["GULONG", 26, "#d8241c"], ["BAYWANG", 37, "#b3121b"], ["DIBDIB", 45, "#7c0d14"]];
  const map = print(T, P, "#ffffff", [], (c) => { c.fillStyle = "#cfe8d6"; c.fillRect(0, Y(8), T, P - Y(8)); rows.forEach(([, i, k], j) => { const up = rows[j + 1]?.[1] ?? 52; c.fillStyle = k; c.fillRect(0, Y(up), T, Y(i) - Y(up)); }); c.textBaseline = "alphabetic"; for (const [n, i] of rows) { c.fillStyle = "#fff"; c.fillRect(0, Y(i) - 7, T, 14); c.font = `900 ${i === 13 ? 104 : 128}px "Arial Black", Arial`; c.textAlign = "left"; c.fillText(n, 44, Y(i) - 34, 610); c.textAlign = "right"; c.fillText(`${i}"`, T - 40, Y(i) - 34); } for (let i = 1; i < 51; i++) { c.fillStyle = "rgba(255,255,255,.75)"; c.fillRect(T - 26, Y(i) - 3, 26, 6); } });
  const g = new Group(), f = new Mesh(new PlaneGeometry(W, H), new MeshStandardMaterial({ map, roughness: 0.55 })); f.position.set(0, H / 2, 0.0265); g.add(box(W + 0.05, H + 0.06, 0.05, std(0xf4f2ec, 0.5), 0, H / 2, 0, 0.012), f); const t = board(["FLOOD GAUGE"], W + 0.05, 0.12, "#14284f", "#fff", 0.72); t.position.set(0, H + 0.09, 0.005); g.add(t); return shade(g);
}
/** A little hatchback, nose to -x, 2.7 m, floating or not. */
export function kotse(color = 0x35a7d8) {
  const g = new Group(), p = new MeshPhysicalMaterial({ color, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.05 }), gl = std(0x0d1118, 0.05, 0.3, { envMapIntensity: 1.8 }), k = std(0x17181b, 0.8), ext = (q: [number, number][], d: number, m: MeshStandardMaterial, bev: number) => { const e = new ExtrudeGeometry(blob(q), { depth: d - 2 * bev, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 6 }); e.translate(0, 0, -(d - 2 * bev) / 2); return new Mesh(e, m); };
  g.add(ext([[-1.3, 0.42], [-1.28, 0.72], [-0.95, 0.86], [-0.6, 0.9], [0.6, 0.95], [1.22, 0.92], [1.3, 0.6], [1.26, 0.32], [0.6, 0.24], [-0.6, 0.24], [-1.2, 0.27]], 1.42, p, 0.12), ext([[-0.72, 0.86], [-0.36, 1.22], [-0.1, 1.36], [0.5, 1.4], [1.0, 1.3], [1.2, 0.9], [0.3, 0.82]], 1.2, p, 0.12)); for (const [a, b] of [[[-0.55, 0.92], 0], [[0.32, 0.94], 1]] as const) for (const s of [-1, 1]) { void a; const w = ext(b ? [[0.34, 0.95], [0.34, 1.25], [0.72, 1.25], [1.0, 1.12], [1.02, 0.97]] : [[-0.5, 0.95], [-0.3, 1.13], [-0.08, 1.24], [0.26, 1.26], [0.26, 0.95]], 0.03, gl, 0.01); w.position.z = s * 0.605; g.add(w); } const ws = box(0.03, 0.42, 1.0, gl, -0.5, 1.09, 0, 0.012); ws.rotation.z = -0.82; const rw = box(0.03, 0.34, 1.0, gl, 1.14, 1.1, 0, 0.012); rw.rotation.z = 0.42; g.add(ws, rw);
  for (const s of [-1, 1]) { const l = ball(1, std(0xfff6df, 0.1, 0, { emissive: 0xfff0c0, emissiveIntensity: 0.5 }), -1.26, 0.68, s * 0.48); l.scale.set(0.07, 0.085, 0.13); g.add(l, box(0.05, 0.12, 0.2, std(0xd8241c, 0.2, 0, { emissive: 0xd8241c, emissiveIntensity: 0.4 }), 1.29, 0.74, s * 0.5, 0.02)); for (const x of [-0.82, 0.84]) { const w = cyl(0.27, 0.27, 0.19, k, x, 0.27, s * 0.63, 40), h = cyl(0.15, 0.15, 0.2, chrome(), x, 0.27, s * 0.635, 7); w.rotation.x = h.rotation.x = Math.PI / 2; g.add(w, h); } } g.add(box(0.05, 0.1, 0.8, k, -1.31, 0.5, 0, 0.02)); return shade(g);
}
/** A ruler standing on the ground, facing +z, 0 to 30 cm. */
export function ruler() { const g = new Group(), H = 0.32, W = 0.075, T = 384, P = Math.round((T * H) / W), Y = (cm: number) => P - ((cm / 100) / H) * P, f = new Mesh(new PlaneGeometry(W, H), new MeshStandardMaterial({ roughness: 0.5, map: print(T, P, "#ffd21f", [], (c) => { c.fillStyle = "#16171a"; c.textAlign = "left"; c.textBaseline = "middle"; for (let i = 0; i <= 31; i++) { const b = i % 5 === 0; c.fillRect(T - (b ? 170 : 96), Y(i) - 4, b ? 170 : 96, 8); if (b && i) { c.font = '900 104px "Arial Black", Arial'; c.fillText(`${i}`, 22, Y(i)); } } }) })); f.position.set(0, H / 2, 0.0062); g.add(box(W, H, 0.012, std(0xe0b50f, 0.5), 0, H / 2, 0, 0.003), f); return shade(g); }
/** A glass tank with brown water; `set(level)` in metres. */
export class Tank {
  root = new Group(); private body: Mesh; private top: Mesh;
  constructor(private w: number, h: number, private d: number) { const e = std(0x17181b, 0.5), gl = (a: number, b: number, x: number, z: number, r: number) => { const m = new Mesh(new PlaneGeometry(a, b), glass({ opacity: 0.1 })); m.position.set(x, b / 2, z); m.rotation.y = r; m.renderOrder = 10; return m; }; this.root.add(gl(w, h, 0, d / 2, 0), gl(w, h, 0, -d / 2, 0), gl(d, h, -w / 2, 0, 1.571), gl(d, h, w / 2, 0, 1.571)); for (const x of [-1, 1]) for (const z of [-1, 1]) this.root.add(box(0.016, h, 0.016, e, (x * w) / 2, h / 2, (z * d) / 2)); for (const y of [0.008, h]) for (const s of [-1, 1]) this.root.add(box(w, 0.016, 0.016, e, 0, y, (s * d) / 2), box(0.016, 0.016, d, e, (s * w) / 2, y, 0));
    const m = new MeshPhysicalMaterial({ color: 0x8a6038, roughness: 0.06, transparent: true, opacity: 0.6, depthWrite: false, side: DoubleSide }); this.body = new Mesh(new BoxGeometry(w - 0.02, 1, d - 0.02), m); this.body.renderOrder = 8; this.top = new Mesh(new PlaneGeometry(w - 0.02, d - 0.02, 60, 14), new MeshPhysicalMaterial({ color: 0xa87a4a, roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.8, side: DoubleSide })); this.top.rotation.x = -Math.PI / 2; this.top.renderOrder = 9; this.root.add(this.body, this.top); }
  set(t: number, y: number, amp = 0.006) { this.body.visible = this.top.visible = y > 0.003; this.body.scale.y = Math.max(0.001, y); this.body.position.y = y / 2 + 0.004; this.top.position.y = y + 0.006; const p = this.top.geometry.attributes.position as BufferAttribute; for (let i = 0; i < p.count; i++) p.setZ(i, amp * (Math.sin(p.getX(i) * 9 + t * 5) + 0.6 * Math.sin(p.getY(i) * 14 - t * 6 + p.getX(i) * 4))); p.needsUpdate = true; this.top.geometry.computeVertexNormals(); }
}
/** The belly button: an ink-drawn sticker, r about 3 cm, facing +z. */
export function pusod(r = 0.034) { const m = new Mesh(new PlaneGeometry(r * 2, r * 2), new MeshStandardMaterial({ transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -4, map: canvasTex(512, 512, (c) => { c.clearRect(0, 0, 512, 512); c.fillStyle = "#fff"; c.beginPath(); c.arc(256, 256, 250, 0, 7); c.fill(); c.fillStyle = "#d99a72"; c.beginPath(); c.arc(256, 256, 222, 0, 7); c.fill(); c.strokeStyle = "#7c4527"; c.lineCap = "round"; c.lineWidth = 30; c.beginPath(); c.ellipse(256, 262, 82, 96, 0, 3.6, 8.9); c.stroke(); c.fillStyle = "#5a2f19"; c.beginPath(); c.ellipse(256, 276, 40, 54, 0, 0, 7); c.fill(); c.lineWidth = 20; c.beginPath(); c.arc(256, 160, 60, 3.6, 5.8); c.stroke(); }, true) })); return m; }
/** A corkscrew germ, 1 long along x; turn it about x and it swims. */
export function spiral(color: number, turns = 9, r = 0.045, thick = 0.014) { const p: Vector3[] = []; for (let i = 0; i <= 160; i++) { const u = i / 160, a = u * turns * 6.283, k = r * Math.min(1, Math.sin(Math.PI * u) * 4), hook = Math.max(0, Math.abs(u - 0.5) - 0.42) * 2.2; p.push(new Vector3(u - 0.5, Math.cos(a) * k + hook * hook * 4, Math.sin(a) * k)); } const m = new Mesh(new TubeGeometry(new CatmullRomCurve3(p), 300, thick, 8), new MeshPhysicalMaterial({ color, roughness: 0.25, clearcoat: 1, emissive: color, emissiveIntensity: 0.18 })); m.castShadow = true; return m; }

/** Milky oil in a cup, and what somebody drew on it. Cup r 0.09. */
export function kape() {
  const g = new Group(), w = new MeshPhysicalMaterial({ color: 0xfbf9f3, roughness: 0.16, clearcoat: 1, side: DoubleSide }); g.add(lathe([[0, 0.008], [0.045, 0.008], [0.05, 0], [0.056, 0.002], [0.056, 0.012], [0.088, 0.06], [0.096, 0.105], [0.0925, 0.105], [0.084, 0.06], [0.05, 0.018], [0, 0.016]], w, 80), tube([[0.09, 0.085, 0], [0.13, 0.088, 0], [0.142, 0.06, 0], [0.12, 0.035, 0], [0.078, 0.042, 0]], 0.0085, w), dishUnder(w));
  const art = new Mesh(new CylinderGeometry(0.0905, 0.0905, 0.002, 72), [std(0xb98d62), new MeshPhysicalMaterial({ roughness: 0.2, clearcoat: 1, map: canvasTex(1024, 1024, latte, true) }), std(0xb98d62)]); art.position.y = 0.093; g.add(art); g.userData.art = art; return shade(g);
}
const dishUnder = (m: MeshPhysicalMaterial) => lathe([[0, -0.012], [0.07, -0.012], [0.15, 0.006], [0.151, 0.01], [0.07, -0.004], [0, -0.004]], m, 80);
/** Latte art of a rooster (canvas up is -z, away from us). */
function latte(c: CanvasRenderingContext2D) {
  const g = c.createRadialGradient(512, 512, 60, 512, 512, 512); g.addColorStop(0, "#c89a6c"); g.addColorStop(0.75, "#b07c4c"); g.addColorStop(1, "#8a5a32"); c.fillStyle = g; c.fillRect(0, 0, 1024, 1024); c.strokeStyle = "rgba(255,244,222,.35)"; c.lineWidth = 12; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(512, 512, 420 - i * 26, 0.3 + i, 4.2 + i); c.stroke(); }
  c.fillStyle = c.strokeStyle = "#fff6e4"; c.lineCap = c.lineJoin = "round"; c.beginPath(); c.moveTo(330, 330); c.bezierCurveTo(350, 250, 450, 250, 465, 340); c.bezierCurveTo(480, 450, 560, 470, 640, 430); c.bezierCurveTo(740, 380, 700, 620, 600, 690); c.bezierCurveTo(520, 740, 420, 720, 380, 640); c.bezierCurveTo(340, 560, 350, 450, 330, 330); c.fill(); // body
  c.beginPath(); c.moveTo(335, 318); c.lineTo(268, 348); c.lineTo(338, 366); c.fill(); for (const [x, y, r] of [[352, 262, 30], [398, 236, 34], [444, 258, 28]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.beginPath(); c.ellipse(340, 398, 18, 34, 0, 0, 7); c.fill();
  c.lineWidth = 34; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(630, 470 + i * 26); c.bezierCurveTo(700, 380 - i * 10, 780, 330 + i * 40, 800 - i * 8, 420 + i * 62); c.stroke(); } c.lineWidth = 18; for (const x of [470, 540]) { c.beginPath(); c.moveTo(x, 700); c.lineTo(x - 6, 800); c.moveTo(x - 46, 812); c.lineTo(x - 6, 796); c.lineTo(x + 34, 812); c.stroke(); } c.fillStyle = "#8a5a32"; c.beginPath(); c.arc(388, 318, 14, 0, 7); c.fill(); c.strokeStyle = "#b07c4c"; c.lineWidth = 14; c.beginPath(); c.moveTo(450, 520); c.bezierCurveTo(500, 600, 580, 590, 620, 540); c.stroke();
}
/** A bowl of goto: rice porridge, tripe, half an egg, spring onions, fried garlic. r 0.1. */
export function goto() { const g = new Group(), q = rnd(12), b = std(0xfbf9f3, 0.18, 0, { side: DoubleSide }); g.add(lathe([[0, 0], [0.045, 0], [0.05, 0.012], [0.09, 0.045], [0.1, 0.075], [0.096, 0.075], [0.085, 0.045], [0.045, 0.016], [0, 0.014]], b, 72), ringOf(0.0985, 0.003, std(0x1b57ad, 0.3), 0.0755), cyl(0.094, 0.094, 0.003, new MeshPhysicalMaterial({ color: 0xf0dcae, roughness: 0.3, clearcoat: 0.7, bumpMap: gritTex(), bumpScale: 1.5 }), 0, 0.066, 0, 64)); for (let i = 0; i < 60; i++) { const a = q() * 6.283, r = 0.088 * Math.sqrt(q()), o = ball(1, std(0xfff2d2, 0.4), Math.cos(a) * r, 0.0675, Math.sin(a) * r); o.scale.set(0.0045, 0.002, 0.0028); o.rotation.y = q() * 6; g.add(o); }
  for (let i = 0; i < 7; i++) { const a = 2.4 + i * 0.5, x = Math.cos(a) * 0.052, z = Math.sin(a) * 0.05; g.add(tube([[x - 0.016, 0.067, z], [x, 0.076, z + 0.006], [x + 0.018, 0.067, z - 0.003]], 0.005, std(0xcfae83, 0.6, 0, { bumpMap: gritTex(), bumpScale: 2 }), 16)); } for (let i = 0; i < 34; i++) { const a = q() * 6.283, r = 0.082 * Math.sqrt(q()), t = new Mesh(new TorusGeometry(0.0034, 0.0011, 6, 12), std(q() < 0.65 ? 0x4fae3c : 0xc98a2e, 0.5)); t.position.set(Math.cos(a) * r, 0.0695, Math.sin(a) * r); t.rotation.set(1.4 + q() * 0.5, 0, q()); g.add(t); }
  const egg = new Group(), wh = new Mesh(new SphereGeometry(0.03, 32, 16, 0, 6.283, Math.PI / 2, Math.PI / 2), std(0xffffff, 0.35)); wh.scale.set(1.2, 0.85, 0.95); const f = cyl(0.03, 0.03, 0.001, std(0xffffff, 0.35), 0, 0, 0, 48); f.scale.set(1.2, 1, 0.95); const y = ball(0.0165, std(0xffa31a, 0.4), -0.004, 0, 0); y.scale.y = 0.3; egg.add(wh, f, y); egg.position.set(0.03, 0.083, 0.028); egg.rotation.set(0.45, 0.4, -0.12); g.add(egg); g.userData.egg = egg; return shade(g); }
/** The sign you meet when a slipper goes far. */
export function karatula(text: string, w: number, h: number, bg: string, tall = 1.5) { const g = new Group(), b = board([text], w, h, bg, "#fff", 0.72, "#fff"); b.position.set(0, tall, 0.03); g.add(b); for (const x of [-w * 0.32, w * 0.32]) g.add(cyl(0.025, 0.025, tall + h * 0.3, std(0x9aa1a8, 0.35, 0.8), x, (tall + h * 0.3) / 2, 0)); return shade(g); }
/** A round no-entry sign on a paddle, r. */
export function bawal(r = 0.2, text = "") { const g = new Group(), f = new Mesh(new CylinderGeometry(r, r, 0.016, 64), [std(0xffffff, 0.4), new MeshStandardMaterial({ roughness: 0.4, map: print(512, 512, "#d8141c", text ? [{ text, size: 118, y: 262 }] : [], (c) => { c.strokeStyle = "#fff"; c.lineWidth = 22; c.beginPath(); c.arc(256, 256, 232, 0, 7); c.stroke(); if (!text) { c.fillStyle = "#fff"; c.fillRect(92, 208, 328, 96); } }) }), std(0xdddddd, 0.4)]); f.rotation.set(Math.PI / 2, Math.PI / 2, 0); g.add(f, cyl(0.014, 0.014, r * 2.6, std(0xe9e4d6, 0.5), 0, -r * 1.9, -0.012)); return shade(g); }
export const turnTo = (o: { quaternion: Quaternion }, a: V3, b: V3) => o.quaternion.setFromUnitVectors(new Vector3(...a).normalize(), new Vector3(...b).normalize());
