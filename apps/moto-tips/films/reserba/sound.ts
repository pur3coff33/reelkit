// What each sound is and where it falls (picture times come from cues.ts). Recordings only. The engine dies, and so does the band.
import { band, type Bit, cluck, f, idle, klik, pop, swish, thud } from "../../lib/foley";
import { AT, CUTS, SECONDS } from "./cues"; import { W } from "./timing.gen";

export const sfx: Bit[] = [
  ...[0, 1, 2, 3].map((i) => f("1832", 0.02 + i / 1.35, 0, 0.3, -24)), cluck(W.hook[1] + 0.3, -20), f("1685", W.wala[0] + 0.4, 0, 0.5, -20), f("1685", W.wala[1] + 0.4, 0, 0.5, -20), f("0164", W.wala[2] + 0.05, 0.1, 0.6, -19), f("2118", W.wala[2] + 0.5, 3, 4.1, -25),
  idle(CUTS.yuko, AT.patay - 0.5, -23), swish(AT.yuko, -19), f("0170", AT.pigil - 0.05, 8.6, 9.2, -17), swish(AT.bomba, -17), swish(AT.lampas, -21), f("0884", AT.patay - 0.75, 0.5, 1.5, -14), f("0596", W.tirik[0], 23.5, 24.1, -24), f("1020", W.tirik[0] + 0.1, 1, 2.9, -20), f("0170", AT.buga, 4.4, 5.6, -14), cluck(AT.buga + 0.8, -21),
  f("0208", AT.takal - 0.05, 2.3, 2.9, -20), swish(AT.takal, -21), pop(AT.takal + 0.45, -18), cluck(AT.silip + 0.3, -21), thud(AT.litro + 0.1, -2, 0.6), pop(AT.litro, -18), swish(W.sagot[2] + 0.2, -20), pop(AT.animnapu, -16), swish(AT.trapik, -20), f("2721", AT.trapik + 0.45, 0, 0.8, -23), f("2721", AT.trapik + 1.15, 0, 0.6, -25), pop(AT.kwarenta, -16), cluck(AT.kwarenta + 0.3, -21),
  idle(CUTS.gawin, AT.tigil + 0.4, -24), f("2284", AT.tigil, 0, 0.9, -22), f("0193", AT.bayad + 0.2, 12.2, 13.0, -17), klik(AT.bayad + 0.15, -18), f("0208", CUTS.dulo + 0.1, 2.3, 3.6, -29), f("0170", W.follow[1], 4.4, 5.4, -24), cluck(W.follow[3] + 0.9, -20),
];
export const music: Bit[] = band("SneakySnooper", [[0.02, AT.patay - 0.1], [CUTS.bigas, SECONDS - 0.7]]);
