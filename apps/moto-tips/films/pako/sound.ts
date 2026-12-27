// What each sound is and where it falls (picture times come from cues.ts). Recordings only. The band stops dead four times: when the nail comes
// out, when the heart loses it, when the inner tube goes, and at "Teka".
import { band, type Bit, cluck, crow, f, klik, pop, swish, thud } from "../../lib/foley";
import { AT, CUTS, SECONDS } from "./cues";

/** Escaping air: the recording is short sprays with silence between them, so a long leak is several, each running into the next and a little quieter. */
const SPRAY = [2.0, 4.2, 0.02], air = (at: number, long: number, lv = -17): Bit[] => Array.from({ length: Math.ceil(long / 0.45) }, (_, i) => f("0043", at + 0.45 * i, SPRAY[i % 3], SPRAY[i % 3] + 0.6, lv - 2 * i, { in: i ? 0.12 : 0, out: 0.16 }));
const prrt = (at: number, lv = -19): Bit => f("1031", at, 0.35, 1.15, lv);
const steps = (at: number, to: number, lv = -24): Bit[] => Array.from({ length: Math.max(1, Math.floor((to - at) / 1.5)) }, (_, i) => f("0208", at + 1.5 * i, 2.3, 3.6, lv, { out: 0.2 }));
export const sfx: Bit[] = [
  cluck(CUTS.tanong + 0.6, -21), f("0596", CUTS.hila + 0.2, 23.5, 24.1, -22), pop(AT.bunot, -12), ...air(AT.bunot + 0.03, 1.9), prrt(AT.bunot + 0.25), crow(AT.bunot + 0.5, -20), swish(AT.bunot + 0.9), swish(AT.bunot + 1.35, -21), thud(AT.bagsak, 3, 0.7), cluck(AT.bagsak + 0.2, -19),
  klik(AT.sundot, -15), pop(AT.tanggal, -14), f("1242", AT.tanggal + 0.05, 0.45, 2.0, -18, { in: 0.03, out: 0.3 }), cluck(AT.tanggal + 0.15, -19),
  pop(AT.ping1, -18), pop(AT.ping2, -16), klik(AT.tusok, -14), pop(AT.hugot, -12), ...air(AT.hugot + 0.02, 0.9, -18), prrt(AT.hugot + 0.15, -20),
  klik(AT.katok, -17), klik(AT.katok + 0.35, -17), thud(AT.huwag, 3, 0.55), f("0275", AT.bell, 0.05, 0.9, -18, { out: 0.2 }), f("0275", AT.bell + 0.45, 0.05, 0.9, -19, { out: 0.2 }), cluck(CUTS.pagong + 0.7, -21),
  f("2039", AT.putok, 0, 0.6, -13, { out: 0.15 }), ...air(AT.putok + 0.08, 1.0, -19), ...steps(CUTS.tulak + 0.05, CUTS.butas), f("1017", AT.pito, 0.08, 0.3, -21), f("1017", AT.pito + 0.35, 0.08, 0.3, -21),
  f("1529", AT.splash, 0.05, 1.2, -17, { out: 0.3 }), f("0183", AT.bula, 0.0, 1.6, -21, { out: 0.3 }), cluck(AT.bulong + 0.5, -22),
  klik(AT.tusokLabas, -15), f("1588", AT.tatak, 0, 0.3, -14), cluck(CUTS.diet + 0.35, -21), f("1189", AT.bigay, 0.45, 0.8, -17), f("1430", AT.bigay + 0.2, 2.6, 3.9, -21, { out: 0.2 }),
  pop(AT.una), pop(AT.dalawa, -17), f("0170", AT.hilik, 0.3, 2.0, -20, { in: 0.05, out: 0.3 }),
  f("0629", AT.laglag - 0.08, 0.25, 0.7, -19), pop(AT.straw, -14), thud(AT.ekis, 3, 0.6), swish(AT.langit + 0.1), pop(AT.sino, -16),
  klik(AT.tama, -17), klik(AT.salo, -14), swish(AT.palo - 0.22, -19), f("0597", AT.palo - 0.01, 0.18, 0.55, -13), f("0597", AT.palo + 0.34, 1.18, 1.55, -14),
  f("2371", CUTS.teka + 0.1, 5.7, 6.1, -20), swish(AT.metro, -20), f("1588", AT.sulat, 0, 0.3, -14), cluck(AT.sulat + 0.6, -19), klik(AT.hulog + 0.22, -14), f("2371", AT.gulong - 0.3, 5.7, 6.0, -24),
];
/** One track no recent film used; the pieces run on from each other. */
export const TRACK = "ManagingMischief";
export const music: Bit[] = band(TRACK, [[0.02, AT.bunot - 0.02], [CUTS.kasi, AT.hugot - 0.02], [CUTS.tubeless, AT.putok - 0.02], [CUTS.butas, CUTS.teka + 0.05], [AT.sulat, SECONDS - 0.7]], -13); // this track is mostly soft with a few loud hits, so it needs more than the usual -22
