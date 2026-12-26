// What each sound is and where it falls (picture times come from cues.ts). Recordings only; the knocks are a real bass drum, placed where each engine fires. No band during the quizzes: the drum is the music.
import { band, type Bit, cluck, crow, f, GAS, klik, pop, swish, thud } from "../../lib/foley";
import { AT, CUTS, palo, SAYAW, SECONDS, TAKBO, type Takbo } from "./cues"; import { W } from "./timing.gen";

/** The drum of one run: loud while nobody speaks, softer under the narrator. Knocks closer than 60 ms are left to the engine recording. */
const tambol = (r: Takbo, talk: number): Bit[] => { let last = -9; return palo(r).flatMap(([t, i]) => { if (t - last < 0.06) return []; last = t; const lv = t < talk ? -9 : -17; return [f("tambol", t, 0, Math.min(0.9, r.turn * 0.6), lv - (i ? 1 : 0), { out: 0.15, fx: i % 2 ? "asetrate=50500,aresample=48000," : undefined })]; }); };
export const sfx: Bit[] = [
  f(`${GAS}0603.mp3`, AT.rev, 1.4, 2.7, -14, { in: 0.05, out: 0.3 }), cluck(1.9, -21), pop(CUTS.tambol + 0.3, -18), ...Array.from({ length: 8 }, (_, i) => klik(AT.linya + 0.06 + i * 0.087, -22)),
  ...tambol(TAKBO.tambol, 0), ...tambol(TAKBO.una, CUTS.tmx), ...tambol(TAKBO.ikalawa, CUTS.r3), ...tambol(TAKBO.ikatlo, CUTS.pilay), ...tambol(TAKBO.ikaapat, CUTS.apat), ...tambol(TAKBO.huli, 999),
  ...[CUTS.isa, CUTS.dos, CUTS.kaldag, CUTS.sigaw].map((x) => f("0597", x + 0.27, 0.18, 0.6, -20)), swish(CUTS.pilay + 0.1, -22), cluck(CUTS.pilay + 0.6, -21), f(`${GAS}0603.mp3`, W.apat[3] - 0.1, 1.5, 3.0, -17, { in: 0.5, out: 0.12 }),
  f("tambol", AT.sagot, 0, 0.9, -13, { out: 0.2 }), f("0275", AT.layo, 0.05, 1.1, -24),
  f("1017", AT.pito, 0.1, 0.75, -14), f("2402", SAYAW.from, 0.3, 5.2, -27, { in: 0.2, out: 0.1 }), pop(W.kapit[0] + 0.7, -21), f("0170", AT.pikit, 4.4, 5.2, -24), swish(AT.dilat, -20), thud(AT.dilat + 0.3, -8, 0.9), cluck(AT.tuka, -20), crow(SECONDS - 1.3, -27),
];
export const music: Bit[] = [...band("Busybody", [[0.9, CUTS.una + 0.2], [CUTS.sagot, W.sabay[0] + 0.9], [CUTS.dulo + 0.4, SECONDS - 0.7]]), f("budots", SAYAW.from, 0, SAYAW.to - SAYAW.from, -14, { out: 0.03 })];
