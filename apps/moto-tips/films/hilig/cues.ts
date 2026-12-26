// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

export const CUTS = { hook: 0, laban: W.laban[0] - 0.12, bilis: W.laban[3] - 0.12, higa: W.higa[0] - 0.12, kutson: W.kutson[0] - 0.12, mabilis: W.mabilis[0] - 0.12, mabagal: W.mabagal[0] - 0.12, timba: W.timba[0] - 0.12, sagot: W.sagot[0] - 0.12, labasan: W.labasan[0] - 0.12, ulit: W.ulit[0] - 0.12, dulo: W.follow[0] - 0.12 };
export const AT = { tumba: W.hook[1] - 0.1, sayad: W.laban[2], lapag: W.higa[1] + 1.25, hila: W.mabagal[1] + 0.35, bagsak: W.mabagal[2] + 0.1, hilig: W.timba[3], motor: W.sagot[1], katawan: W.sagot[2] + 0.2, semento: W.labasan[1] + 0.35, tapos: W.ulit[0] - 0.05, huli: W.follow[2] + 1.45 };
export { SECONDS };
