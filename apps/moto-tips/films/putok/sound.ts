// What each sound is and where it falls (picture times come from cues.ts). Recordings only. The band drops dead on the bang, like everybody else.
import { band, type Bit, cluck, f, idle, klik, pop, swish, thud } from "../../lib/foley";
import { AT, CUTS, LAKAS, LIIT, PITIK, SECONDS } from "./cues"; import { W } from "./timing.gen";

export const sfx: Bit[] = [
  idle(0, AT.putok - 0.05, -21), ...PITIK.map((T, i) => f("0321", T, 0.1, 0.4, i < 2 ? -13 : -17)), cluck(W.hook[1] + 0.25, -21),
  f("3113", AT.putok, 3.55, 5.0, -7), thud(AT.putok + 0.3, -3, 0.5), thud(AT.putok + 0.4, -6, 0.6), f("2371", AT.putok - 0.1, 4, 4.7, -21), f("1020", AT.putok + 1.2, 1, 2.0, -25),
  f("0208", CUTS.lola + 0.05, 2.3, 3.3, -19), swish(AT.saboy - 0.05, -17), f("1519", AT.saboy + 0.17, 0.05, 1.3, -11), f("0149", AT.saboy + 0.3, 2, 3.75, -18), cluck(AT.saboy + 0.75, -20),
  klik(AT.gas + 0.05, -17), f("0149", AT.gas + 0.2, 2, 3.5, -27), f("0573", AT.posporo + 0.05, 0.1, 0.7, -19), f("3113", AT.siklab, 3.55, 4.6, -12), cluck(AT.siklab + 0.55, -19),
  klik(AT.sara + 0.15, -16), ...[0, 1, 2].map((i) => pop(AT.patak + 0.16 * i + 0.34, -19)), f("0145", AT.init, 1.9, 3.2, -23), f("1244", AT.lunok, 0.2, 0.6, -24), f("3113", AT.sindi, 3.55, 4.7, -12), cluck(AT.sindi + 0.5, -20),
  idle(CUTS.normal, CUTS.malakas, -22), ...LIIT.map((T) => f("0321", T, 0.1, 0.4, -20)), ...LAKAS.map((T) => f("1776", T, 0.05, 0.4, -13)), f("0149", AT.singaw, 2, 3.25, -19), swish(AT.timpla - 0.15, -21), f("0596", AT.timpla + 0.25, 23.5, 24.1, -22),
  idle(CUTS.multa, CUTS.dulo, -20), f("1832", AT.metro + 0.75, 0, 0.4, -21), f("1017", W.multa[1], 0.1, 0.75, -19), ...[0, 1, 2, 3, 4].map((i) => f("0164", AT.piso + 0.16 * i, 0.1, 0.5, -20)), f("0208", CUTS.dulo + 0.2, 2.3, 3.6, -30), f("0321", AT.huli, 0.1, 0.5, -13), thud(AT.huli + 0.35, -5, 0.5), thud(AT.huli + 0.47, -8, 0.6),
];
export const music: Bit[] = band("CodeBlue", [[0.02, AT.putok], [CUTS.kalan, AT.siklab], [CUTS.tira, SECONDS - 1.6]]);
