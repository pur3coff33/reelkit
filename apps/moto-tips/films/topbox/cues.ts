// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

export const CUTS = {
  gewang: 0, karga: W.probinsya[0] - 0.12, kurba: W.probinsya[4] - 0.12, bigat: W.bigat[0] - 0.12, likod: W.siso[0] - 0.12, siso: W.siso[2] - 0.12, harap: W.harap[0] - 0.12, wheelie: W.wheelie[0] - 0.12, tuyo: W.wheelie[3] - 0.12,
  puwesto: W.puwesto[0] - 0.12, limit: W.limit[0] - 0.12, dulo: W.follow[0] - 0.12,
};
export const AT = {
  bigas: W.probinsya[1] + 0.15, buko: W.probinsya[2] + 0.12, tuyo: W.probinsya[3] + 0.45, fall: W.probinsya[5] - 0.05, press: W.siso[3] + 0.1, up: W.siso[4], sway: W.harap[3], go: W.wheelie[0] + 0.35, fly: W.wheelie[3] + 0.05, slap: W.wheelie[4] + 0.75,
  low: W.puwesto[2], light: W.puwesto[5], shut: W.puwesto[5] + 0.55, dial: W.limit[2], red: W.limit[3] + 0.5,
};
export { SECONDS };
