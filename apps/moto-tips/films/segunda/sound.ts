// What each sound is and where it falls (picture times come from cues.ts). Recordings only; the band stops dead when the owner turns up.
import { band, type Bit, cluck, crash, f, idle, klik, pop, skid, swish, thud } from "../../lib/foley";
import { GAS } from "../../lib/foley"; import { AT, CUTS, SECONDS } from "./cues"; import { W } from "./timing.gen";

export const sfx: Bit[] = [
  f("0028", AT.kinang, 0.05, 0.9, -24, { out: 0.2 }), f("0573", W.lola[0], 0.05, 0.5, -22), pop(AT.halo), f("0028", AT.halo + 0.05, 0.05, 1.1, -22, { out: 0.2 }), cluck(AT.halo + 0.55, -21), cluck(AT.lingon, -21), f("0785", AT.ikaw, 3.5, 4.1, -18), pop(W.mangga[1]), klik(AT.hati, -14), pop(AT.hati + 0.45, -20), cluck(AT.hati + 0.55, -17),
  f("0144", AT.init, 2, 4.2, -21, { in: 0.05, out: 0.4 }), cluck(AT.init + 0.12, -16), swish(AT.paypay + 0.1, -21), swish(AT.paypay + 0.42, -21), swish(AT.paypay + 0.74, -22), idle(AT.andar, CUTS.wheelie, -20), cluck(AT.andar + 0.7, -20), pop(AT.kain + 0.4, -17), pop(AT.kain + 0.82, -17), pop(AT.kain + 1.24, -17),
  f(`${GAS}0281.mp3`, AT.dating, 6, 7.4, -13, { in: 0.03, out: 0.15 }), skid(AT.hinto - 0.45, -15), thud(AT.bagsak, 6, 0.6), crash(AT.bagsak + 0.03, -22), cluck(AT.bagsak + 0.25, -20), f("0275", AT.laglag + 0.48, 0, 0.7, -17), swish(W.papel[0] + 0.35, -22), pop(W.papel[1]), klik(AT.pareho, -14), pop(AT.pareho, -20),
  ...[0, 0.24, 0.48, 0.72, 0.96, 1.2].map((d) => klik(AT.guhit + 0.15 + d, -20)), pop(AT.sayo), f("0785", AT.multa, 3.5, 4.1, -18), cluck(AT.multa + 0.5, -21), idle(CUTS.dulo, SECONDS - 0.4, -27), f(`${GAS}0281.mp3`, AT.habol + 0.2, 6, 7.4, -20, { in: 0.1, out: 0.3 }),
];
export const music: Bit[] = band("TubaWaddle", [[0.02, W.wheelie[0] - 0.15], [CUTS.papel, SECONDS - 0.8]]);
