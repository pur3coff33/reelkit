// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

export const CUTS = {
  dating: 0, tanong: W.hook[2] - 0.12, isapa: W.hook[3] - 0.12, qc: W.kyusi[0] - 0.12, batas: W.kyusi[4] - 0.12, naga: W.naga[0] - 0.12, saan: W.naga[2] - 0.12,
  totoo: W.buhay[0] - 0.12, loob: W.buhay[1] - 0.12, likod: W.buhay[3] - 0.12, bubong: W.buhay[4] - 0.12, isapa2: W.buhay[5] - 0.12, laoag: W.laoag[0] - 0.12, sampu: W.laoag[1] - 0.12, brgy: W.laoag[3] - 0.12,
  timbang: W.kilo[0] - 0.12, kotse: W.kilo[2] - 0.12, makina: W.kilo[3] - 0.12, hp: W.kabayo[0] - 0.12, kabayo: W.kabayo[1] - 0.12, angkan: W.kabayo[2] - 0.12,
  y1974: W.honda[0] - 0.12, pamilya: W.honda[3] - 0.12, y1976: W.gawa[0] - 0.12, kabit: W.gawa[2] - 0.12, seryoso: W.biro[0] - 0.12, bigat: W.biro[1] - 0.12, hinto: W.biro[2] - 0.12, preno: W.biro[3] - 0.12,
  multa: W.multa[0] - 0.12, piso: W.multa[2] - 0.12, lipad: W.multa[3] - 0.12, puno: W.puno[0] - 0.12, kasunod: W.puno[2] - 0.12, kuya: W.teka[0] - 0.12, hay: W.teka[2] - 0.05, sige: W.teka[3] - 0.08, dagsa: W.teka[4] + 1.15,
};
export const AT = {
  stop: 1.75, q1: W.kyusi[1] + 0.02, plus: W.kyusi[2] + 0.05, apat: W.kyusi[3] + 0.05, stamp: W.kyusi[4] + 0.55, anim: W.naga[1], spin: W.naga[2] + 0.05, loob: W.buhay[1] + 0.02, harap: W.buhay[2] + 0.02, likod: W.buhay[3] + 0.02,
  sampu: W.laoag[2] + 0.02, count: W.laoag[1] + 0.35, arch: W.laoag[3] + 0.05, six: W.kilo[1] + 0.4, cc: W.kilo[4] + 0.05, hp: W.kabayo[0] + 1.0, gulay: W.honda[5] + 0.02, manok: W.honda[6] + 0.02, baboy: W.honda[7] + 0.2, click: W.gawa[2] + 0.45,
  brake: W.biro[2] + 0.1, ticket: W.multa[1] + 0.02, p1: W.multa[2] + 0.02, p3: W.multa[2] + 0.72, p5: W.multa[2] + 1.35, away: W.multa[3] + 0.75, sign: W.puno[1] - 0.05, next: W.puno[2] + 0.1, land: W.teka[4] + 0.1, flood: W.teka[4] + 1.35, bagsak: W.teka[4] + 2.75,
};
/** When each of the ten in Laoag is counted. */
export const TEN = Array.from({ length: 10 }, (_, i) => AT.count + i * 0.135);
export { SECONDS };
