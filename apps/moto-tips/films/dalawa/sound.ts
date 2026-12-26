// The sound under "Naabutan mo pa ba ang motor na umuusok at amoy 2T?": the bee-swarm engine, a thump per suspect, and nothing at all where the song goes.
import { band, type Bit, cluck, crow, f, GAS, idle, klik, pop, swish, thud } from "../../lib/foley";
import { AT, CUTS, IKOT, IKOT2, SECONDS } from "./cues";
import { W } from "./timing.gen";

/** A small two-stroke: an ordinary engine played one and a half times as fast. */
const RING = "asetrate=66150,aresample=48000,", rev = (at: number, l: number, lv: number, from = 1.4) => f(`${GAS}0603.mp3`, at, from, from + l * 1.5, lv, { in: 0.04, out: 0.25, fx: RING }), ugong = (at: number, to: number, lv: number) => f(`${GAS}0281.mp3`, at, 1, 1 + (to - at) * 1.5, lv, { in: 0.15, out: 0.3, fx: RING });
/** A bang each time an engine fires: every `n` turns, `v` turns a second. */
const putok = (at: number, to: number, v: number, n: number, lv: number): Bit[] => { const o: Bit[] = []; for (let k = 0; at + (k * n) / v < to; k++) o.push(thud(at + (k * n) / v, lv, 1.3)); return o; };
export const sfx: Bit[] = [
  rev(0.02, 1.1, -17), ugong(0.9, CUTS.krimen, -25), cluck(W.hook[2] + 0.1, -21),
  pop(AT.liit, -21), rev(AT.ingay, 0.7, -16), rev(AT.bilis, 1.0, -15, 1.7), swish(AT.bilis + 0.05, -18),
  f("1020", CUTS.wala + 0.1, 1, 1 + CUTS.suspek - CUTS.wala - 0.1, -27, { in: 0.3, out: 0.3 }), pop(AT.tanda, -20), pop(AT.tanda + 0.16, -20), f("0208", CUTS.sino + 0.1, 2.3, 3.4, -28, { in: 0.1, out: 0.2 }), f("0596", AT.lente, 23.5, 24.1, -20, { in: 0.02, out: 0.1 }),
  ...[AT.s1, AT.s2, AT.s3].map((at) => thud(at, 1, 0.9)), f("0307", AT.litrato, 0, 0.4, -15, { out: 0.15 }),
  ugong(CUTS.noon, CUTS.lakas, -30), rev(AT.hila, 1.1, -15, 1.6), crow(AT.hila + 0.3, -22),
  ...putok(AT.ikot + 2 / IKOT, CUTS.siya, IKOT, 2, -2), ...putok(AT.ikot2 + 1 / IKOT2, CUTS.usok - 0.1, IKOT2, 1, -2),
  klik(CUTS.usok + 0.1, -18), f("1242", AT.buhos + 0.2, 0.4, 1.9, -22, { in: 0.1, out: 0.3 }), f("0573", AT.sindi, 0.1, 0.7, -15, { out: 0.2 }), ugong(CUTS.ulap, CUTS.alibi, -24),
  f("3523", AT.utak, 0.4, 1.8, -18, { in: 0.1, out: 0.5 }), klik(CUTS.gas + 0.05, -18), pop(W.gas[2] + 0.35, -21), pop(W.gas[3] + 0.15, -21),
  f("0208", CUTS.jeep + 0.3, 2.3, 3.6, -26, { in: 0.1, out: 0.2 }), f("0208", CUTS.jeep + 1.7, 2.3, 3.6, -26, { in: 0.1, out: 0.2 }), swish(AT.talon, -15), cluck(AT.talon + 0.5, -20),
  thud(AT.libro, 3, 0.9), f("3205", AT.higpit1, 0.9, 1.5, -18, { out: 0.15 }), f("3205", AT.higpit2, 0.9, 1.8, -16, { out: 0.2 }), f("0149", AT.higpit2 + 0.1, 2, 3.2, -25, { out: 0.3 }),
  thud(W.bilang[0] + 0.35, -1, 1.1), ...Array.from({ length: 9 }, (_, i) => klik(AT.ilaw + 0.1 + i * 0.22, -24)),
  ugong(AT.bunyag, AT.rehas, -24), swish(AT.bunyag, -19), f("0150", AT.tagas, 0.5, 2.2, -29, { in: 0.2, out: 0.4 }), f("0667", AT.rehas + 0.2, 0.05, 0.7, -14, { out: 0.2 }), f("2844", AT.martilyo, 0.05, 0.8, -13, { out: 0.2 }),
  f("1020", CUTS.paalam, 3, 3 + AT.ubo - CUTS.paalam, -30, { in: 0.3, out: 0.05 }), f("0884", AT.ubo, 0.5, 1.5, -17, { out: 0.2 }), rev(AT.andar - 0.05, 1.5, -14), crow(AT.andar + 0.3, -20),
  ugong(CUTS.dulo, SECONDS - 0.05, -25), rev(AT.tapos, 1.4, -19, 1.8),
];
// The band stops for the scene of the crime, for the old song (17.9-22.5 s), and from the unmasking until the bike starts again.
export const music: Bit[] = band("GroovyBaby", [[0.02, CUTS.wala], [CUTS.suspek, W.noon[2] + 1.0], [CUTS.lakas, AT.bunyag], [AT.andar, SECONDS]]);
