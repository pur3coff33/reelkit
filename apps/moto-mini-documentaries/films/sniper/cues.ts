// What happens when, in seconds; read by the picture and the sound. Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";
export const CUTS = {
  tatlo: 0, decal: W.hook[2] - 0.12, flick: W.twist[0] - 0.1, dive: W.twist[1] - 0.1, lock: W.twist[2] - 0.1,
  una: W.una[0] - 0.14, una2: W.una[1] + 0.35, c135: W.una[2] - 0.14, four: W.classic[0] - 0.12, carb: W.classic[1] - 0.12, drum: W.classic[2] - 0.08, klasik: W.classic[3] - 0.1,
  mx: W.mx[0] - 0.14, mx2: W.mx[1] - 0.12, five: W.mx[2] - 0.12, disc: W.mx[3] - 0.12,
  rossi: W.rossi[0] - 0.14, rossi1: W.rossi[2] - 0.12, rossi2: W.rossi[2] + 1.0, rossi3: W.rossi[3] + 0.9,
  mxi: W.mxi[0] - 0.14, xray: W.mxi[1] - 0.06, piston: W.mxi[2] - 0.12, inj: W.mxi[3] - 0.02, tanda: W.tanda[0] - 0.14,
  y19: W.y19[0] - 0.14, porma: W.y19[1] - 0.12, led: W.y19[2] - 0.12, lcd: W.y19[3] - 0.12, eng19: W.y19[4] - 0.12,
  grid: W.paz[0] - 0.14, tuck: W.paz[1] + 1.1, lamang: W.paz[2] - 0.12, zero: W.zero[0] - 0.14, dnf: W.dnf[0] - 0.14, flag: W.champ[0] - 0.12, champ: W.champ[1] - 0.12,
  vva0: W.y21[0] - 0.14, lean: W.y21[1] - 0.12, six: W.y21[2] - 0.1, vva: W.y21[3] - 0.12, low: W.y21[4] - 0.12, high: W.y21[5] - 0.1,
  y24: W.y24[0] - 0.14, y24b: W.y24[0] + 0.62, abs24: W.y24[1] - 0.12, y26: W.y26[0] - 0.14, y26b: W.y26[0] + 0.62, y26c: W.y26[0] + 1.32, sp: W.y26[1] - 0.12, tcs: W.y26[2] - 0.12,
  bilang: W.bilang[0] - 0.14, ano: W.bilang[2] - 0.12, stroke: W.stroke[0] - 0.14, taas: W.stroke[2] - 0.2,
  tatlong: W.same[0] - 0.14, mm: W.same[3] + 0.55, bore: W.bore[0] - 0.14, lapad: W.joke[0] - 0.14, tangkad: W.joke[1] - 0.12, tayo: W.joke[2] - 0.14, tiyan: W.joke[3] - 0.1,
  tanong: W.tanong[0] - 0.14, alin: W.tanong[1] - 0.12,
};
export const AT = {
  band: [-0.5, 0.35, 0.9], count: W.twist[3], cool: W.una[3] - 0.1, open: CUTS.xray + 0.45, wide: CUTS.piston + 0.3, spray: CUTS.inj + 0.25,
  roll: CUTS.zero + 0.1, nil: W.zero[1] - 0.05, stamp: W.dnf[1] + 0.2, swap: CUTS.high + 0.12, slip: CUTS.tcs + 0.95,
  tiles: [0, 1, 2, 3, 4, 5, 6].map((i) => CUTS.bilang - 0.2 + i * 0.15), sizes: W.bilang[1] - 0.05,
  line: CUTS.stroke + 0.4, col: [W.same[0] - 0.05, W.same[1] - 0.25, W.same[2] - 0.02], rule: W.same[3] - 0.1, bores: [W.bore[1] - 0.05, W.bore[2] - 0.05, W.bore[3] - 0.05], tummy: W.joke[3] + 0.05, button: W.joke[3] + 0.75,
};
/** Crank angle of the engines, turning together. */
export const crank = (t: number) => t * 5.2;
export { SECONDS };
