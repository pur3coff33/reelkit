// What each sound is and where it falls (picture times come from cues.ts). Recordings only. The band stops dead at the brakes and comes back in the bath.
import { band, type Bit, cluck, crow, f, idle, klik, pop, skid, swish, thud } from "../../lib/foley";
import { AT, BILIS2, CUTS, HINTO, SECONDS } from "./cues"; import { W } from "./timing.gen";

export const sfx: Bit[] = [
  f("0155", 0, 3, 3 + CUTS.preno, -27, { in: 0.2, out: 0.1 }), idle(0, CUTS.preno, -27), f("0170", W.hook[2] + 0.1, 8.6, 9.6, -21), f("0508", W.kape[1] + 0.45, 6.2, 7.1, -17), f("0508", 0.95, 6.2, 6.9, -23),
  f("1020", CUTS.preno, 1, 2.0, -28, { in: 0.1, out: 0.1 }), skid(AT.preno, -13), f("2371", AT.preno + 0.35, 4, 5.3, -15, { out: 0.3 }), swish(AT.daan - 0.1, -11), f("0573", AT.daan - 0.12, 0.1, 0.7, -18),
  f("2371", CUTS.lampas, 5.4, 6.5, -17, { in: 0.05, out: 0.2 }), swish(AT.kwek - 0.1, -13), f("0145", AT.kwek - 0.15, 1.9, 2.4, -22), f("2371", CUTS.lampas + 1.1, 4, 5.2, -19, { in: 0.1, out: 0.3 }), swish(AT.court - 0.15, -16), crow(AT.court + 0.1, -21), f("0596", HINTO - 0.5, 23.5, 24.1, -20), thud(HINTO, -2, 0.5), swish(AT.tasa - 0.3, -20), f("0667", AT.tasa, 0.05, 0.7, -19), cluck(AT.tasa + 0.4, -21),
  f("1242", AT.buhos, 0.4, 1.0, -16), f("1519", AT.buhos + 0.1, 0.05, 0.9, -18), crow(AT.buhos + 0.12, -14), pop(AT.buhos + 0.1, -20), ...Array.from({ length: 9 }, (_, i) => klik(AT.sampu - 0.75 + i * 0.094, -22)), f("1242", AT.sampu - 0.7, 0.4, 2.0, -21, { out: 0.3 }), pop(AT.sampu, -17), f("1242", AT.sampu + 0.6, 0.4, 2.0, -26, { in: 0.3, out: 0.4 }), cluck(W.tabo[4] + 0.2, -22),
  ...[0, 1, 2, 3].map((i) => klik(W.sagot[1] - 0.15 + i * 0.13, -25)), f("0170", AT.antok, 4.4, 5.8, -19), pop(AT.antok + 0.55, -22), f("0275", AT.disc - 0.1, 0.05, 0.5, -19), thud(AT.disc + 0.2, -1, 0.6), ...[0, 1, 2].map((i) => f("0360", AT.iling + i * 0.27, 0.15, 0.4, -19)),
  f("2402", AT.isa, 0.2, 1.4, -26), f("2371", AT.isa + 1.5 / BILIS2, 4, 4.7, -24, { out: 0.2 }), pop(W.layo[1] + 0.05, -17), cluck(AT.tawid, -27), f("2402", AT.dalawa, 0.2, 1.4, -23), f("0321", AT.dalawa + 0.52, 0.1, 0.5, -15), f("2371", AT.dalawa + 1.5 / BILIS2, 4, 5.3, -19, { out: 0.3 }), thud(W.layo[3] + 0.08, 1, 0.7),
  f("0155", CUTS.gawin, 3, 3 + CUTS.metro - CUTS.gawin, -29, { in: 0.1, out: 0.1 }), idle(CUTS.gawin, CUTS.metro, -26), swish(W.gawin[0] + 0.65, -20), klik(AT.tuka, -15), f("0360", AT.tuka + 0.1, 0.15, 0.7, -21),
  f("0145", CUTS.dulo, 1.9, 3.2, -28, { in: 0.2, out: 0.3 }), f("0145", CUTS.dulo + 1.2, 1.9, 3.2, -29, { in: 0.2, out: 0.3 }), f("1430", W.follow[2] - 0.1, 25.1, 25.6, -20), crow(AT.itlog + 0.02, -14), f("0145", AT.itlog + 1.0, 1.9, 3.2, -30, { in: 0.2, out: 0.4 }), cluck(SECONDS - 1.0, -23),
];
export const music: Bit[] = band("CoolRide", [[0.02, AT.preno], [AT.sampu, AT.disc], [CUTS.layo, AT.itlog]]);
