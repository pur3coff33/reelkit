// What each sound is and where it falls (picture times come from cues.ts). Recordings only. The band stops on the knockdown and comes back for round two.
import { band, type Bit, cluck, crow, f, GAS, idle, klik, pop, skid, swish, thud } from "../../lib/foley";
import { AT, CUTS, SECONDS } from "./cues"; import { W } from "./timing.gen";

const kampana = (t: number, lv = -13): Bit => f("1484", t, 0.05, 1.5, lv);
export const sfx: Bit[] = [
  idle(0, CUTS.sulok, -27), ...AT.suntok.flatMap((t) => [swish(t, -18), thud(t + 0.1, -4, 1.2)]), thud(AT.pula, 0, 0.9), f(`${GAS}0603.mp3`, AT.pula + 0.3, 1.4, 2.2, -19, { in: 0.05, out: 0.15 }), thud(AT.asul, 0, 1.1), f("2143", AT.asul + 0.35, 0.02, 0.45, -22), kampana(AT.kampana), kampana(CUTS.isa + 0.05, -17), thud(AT.layo, -3, 1.1),
  ...Array.from({ length: 11 }, (_, i) => klik(AT.barya + i * ((W.gastos[2] - 0.35 - AT.barya) / 11), -18)), ...Array.from({ length: 6 }, (_, i) => klik(AT.barya2 + i * ((W.gastos[3] + 1.1 - AT.barya2) / 6), -18)), pop(W.gastos[1] + 0.25, -20), pop(W.gastos[3] + 0.15, -20),
  swish(AT.bagsak - 0.3, -16), f("0103", AT.bagsak, 1.94, 2.8, -10), f("0193", AT.bagsak + 0.05, 12.2, 13.6, -15), ...[0, 1, 2].map((i) => thud(AT.bilang + i * 0.45, -4, 1.4)), cluck(AT.bilang + 0.1, -18), kampana(CUTS.pahinga - 0.3, -16),
  f("1242", AT.gas, 0.4, 1.5, -20), f("0208", CUTS.hanap, 2.3, 3.4, -25), f("0597", AT.hatak, 0.18, 0.6, -15), cluck(AT.hatak + 0.25, -18), kampana(CUTS.dalawa + 0.05), thud(AT.edsa, 0, 0.9), f("2721", AT.edsa + 0.35, 0, 0.7, -26),
  f("1017", AT.hinto - 0.35, 0.1, 0.75, -17), skid(AT.hinto - 0.3, -20), f(`${GAS}0603.mp3`, AT.daan - 0.1, 1.4, 2.6, -14, { in: 0.1, out: 0.3 }), f("0164", AT.tiket, 0.1, 0.6, -18), f("1417", AT.tiket + 0.1, 0, 0.2, -18), f("1417", AT.tiket + 0.4, 0, 0.2, -18), f("0193", AT.tiket + 0.9, 12.2, 13.0, -20), kampana(CUTS.tatlo + 0.05), f("0170", CUTS.tatlo + 0.5, 4.4, 5.6, -21),
  f(`${GAS}0603.mp3`, AT.takbo, 1.4, 2.9, -21, { in: 0.1, out: 0.3 }), pop(W.karga[1] + 0.35, -19), f("1102", AT.ubos, 0, 1.0, -21), pop(AT.ubos + 0.05, -20), f("0629", AT.hugot, 0.25, 0.8, -20), thud(AT.hugot + 0.45, -4, 1.1), thud(AT.palit, 0, 1.0), f("1682", AT.palit + 0.15, 0, 0.55, -21), swish(AT.presyo - 0.2, -20), thud(AT.presyo, -4, 1.3), cluck(AT.himatay - 0.05, -17), thud(AT.himatay + 0.3, 0, 1.1),
  ...AT.taas.map((t) => swish(t, -20)), cluck(AT.kibit, -18), f("0078", CUTS.maikli, 0.5, 2.3, -30), klik(AT.saksak, -14), f("2143", AT.saksak + 0.03, 0.02, 0.45, -18), f("1682", AT.ilaw, 0, 0.55, -20), f(`${GAS}0603.mp3`, CUTS.click, 1.4, 2.8, -20, { in: 0.1, out: 0.3 }), swish(AT.taasClick, -20), idle(CUTS.kanto, CUTS.baguio, -23), f(`${GAS}0603.mp3`, CUTS.baguio, 1.5, 2.9, -15, { in: 0.05, out: 0.1 }), f("0884", AT.tirik - 0.05, 0.5, 1.5, -15), f("3211", AT.tirik + 0.3, 1.0, 1.9, -21),
  f("0597", AT.dikit, 0.18, 0.6, -15), thud(AT.sali, 0, 1.0), cluck(AT.sali + 0.1, -16), kampana(AT.sali + 0.35, -17), swish(AT.sali + 0.75, -22), swish(AT.sali + 1.2, -22), crow(SECONDS - 1.3, -25),
];
export const music: Bit[] = band("ILikePeanuts", [[0.02, AT.bagsak - 0.02], [CUTS.dalawa, AT.tirik], [AT.sali, SECONDS - 0.4]]);
