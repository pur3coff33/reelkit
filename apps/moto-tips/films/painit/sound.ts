// "Snappy" by Jason Shaw (Audionautix, CC BY 4.0). It stops for the stare, and is silent for the closed garage.
import { type Bit, f, GAS, inside, muffled, thud, TIPS } from "../../lib/sound";
import { AT, CUTS, SECONDS } from "./cues";

const G = (n: string) => GAS + n, REV = G("0281.mp3"), idle = (at: number, d: number, lv: number, fx = muffled) => f(REV, at, 1.8, 1.8 + d, lv, { fx, in: 0.1, out: 0.1 });
export const sfx: Bit[] = [
  f("1373", AT.ring, 0.25, 1.55, -14, { out: 0.05 }), f(G("rooster.ogg"), 0.45, 2.72, 3.7, -15, { in: 0.03, out: 0.2 }), idle(CUTS.kalan, CUTS.sinaing - CUTS.kalan, -23, inside), f("0573", AT.flame - 0.1, 0.1, 0.6, -14, { fx: "lowpass=f=1400," }), f("0149", CUTS.sinaing, 1, 1 + CUTS.titig - CUTS.sinaing, -18, { in: 0.05, out: 0.2 }), f("0667", CUTS.sinaing + 0.25, 0, 0.3, -24), f("0667", CUTS.sinaing + 0.5, 0, 0.3, -24), f("0667", AT.lid, 0, 0.6, -14), f("1102", AT.lid + 0.2, 0, 1, -18),
  idle(CUTS.titig, CUTS.carb - CUTS.titig, -25), f("2816", AT.clock, 0.5, 2.6, -21), thud(CUTS.sorry + 1.2, -3), f("1020", CUTS.tulala - 0.5, 1, 1 + AT.puff - CUTS.tulala + 0.4, -18, { in: 0.2, out: 0.05 }), f("0884", AT.puff, 0.5, 1.3, -11, { fx: inside, out: 0.2 }), f(G("hen.ogg"), AT.puff + 0.25, 0.9, 1.7, -17),
  f("0170", CUTS.carb + 0.05, 0.2, 1.5, -17), f("0884", AT.cough, 0.5, 1.25, -17, { out: 0.1 }), f("0884", AT.wake, 0.5, 1.8, -18, { out: 0.2 }), f(G("rooster.ogg"), AT.wake - 0.35, 2.72, 3.7, -20, { in: 0.03, out: 0.2 }),
  f("1373", CUTS.lunes, 0.25, 0.25 + AT.snooze - CUTS.lunes, -24, { out: 0.02 }), thud(AT.snooze, 2, 0.8), f("0667", AT.snooze + 0.55, 0, 0.6, -18), f("0170", AT.snooze + 0.6, 5, 6.2, -16),
  f("0667", CUTS.ecu + 0.3, 0, 0.25, -26), ...Array.from({ length: 11 }, (_, i) => f("2205", CUTS.ecu + 0.4 + i * 0.48, 0.25, 0.45, -28)), f("1242", AT.pour, 0.4, 2.3, -17), thud(AT.pour + 1.15, -5),
  f("2816", CUTS.minuto, 0.5, 0.5 + AT.ding - CUTS.minuto, -20), f("1926", AT.ding, 0, 1.4, -15, { out: 0.5 }), idle(CUTS.dahan, CUTS.birit - CUTS.dahan, -24, inside), f("1102", CUTS.dahan + 0.5, 0, 1, -17),
  f(G("0603.mp3"), CUTS.birit - 0.05, 1.4, 1.75, -15, { out: 0.05 }), f("1017", AT.whistle, 0, 0.8, -13), f("1373", CUTS.takbo, 0.25, 0.9, -20), ...Array.from({ length: 7 }, (_, i) => thud(CUTS.takbo + 0.15 + i * 0.28, -7, 1.1)), f("1430", AT.back, 0.2, 0.6, -13), f(G("hen2.ogg"), AT.back + 0.8, 2.95, 4.0, -21, { in: 0.05, out: 0.3 }),
  f(REV, CUTS.idle, 0.5, 0.5 + CUTS.init - CUTS.idle, -24, { fx: inside, in: 0.1, out: 0.05 }), f("0078", CUTS.idle, 1, 1 + AT.fanoff - CUTS.idle, -26, { in: 0.1, out: 0.4 }), f("1588", AT.fanoff - 0.25, 0, 0.2, -16), f("0149", CUTS.init, 1, 1 + CUTS.gulong - CUTS.init, -19, { in: 0.1, out: 0.05 }), idle(CUTS.gulong, CUTS.zero - CUTS.gulong, -23, inside), f("2816", CUTS.gulong, 0.5, 0.5 + CUTS.zero - CUTS.gulong, -26), f("2284", AT.heart - 0.1, 0, 0.9, -21), thud(AT.heart + 0.95, 0, 0.6),
  f("0193", CUTS.zero + 0.75, 12.2, 13.8, -18), f("0193", CUTS.zero + 2.4, 12.2, 13.8, -19), thud(AT.zero, 2, 0.7), f("1484", AT.zero + 0.05, 0.2, 1.7, -19, { out: 0.8 }),
  f(REV, CUTS.usok, 1.8, 1.8 + CUTS.start - CUTS.usok, -27, { fx: "lowpass=f=420,", in: 0.6, out: 0.6 }), f("0155", CUTS.usok, 3, 3 + CUTS.start - CUTS.usok, -31, { fx: "lowpass=f=500,", in: 0.8, out: 0.6 }),
  f("0884", AT.key + 0.3, 0.5, 1.2, -18, { out: 0.15 }), thud(AT.helmet + 0.15, 2, 0.8), f("3523", AT.gloves + 0.25, 1.0, 1.35, -15, { out: 0.15 }), thud(AT.gloves + 0.25, -2, 1.2), f(G("0603.mp3"), AT.go, 1.4, 3.0, -17, { in: 0.02, out: 0.4 }), f("1926", AT.done, 0, 1.2, -19, { out: 0.4 }),
  f("0170", AT.bed + 0.2, 0.2, 1.6, -20), f("1588", AT.off, 0, 0.2, -14), f("0170", AT.off + 0.35, 5, 6.2, -17, { out: 0.2 }), f("1020", AT.off, 1, 1 + SECONDS - AT.off, -27, { in: 0.2, out: 0.6 }),
];
const BAND = TIPS + "Snappy.mp3";
export const music: Bit[] = [
  f(BAND, 0, 0.05, 0.05 + CUTS.tulala - 0.6, -22, { out: 0.03 }), f(BAND, CUTS.carb, 0.05, 0.05 + CUTS.usok - 0.5 - CUTS.carb, -22, { in: 0.01, out: 0.5 }), f(BAND, CUTS.start, 0.05, 0.05 + AT.off - CUTS.start, -22, { in: 0.01, out: 0.03 }),
];
