// What happens when, in seconds; read by the picture and the sound. Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";
const a = 0.12;
export const CUTS = {
  skala: 0, tunay: W.hook[1] - a, hula: W.hook[2] - a,
  pila: W.pantra[0] - a, trike: W.pantra[1] - a, trabaho: W.pantra[2] - a,
  sidecar: W.timbang[0] - a, driver: W.timbang[2] - a, lima: W.timbang[3] - 0.05, bagahe: W.timbang[4] - a,
  lahat: W.lahat[0] - a, limang: W.lahat[1] - a, papel: W.test[0] - a, paano: W.paano[0] - 0.2,
  ngipin: W.ngipin[0] - a, t44: W.ngipin[1] - a, hatak: W.ngipin[2] - a, t38: W.ngipin[3] - a, solo: W.ngipin[4] - a,
  shock: W.shock[0] - a, dagdag: W.shock[1] - a, kabit: W.shock[2] - a,
  makina: W.makina[0] - a, kadena: W.makina[1] - a, push: W.makina[2] - a, valves: W.makina[3] - 0.05,
  bakit: W.bakit[0] - a, mapa: W.biyahe[0] - a, pinas: W.biyahe[3] - a,
  tangke: W.nakita[0] - a, misis: W.nakita[2] - a, gulay: W.nakita[3] - a, baboy: W.nakita[4] - a, noon: W.noon[0] - a, batas: W.noon[1] - a,
  uwi: W.cg[0] - a, cg: W.cg[2] - a, frame: W.cg[3] - a, pushr: W.cg[4] - a, patag: W.cg[5] - a, upo: W.cg[6] - a,
  bore: W.pareho[0] - a, d76: W.dito[0] - a, d81: W.dito[2] - a, para: W.dito[3] - a, s03: W.sunod[0] - a, s12: W.sunod[1] - a, s14: W.sunod[2] - a,
  karibal: W.karibal[0] - a, barako: W.karibal[1] - a, bahagi: W.karibal[2] - a,
  isip: W.tanggal[0] - a, tanggal: W.tanggal[1] - 0.05, ayun: W.cafe[0] - a, cafe: W.cafe[1] - a,
  honda: W.milyon[0] - a, pito: W.milyon[1] - a, alpha: W.milyon[3] - a,
  deliver: W.kape[0] - a, racer: W.kape[1] - a, dalawa: W.kape[2] - a, tasa: W.kape[3] - 0.08,
  bigat: W.bigat[0] - a, wala: W.bigat[1] - a, tabi: W.bigat[2] - 0.3, kayo: W.tanong[0] - a, huli: W.tanong[2] - a,
};
const T0 = W.tanggal[1] + 0.25, five = [0, 1, 2, 3, 4];
export const AT = {
  tare: 0.75, side: W.timbang[1] - 0.05, driver: W.timbang[2] + 0.35, five: five.map((i) => W.timbang[3] + 0.1 + i * 0.17), bag: W.timbang[4] + 0.45,
  row: five.map((i) => W.lahat[1] - 0.05 + i * 0.2), rows: [0, 1, 2, 3, 4, 5, 6].map((i) => W.test[0] + 0.15 + i * 0.13), stamp: W.test[2] + 0.05,
  t38: W.ngipin[3] + 1.0, extra: W.shock[1] + 0.7, kabit: W.shock[2] + 0.35, fall: W.makina[1] + 0.35,
  stops: five.concat(5).map((i) => W.biyahe[1] + 0.35 + i * 0.36), bata: W.nakita[1] + 0.05, misis: W.nakita[2] + 0.1, gulay: W.nakita[3] + 0.05, manok: W.nakita[3] + 0.75, baboy: W.nakita[4] + 0.12, baba: W.noon[0] + 0.1,
  draw: W.cg[0] + 0.1, upo: W.cg[6] + 0.15, same: W.pareho[1] + 0.1, share: W.karibal[4] - 0.55,
  off: [T0, T0 + 0.16, T0 + 0.32, T0 + 0.48, T0 + 0.64, T0 + 0.8], sideOff: W.tanggal[2] + 0.35, count: W.milyon[2] + 0.2, party: W.milyon[4] - 0.05,
  bigas: W.bigat[2] + 0.05, tuition: W.bigat[3] + 0.05, pamilya: W.bigat[4] + 0.05,
};
/** What the scale says: the UP study's own figures (motorcycle 126, sidecar 130, people 60 each, baggage and allowance 20 = 636). */
export function kilos(t: number): number {
  const step = (at: number, kg: number, d = 0.22) => { const s = t - at; return s <= 0 ? 0 : kg * (1 - Math.exp(-s / (d / 3)) * Math.cos(s * 16)); };
  if (t < CUTS.sidecar) return step(0.2, 126, 0.5);
  if (t < CUTS.isip) return 126 + step(AT.side, 130) + step(AT.driver, 60) + AT.five.reduce((q, at) => q + step(at, 60, 0.15), 0) + step(AT.bag, 20);
  if (t < CUTS.ayun) return 636 - step(AT.off[0], 20) - AT.off.slice(1).reduce((q, at) => q + step(at, 60, 0.15), 0) - step(AT.sideOff - 0.18, 60) - step(AT.sideOff, 130);
  return 126;
}
/** Crank angle of the engines. */
export const crank = (t: number) => t * 5.2;
export { SECONDS };
