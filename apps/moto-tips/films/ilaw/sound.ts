// What each sound is and where it falls (picture times come from cues.ts). Recordings only; the band stops dead when the rooster starts his shift.
import { band, type Bit, cluck, crash, crow, f, GAS, idle, inside, klik, pop, swish, thud } from "../../lib/foley";
import { AT, CUTS, SECONDS } from "./cues"; import { W } from "./timing.gen";

export const sfx: Bit[] = [
  idle(0, CUTS.lakas, -27), swish(CUTS.bulag, -20), thud(AT.lubak, 5, 0.5), crash(AT.lubak + 0.04, -20), cluck(AT.lubak + 0.35), klik(CUTS.lakas + 0.05), thud(AT.kulang, 4, 0.8), cluck(AT.kulang + 0.3, -22), klik(AT.rays, -18), pop(AT.dot),
  f("1242", CUTS.hose, 0.45, 0.45 + AT.spray - CUTS.hose, -23, { in: 0.05 }), f("1242", AT.spray, 0.45, 0.45 + CUTS.sabog - AT.spray, -17, { out: 0.1 }), cluck(AT.spray + 0.3), pop(AT.payong, -15), swish(AT.off, -21), pop(AT.mata + 0.15), cluck(AT.off + 0.55, -21),
  f(`${GAS}0281.mp3`, AT.pass - 0.35, 5, 6.5, -18, { fx: inside, in: 0.35, out: 0.6 }), crow(AT.crow, -13), pop(AT.sit + 0.5, -20), pop(W.tapat[1], -18), swish(AT.slide + 0.1), klik(AT.slide + 0.72, -14), pop(W.pader[0] + 0.1, -18), swish(AT.line, -22), swish(AT.baba, -20), thud(AT.baba + 0.75, 0, 0.8), idle(CUTS.dulo, SECONDS - 0.4, -27),
];
export const music: Bit[] = band("CoolRide", [[0.02, AT.crow - 0.05], [CUTS.tapat, SECONDS - 0.8]]);
