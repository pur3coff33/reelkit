// Routes people walk in the reconstruction (plan metres, x across, z deep; the street is z < 0), and a single-file
// queue along one: who has come in by time t, where they are, which way they face, whether they're still walking.
import { HALL, JAM } from "../plan";

export type Path = [number, number][];
/** Along Timog's pavement to the main doors. */
export const TIMOG_QUEUE: Path = [[10.5, -1.7], [4.6, -1.7], [3.4, -0.4]];
/** The cold open's friends: down Timog's pavement from far up the street, under the lamp at x 14, to the main doors. */
export const FRIENDS: Path = [[34, -1.9], [5.0, -1.9], [3.3, -1.0]];
/** In at the main doors, down the corridor past the desk, through the inner door and onto the floor. */
export const CORRIDOR_IN: Path = [[3.3, -2.4], [3.2, 0.3], [3.05, 6.4], [3.3, HALL.z1 + 0.6], [3.9, 11.2]];
/** Out the way they came, from the inner door to the street, low. */
export const CRAWL_OUT: Path = [[JAM[0], JAM[1] + 0.4], [3.2, 6.3], [3.1, 0.6], [3.3, -1.6]];

function measure(path: Path) {
  const seg = path.slice(1).map((b, i) => Math.hypot(b[0] - path[i][0], b[1] - path[i][1]));
  return { seg, total: seg.reduce((a, b) => a + b, 0) };
}

/** The point `d` metres along the path and the way it heads there (radians about y, 0 = +z). */
export function along(path: Path, d: number): { at: [number, number]; face: number } {
  const { seg } = measure(path);
  let i = 0, rest = Math.max(0, d);
  while (i < seg.length - 1 && rest > seg[i]) rest -= seg[i++];
  const [ax, az] = path[i], [bx, bz] = path[i + 1], k = Math.min(1, rest / seg[i]);
  return { at: [ax + (bx - ax) * k, az + (bz - az) * k], face: Math.atan2(bx - ax, bz - az) };
}

/** `n` people in single file from `enter` (s), each `spacing` m behind the one ahead at `speed` m/s; the first stops at
 *  the end of the path and the rest stop behind them. Only those who have set out, and fit on the path, are returned,
 *  the first first. */
export function queue(n: number, path: Path, t: number, o: { speed: number; spacing: number; seed: number; enter: number }) {
  const { total } = measure(path);
  // A little more than `spacing` along the path, so people stay `spacing` apart in a straight line across its bends.
  const gap = o.spacing * 1.06, out: { at: [number, number]; face: number; walking: boolean }[] = [];
  for (let i = 0; i < n; i++) {
    const walked = (t - o.enter) * o.speed - i * gap;
    if (walked < 0) break;
    const stop = total - i * gap;
    if (stop < 0) break; // no room left on the path: they're still waiting, out of the shot
    const d = Math.min(walked, stop);
    out.push({ ...along(path, d), walking: walked < stop });
  }
  return out;
}
