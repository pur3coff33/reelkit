// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

export const CUTS = {
  isa: 0, multa: W.multa[0] - 0.12, tago: W.isapa[0] - 0.12, hinga: W.bakit[0] - 0.12, sukat: W.usok[0] - 0.12, dok: W.doc[0] - 0.12, buwan: W.buwan[0] - 0.12, linggo: W.linggo[0] - 0.12, dulo: W.follow[0] - 0.12,
};
export const AT = {
  one: W.hook[0] + 0.75, ikaw: W.hook[3], hinto: W.multa[0] + 0.75, ticket: W.multa[1], lipad: W.multa[2] + 0.1, hiya: W.isapa[1], inhale: W.bakit[3], exhale: W.bakit[4], puno: W.usok[2], salaan: W.usok[3] + 0.25,
  wala: W.doc[1], utot: W.doc[2] + 0.55, d1: W.buwan[2], d2: W.buwan[3], d0: W.buwan[4], sakto: W.linggo[4] + 0.7,
};
export { SECONDS };
