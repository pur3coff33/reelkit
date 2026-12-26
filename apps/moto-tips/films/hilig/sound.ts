// What each sound is and where it falls (picture times come from cues.ts). Recordings only. The band stops when he lies down, and again for the bucket.
import { band, type Bit, cluck, crow, f, GAS, idle, klik, pop, swish, thud } from "../../lib/foley";
import { AT, CUTS, SECONDS } from "./cues"; import { W } from "./timing.gen";

export const sfx: Bit[] = [
  idle(0, CUTS.higa, -26), swish(AT.tumba + 0.1, -18), cluck(AT.tumba + 0.25, -17), f("2402", W.laban[0] + 0.1, 0.3, 3.0, -27, { in: 0.2, out: 0.5 }), f("0208", AT.sayad, 2.3, 3.4, -23), cluck(W.laban[4] + 0.6, -21),
  f("3211", CUTS.higa + 0.3, 1.0, 2.0, -23), thud(AT.lapag, 0, 0.5), f("0596", AT.lapag + 0.1, 23.5, 24.0, -25), pop(CUTS.kutson + 0.05, -19), swish(CUTS.kutson + 0.2, -22), cluck(W.kutson[1] + 0.2, -20),
  f(`${GAS}0603.mp3`, CUTS.mabilis, 1.5, 3.0, -24, { out: 0.2 }), swish(CUTS.mabilis + 0.2, -19), f("2284", W.mabilis[2], 0, 0.9, -21), idle(CUTS.mabagal, AT.bagsak + 0.3, -25), f("0164", AT.hila, 0.1, 0.6, -18), f("0208", AT.hila, 2.3, 3.0, -22), thud(AT.bagsak + 0.42, 4, 0.6), f("0596", AT.bagsak + 0.5, 23.5, 24.1, -24), cluck(AT.bagsak + 0.75, -19),
  f("1519", W.timba[0] + 0.1, 0.05, 0.9, -23), f("1521", AT.hilig + 0.05, 0.05, 0.9, -20), cluck(AT.hilig + 0.45, -21), idle(CUTS.sagot, CUTS.labasan, -26), klik(AT.motor, -16), swish(AT.motor - 0.2, -21), klik(AT.katawan, -16),
  idle(CUTS.labasan, CUTS.ulit, -27), cluck(AT.semento + 0.05, -17), thud(AT.semento + 0.5, 2, 0.7), idle(CUTS.ulit, CUTS.dulo, -25), f("2402", AT.tapos, 0.3, 2.8, -23, { in: 0.1, out: 0.6 }), crow(AT.tapos + 0.5, -20), pop(AT.tapos, -17),
  f("3211", AT.huli - 0.1, 1.0, 1.6, -23), thud(AT.huli + 0.5, 3, 0.6), cluck(AT.huli + 0.65, -18),
];
export const music: Bit[] = band("JumpinBoogieWoogie", [[0.02, CUTS.higa + 0.2], [CUTS.mabilis, AT.bagsak + 0.3], [CUTS.sagot, SECONDS - 0.7]]);
