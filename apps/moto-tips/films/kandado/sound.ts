// What each sound is and where it falls (picture times come from cues.ts). Recordings only. The band stops when they find the cone, and before the rooster wakes up.
import { band, type Bit, cluck, crow, f, GAS, klik, pop, swish, thud } from "../../lib/foley";
import { AT, AWAY, CUTS, SECONDS } from "./cues"; import { W } from "./timing.gen";

export const sfx: Bit[] = [
  f("1020", 0, 1, 1 + CUTS.buhat + 1.5, -31, { out: 0.4 }), klik(AT.klik, -9), f("0667", AT.klik, 0.05, 0.4, -22), f("0359", AT.klik + 0.4, 2.85, 3.9, -24), f("2816", W.plano[0], 1, 2.1, -22), swish(AT.silip, -21), swish(AT.silip + 0.25, -22), f("0164", AT.papel - 0.1, 0.1, 0.6, -15), f("0359", CUTS.cone + 0.1, 2.85, 3.9, -23), pop(AT.tingin, -18),
  ...[0.35, 0.77, 1.19, 1.61, 2.03, 2.45].map((x) => thud(AT.buhat + x, -5, 0.9)), f("0359", AT.buhat + 0.2, 2.85, 3.9, -25), f("0359", AT.buhat + 1.3, 2.85, 3.9, -27),
  ...AWAY.map((T, i) => pop(T, -17 - (i % 3))), thud(AT.siyam, 3, 0.6), f("1020", AT.gabi, 1, 1.9, -24, { in: 0.1, out: 0.2 }), f("1926", W.kambing[2], 0, 0.9, -21), f("0208", AT.alis + 0.15, 2.3, 3.6, -20), cluck(AT.alis + 0.8, -21),
  swish(AT.bagsak - 0.3, -19), thud(AT.bagsak, 6, 0.6), f("0667", AT.bagsak, 0.05, 0.7, -17), pop(AT.tayo, -18), pop(AT.tayo + 0.34, -19), pop(AT.tayo + 0.68, -20), cluck(AT.tayo + 0.5, -21),
  f("1020", CUTS.poste, 1, 4.4, -31), f("0359", AT.hila, 2.85, 3.9, -19), f("0359", AT.hila + 0.9, 2.85, 3.9, -20), f("3211", AT.hila + 0.3, 1.0, 2.0, -22), f("0170", AT.suko, 4.4, 5.6, -19),
  swish(W.patong[1] - 0.05, -17), klik(W.patong[2], -11), f("0359", W.patong[3], 2.85, 3.5, -20), klik(W.patong[3] + 0.28, -12), f("1682", W.patong[4], 0, 0.5, -20),
  f("1020", CUTS.ulti, 1, 1.9, -28), f(`${GAS}rooster.ogg`, AT.tilaok, 2.72, 3.7, -9, { out: 0.2 }), f("2402", CUTS.gising, 0.3, 2.9, -20, { in: 0.05, out: 0.4 }), cluck(W.gising[1] + 0.6, -19), f("0597", CUTS.gising + 0.6, 0.18, 0.6, -22),
  cluck(CUTS.dulo + 0.7, -25), pop(AT.kindat, -19), crow(SECONDS - 1.3, -28),
];
export const music: Bit[] = band("90SecondsOfFunk", [[0.02, W.cone[1] + 0.35], [AT.bilang, AT.suko], [CUTS.patong, W.ulti[0] - 0.05], [CUTS.gising, SECONDS - 0.7]]);
