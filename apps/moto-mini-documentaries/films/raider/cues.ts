// What happens when, in seconds; read by the picture and the sound. Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";
export const CUTS = {
  una: 0, flick: W.hook[1] - 0.12, stick: W.hook[2] - 0.1, letra: W.hook[3] - 0.12,
  tropa: W.ano[0] - 0.14, ano: W.ano[1] - 0.12, baliktad: W.ano[2] - 0.12,
  y04: W.y04[0] - 0.14, y04b: W.y04[1] - 0.08, carb3: W.y04[2] - 0.12, six: W.y04[3] - 0.1,
  same: W.fxr[0] - 0.14, fxr: W.fxr[1] - 0.12,
  cmali: W.c[0] - 0.14, cam: W.c[1] + 1.02, umbok: W.c[2] - 0.12, bukas: W.c[3] - 0.12,
  y09: W.y09[0] - 0.14, mukha: W.y09[1] - 0.12,
  hmali: W.h[0] - 0.14, xray: W.h[1] + 1.04, ulo: W.h[2] + 0.55, bahay: W.h[3] - 0.1,
  y16: W.y16[0] - 0.14, dami: W.y16[1] - 0.12, tac: W.y16[2] - 0.12,
  omali: W.o[0] - 0.14, over: W.o[1] - 0.1, patong: W.o[2] - 0.1, ibabaw: W.o[3] - 0.12,
  y17: W.y17[0] - 0.14, inj: W.y17[1] - 0.1, rad: W.y17[2] - 0.08, valves: W.y17[3] - 0.1, hp: W.y17[4] - 0.12,
  sabay: W.carb[0] - 0.14, ilan: W.carb[2] - 0.12,
  gsx: W.gsx[0] - 0.14, gsx2: W.gsx[1] - 0.12,
  y25: W.y25[0] - 0.14, y25b: W.y25[0] + 1.15, clutch: W.y25[1] - 0.12, pro: W.y25[2] - 0.12, abs: W.y25[3] - 0.08, susi: W.y25[3] + 0.68,
  shadow: W.y26[0] - 0.14,
  kulang: W.kulang[0] - 0.14, rj: W.rj[0] - 0.14, rj2: W.rj[1] - 0.12,
  dalawa: W.d[0] - 0.14, dcam: W.d[1] - 0.1, apat: W.d[2] - 0.1, pasok: W.d[3] - 0.12, labas: W.d[4] - 0.12,
  hingal: W.rpm[0] - 0.14, rev: W.rpm[1] - 0.12, bilis: W.rpm[2] - 0.12,
  buo: W.buo[0] - 0.14, gilid: W.buo[1] - 0.12,
  joke: W.joke[0] - 0.14, diown: W.joke[1] - 0.14, pinsan: W.joke[2] + 0.95,
  tcarb: W.tanong[0] - 0.14, tfi: W.tanong[2] - 0.08, hiram: W.tanong[3] - 0.08, balik: SECONDS - 1.0,
};
export const AT = {
  pop: [0, 1, 2, 3].map((i) => W.hook[3] - 0.04 + [0, 0.98, 1.75, 2.56][i]), arrow: W.ano[2] + 0.35,
  xC: W.c[1] - 0.06, xH: W.h[1] - 0.06, xO: W.o[1] - 0.06, open: W.h[1] + 1.08,
  rule: W.fxr[0] + 0.1, spray: CUTS.inj + 0.2, wide: CUTS.valves + 0.3, hp: W.y17[4] + 1.15, ilan: W.carb[2] + 0.35, mix: [0, 1, 2].map((i) => W.gsx[2] - 0.05 + i * 0.2),
  count: W.rpm[3] - 0.1, word: [W.buo[0], W.buo[0] + 0.4, W.buo[0] + 0.76, W.buo[0] + 1.09].map((x) => x - 0.04),
  flip: [W.joke[1] - 0.05, W.joke[1] + 0.28, W.joke[2] - 0.05, W.joke[2] + 0.45],
};
/** Crank angle of the engines, turning together; the last act runs faster. */
export const crank = (t: number) => t * 5.2;
export const crankFast = (t: number) => crank(CUTS.bilis) + (t - CUTS.bilis) * 21;
export { SECONDS };
