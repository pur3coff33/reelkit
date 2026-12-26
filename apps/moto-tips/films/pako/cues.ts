// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

export const CUTS = { hook: 0, manok: W.manok[0] - 0.12, timba: W.timba[0] - 0.12, sagot: W.sagot[0] - 0.12, tubo: W.tubo[0] - 0.12, dulo: W.follow[0] - 0.12 };
export const AT = { bunot: W.manok[0] + 0.85, bagsak: W.timba[0] - 0.75, takip: W.timba[1] + 0.3, tanggal: W.timba[3] + 0.2, hinto: W.sagot[4] + 1.0, tusok: W.follow[2] + 0.55 };
export { SECONDS };
