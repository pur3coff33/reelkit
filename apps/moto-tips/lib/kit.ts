// Shorthand for writing shots: cameras that clear the captions by themselves, things that fall and land, the rooster's clothes.
import { type Group, type Object3D, Quaternion, Vector3 } from "three";
import type { Rider } from "../../moto-gas/rider";
import type { Rooster, RoosterPose } from "../../moto-gas/rooster";
import { clamp, mix, type V3 } from "../../moto-gas/util";
import { type Cam, go, type World } from "./world";

export const inOut = (k: number) => k * k * (3 - 2 * k);
type View = { x?: number; y?: number; z?: number; az?: [number, number]; el?: [number, number]; fov?: number; push?: number; shake?: number; amp?: number };
const orbit = (t: number, k: number, d: number, y: number, az: [number, number], el: [number, number], o: View): Cam => {
  const look: V3 = [o.x ?? 0, o.y ?? y, o.z ?? 0], at = (a: number, e: number, r: number): V3 => [look[0] + r * Math.sin(a) * Math.cos(e), look[1] + r * Math.sin(e), look[2] + r * Math.cos(a) * Math.cos(e)];
  return go(t, at(az[0], el[0], d * (1 + (o.push ?? 0.1))), at(az[1], el[1], d), look, look, o.fov ?? 38, inOut(clamp(k)), o.amp ?? 0.0022, o.shake ?? 0);
};
/** A studio shot from `d` metres: what stands on y = 0 ends just above the captions; about 0.38 d wide and 0.5 d tall fits. */
export const studio = (t: number, k: number, d: number, o: View = {}) => orbit(t, k, d, 0.213 * d, o.az ?? [-0.26, 0.05], o.el ?? [0.24, 0.17], o);
/** A street shot from `d` metres, from the scooters' front left. */
export const road = (t: number, k: number, d: number, o: View = {}) => orbit(t, k, d, 0.95, o.az ?? [-0.68, -0.54], o.el ?? [0.1, 0.07], { amp: 0.005, ...o });
/** Falls from h metres and lands at `at` with a small bounce. */
export function drop(t: number, at: number, h = 0.8, time = 0.25) { const d = clamp((t - at + time) / time), s = t - at; return { on: d > 0, y: h * (1 - d * d) + (s > 0 ? 0.035 * Math.abs(Math.sin(s * 10)) * Math.exp(-s * 6) : 0), rock: s > 0 ? 0.06 * Math.sin(s * 19) * Math.exp(-s * 5) : 0 }; }
/** 1 just after `at`, dying away: for shakes and flinches. */
export const hit = (t: number, at: number, rate = 7) => (t > at ? Math.exp(-(t - at) * rate) : 0);
/** A jump begun at `at`: height, from speed v. */
export const hop = (t: number, at: number, v = 1.5) => { const j = t - at; return j > 0 ? Math.max(0, v * j - 4.9 * j * j) : 0; };
/** On between a and b. */
export const during = (t: number, a: number, b: number, e = 0.15) => clamp((t - a) / e) * clamp((b - t) / e);
export function rooster(c: Rooster, scale: number, p: RoosterPose) { c.root.scale.setScalar(scale); c.pose(p); }
/** Puts something on the rooster: `off` in its own body, before scaling. */
export function wear(c: Rooster, what: Object3D, off: V3, rot: V3 = [0, 0, 0], size = 1) { const b = c.root.children[0]; b.updateWorldMatrix(true, false); what.position.copy(b.localToWorld(new Vector3(...off))); b.getWorldQuaternion(what.quaternion); what.rotateX(rot[0]); what.rotateY(rot[1]); what.rotateZ(rot[2]); what.scale.setScalar(c.root.scale.x * size); what.visible = true; }
/** Hangs something on a rider's bone, `off` in the world. */
export function hang(w: World, who: Rider, bone: string, what: Object3D, off: V3 = [0, 0, 0], turn = false) { const b = w.bone(who, bone); b.getWorldPosition(what.position); what.position.x += off[0]; what.position.y += off[1]; what.position.z += off[2]; if (turn) b.getWorldQuaternion(what.quaternion); what.visible = true; }
/** A cylinder made one long, stretched from a to b. */
export function span(o: Object3D, a: V3, b: V3, thick = 1) { const d = new Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = d.length(); o.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); if (l > 1e-5) o.quaternion.copy(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), d.normalize())); o.scale.set(thick, Math.max(1e-4, l), thick); o.visible = l > 1e-3; }
export { mix, type Group };
