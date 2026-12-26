// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

export const CUTS = {
  hook: 0, klik: W.klik[0] - 0.12, kain: W.kain[0] - 0.12, timba: W.timba[0] - 0.12, higop: W.higop[0] - 0.12, tulak: W.tulak[0] - 0.12, negative: W.negative[0] - 0.12, takbo: W.takbo[0] - 0.12, garahe: W.takbo[2] - 0.12, dulo: W.follow[0] - 0.12,
};
export const AT = {
  pindot: W.hook[1] + 0.35, bago: W.klik[3] - 0.05, teka: W.klik[5], ilaw: W.kain[1] - 0.05, butas: W.timba[1] + 0.35, silip: W.timba[3] + 0.1, ikot: W.higop[4] - 0.1,
  bulacan: W.tulak[2] + 0.75, klik: W.tulak[3] + 1.35, iling: W.tulak[3] + 1.9, alis: W.negative[1] + 0.2, itim: W.negative[2], una: W.negative[3], huli: W.negative[4], kabit: W.negative[4] + 0.75, ekis: W.takbo[2] + 0.35, tropa: W.follow[1] + 0.1,
};
export { SECONDS };
