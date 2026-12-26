// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

export const CUTS = {
  sakay: 0, multa: W.multa[0] - 0.12, edad: W.edad[0] - 0.12, bus: W.jeep[0] - 0.12, tuloy: W.katawan[0] - 0.12, harap: W.harap[0] - 0.12, tatlo: W.tatlo[0] - 0.12, trike: W.isa[0] - 0.12, dulo: W.follow[0] - 0.12,
};
export const AT = {
  lundag: W.hook[1] - 0.1, ticket: W.multa[1], ampao: W.multa[2] + 0.2, ekis: W.edad[1] + 0.2, tanong: W.edad[2] + 0.1, preno: W.jeep[3] + 0.35, lipad: W.jeep[4], hinto: W.katawan[1] + 0.2, untog: W.katawan[2] + 0.1, kapit: W.katawan[3], ulit: W.katawan[4] + 0.1, hinto2: W.katawan[4] + 0.75,
  airbag: W.harap[2] + 0.75, paa: W.tatlo[1] + 0.6, yakap: W.tatlo[2] + 0.6, luwag: W.tatlo[4], kasya: W.tatlo[5] + 0.35, hindi: W.isa[1], dating: W.isa[2] - 0.1,
};
export { SECONDS };
