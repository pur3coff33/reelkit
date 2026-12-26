// What each sound is and where it falls (picture times come from cues.ts). Recordings only. The band stops when she is asked if she is ready, and stays off until the candle goes out.
import { band, type Bit, cluck, f, idle, klik, pop, swish, thud } from "../../lib/foley";
import { AT, CUTS, SECONDS } from "./cues"; import { W } from "./timing.gen";

export const sfx: Bit[] = [
  idle(0, CUTS.kusina, -23), ...[0, 1, 2, 3, 4].map((i) => f("0597", W.hook[2] + 0.05 + i * 0.27, 0.18, 0.34, -25)), cluck(W.hook[2] + 0.35, -21),
  swish(AT.bagsak - 0.25, -21), thud(AT.bagsak, 2, 0.6), f("0321", AT.bagsak + 0.03, 0.1, 0.4, -19), f("2284", AT.dilat, 0, 0.9, -20), cluck(W.sharmaine[1] + 0.3, -22), pop(AT.ngalan, -16), f("2284", AT.ngalan + 0.75, 0, 0.7, -23),
  f("0275", AT.pasok - 0.2, 0.05, 0.7, -18), thud(AT.pasok + 0.35, 2, 0.7), klik(AT.andar, -13), f("0078", AT.andar + 0.05, 1, 1 + CUTS.wala - 0.45 - AT.andar, -26, { in: 0.4, out: 0.3 }), f("0208", AT.andar + 0.3, 2.3, 3.5, -30, { in: 0.3, out: 0.3 }),
  f("1031", AT.lunok, 0.35, 0.75, -23), f("0208", AT.giling + 0.1, 2.3, 3.0, -11, { out: 0.12 }), f("0785", AT.giling + 0.1, 1.4, 2.0, -17), ...[0, 1, 2, 3].map((i) => f("0321", AT.giling + 0.75 + i * 0.13, 0.1, 0.4, -28 - i)),
  f("1020", CUTS.wala - 0.2, 1, 3.0, -29, { in: 0.3, out: 0.5 }), f("0573", W.wala[0] + 0.05, 0.1, 0.5, -30), cluck(W.wala[1] + 0.4, -26),
  f("0078", CUTS.maong, 1, 1 + CUTS.sagot - CUTS.maong, -26, { in: 0.05, out: 0.1 }), f("0208", AT.maong, 2.3, 2.85, -13, { out: 0.1 }), f("0785", AT.maong + 0.15, 3.5, 3.85, -18), pop(AT.butas, -16), swish(AT.balat - 0.35, -22), f("0208", AT.balat + 0.1, 2.3, 3.6, -20, { in: 0.05, out: 0.2 }), f("0208", AT.balat + 1.3, 2.3, 3.6, -20, { in: 0.2, out: 0.2 }), pop(AT.kard, -16), f("1926", AT.kard + 0.05, 0, 0.8, -23),
  idle(CUTS.sagot, CUTS.pareho, -26), f("2284", AT.multo, 0, 0.9, -19), f("3523", AT.multo - 0.1, 0.4, 1.6, -25), cluck(AT.multo + 0.5, -21), thud(CUTS.pareho + 0.1, 0, 0.6), thud(CUTS.pareho + 0.65, 0, 0.6), pop(CUTS.pareho + 0.25, -21), pop(CUTS.pareho + 0.8, -21), swish(AT.palit, -18), klik(AT.palit + 0.4, -18),
  f("1017", W.multa[0] - 0.05, 0.1, 0.55, -24), swish(AT.tiket - 0.2, -20), f("0597", AT.tiket, 0.18, 0.5, -14), thud(AT.tiket, 0, 0.6), cluck(AT.tiket + 0.25, -21),
  ...[0, 1, 2, 3, 4, 5].map((i) => f("0597", AT.alis + 0.15 + i * 0.31, 0.18, 0.32, -27 - i)), cluck(AT.alis + 0.8, -21), klik(W.follow[3] + 0.95, -22),
];
export const music: Bit[] = band("Whatdafunk", [[0.02, CUTS.handa], [CUTS.maong, SECONDS - 0.7]]);
