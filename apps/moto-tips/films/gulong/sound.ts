// What each sound is and where it falls (picture times come from cues.ts). Recordings only; the band stops dead when the old photo ends.
import { band, type Bit, cluck, f, idle, pop, skid, swish, thud } from "../../lib/foley";
import { AT, CUTS, SECONDS } from "./cues"; import { W } from "./timing.gen";

export const sfx: Bit[] = [
  cluck(AT.hindi + 0.1, -21), thud(AT.bago, 1, 0.8), f("1242", CUTS.sabon, 0.45, 2.0, -24, { in: 0.1, out: 0.3 }), skid(CUTS.sabon + 0.55), skid(CUTS.sabon + 1.4, -20), pop(CUTS.bday + 0.05, -15), pop(CUTS.bday + 0.2, -19), cluck(CUTS.bday + 0.6), swish(AT.code - 0.25), pop(W.bday[2] - 0.05),
  f("0596", AT.press, 23.5, 24.1, -23), ...AT.hits.flatMap((x) => [thud(x, 5, 1.2), f("0339", x, 0, 0.18, -21, { out: 0.08 })]), f("3211", W.tigas[2], 1.0, 1.9, -24, { in: 0.05, out: 0.15 }), swish(AT.slide + 0.1), thud(AT.slide + 0.75, 2, 0.7),
  pop(CUTS.dati + 0.02, -17), swish(AT.tyre - 0.3), f("1430", AT.crumble, 25.1, 25.6, -15, { out: 0.12 }), f("0339", AT.crumble + 0.18, 0.05, 0.4, -23, { out: 0.2 }), f("0043", AT.crumble + 0.1, 0.1, 1.2, -29, { out: 0.5 }), cluck(AT.crumble + 0.95, -20),
  pop(AT.n35, -16), pop(AT.n22, -16), cluck(CUTS.suri + 0.9, -22), thud(AT.cross, 3, 0.9), swish(AT.swap - 0.2), thud(AT.swap, 4, 0.6), idle(CUTS.dulo, SECONDS - 0.4, -27),
];
export const music: Bit[] = band("BoxcarRag", [[0.02, AT.crumble - 0.5], [CUTS.dot, SECONDS - 0.8]]);
