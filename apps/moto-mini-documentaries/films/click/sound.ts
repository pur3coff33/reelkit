// Music: this film's own score (score.ts), which also plays the app's "ting". Effects: real recordings already in the kit, only for what the picture shows.
import { klik as click, pop, skid } from "../../../moto-tips/lib/foley";
import { type Bit, f, GAS, thud } from "../../../moto-tips/lib/sound";
import { AT, CUTS, SECONDS } from "./cues";
import { W } from "./timing.gen";
const len = (a: keyof typeof CUTS, b: keyof typeof CUTS) => CUTS[b] - CUTS[a], swish = (at: number, lv = -24) => f("1797", at, 0.1, 0.5, lv), tick = (at: number, lv = -21) => f("0164", at, 0.12, 0.34, lv - 12, { out: 0.06 }), klik = (at: number, lv = -21) => click(at, lv - 9); // short clicks peak far above their level
const motor = (at: number, d: number, from: number, lv: number, o: Partial<Bit> = {}) => f(`${GAS}0281.mp3`, at, from, from + d, lv - 2, { in: 0.08, out: 0.2, ...o }), count = (a: number, b: number, lv = -20) => [0, 1, 2].map((i) => tick(a + ((b - a) * i) / 3, lv));
export const sfx: Bit[] = [
  thud(AT.drop, -9), pop(AT.drop + 0.6, -22), motor(CUTS.click + 0.2, len("click", "mapa") - 0.2, 5, -23), ...[0, 1, 2, 3, 4, 5].map((i) => pop(CUTS.mapa + 0.05 + i * 0.26, -26)), thud(AT.box, -9), motor(CUTS.paano, len("paano", "y15"), 6, -22),
  swish(CUTS.y15 - 0.1), tick(CUTS.cool + 0.05, -20), f("0043", AT.spray, 0.1, 0.55, -24, { in: 0.02, out: 0.08 }), f("0043", AT.spray + 0.7, 0.1, 0.4, -26, { in: 0.02, out: 0.08 }),
  motor(CUTS.bagay, len("bagay", "tulog"), 4, -24), motor(CUTS.tulog, AT.off - CUTS.tulog, 2, -23, { out: 0.12 }), ...count(AT.count, AT.off), klik(AT.off, -18), klik(AT.twist, -19), motor(AT.twist + 0.08, CUTS.tatlo - AT.twist, 5, -20, { in: 0.03 }),
  thud(AT.hel, -9), pop(AT.hel + 0.17, -21), thud(AT.piz, -8), pop(AT.piz + 0.17, -21), thud(AT.snap, -7), klik(AT.snap + 0.5, -20), swish(CUTS.y18 - 0.1), tick(W.mura[1], -20), ...[0, 1, 2, 3, 4, 5].map((i) => tick(AT.minus + i * 0.1, -23)), pop(AT.minus + 0.5, -20),
  swish(CUTS.y20 - 0.1), motor(CUTS.y20, len("y20", "angkas"), 3, -30, { fx: "lowpass=f=1200," }), swish(AT.bye, -21), thud(AT.swap, -7), motor(AT.swap + 0.5, CUTS.hpi - AT.swap - 0.5, 5, -23), motor(CUTS.marami, len("marami", "hatid"), 7, -22),
  thud(W.cebu[3] + 0.15, -14), thud(W.cebu[3] + 1.1, -14), tick(CUTS.fee + 0.1, -20), swish(CUTS.y22 - 0.1), ...[0, 1, 2, 3].map((i) => tick(CUTS.valves + 0.16 + i * 0.14, -20)), klik(AT.plug, -18), f("0321", AT.plug + 0.12, 0.1, 0.5, -32),
  swish(CUTS.y26 - 0.1), klik(AT.put, -17), thud(AT.put, -9), f("3205", AT.open + 0.25, 0.1, 0.7, -26, { in: 0.05, out: 0.15 }), thud(AT.open + 0.9, -9), motor(CUTS.camb, len("camb", "street"), 6, -23), swish(CUTS.street - 0.1), swish(CUTS.n160 - 0.1),
  motor(CUTS.teka, 0.5, 2, -26), skid(CUTS.teka + 0.3, -24), f("3205", AT.lid, 0.1, 0.6, -28, { in: 0.05, out: 0.15 }), swish(AT.flip, -22), pop(AT.note, -23), ...count(AT.rest, CUTS.ting, -24),
  ...AT.tiles.map((a) => tick(a, -21)), pop(AT.poll, -20), klik(AT.tap, -17),
];
export const music: Bit[] = [f("apps/moto-mini-documentaries/out/click/score.wav", 0, 0, SECONDS, -13.2, { out: 0.2 })];
