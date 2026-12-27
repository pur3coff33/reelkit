// Music: this film's own score (score.ts). Effects: real recordings, only for what the picture shows.
import { klik as click, pop } from "../../../moto-tips/lib/foley";
import { type Bit, f, GAS, thud } from "../../../moto-tips/lib/sound";
import { AT, CUTS, SECONDS } from "./cues";
import { W } from "./timing.gen";
const len = (a: keyof typeof CUTS, b: keyof typeof CUTS) => CUTS[b] - CUTS[a], swish = (at: number, lv = -23) => f("1797", at, 0.1, 0.5, lv), tick = (at: number, lv = -21) => f("0164", at, 0.12, 0.34, lv - 12, { out: 0.06 }), klik = (at: number, lv = -21) => click(at, lv - 9);
const motor = (at: number, d: number, from: number, lv: number, o: Partial<Bit> = {}) => f(`${GAS}0281.mp3`, at, from, from + d, lv, { in: 0.08, out: 0.2, ...o }), inside = (a: keyof typeof CUTS, b: keyof typeof CUTS, lv = -30) => motor(CUTS[a], len(a, b), 2, lv, { fx: "lowpass=f=1100," });
const run = (a: number, b: number, n: number, lv = -21) => Array.from({ length: n }, (_, i) => tick(a + ((b - a) * i) / n, lv)), no = (at: number) => [swish(at - 0.05, -20), thud(at + 0.02, -10)];
export const sfx: Bit[] = [
  ...run(CUTS.flick, CUTS.stick, 6, -20), ...run(CUTS.stick, CUTS.letra, 5, -20), ...AT.pop.map((a) => thud(a, -9)), swish(CUTS.tropa - 0.1), swish(AT.arrow - 0.05, -21),
  swish(CUTS.y04 - 0.1), tick(CUTS.carb3 + 0.05, -20), ...Array.from({ length: 6 }, (_, i) => tick(CUTS.six + 0.08 + i * 0.1, i === 5 ? -17 : -21)), swish(AT.rule, -25), swish(CUTS.fxr - 0.1), tick(AT.rule + 0.6, -22),
  ...no(AT.xC), tick(CUTS.bukas + 0.3, -22), swish(CUTS.y09 - 0.1), klik(W.h[0] + 0.94, -19), ...no(AT.xH), motor(AT.open, CUTS.ulo - AT.open, 2, -27, { fx: "lowpass=f=1100," }), inside("bahay", "y16"),
  swish(CUTS.y16 - 0.1), motor(CUTS.dami, len("dami", "tac"), 4, -26), motor(CUTS.tac, len("tac", "omali"), 7, -21), ...no(AT.xO), inside("over", "y17"),
  swish(CUTS.y17 - 0.1), f("0043", AT.spray, 0.1, 0.55, -23, { in: 0.02, out: 0.08 }), tick(CUTS.rad + 0.04), tick(AT.wide, -18), motor(CUTS.hp, len("hp", "sabay"), 7, -21), swish(CUTS.sabay - 0.08), swish(W.carb[1] - 0.12), ...run(AT.ilan, AT.ilan + 0.9, 9, -24),
  swish(CUTS.gsx - 0.1), ...AT.mix.map((a) => tick(a, -20)), swish(CUTS.y25 - 0.1), tick(CUTS.clutch + 0.05), swish(CUTS.pro - 0.08), tick(CUTS.abs + 0.04), klik(CUTS.susi + 0.25, -19), f("0321", W.y26[1] - 0.1, 0.1, 0.5, -31),
  thud(W.kulang[1] - 0.04, -8), inside("rj", "dalawa", -31), swish(CUTS.dalawa - 0.08), tick(CUTS.dcam + 0.1, -18), tick(CUTS.dcam + 0.35, -18), swish(CUTS.apat - 0.08, -24), inside("pasok", "hingal"), swish(CUTS.pasok + 0.1, -25), swish(CUTS.labas + 0.1, -25),
  motor(CUTS.hingal, len("hingal", "rev"), 6, -21), motor(CUTS.rev, len("rev", "bilis"), 8, -18), motor(CUTS.bilis, len("bilis", "buo") - 0.35, 8.2, -27, { fx: "lowpass=f=1800,", out: 0.1 }), ...run(AT.count, AT.count + 0.7, 8, -23),
  ...AT.word.map((a) => thud(a, -7)), swish(CUTS.gilid - 0.08), ...AT.flip.map((a) => pop(a + 0.12, -20)), pop(CUTS.pinsan + 0.3, -20), swish(CUTS.tcarb - 0.1), tick(CUTS.tfi + 0.03), pop(CUTS.hiram + 0.06, -19), ...run(CUTS.balik, CUTS.balik + 0.6, 6, -20),
];
export const music: Bit[] = [f("apps/moto-mini-documentaries/out/raider/score.wav", 0, 0, SECONDS, -11, { out: 0.3 })];
