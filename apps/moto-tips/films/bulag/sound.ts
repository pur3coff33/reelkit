// What each sound is and where it falls (picture times come from cues.ts). Recordings only. The band stops for the second question and for the car that pulls out.
import { band, type Bit, cluck, crow, f, idle, klik, pop, skid, swish, thud } from "../../lib/foley";
import { AT, CUTS, DYIP, SECONDS, TALON } from "./cues"; import { W } from "./timing.gen";

export const sfx: Bit[] = [
  ...DYIP.map((a, i) => f("1147", a - 0.75, 3 + i * 0.7, 4.5 + i * 0.7, -25, { in: 0.5, out: 0.6 })), f("2721", DYIP[0] - 0.1, 0, 0.35, -27), f("2721", DYIP[3], 0, 0.3, -28),
  ...[0, 1, 2, 3].map((i) => pop(AT.apat + i * 0.09, -21)), thud(AT.apat, 2, 0.7), swish(AT.motor - 0.12, -17), thud(AT.motor, 2, 0.7), cluck(AT.motor + 0.1, -20), swish(AT.silip, -21), klik(AT.silip + 0.3, -20),
  f("2816", CUTS.ulit + 0.1, 1, 4.6, -27), f("1588", AT.ilaw, 0, 0.25, -16), idle(CUTS.ayan, CUTS.pagsubok, -24), swish(CUTS.ayan + 0.3, -23), crow(W.ayan[1] + 0.2, -19),
  ...Array.from({ length: 10 }, (_, i) => pop(CUTS.pagsubok - 0.05 + i * 0.06, -27)), swish(W.pagsubok[1] - 0.2, -23), ...Array.from({ length: 7 }, (_, i) => klik(W.pagsubok[2] - 0.05 + i * 0.09, -24)), swish(W.pagsubok[4] - 0.1, -22), ...[0, 1, 2].map((i) => klik(W.pagsubok[5] - 0.05 + i * 0.09, -24)),
  ...TALON.map((a) => swish(a - 0.12, -20)), ...TALON.map((a) => klik(a + 0.1, -22)), cluck(TALON[4] + 0.3, -22),
  idle(W.payat[2], AT.lampas, -30), f("2402", AT.lampas - 0.35, 0.2, 0.9, -18), swish(AT.lampas - 0.05, -13), cluck(AT.lampas + 0.05, -19),
  idle(CUTS.sagot, AT.preno, -26), klik(AT.tingin, -19), f("1147", AT.labas, 3, 4.6, -23, { in: 0.2, out: 0.5 }), skid(AT.preno, -15), f("2721", AT.preno + 0.15, 0, 0.6, -22), crow(AT.preno + 0.3, -18), idle(AT.preno + 0.8, CUTS.gawin, -27),
  idle(CUTS.gawin, CUTS.kotse, -25), pop(AT.wala, -15), cluck(AT.wala + 0.2, -18), pop(AT.balik, -16), klik(W.gawin[3] + 0.1, -18),
  ...[AT.una - 0.62, AT.una, AT.una + 0.62, AT.dalawa].map((a) => klik(a, -20)), swish(AT.dalawa + 0.9, -18), cluck(AT.dalawa + 1.1, -20),
  idle(CUTS.dulo, SECONDS - 0.3, -28), cluck(W.follow[0] + 0.4, -21), f("0359", AT.baboy + 0.5, 2.85, 3.8, -31), thud(W.follow[4] + 0.1, 0, 0.5),
];
export const music: Bit[] = band("Snappy", [[0.02, CUTS.lima], [CUTS.ayan, AT.labas], [CUTS.gawin, SECONDS - 0.7]]);
