// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

export const CUTS = {
  two: 0, bulb: W.hook[1] - 0.1, snow: W.winter[0] - 0.12, race: W.cold[0] - 0.12, ice: W.test[0] - 0.12, baguio: W.baguio[0] - 0.12, jacket: W.chill[0] - 0.12, chill: W.chill[1] - 0.06,
  label: W.forty[0] - 0.12, egg: W.forty[1] - 0.1, same: W.forty[3] - 0.12, podium: W.diff[0] - 0.12, climb: W.diff[2] - 0.12,
  tropa: W.lugaw[0] - 0.12, lugaw: W.lugaw[3] - 0.1, labor: W.lugaw[5] - 0.12, gas: W.lugaw[7] - 0.1, back: W.jaso[0] - 0.12, ma: W.jaso[3] - 0.12, mb: W.jaso[4] - 0.12,
  book: W.manual[0] - 0.12, pot: W.manual[2] - 0.12, drain: W.toyo[0] - 0.12, toyo: W.toyo[2] - 0.12, hoy: W.hoy[0] - 0.55,
};
export const AT = { b10: 0.1, b20: 1.5, lit: W.hook[1] + 0.95, pop: W.hook[2] + 1.05, tip: W.winter[2] + 1.95, pour: W.cold[2] - 0.15, d25: W.test[2] + 0.95, d15: W.test[4] + 0.75, d6: W.baguio[2] + 0.35, plus: W.baguio[3], ring: W.forty[0] + 0.55, crack: W.forty[2] - 0.2, faint: W.forty[2] + 0.72, tie: W.forty[4] + 0.4,
  p10: W.diff[0] + 0.25, p20: W.diff[0] + 0.7, crow: W.diff[2] + 0.1, top10: W.diff[4] - 0.1, top20: W.diff[4] + 0.45, konti: W.diff[4] + 0.8, no: W.lugaw[4] - 0.05, lens: W.jaso[1] + 0.35, lever: W.jaso[3] + 0.75, sign: W.jaso[4] + 0.2,
  open: W.manual[1] - 0.35, clang: W.manual[3] - 0.1, dip: W.hoy[0] - 0.02, again: W.hoy[1] + 1.05 };
/** The sample shown first stops here. */
export const SAMPLE = CUTS.podium;
export { SECONDS };
