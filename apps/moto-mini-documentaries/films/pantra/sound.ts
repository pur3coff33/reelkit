// Music: this film's own score (score.ts). Effects: real recordings, only for what the picture shows.
import { klik as click, pop } from "../../../moto-tips/lib/foley";
import { type Bit, f, GAS, inside, thud } from "../../../moto-tips/lib/sound";
import { AT, CUTS, SECONDS } from "./cues";
const len = (a: keyof typeof CUTS, b: keyof typeof CUTS) => CUTS[b] - CUTS[a], swish = (at: number, lv = -23) => f("1797", at, 0.1, 0.5, lv), tick = (at: number, lv = -21) => f("0164", at, 0.12, 0.34, lv - 12, { out: 0.06 }), klik = (at: number, lv = -21) => click(at, lv - 9); // short clicks peak far above their level
const motor = (at: number, d: number, from: number, lv: number, o: Partial<Bit> = {}) => f(`${GAS}0281.mp3`, at, from, from + d, lv, { in: 0.08, out: 0.2, ...o }), inner = (at: number, d: number, lv = -29) => motor(at, d, 2, lv, { fx: inside }), creak = (at: number, d = 1.0, lv = -25) => f("3211", at, 0.8, 0.8 + d, lv, { in: 0.08, out: 0.2 });
export const sfx: Bit[] = [
  thud(0.2, -4), klik(0.24, -22), creak(0.3, 0.9, -28), swish(CUTS.tunay - 0.1), motor(CUTS.pila, len("pila", "sidecar"), 6, -23),
  swish(AT.side - 0.3, -22), thud(AT.side, 0), klik(AT.side + 0.03, -19), creak(AT.side + 0.05, 1.0), thud(AT.driver, -4, 0.8), ...AT.five.map((a) => thud(a, -5, 0.85)), creak(AT.five[4], 0.9, -24), thud(AT.bag, -5, 0.9), creak(CUTS.lahat, 1.3, -24),
  ...AT.row.map((a) => thud(a, -4)), f("0785", CUTS.papel + 0.02, 3.5, 4.1, -24), ...AT.rows.map((a) => tick(a, -23)), f("1588", AT.stamp, 0, 0.25, -16), thud(AT.stamp, -1), motor(CUTS.paano, len("paano", "ngipin"), 6, -20),
  inner(CUTS.ngipin, len("ngipin", "t44"), -27), tick(CUTS.t44 + 0.3), motor(CUTS.hatak, len("hatak", "t38"), 9, -20), klik(AT.t38 - 0.1, -18), swish(AT.t38 - 0.15, -24), motor(CUTS.solo, len("solo", "shock"), 8, -21),
  creak(CUTS.shock + 0.3, 0.7, -29), pop(AT.extra, -21), klik(AT.extra + 0.12, -21), swish(AT.kabit - 0.3, -24), klik(AT.kabit + 0.12, -17), tick(AT.kabit + 0.45, -20), tick(AT.kabit + 0.6, -18),
  inner(CUTS.makina, len("makina", "kadena")), ...[0, 1, 2, 3, 4, 5].map((i) => tick(AT.fall + 0.12 + i * 0.09, -22 - i)), thud(AT.fall, -5), inner(CUTS.push, len("push", "bakit")),
  motor(CUTS.bakit, len("bakit", "mapa"), 5, -25), ...AT.stops.map((a) => pop(a, -22)), swish(CUTS.pinas - 0.1, -24),
  thud(AT.bata, -7, 0.95), thud(AT.misis, -5, 0.85), thud(AT.gulay, -6, 0.9), f(GAS + "hen.ogg", AT.manok + 0.02, 0.2, 0.95, -21, { out: 0.1 }), thud(AT.baboy, -2, 0.6), f("2284", AT.baboy + 0.1, 0, 0.9, -23), swish(AT.baba, -24), f("0785", CUTS.batas, 3.5, 4.1, -25),
  f("0785", CUTS.uwi, 3.5, 4.2, -25), swish(CUTS.cg - 0.1), swish(CUTS.frame + 0.02, -24), inner(CUTS.pushr, len("pushr", "patag")), thud(AT.upo, -7, 0.95), inner(CUTS.bore, len("bore", "d76"), -28), tick(AT.same, -17), tick(AT.same + 0.12, -17),
  ...[CUTS.d76 + 0.5, CUTS.d81, CUTS.s03, CUTS.s12, CUTS.s14].map((a) => swish(a - 0.04, -22)), motor(CUTS.para, len("para", "s03"), 7, -26), motor(CUTS.karibal, len("karibal", "bahagi") + 1.4, 3, -24, { out: 0.7 }), swish(AT.share, -23), tick(AT.share + 0.85, -17),
  swish(AT.off[0], -23), swish(AT.off[1], -23), swish(AT.off[3], -23), swish(AT.off[5], -23), swish(AT.sideOff, -20), creak(AT.sideOff + 0.1, 0.8, -26), f("0321", CUTS.ayun + 0.12, 0.1, 0.5, -30), motor(CUTS.honda, len("honda", "pito"), 4, -25),
  ...Array.from({ length: 10 }, (_, i) => tick(AT.count + 2.6 * (1 - (1 - (i + 1) / 11) ** 0.4), -23)), pop(AT.party, -17), pop(AT.party + 0.12, -20), motor(CUTS.deliver, len("deliver", "racer"), 5, -22), motor(CUTS.racer, len("racer", "dalawa"), 3, -26), klik(CUTS.tasa + 0.22, -16),
  thud(AT.bigas, -3, 0.75), pop(AT.tuition, -21), thud(AT.pamilya, -6, 0.9), creak(CUTS.huli + 0.1, 0.8, -29),
];
export const music: Bit[] = [f("apps/moto-mini-documentaries/out/pantra/score.wav", 0, 0, SECONDS, -11, { out: 0.3 })];
