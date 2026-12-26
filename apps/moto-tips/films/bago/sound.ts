// What each sound is and where it falls (picture times come from cues.ts). Recordings only. The band stops for the fried egg, and once more when the plastic turns out to have plastic under it.
import { band, type Bit, cluck, crash, crow, f, GAS, idle, klik, pop, skid, swish, thud } from "../../lib/foley";
import { AT, CUTS, SECONDS } from "./cues"; import { W } from "./timing.gen";

export const sfx: Bit[] = [
  idle(0.05, AT.birit, -24), f(`${GAS}0603.mp3`, AT.birit - 0.05, 1.5, 2.9, -14, { in: 0.05, out: 0.15 }), f("0270", W.plastik[0] + 0.2, 0.05, 0.6, -24), f("0596", AT.dulas, 23.5, 24.1, -20), f("0270", AT.dulas + 0.5, 0.05, 0.6, -23), thud(AT.dulas + 1.25, 0, 0.8), cluck(AT.dulas + 1.3, -17),
  idle(CUTS.dahan, CUTS.mental, -27), f("1020", AT.gabi, 1, 2.2, -26, { in: 0.1, out: 0.2 }), pop(W.pagong[1] - 0.2, -21), swish(AT.lampas, -23), f("2721", AT.lampas + 0.35, 0, 0.5, -24), f("1926", AT.shades + 0.2, 0, 0.9, -19), klik(AT.shades + 0.2, -14),
  f(`${GAS}0603.mp3`, AT.sagad - 0.05, 1.4, 3.0, -13, { in: 0.05, out: 0.1 }), f(`${GAS}0603.mp3`, AT.sagad + 1.4, 1.6, 2.6, -13, { in: 0.05, out: 0.08 }), f("0573", AT.sagad + 0.2, 0.1, 0.7, -19), f("0144", AT.luto - 0.1, 5.5, 6.8, -14), f("0667", AT.luto, 0.05, 0.5, -18), cluck(AT.luto + 0.45, -20),
  ...AT.takbo.map((t) => f(`${GAS}0603.mp3`, t, 1.6, 2.15, -21, { in: 0.05, out: 0.1 })), ...AT.hinto.map((t) => skid(t, -25)), ...AT.taho.flatMap((t) => [pop(t, -16), f("0508", t + 0.15, 6.2, 6.6, -22)]),
  thud(W.sapatos[1] - 0.1, 0, 0.9), f("2284", W.sapatos[1] + 0.05, 0, 0.9, -23), f("1484", AT.simboryo, 0.05, 0.6, -20), ...Array.from({ length: 6 }, (_, i) => thud(CUTS.itakbo + 0.1 + i * 0.25, -6, 1.2)), crash(AT.dapa, -20), ...[0.2, 0.8, 1.4].map((x) => thud(CUTS.lakad + x, -5, 1.1)),
  ...[0, 0.57, 1.14, 1.71, 2.28].map((x, i) => f("0208", W.loob[2] + 0.1 + x, 2.3, 2.8, -20 - 2 * i)), f("1682", AT.kilala + 0.9, 0, 0.55, -22), idle(CUTS.sagot, CUTS.odo, -24), f("1021", AT.tuka, 0.045, 0.17, -12), cluck(AT.tuka + 0.05, -18), f("0275", W.sagot[4], 0.05, 1.1, -22), f("0275", CUTS.libo, 0.05, 1.1, -22), f("1926", AT.libo, 0, 0.9, -16),
  klik(AT.alis - 0.05, -16), f("1242", AT.alis + 0.2, 0.4, 2.0, -20), f("2284", AT.kinang + 0.3, 0, 0.9, -22), f("0629", AT.balat, 0.25, 0.8, -13), f("0629", AT.balat + 0.55, 3.12, 3.85, -12), f("1102", AT.isapa + 0.1, 0, 1.2, -16), thud(AT.himatay + 0.35, 0, 0.8), cluck(AT.himatay, -19), crow(SECONDS - 1.2, -30),
];
export const music: Bit[] = band("TubaWaddle", [[0.02, AT.sagad + 0.1], [CUTS.taho, AT.balat], [AT.himatay + 0.5, SECONDS - 0.5]]);
