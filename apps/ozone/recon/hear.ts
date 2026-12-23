// What the camera hears of the people in a run of shots (2026-12-05, the walk's foley): every footfall, every laugh and
// every cigarette lit, at the moment the picture shows it, from the same poses the shots draw. Each sound is as loud as
// the person is near the camera and panned to where they stand in the frame, so a cut to a closer angle brings the
// steps up by itself. Node and browser alike (no drawing).
import { halfStrides, walkMoments } from "./motion";
import type { Pose } from "./scene";

export type Heard = { kind: "step" | "laugh" | "light"; t: number; who: number; gain: number; pan: number };
export type HeardShot = { from: number; to: number; pose: (t: number, len: number) => Pose };

/** Loudness at `dist` metres: 1 at a metre and a half, falling as 1/distance, never above 1. */
const near = (dist: number) => Math.min(1, 1.5 / Math.max(0.3, dist));

/** Everything heard in `shots` (part seconds), stepping `dt` seconds through each. */
export function listen(shots: HeardShot[], dt = 1 / 240): Heard[] {
  const out: Heard[] = [];
  for (const s of shots) {
    const len = s.to - s.from;
    let last: { steps: number; laughing: boolean; lit: boolean }[] = [];
    for (let t = 0; t < len; t += dt) {
      const p = s.pose(t, len), cast = p.cast ?? [];
      const [cx, cy, cz] = p.cam.pos, [lx, , lz] = p.cam.look;
      // The camera's right, on the floor: for the pan.
      const fx = lx - cx, fz = lz - cz, fl = Math.hypot(fx, fz) || 1, rx = -fz / fl, rz = fx / fl;
      const now = cast.map((a) => {
        const walking = a.act.motion === "walk";
        const m = walkMoments(a.act.t, a.act.seed);
        return { steps: walking ? halfStrides(a.act.t, a.act.seed) : NaN, laughing: walking && a.act.variant === 2 && m.laugh > 0.3, lit: !!a.ember };
      });
      cast.forEach((a, i) => {
        const was = last[i];
        if (!was) return;
        const dx = a.at[0] - cx, dz = a.at[1] - cz, head = (a.y ?? 0) + 1.6 - cy, dist = Math.hypot(dx, dz, head);
        const at = { t: s.from + t, who: i, gain: near(dist), pan: Math.max(-1, Math.min(1, ((dx * rx + dz * rz) / Math.max(1, dist)) * 1.4)) };
        if (now[i].steps > was.steps) out.push({ kind: "step", ...at });
        if (now[i].laughing && !was.laughing) out.push({ kind: "laugh", ...at });
        if (now[i].lit && !was.lit) out.push({ kind: "light", ...at });
      });
      last = now;
    }
  }
  return out.sort((a, b) => a.t - b.t);
}
