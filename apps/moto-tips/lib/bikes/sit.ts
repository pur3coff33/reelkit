// Puts a rider (moto-gas/rider) on a bike of this folder.
import type { Pose } from "../../../moto-gas/rider";
import type { V3 } from "../../../moto-gas/util";
import type { Model } from "./types";
const flip = (p: V3): V3 => [p[0], p[1], -p[2]];
/** Riding pose for `m` standing at the origin; `stop`: left foot on the road. */
export const sit = (m: Model, over: Partial<Pose> = {}, stop = false): Pose => { const f = m.fit; return { hip: f.hip, lean: f.lean, nod: 0.03, turn: 0, handL: f.hand, handR: flip(f.hand), footL: stop ? f.down : f.foot, footR: flip(f.foot), toeL: 0, toeR: 0, twist: 0, grip: 1, ...over }; };
/** A passenger behind the rider, hands at the rider's waist. */
export const behind = (m: Model, over: Partial<Pose> = {}): Pose => { const f = m.fit; return { hip: f.back, lean: f.lean * 0.4 + 0.05, nod: 0.03, turn: 0, handL: [f.hip[0] + 0.02, f.hip[1] + 0.16, 0.2], handR: [f.hip[0] + 0.02, f.hip[1] + 0.16, -0.2], footL: f.backFoot, footR: flip(f.backFoot), toeL: 0, toeR: 0, twist: 0, grip: 0.5, ...over }; };
