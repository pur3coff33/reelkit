// What each sound is and where it falls (picture times come from cues.ts). Recordings only; the band stops dead when the nail comes out.
import { band, type Bit, cluck, crow, f, idle, klik, pop, swish, thud } from "../../lib/foley";
import { AT, CUTS, SECONDS } from "./cues"; import { W } from "./timing.gen";

export const sfx: Bit[] = [
  cluck(1.0, -21), f("0596", CUTS.manok + 0.2, 23.5, 24.1, -22), pop(AT.bunot, -12), f("0043", AT.bunot + 0.03, 0.2, 2.1, -17, { out: 0.4 }), f("1031", AT.bunot + 0.25, 0.35, 1.15, -19), crow(AT.bunot + 0.55, -20), swish(AT.bunot + 1.0, -20), swish(AT.bunot + 1.5, -21), thud(AT.bagsak, 3, 0.7), cluck(AT.bagsak + 0.25, -18),
  klik(AT.takip, -15), pop(AT.tanggal, -14), f("1242", AT.tanggal + 0.05, 0.45, 2.0, -17, { in: 0.03, out: 0.3 }), cluck(AT.tanggal + 0.15, -18), idle(CUTS.sagot, CUTS.tubo, -25), f("0596", AT.hinto - 0.3, 23.5, 23.9, -25),
  f("0208", CUTS.tubo + 0.1, 2.3, 3.6, -24, { out: 0.2 }), f("0208", CUTS.tubo + 1.7, 2.3, 3.6, -24, { out: 0.2 }), cluck(W.tubo[2] + 0.3, -20), idle(CUTS.dulo, SECONDS - 0.3, -25), klik(AT.tusok, -14), crow(AT.tusok + 0.05, -17), swish(AT.tusok, -20),
];
export const music: Bit[] = band("PlumbersRag", [[0.02, AT.bunot - 0.02], [CUTS.timba, AT.tanggal - 0.02], [CUTS.sagot, SECONDS - 0.7]]);
