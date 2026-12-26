// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

export const CUTS = { hook: 0, lapit: W.hook[2] - 0.12, anim: W.anim[0] - 0.12, ligtas: W.ligtas[0] - 0.12, tawag: W.tawag[0] - 0.12, numero: W.tawag[3] - 0.12, huwag: W.huwag[0] - 0.12, visor: W.visor[0] - 0.12, sagot: W.sagot[0] - 0.12, hindi: W.hindi[0] - 0.12, cpr: W.cpr[0] - 0.12, kausap: W.kausap[0] - 0.12, dulo: W.follow[0] - 0.12 };
export const AT = { tigil: 0.95, kamay: W.hook[3] - 0.1, baba: W.anim[1] + 0.35, tatsulok: W.ligtas[2] - 0.05, para: W.ligtas[3] + 0.1, turo: W.tawag[0] + 0.2, ikaw: W.tawag[1], tenga: W.tawag[2] + 0.1, bukas: W.visor[1] + 0.1, sagotNiya: W.visor[3] + 0.5, hawak: W.sagot[2] - 0.1, alis: W.hindi[4] + 0.15, labas: W.hindi[4] + 1.75, sirena: W.kausap[2] - 0.35, kit: W.follow[3] + 0.05 };
/** The three don'ts, and when each is crossed out. */
export const BAWAL = [W.huwag[0], W.huwag[1], W.huwag[2]];
/** Chest compressions a second. */
export const BOMBA = 1.8;
export { SECONDS };
