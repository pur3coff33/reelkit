// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

export const CUTS = {
  hook: 0, lola: W.lola[0] - 0.12, kaso: W.kaso[0] - 0.12, mangga: W.mangga[0] - 0.12, malamig: W.malamig[0] - 0.12, usok: W.usok[0] - 0.12, wheelie: W.wheelie[0] - 0.12, papel: W.papel[0] - 0.12, araw: W.araw[0] - 0.12, dulo: W.follow[0] - 0.12,
};
export const AT = {
  kinang: W.lola[1], sumpa: W.lola[2], halo: W.lola[4], lingon: W.kaso[1] + 0.3, ikaw: W.kaso[3], hati: W.mangga[3] + 0.15, init: W.malamig[2], paypay: W.malamig[3], andar: W.usok[0] + 0.5, kain: W.usok[2] + 0.1,
  dating: W.wheelie[1] - 0.1, hinto: W.wheelie[1] + 1.25, bagsak: W.wheelie[1] + 1.6, tingin: W.wheelie[1] + 2.0, laglag: W.wheelie[1] + 2.35, silip: W.papel[1] + 0.15, pareho: W.papel[2] + 0.85, guhit: W.araw[1], sayo: W.araw[2] + 0.35, multa: W.araw[4] - 0.35, habol: W.follow[1] + 0.2,
};
export { SECONDS };
