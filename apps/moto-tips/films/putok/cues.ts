// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

export const CUTS = { hook: 0, dapa: W.dapa[0] - 0.12, lola: W.lola[0] - 0.12, kalan: W.kalan[0] - 0.12, tira: W.tira[0] - 0.12, sagot: W.sagot[0] - 0.12, normal: W.normal[0] - 0.12, malakas: W.malakas[0] - 0.12, multa: W.multa[0] - 0.12, dulo: W.follow[0] - 0.12 };
/** Small pops from the pipe while he slows down, in the hook and later. */
export const PITIK = [0.1, 0.42, W.hook[0] + 0.75, W.hook[0] + 0.98, W.hook[2] + 0.35, W.hook[2] + 0.72, W.hook[3] + 0.8, W.hook[3] + 1.05], LIIT = [W.normal[0] + 0.35, W.normal[0] + 0.7, W.normal[1] + 0.45], LAKAS = [0.1, 0.38, 0.66, 0.94, 1.2].map((x) => W.malakas[0] + x);
export const AT = { putok: W.dapa[0] + 0.55, silip: W.dapa[2] + 0.75, saboy: W.lola[1] + 0.55, lingon: W.lola[1] + 1.55, gas: W.kalan[1] + 0.05, posporo: W.kalan[2] + 0.1, siklab: W.kalan[2] + 0.95, sara: W.tira[1] + 0.1, patak: W.tira[2], loob: W.tira[3], lakad: W.sagot[0] + 0.1, init: W.sagot[1] + 0.1, lunok: W.sagot[2] + 0.25, sindi: W.sagot[3] + 0.2, singaw: W.malakas[1] + 0.15, timpla: W.malakas[2] - 0.05, metro: W.multa[0] + 0.3, piso: W.multa[2] - 0.05, sutsot: W.follow[1] + 0.05, huli: W.follow[2] + 1.55 };
export { SECONDS };
