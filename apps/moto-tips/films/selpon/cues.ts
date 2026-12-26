// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

export const CUTS = {
  hook: 0, ayaw: W.ayaw[0] - 0.12, lente: W.lente[0] - 0.12, weyter: W.lente[3] - 0.12, makina: W.alog[1] - 0.12, apple: W.alog[3] - 0.12, selfie: W.selfie[0] - 0.12, mahal: W.mahal[0] - 0.12, tama: W.tama[0] - 0.12, goma: W.tama[2] - 0.12, bulsa: W.tama[3] - 0.12, dulo: W.follow[0] - 0.12,
};
export const AT = {
  nginig: W.ayaw[1] + 0.1, labo: W.ayaw[3], presyo: W.ayaw[5] - 0.1, alog: W.lente[1] + 0.9, sabog: W.alog[2] + 0.35, itlog: W.alog[2] + 0.95, basag: W.alog[4], cctv: W.selfie[3], wanted: W.selfie[3] + 1.15,
  pindot: W.mahal[1] + 0.35, ticket: W.mahal[2] - 0.3, oo: W.mahal[3], laki: W.tama[1], liit: W.tama[1] + 1.2, buga: W.tama[2] + 0.5, bulsa: W.tama[3] + 0.3, tray: W.follow[2],
};
export { SECONDS };
