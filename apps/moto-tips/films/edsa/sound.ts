// What each sound is and where it falls (picture times come from cues.ts). Recordings only. The band winds up for the green light and stops dead ten metres later.
import { band, type Bit, cluck, crow, f, GAS, idle, klik, pop, skid, swish, thud } from "../../lib/foley";
import { AT, CUTS, SECONDS } from "./cues"; import { W } from "./timing.gen";

export const sfx: Bit[] = [
  ...AT.rev.map((t) => f(`${GAS}0603.mp3`, t, 1.4, 2.1, -15, { in: 0.04, out: 0.15 })), idle(0, CUTS.kuneho, -26), swish(AT.ulo, -23), f(`${GAS}0603.mp3`, AT.apoy - 0.1, 1.4, 2.9, -13, { in: 0.05, out: 0.15 }), f("0573", AT.apoy, 0.1, 0.7, -18), idle(CUTS.pagong, CUTS.berde, -24), cluck(AT.amoy + 0.2, -20),
  f("1588", AT.berde, 0, 0.25, -12), f(`${GAS}0603.mp3`, AT.berde + 0.05, 1.5, 2.8, -11, { in: 0.03, out: 0.05 }), skid(AT.preno - 0.35, -14), f("2721", W.tapos[0] + 0.75, 0, 0.6, -22), idle(CUTS.tapos, CUTS.init, -26), klik(AT.dating, -20), cluck(AT.tingin + 0.2, -18),
  f("0149", AT.usok - 0.1, 2, 3.55, -17), f("0144", CUTS.hita, 5.5, 7.1, -19), ...[0, 0.53, 1.06].map((x) => swish(AT.pahid + 0.2 + x, -22)), pop(AT.lechon + 0.2, -15), idle(CUTS.bilis, CUTS.ref, -25), f("2721", CUTS.bilis + 0.6, 0, 0.7, -25), f("0111", CUTS.bilis + 2.0, 0, 1.0, -28), ...Array.from({ length: 9 }, (_, i) => thud(AT.takbo - 0.6 + i * 0.31, -9, 1.3)),
  f("0103", AT.bukas, 1.94, 2.5, -22), f("1926", AT.itlog + 0.45, 0, 0.9, -18), cluck(AT.itlog + 0.35, -18), idle(CUTS.sagot, CUTS.tulog, -25), f("1682", AT.tapat, 0, 0.55, -21), f("0170", CUTS.tulog + 0.2, 4.4, 5.8, -20), f("0170", CUTS.tulog + 2.2, 8.6, 9.6, -21), ...Array.from({ length: 7 }, (_, i) => klik(AT.gising + 0.3 + i * 0.3, -21)),
  thud(AT.gaan + 0.1, 0, 0.8), f("0149", AT.lamig, 2, 2.75, -21), klik(AT.lamig + 0.25, -16), f("1242", AT.gas + 0.1, 0.4, 1.1, -19), f("0170", AT.tango - 0.2, 4.4, 5.6, -17), f("0144", AT.takip, 5.5, 6.8, -28), f("0508", AT.takip + 0.9, 6.2, 7.1, -22),
  idle(CUTS.dulo, SECONDS - 0.3, -26), f("2721", CUTS.dulo + 0.5, 0, 0.6, -24), cluck(AT.baba, -18), thud(AT.baba + 0.45, -2, 1.1), ...Array.from({ length: 6 }, (_, i) => klik(AT.baba + 0.7 + i * 0.3, -21)), crow(SECONDS - 1.3, -26),
];
export const music: Bit[] = band("BoxcarRag", [[0.02, AT.preno - 0.05], [CUTS.bilis, W.follow[1] - 0.05], [AT.lingon + 0.4, SECONDS - 0.4]]);
