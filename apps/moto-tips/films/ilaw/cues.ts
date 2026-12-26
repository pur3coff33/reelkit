// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

export const CUTS = {
  dilim: 0, bulag: W.bulag[0] - 0.12, lubak: W.bulag[1] - 0.12, lakas: W.bulag[3] - 0.12, ulo: W.tuldok[0] - 0.12, salamin: W.tuldok[1] - 0.05, hose: W.hose[0] - 0.12, sabog: W.sabog[0] - 0.12, manok: W.manok[0] - 0.12,
  tapat: W.tapat[0] - 0.12, pader: W.pader[0] - 0.12, dulo: W.follow[0] - 0.12,
};
export const AT = {
  lubak: W.bulag[2] + 0.3, kulang: W.bulag[4] + 0.5, rays: W.tuldok[2], dot: W.tuldok[3] + 0.1, spray: W.hose[3] + 0.1, payong: W.hose[4] + 0.25, off: W.sabog[0] + 0.5, mata: W.sabog[3], pass: W.manok[0] + 0.75,
  crow: W.manok[2] + 0.62, look: W.manok[2] + 1.55, sit: W.manok[2] + 2.05, slide: W.tapat[3], line: W.pader[1], baba: W.pader[3], wave: W.follow[1],
};
export { SECONDS };
