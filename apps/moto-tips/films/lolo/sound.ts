// The sound under "Bakit walang clutch lever ang Wave mo?": a will reading that loses its music when the noodles land, and one engine note that climbs until the weights grab.
import { band, type Bit, cluck, crow, f, GAS, idle, klik, pop, swish, thud } from "../../lib/foley";
import { AT, CUTS, SECONDS } from "./cues";
import { W } from "./timing.gen";

/** The engine climbing: a stretch of a real one being revved. */
const rev = (at: number, l: number, lv: number, from = 1.4) => f(`${GAS}0603.mp3`, at, from, from + l, lv, { in: 0.05, out: 0.25 });
export const sfx: Bit[] = [
  idle(0, CUTS.sobre, -24), klik(W.hook[0] + 0.9, -19), cluck(W.hook[1] + 0.5, -21),
  f("0164", AT.sobre, 0.1, 0.6, -15, { out: 0.1 }), thud(AT.sobre + 0.3, 0, 1.0),
  swish(CUTS.pamilya + 0.1, -19), f("2284", W.pamilya[1], 0, 0.9, -20, { out: 0.3 }), f("0573", AT.hati, 0.1, 0.7, -17, { out: 0.2 }),
  f("0785", AT.bukas, 3.5, 4.2, -17, { out: 0.1 }), f("0164", AT.papel, 0.1, 0.6, -16, { out: 0.1 }), cluck(AT.papel + 0.4, -20),
  thud(AT.z1, 0, 1.2), thud(AT.z2, 1, 1.0), thud(AT.z3, 3, 0.8), f("0193", AT.z3 + 0.1, 12.2, 13.4, -18, { out: 0.3 }), thud(AT.himatay + 0.45, 2, 0.9), cluck(AT.himatay + 0.1, -18),
  swish(AT.hila, -16), f("2284", AT.hila + 0.25, 0, 0.9, -18, { out: 0.3 }), rev(AT.hila + 0.7, 0.7, -22), pop(AT.taon, -19), ...Array.from({ length: 8 }, (_, i) => pop(AT.dami + i * 0.14, -24 + i * 0.5)),
  idle(CUTS.soba, AT.abot, -26), f("1484", CUTS.soba + 0.5, 0.05, 1.2, -24, { out: 0.4 }), f("0359", AT.tray, 2.85, 3.8, -20, { out: 0.2 }), f("0359", AT.abot + 0.2, 2.85, 3.9, -17, { out: 0.1 }), swish(AT.bagsak - 0.35, -17),
  f("1519", AT.bagsak, 0.05, 1.1, -12, { out: 0.4 }), f("0667", AT.bagsak + 0.12, 0.05, 0.7, -17, { out: 0.2 }), f("1244", AT.bagsak + 0.65, 0.2, 1.15, -17, { out: 0.1 }),
  klik(CUTS.alis + 0.1, -19), f("0629", AT.tanggal - 0.1, 0.25, 0.8, -15, { out: 0.1 }), pop(AT.tanggal + 0.35, -18),
  f("0208", CUTS.bata + 0.4, 2.3, 3.6, -25, { in: 0.1, out: 0.2 }), f("0208", AT.hawak, 2.3, 3.6, -26, { in: 0.1, out: 0.2 }), f("0573", AT.bilis, 0.1, 0.7, -17, { out: 0.2 }), f("1017", AT.buka + 0.1, 0.1, 0.75, -20, { out: 0.1 }), thud(AT.buka + 0.75, 0, 1.2), cluck(AT.buka + 0.2, -17),
  idle(CUTS.sagot, AT.bilis2, -25), rev(AT.bilis2, 1.5, -18), klik(AT.kapit, -14), thud(AT.kapit + 0.02, 1, 1.2), idle(AT.kapit + 0.2, CUTS.kambyo, -21),
  f("1031", AT.piga - 1.4, 0.35, 1.15, -20, { out: 0.1 }), rev(AT.piga, 0.9, -19), klik(AT.apak, -13), thud(AT.apak + 0.03, -2, 1.3), klik(AT.bitaw, -16), klik(AT.bitaw + 0.3, -18),
  rev(AT.wave, 0.6, -21), pop(AT.wave + 0.05, -20), pop(AT.xrm, -19), pop(AT.smash, -18), f("0629", AT.hubad, 0.25, 0.8, -18, { out: 0.1 }),
  f("0164", CUTS.mana + 0.15, 0.1, 0.6, -18, { out: 0.1 }), f("1031", AT.pop, 0.35, 1.15, -15, { out: 0.1 }), f("2284", AT.pop + 0.15, 0, 0.9, -19, { out: 0.3 }),
  idle(CUTS.sterling, CUTS.dulo, -22), f("2721", AT.trapik - 0.8, 0, 0.9, -21, { out: 0.1 }), f("3211", AT.trapik + 0.1, 1.0, 2.0, -19, { out: 0.2 }), cluck(AT.trapik + 1.0, -20),
  swish(CUTS.dulo + 0.05, -21), f("0307", AT.kuha, 0, 0.4, -13, { out: 0.15 }), crow(W.follow[2] + 0.9, -21),
];
// The band stops for the reading of the hundred million, and again from the falling noodles until the lever comes off.
export const music: Bit[] = band("OkeyDokeySmokey", [[0.02, AT.papel], [CUTS.cub, AT.bagsak - 0.35], [AT.tanggal + 0.3, SECONDS]]);
