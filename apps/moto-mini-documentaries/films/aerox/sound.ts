// Music: this film's own score (score.ts). Effects: real recordings, only for what the picture shows.
import { klik as click, pop, skid } from "../../../moto-tips/lib/foley";
import { type Bit, f, GAS, thud } from "../../../moto-tips/lib/sound";
import { AT, CUTS, SECONDS } from "./cues";
import { W } from "./timing.gen";
const len = (a: keyof typeof CUTS, b: keyof typeof CUTS) => CUTS[b] - CUTS[a], swish = (at: number, lv = -23) => f("1797", at, 0.1, 0.5, lv), tick = (at: number, lv = -21) => f("0164", at, 0.12, 0.34, lv - 12, { out: 0.06 }), klik = (at: number, lv = -21) => click(at, lv - 9); // short clicks peak far above their level
const motor = (at: number, d: number, from: number, lv: number, o: Partial<Bit> = {}) => f(`${GAS}0281.mp3`, at, from, from + d, lv, { in: 0.08, out: 0.2, ...o }), inside = (at: number, d: number, lv = -28, from = 2) => motor(at, d, from, lv, { fx: "lowpass=f=1100," });
export const sfx: Bit[] = [
  ...AT.press0.map((a) => klik(a, -15)), pop(AT.lever, -19), klik(AT.lever + 0.55, -23), tick(AT.x, -20), ...[0, 1, 2, 3, 4, 5].map((i) => tick(AT.off + i * 0.12, -21)), inside(CUTS.ano, len("ano", "flick")), ...AT.flips.map((a) => tick(a, -20)),
  swish(CUTS.y97 - 0.1), motor(CUTS.gp, AT.stuck - CUTS.gp, 6, -24), thud(AT.stuck, -9), swish(AT.front - 0.05), klik(AT.front + 0.12, -21), swish(AT.rear - 0.05), klik(AT.rear + 0.12, -21), ...Array.from({ length: 10 }, (_, i) => tick(AT.count + 0.1 * i, -25)),
  swish(CUTS.m17 - 0.1), motor(CUTS.gulong, len("gulong", "mio"), 4, -24), motor(CUTS.takbo - 0.35, len("takbo", "loob") + 0.35, 7, -20), inside(CUTS.loob, len("loob", "fly")), f("1289", CUTS.fly, 5, 5 + CUTS.hagdan - CUTS.fly, -30, { in: 0.1, out: 0.12 }),
  ...AT.hops.map((a) => pop(a + 0.27, -22)), swish(CUTS.rampa + 0.1, -25), swish(CUTS.s18 - 0.1), motor(CUTS.s18, len("s18", "abs"), 6, -23), klik(CUTS.key + 0.35, -18), inside(CUTS.stop, 1.1, -24), klik(CUTS.stop + 1.1, -19), thud(AT.sold, -6), pop(AT.tank, -20), pop(CUTS.fon + 0.12, -21),
  klik(CUTS.drum + 0.35, -22), klik(CUTS.drum + 0.9, -24), klik(CUTS.lolod2 + 0.62, -20), motor(CUTS.aerial, len("aerial", "pista"), 7, -23), inside(CUTS.pistc, len("pistc", "bago") - 0.35, -26), swish(CUTS.bago - 0.14, -19), thud(CUTS.bago, -5), klik(CUTS.d25 + 0.87, -20), pop(AT.fall, -20), thud(AT.fall + 0.95, -7), swish(CUTS.gaya - 0.05),
  skid(CUTS.tcs + 0.1, -22), klik(CUTS.tcs + 0.5, -19), klik(AT.press1, -14), klik(AT.press1b, -15), motor(CUTS.y26, len("y26", "purple"), 6, -22), inside(CUTS.balik, len("balik", "ysp")), ...[0, 1, 2, 3].map((i) => tick(AT.bolaOff + 0.55 + i * 0.09, -20)), swish(AT.slide - 0.08, -22), klik(AT.slide + 0.3, -18),
  klik(AT.press, -14), inside(AT.open, CUTS.hatak - AT.open, -23, 6), motor(CUTS.hatak, len("hatak", "wgear"), 7, -18), ...AT.steps.map((a) => thud(a, -9)), ...AT.down.flatMap((a) => [klik(a, -16), pop(a + 0.24, -22)]),
  swish(AT.toss, -20), thud(AT.toss + 0.56, -4), tick(AT.toss + 0.58, -15), swish(AT.tag, -22), thud(AT.tag + 0.6, -9), swish(AT.rise, -21), pop(AT.rise + 0.4, -19), swish(CUTS.ikaw - 0.05), pop(W.ikaw[1], -20), klik(AT.press2, -14),
];
export const music: Bit[] = [f("apps/moto-mini-documentaries/out/aerox/score.wav", 0, 0, SECONDS, -11, { out: 0.3 })];
