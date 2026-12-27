// Music: this film's own score (score.ts). Effects: real recordings, only for what the picture shows.
import { klik as click, pop, skid } from "../../../moto-tips/lib/foley";
import { type Bit, f, GAS, thud } from "../../../moto-tips/lib/sound";
import { AT, CUTS, SECONDS } from "./cues";
import { W } from "./timing.gen";
const len = (a: keyof typeof CUTS, b: keyof typeof CUTS) => CUTS[b] - CUTS[a], swish = (at: number, lv = -23) => f("1797", at, 0.1, 0.5, lv), tick = (at: number, lv = -21) => f("0164", at, 0.12, 0.34, lv - 12, { out: 0.06 }), klik = (at: number, lv = -21) => click(at, lv - 9); // short clicks peak far above their level
const motor = (at: number, d: number, from: number, lv: number, o: Partial<Bit> = {}) => f(`${GAS}0281.mp3`, at, from, from + d, lv, { in: 0.08, out: 0.2, ...o }), gears = (at: number, n: number, lv = -21) => Array.from({ length: n }, (_, i) => tick(at + 0.12 * i, i === n - 1 ? lv + 3 : lv - 1));
export const sfx: Bit[] = [
  swish(AT.band[1] - 0.05), swish(AT.band[2] - 0.05), swish(CUTS.decal - 0.12, -21), ...[0, 1, 2, 3, 4, 5, 6].map((i) => tick(CUTS.flick + 0.3 * i, -20)), motor(CUTS.dive + 0.5, 2.1, 2, -28, { fx: "lowpass=f=1100," }),
  motor(CUTS.c135, len("c135", "four"), 2, -29, { fx: "lowpass=f=1100," }), f("1289", AT.cool, 5, 5 + CUTS.four - AT.cool, -30, { in: 0.15, out: 0.1 }), ...gears(CUTS.four + 0.06, 4), tick(CUTS.carb + 0.05, -20), klik(CUTS.drum + 0.42, -23), klik(CUTS.drum + 1.46, -24),
  swish(CUTS.mx - 0.1), tick(CUTS.five + 0.42, -17), klik(CUTS.disc + 0.78, -20), swish(CUTS.rossi1 - 0.1), motor(CUTS.rossi1, len("rossi1", "mxi"), 6, -20),
  tick(CUTS.piston + 0.1), tick(AT.wide), f("0043", AT.spray, 0.1, 0.55, -23, { in: 0.02, out: 0.08 }), f("0043", AT.spray + 0.7, 0.1, 0.55, -25, { in: 0.02, out: 0.08 }),
  swish(CUTS.y19 - 0.1), f("0321", CUTS.led + 0.45, 0.1, 0.5, -33), klik(CUTS.lcd + 0.1, -23), motor(CUTS.tuck, len("tuck", "lamang") + 0.1, 7, -21),
  tick(W.paz[2] + 0.1, -17), ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => tick(AT.roll + 0.75 * (1 - Math.sqrt(1 - (i + 1) / 8.5)), -23)), thud(AT.nil, -9), thud(AT.stamp, -1), swish(CUTS.flag - 0.12, -21), motor(CUTS.champ, len("champ", "vva0"), 4, -25),
  motor(CUTS.vva0, len("vva0", "six"), 6, -21), tick(CUTS.six + 0.36, -17), f("1588", AT.swap + 0.02, 0, 0.25, -25), motor(CUTS.y24, len("y24", "abs24"), 8, -22), swish(CUTS.abs24 - 0.08, -24), f("0321", CUTS.y26b + 0.1, 0.1, 0.5, -33), motor(CUTS.y26c, len("y26c", "tcs"), 6, -22),
  skid(CUTS.tcs + 0.1, -21), skid(CUTS.tcs + 0.5, -22), klik(AT.slip, -18), ...AT.tiles.map((a) => tick(a, -20)), klik(AT.sizes, -20), swish(AT.line - 0.05, -25), swish(AT.line + 0.2, -25), ...AT.col.map((a) => tick(a, -20)), swish(AT.rule, -25), thud(CUTS.mm, -8),
  ...AT.bores.map((a) => pop(a, -21)), pop(W.joke[0] + 0.3, -19), swish(CUTS.tangkad + 0.1, -24), f("3205", AT.tummy, 0.1, 0.9, -24, { in: 0.05, out: 0.15 }), pop(AT.button, -16), tick(AT.button + 0.75, -18),
  f("0321", CUTS.tanong + 0.28, 0.1, 0.5, -33), swish(CUTS.alin - 0.05),
];
export const music: Bit[] = [f("apps/moto-mini-documentaries/out/sniper/score.wav", 0, 0, SECONDS, -11, { out: 0.3 })];
