// What each sound is and where it falls (picture times come from cues.ts). Recordings only. The band stops when the bowl lands, and holds its breath for the second hump.
import { band, type Bit, cluck, crow, f, idle, klik, pop, swish, thud } from "../../lib/foley";
import { AT, CUTS, DAAN, HUMPS, SECONDS } from "./cues"; import { W } from "./timing.gen";

const bump = (T: number, lv = 0): Bit[] => [thud(T - 0.14, lv, 0.7), thud(T + 0.14, lv - 2, 0.65)];
export const sfx: Bit[] = [
  idle(0, CUTS.lugaw, -25), ...HUMPS.slice(0, 3).flatMap((T) => bump(T, 3)), cluck(HUMPS[0] + 0.15, -18), cluck(HUMPS[2] + 0.15, -17),
  swish(AT.mangkok - 0.3, -21), thud(AT.mangkok, 0, 0.8), f("2842", AT.mangkok, 0.12, 0.5, -20), f("0149", W.lugaw[1], 2, 3.45, -30), swish(AT.takip, -17), f("0667", AT.takip + 0.8, 0.05, 0.7, -24),
  idle(CUTS.upo, AT.saklob + 0.4, -25), ...bump(AT.una, 4), swish(AT.una, -18), f("1521", AT.saklob, 0.05, 1.0, -15), thud(AT.saklob, 1, 0.7), cluck(AT.saklob + 0.75, -20),
  f("0149", CUTS.caldo, 2, 4.25, -31), swish(AT.caldo - 0.12, -20), f("1926", AT.caldo, 0, 0.9, -19), cluck(AT.caldo + 0.7, -20),
  pop(W.mali[1], -18), swish(AT.tayo, -21), f("1685", AT.mali, 0, 0.5, -20), thud(AT.mali, 1, 0.8), idle(CUTS.sagot, CUTS.wala, -26), ...DAAN.slice(0, 5).flatMap((T) => bump(T, -1)), klik(AT.muelle, -16), f("2284", W.sagot[3], 0, 0.9, -22),
  swish(W.ulit[1], -22), ...bump(AT.ulit, 3), cluck(AT.ulit + 0.75, -22), f("0149", CUTS.wala, 2, 3.35, -32), f("2842", AT.tuka, 0.12, 0.5, -18), f("1926", W.wala[0] + 0.1, 0, 0.9, -21),
  idle(CUTS.scooter, CUTS.dulo, -26), swish(AT.angat, -22), thud(CUTS.dulo - 0.65, -3, 0.7), idle(CUTS.dulo, SECONDS - 0.3, -28), cluck(AT.alis - 0.3, -17), thud(AT.alis + 0.45, 0, 0.7), f("0208", AT.alis + 0.5, 2.3, 3.6, -25), crow(SECONDS - 1.5, -26),
];
export const music: Bit[] = band("HappyUkulele", [[0.02, AT.saklob], [CUTS.mali, W.ulit[2] - 0.1], [CUTS.wala, SECONDS - 0.7]]);
