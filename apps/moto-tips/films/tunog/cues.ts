// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

export const CUTS = {
  hook: 0, tambol: W.tambol[0] - 0.12, una: W.una[0] - 0.12, tmx: W.tmx[0] - 0.12, isa: W.tmx[2] - 0.12, ikalawa: W.ikalawa[0] - 0.12, r3: W.r3[0] - 0.12, dos: W.r3[2] - 0.12,
  ikatlo: W.ikatlo[0] - 0.12, pilay: W.pilay[0] - 0.12, kaldag: W.pilay[2] - 0.12, ikaapat: W.ikaapat[0] - 0.12, apat: W.apat[0] - 0.12, sigaw: W.apat[2] - 0.12,
  sagot: W.sagot[0] - 0.12, sabay: W.sabay[0] - 0.12, kapit: W.kapit[0] - 0.12, ikaw: W.ikaw[0] - 0.12, dulo: W.follow[0] - 0.12,
};
/** One turn of the drum is two turns of the engine, in eight steps; `pat`: the steps at which a cylinder fires. `bilis`: when it starts to rev. */
export type Takbo = { from: number; to: number; pat: number[]; turn: number; bilis?: number };
export const PAT = { isa: [0], dos: [0, 2], pilay: [0, 3], apat: [0, 2, 4, 6] };
export const TAKBO: Record<string, Takbo> = {
  tambol: { from: W.tambol[3] - 0.35, to: CUTS.una - 0.15, pat: PAT.isa, turn: 0.9 },
  una: { from: W.una[0] + 0.95, to: CUTS.ikalawa - 0.15, pat: PAT.isa, turn: 1.2 }, ikalawa: { from: W.ikalawa[0] + 0.85, to: CUTS.ikatlo - 0.15, pat: PAT.dos, turn: 1.2 },
  ikatlo: { from: W.ikatlo[1] + 0.95, to: CUTS.ikaapat - 0.15, pat: PAT.pilay, turn: 1.2 }, ikaapat: { from: W.ikaapat[0] + 0.85, to: CUTS.sagot - 0.1, pat: PAT.apat, turn: 1.2, bilis: W.apat[2] },
  huli: { from: W.ikaw[2] + 0.95, to: CUTS.dulo - 0.2, pat: PAT.pilay, turn: 1.0 },
};
/** How many turns of the drum since the start. */
export const ikot = (r: Takbo, t: number) => { const d = Math.max(0, t - r.from), b = r.bilis ? Math.max(0, t - r.bilis) : 0; return d / r.turn + 0.75 * b ** 3; };
/** Every knock of a run: when, and which cylinder's. */
export function palo(r: Takbo): [number, number][] { const o: [number, number][] = []; let a = -0.001; for (let t = r.from; t < r.to; t += 0.002) { const b = ikot(r, t); for (let k = Math.floor(a) - 1; k <= b; k++) r.pat.forEach((p, i) => { const x = k + p / 8; if (x > a && x <= b) o.push([t, i]); }); a = b; } return o; }
/** The budots: 140 beats a minute, a drum turn every two beats. */
export const SAYAW: Takbo = { from: W.sabay[0] + 1.15, to: W.kapit[0] - 0.75, pat: [0], turn: 120 / 140 };
export const AT = { rev: 0.12, linya: W.tambol[2], sagot: W.sagot[0] + 0.95, layo: W.sagot[2], hinto: W.kapit[0] - 0.75, pito: W.kapit[0] - 0.55, pikit: W.ikaw[1] + 0.1, dilat: CUTS.dulo + 0.1, tuka: W.follow[1] + 0.2 };
export { SECONDS };
