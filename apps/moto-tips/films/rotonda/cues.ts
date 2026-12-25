// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

export const CUTS = {
  ikot: 0, ilaw: W.sagot[0] - 0.12, bagal: W.una[0] - 0.12, liko: W.liko[0] - 0.3, labas: W.liko[2] - 0.12, kailan: W.kailan[0] - 0.12, agad: W.agad[0] - 0.12, hazard: W.hazard[0] - 0.12, lampas: W.lampas[0] - 0.12, budots: W.lampas[3] - 0.1,
  patay: W.patay[0] - 0.12, crush: W.crush[0] - 0.12, wala: W.crush[2] - 0.12, dulo: SECONDS - 1.6,
};
/** The rate of the recorded relay (BigSoundBank 1021), so each click lands on a flash. */
export const FLASH = 1 / 0.6835;
export const AT = {
  on: W.sagot[0] + 0.15, stop: W.una[2] - 0.1, pass: W.una[3] + 0.5, left: W.liko[1] - 0.72, right: W.liko[3] - 0.45, past: W.kailan[1] + 0.75, early: W.agad[1] - 0.1, hazard: W.hazard[0] + 0.05, miss: W.lampas[0] + 1.2, off: W.patay[1] + 0.55, fall: W.patay[2] + 0.55, msg: [W.crush[2] + 0.25, W.crush[2] + 0.75, W.crush[3] + 0.5],
};
export { SECONDS };
