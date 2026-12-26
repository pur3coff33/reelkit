// Pieces of staging several shorts share: a sign on a post, a panel facing any way, a child, a plate.
import { type Group as G, Group, type Object3D, Quaternion, Vector3 } from "three";
import type { Pose, Rider } from "../../moto-gas/rider";
import { clamp, shade, std, type V3 } from "../../moto-gas/util";
import type { Model } from "./bikes/types";
import { board, box, cyl } from "./props";
import type { World } from "./world";

/** A sign on a post, `y` to its middle, facing +z. */
export function poste(lines: string[], w: number, h: number, y: number, bg: string, ink = "#ffffff"): G { const g = new Group(), k = std(0x6d7176, 0.5, 0.6), b = board(lines, w, h, bg, ink, 0.8, ink); b.position.y = y; g.add(b, cyl(0.025, 0.025, y - h / 2, k, 0, (y - h / 2) / 2, -0.01)); return shade(g); }
/** A plate, 0.6 m wide, whose characters are separate tiles so that single digits can light up: `tiles[i].position.z`, `lit(i, k)`. */
export function plaka(text: string) {
  const root = new Group(), tiles: G[] = [], lamps: ReturnType<typeof std>[] = [], n = text.length, w = 0.56 / n; root.add(box(0.62, 0.235, 0.012, std(0xf4f2ea, 0.45), 0, 0, 0, 0.01));
  for (let i = 0; i < n; i++) { const t = new Group(); if (text[i] !== " ") { const b = board([text[i]], w * 0.96, 0.18, "#f4f2ea", "#14284f", 1.0), m = std(0xffd21f, 0.4, 0, { emissive: 0xffb01f, emissiveIntensity: 0, transparent: true, opacity: 0 }), r = box(w * 1.06, 0.2, 0.006, m, 0, 0, -0.004, 0.004); t.add(r, b); lamps.push(m); } else lamps.push(std(0)); t.position.set((i - (n - 1) / 2) * w, 0, 0.016); root.add(t); tiles.push(t); }
  shade(root); return { root, tiles, /** a yellow frame round one character, and it steps forward */ lit(i: number, k: number) { const c = clamp(k); lamps[i].opacity = c; lamps[i].emissiveIntensity = 0.8 * c; tiles[i].position.z = 0.016 + 0.03 * c; tiles[i].scale.setScalar(1 + 0.22 * c); } };
}
/** Somebody `k` times the size of a grown-up. Pose them in real metres: `(pose, spot, turn)`. */
export function bata(w: World, p: Rider, k = 0.62, where: "street" | "studio" = "street") {
  const g = new Group(); (where === "street" ? w.F : w.S)(g); const v = (a: V3): V3 => [a[0] / k, a[1] / k, a[2] / k];
  return { root: g, put(o: Pose, at: V3 = [0, 0, 0], turn = 0) { if (p.root.parent !== g) g.add(p.root); g.scale.setScalar(1); g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.updateMatrixWorld(true); p.root.rotation.set(0, -Math.PI / 2, 0); p.pose({ ...o, hip: v(o.hip), handL: v(o.handL), handR: v(o.handR), footL: v(o.footL), footR: v(o.footR) }); g.scale.setScalar(k); g.position.set(...at); g.rotation.y = turn; g.visible = p.root.visible = true; g.updateMatrixWorld(true); } };
}
/** Turns the front wheel and, on bikes that have one, the handlebar; radians, + to its left. */
export const steer = (m: Model, a: number) => { m.front.rotation.y = a; if (m.parts?.steer) m.parts.steer.userData.turn?.(a); else if (m.parts?.bar) m.parts.bar.rotation.y = a; };
/** Puts something on a rider's head for good: `at` as if they stood at home facing +z (head about y 1.49). */
export function saUlo<T extends Object3D>(who: Rider, o: T, at: V3, rot: V3 = [0, 0, 0]): T { who.root.rotation.y = 0; o.position.set(...at); o.rotation.set(...rot); who.root.add(o); who.root.updateMatrixWorld(true); who.root.getObjectByName("head")!.attach(o); who.root.rotation.y = -Math.PI / 2; return o; }
/** Where a spot on something is in the world. */
export const saan = (o: Object3D, p: V3 = [0, 0, 0]): V3 => { o.updateWorldMatrix(true, false); const v = o.localToWorld(new Vector3(...p)); return [v.x, v.y, v.z]; };
const X = new Vector3(1, 0, 0), roll = (p: V3, a: number, o: V3): V3 => { const v = new Vector3(p[0] - o[0], p[1] - o[1], p[2] - o[2]).applyAxisAngle(X, a); return [v.x + o[0], v.y + o[1], v.z + o[2]]; };
/** Tips a rider's body sideways on the bike, + to the right like a unit's `lean`: pose them with `kiling(pose, a)`, which keeps the feet (and `hands`) where they were, then call `ikiling` after `unit.place`. */
export const kiling = (p: Pose, a: number, hands = true): Pose => ({ ...p, footL: roll(p.footL, a, p.hip), footR: roll(p.footR, a, p.hip), ...(hands ? { handL: roll(p.handL, a, p.hip), handR: roll(p.handR, a, p.hip) } : {}) });
export function ikiling(who: Rider, hip: V3, a: number) { const q = new Quaternion().setFromAxisAngle(X, -a), o = new Vector3(...hip); who.root.quaternion.premultiply(q); who.root.position.sub(o).applyQuaternion(q).add(o); who.root.updateMatrixWorld(true); }
/** On foot at the bike's left, pushing it by a grip and the tail; the feet keep up with `pos` metres of road. */
export function tulakan(m: Model, pos: number, over: Partial<Pose> = {}): Pose {
  const c = pos / 1.15, x0 = 0.3, foot = (ph: number, z: number): V3 => { const u = (((c + ph) % 1) + 1) % 1; return u < 0.5 ? [x0 - 0.27 + 1.15 * u, 0, z] : [x0 + 0.305 - 1.15 * (u - 0.5), 0.13 * Math.sin((u - 0.5) * 6.283), z]; }, [hx, hy, hz] = m.fit.hand;
  return { hip: [x0, 0.85 + 0.012 * Math.cos(c * 12.566), 0.5], lean: 0.42, nod: -0.12, turn: 0, handL: [hx, hy, hz + 0.02], handR: [m.fit.hip[0] + 0.28, m.fit.hip[1] - 0.05, 0.14], footL: foot(0, 0.58), footR: foot(0.5, 0.42), toeL: 0, toeR: 0, twist: 0, grip: 0.8, ...over };
}
