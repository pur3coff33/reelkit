// What each sound is and where it falls (picture times come from cues.ts). Recordings only.
import { band, type Bit, cluck, crash, crow, f, idle, klik, pop, skid, swish, thud } from "../../lib/foley";
import { AT, CUTS, SECONDS } from "./cues"; import { W } from "./timing.gen";

export const sfx: Bit[] = [
  idle(0, CUTS.manok, -24), f("2284", AT.flex, 0, 0.9, -20), cluck(AT.flex + 0.9, -19), swish(AT.dikit - 0.25, -17), f("0597", AT.dikit, 0.18, 0.6, -12), cluck(AT.dikit + 0.6, -20),
  idle(CUTS.bakal, AT.preno, -22), skid(AT.preno, -14), crash(AT.tumba + 0.25, -14), thud(AT.tumba + 0.35, 3, 0.7), crow(AT.tumba + 0.6, -18), f("1519", AT.tumba + 0.4, 0.05, 1.3, -19), f("0164", AT.lapag - 0.7, 0.1, 0.6, -22), f("0597", AT.lapag, 0.18, 0.6, -15), cluck(AT.lapag + 0.35, -20),
  f("0208", CUTS.cbs + 0.05, 2.3, 3.6, -27), f("0208", CUTS.cbs + 1.35, 2.3, 3.6, -27), f("0597", AT.hila + 0.1, 0.18, 0.6, -13), f("0597", AT.hila + 0.13, 1.18, 1.6, -15), f("0596", AT.hila + 0.2, 23.5, 24.1, -22), thud(AT.hila + 0.85, -2, 0.6), f("0597", AT.dulas, 0.18, 0.6, -15), f("1519", AT.dulas + 0.1, 0.05, 1.3, -18), f("1521", AT.dulas + 1.4, 0.05, 1.3, -20), cluck(AT.dulas + 0.6, -19),
  ...[0, 1].flatMap((i) => [f("0597", W.abs[2 + i], 0.18, 0.5, -14), f("0321", W.abs[2 + i] + 0.42, 0.1, 0.4, -20)]), ...Array.from({ length: 11 }, (_, i) => f("1021", W.abs[4] + 0.17 * i, 0.045, 0.14, -17)),
  idle(CUTS.sagot, CUTS.panel, -25), ...Array.from({ length: 12 }, (_, i) => f("1021", CUTS.sagot + 0.3 + 0.17 * i, 0.045, 0.14, -21)), f("1519", CUTS.sagot + 0.1, 0.05, 1.3, -23), swish(AT.iwas, -18), cluck(AT.iwas + 0.5, -20),
  klik(AT.susi, -12), f("1682", AT.susi + 0.2, 0, 0.55, -20), pop(AT.turo, -16), pop(AT.a, -17), pop(AT.b, -17), f("1102", AT.b + 0.15, 0, 1.2, -23),
  ...[0, 1, 2, 3].map((i) => f("0597", AT.dagdag + 0.22 * i, 0.18, 0.5, -15)), cluck(W.follow[3] + 0.9, -20),
];
export const music: Bit[] = band("FunkyJunky", [[0.02, AT.tumba], [CUTS.cbs, SECONDS - 0.7]]);
