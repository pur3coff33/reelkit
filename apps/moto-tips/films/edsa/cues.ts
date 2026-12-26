// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

export const CUTS = {
  hook: 0, kuneho: W.kuneho[0] - 0.12, pagong: W.kuneho[2] - 0.12, berde: W.berde[0] - 0.3, tapos: W.tapos[0] - 0.12, init: W.init[0] - 0.12, hita: W.init[2] - 0.12, bilis: W.bilis[0] - 0.12, ref: W.ref[0] - 0.12,
  sagot: W.sagot[0] - 0.12, tulog: W.sagot[2] - 0.12, panalo: W.panalo[0] - 0.12, pagod: W.panalo[3] - 0.12, ulam: W.ulam[0] - 0.12, dulo: W.follow[0] - 0.12,
};
export const AT = {
  rev: [0.25, W.hook[1] - 0.45], ulo: W.hook[1] + 0.3, apoy: W.kuneho[1] + 0.35, amoy: W.kuneho[3] + 0.25, berde: W.berde[0] + 0.12, preno: W.berde[0] + 1.35, dating: W.tapos[1] + 0.35, tingin: W.tapos[1] + 0.75, usok: W.init[1], pahid: W.init[2] + 0.2, lechon: W.init[3] + 0.05,
  takbo: W.bilis[2], bukas: W.ref[1] + 0.1, itlog: W.ref[2], tapat: W.sagot[1] + 0.45, gising: W.sagot[3] + 0.2, gaan: W.panalo[0] + 0.35, lamig: W.panalo[1], gas: W.panalo[2], tango: W.panalo[3] + 0.6, takip: W.ulam[0] + 0.25, baba: W.follow[1] + 0.05, lingon: W.follow[1] + 0.9,
};
export { SECONDS };
