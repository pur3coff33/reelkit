// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

export const CUTS = {
  tanong: 0, kintab: W.kapal[0] - 0.12, sabon: W.kapal[2] - 0.12, bday: W.bday[0] - 0.12, malambot: W.pandesal[0] - 0.12, pako: W.pandesal[3] - 0.12, parada: W.tigas[0] - 0.12, rampa: W.tigas[2] - 0.12,
  dati: W.throwback[0] - 0.12, ngayon: W.throwback[3] - 0.08, dot: W.dot[0] - 0.12, suri: W.palit[0] - 0.12, palit: W.palit[2] - 0.12, dulo: W.follow[0] - 0.12,
};
export const AT = {
  hindi: W.hook[2], bago: W.kapal[1] + 0.25, code: W.bday[1], press: W.pandesal[2] + 0.2, hits: [W.pandesal[4] + 0.05, W.pandesal[4] + 0.42, W.pandesal[4] + 0.79], slide: W.tigas[3] + 0.1,
  tyre: W.throwback[2], crumble: W.throwback[3] + 0.55, n35: W.dot[2], n22: W.dot[4], cross: W.palit[3] + 0.05, swap: W.palit[4] + 0.1,
};
export { SECONDS };
