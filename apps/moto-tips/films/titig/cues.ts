// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

export const CUTS = { hook: 0, lapad: W.lapad[0] - 0.12, tingin: W.tingin[0] - 0.12, mata: W.tingin[1] + 1.5, lapit: W.tingin[1] + 3.5, aray: W.aray[0] - 0.12, ex: W.ex[0] - 0.12, sagot: W.sagot[0] - 0.12, sunod: W.sunod[0] - 0.12, gawin: W.gawin[0] - 0.12, dulo: W.follow[0] - 0.12 };
export const AT = { tama: W.hook[2] + 0.4, lingon: W.tingin[1] + 0.1, kindat: W.tingin[1] + 2.5, bangga: W.aray[0] - 0.24, balik: W.ex[2] + 0.35, kaliwa: W.sagot[1] + 0.2, kanan: W.sagot[3], daan: W.gawin[2] + 0.75, pangalan: W.follow[2] + 0.1, kindat2: W.follow[3] + 1.5 };
export { SECONDS };
