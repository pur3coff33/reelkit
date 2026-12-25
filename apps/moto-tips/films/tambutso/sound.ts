// "Whatdafunk" by Jason Shaw (Audionautix, CC BY 4.0). It stops while the race runs on noise alone, and for the smile nobody can see.
import { BELT, type Bit, f, GAS, inside, muffled, thud, TIPS } from "../../lib/sound";
import { AT, CUTS, RACE, SECONDS } from "./cues";

const G = (n: string) => GAS + n, REV = G("0281.mp3"), GO = G("0603.mp3"), loud = "asetrate=38000,aresample=48000,", idle = (at: number, d: number, lv: number, from = 1.8) => f(REV, at, from, from + d, lv, { in: 0.05, out: 0.08 });
export const sfx: Bit[] = [
  f(GO, AT.blast, 1.4, 1.4 + CUTS.bilis - AT.blast, -13, { fx: loud, in: 0.01, out: 0.05 }), idle(CUTS.bilis, CUTS.videoke - CUTS.bilis, -20), f("3143", CUTS.videoke + 0.15, 0.3, 1.0, -21, { out: 0.2 }), f("1147", AT.launch - 0.35, 2, 2 + CUTS.baguio - AT.launch + 0.35, -15, { fx: "lowpass=f=500,", in: 0.2, out: 0.1 }), f("1797", AT.launch, 0.1, 0.6, -15), thud(CUTS.baguio + 0.45, 3, 0.5), f("0667", CUTS.baguio + 0.47, 0, 0.5, -19), f("0155", CUTS.baguio, 3, 3 + CUTS.line - CUTS.baguio, -24, { in: 0.1, out: 0.3 }),
  f(REV, CUTS.line, 0.5, 0.5 + AT.openS - CUTS.line, -28, { fx: muffled, in: 0.1, out: 0.1 }), thud(AT.stockS, -6), thud(AT.openS, -4), f(GO, AT.openS + 0.3, 1.4, 2.4, -19, { fx: loud, in: 0.02, out: 0.15 }), idle(AT.openS + 0.95, AT.bang - AT.openS - 0.9, -20, 3), f("1017", AT.bang + 0.35, 0, 0.7, -15),
  f(GO, RACE.start + 0.5, 1.2, 1.2 + RACE.end - RACE.start - 0.3, -11, { fx: loud, in: 0.12, out: 0.3 }), f(BELT + "0533.mp3", RACE.start + 0.2, 1, 1 + Math.min(4, RACE.end - RACE.start), -22, { in: 0.1, out: 0.3 }), f("1797", CUTS.go + 1.2, 0.1, 0.7, -15), f("3523", RACE.end, 0.6, 2.6, -26, { in: 0.05, out: 0.6 }), f("1484", AT.ingay, 0.2, 1.6, -18, { out: 0.8 }),
  f(REV, CUTS.dyno, 1.8, 1.8 + AT.off1 - CUTS.dyno, -26, { fx: muffled, in: 0.1, out: 0.05 }), f("0667", AT.off1, 0, 0.6, -15), idle(AT.off1 + 0.1, AT.off2 - AT.off1 - 0.1, -23, 2.5), f("0667", AT.off2, 0, 0.6, -14), f(GO, AT.off2 + 0.1, 1.4, 1.4 + CUTS.wala - AT.off2 - 0.1, -21, { fx: loud, in: 0.02, out: 0.05 }), thud(AT.zero, 2, 0.75),
  f(G("knock2.ogg"), AT.hp, 0.212, 0.42, -18), f(G("knock2.ogg"), AT.hp + 0.14, 0.212, 0.42, -18), f(G("knock2.ogg"), AT.hp + 0.62, 0.212, 0.42, -18), f(G("knock2.ogg"), AT.hp + 0.76, 0.212, 0.42, -18), ...Array.from({ length: 15 }, (_, i) => f(G("knock2.ogg"), CUTS.ingay + 0.05 + i * 0.165 + 0.03 * (i % 3), 0.212, 0.42, -20 + (i % 3))), f("0321", AT.full, 0, 0.8, -28),
  f("3143", CUTS.lakas + 0.1, 0.3, 1.5, -20, { out: 0.2 }), f("1797", AT.fly, 0.1, 0.7, -14), f("1147", AT.fly + 0.1, 2, 4.2, -21, { fx: "lowpass=f=700,", in: 0.2, out: 0.5 }), idle(CUTS.nanay, CUTS.lto - CUTS.nanay, -26), f("1797", AT.fly + 1.5, 0.1, 0.7, -15), thud(AT.fly + 2.7, 2, 1.1), f(G("hen.ogg"), AT.fly + 2.8, 0.9, 1.9, -18),
  f("2816", CUTS.lto, 0.5, 0.5 + AT.db - CUTS.lto, -24), thud(AT.db, 0, 0.8), idle(CUTS.huli, AT.pasa - CUTS.huli, -26), thud(AT.pasa, 2, 0.8), f("1017", AT.huli - 0.2, 2.2, 3.0, -13), thud(AT.huli + 0.1, 0, 0.7), f(REV, AT.huli, 0.5, 0.5 + CUTS.tenga - AT.huli, -29, { fx: inside, in: 0.05, out: 0.1 }),
  f(GO, AT.ring - 0.1, 1.4, 1.4 + CUTS.orasan - AT.ring + 0.1, -16, { fx: loud, in: 0.02, out: 0.05 }), f("2816", CUTS.orasan, 0.5, 2.3, -20), f("1373", CUTS.orasan + 1.95, 0.3, 1.0, -14, { out: 0.1 }),
  f("1020", CUTS.gabi, 1, 1 + CUTS.manok - CUTS.gabi, -25, { in: 0.1, out: 0.1 }), f(GO, CUTS.gabi + 0.4, 1.2, 1.2 + CUTS.manok - CUTS.gabi - 0.5, -21, { fx: loud, in: 0.6, out: 0.1 }), f(G("hen.ogg"), AT.lights + 0.4, 0.2, 0.95, -19), f("1020", CUTS.manok, 5, 5 + CUTS.pansin - CUTS.manok, -23, { in: 0.1, out: 0.1 }), f("0164", AT.letter - 0.1, 0.1, 0.6, -17), thud(AT.letter, -2), f(G("rooster2.ogg"), AT.walk + 0.4, 2.5, 4.1, -18, { in: 0.05, out: 0.3 }), f("0103", AT.walk + 1.5, 1.7, 2.4, -20, { out: 0.2 }),
  idle(CUTS.pansin, CUTS.ngiti - CUTS.pansin, -21), thud(AT.mura, -4), f("2284", AT.smile - 0.1, 0, 0.9, -17), f("1102", AT.smile + 0.35, 0, 1.2, -16),
  f("1020", CUTS.ngiti + 1.9, 2, 2 + SECONDS - CUTS.ngiti - 1.9, -21, { in: 0.2, out: 0.6 }), f(G("knock2.ogg"), AT.tap, 0.212, 0.42, -13), f(G("knock2.ogg"), AT.tap + 0.48, 0.212, 0.42, -13), f(G("hen2.ogg"), AT.tap + 1.4, 2.95, 4.2, -21, { in: 0.05, out: 0.4 }),
];
const BAND = TIPS + "Whatdafunk.mp3";
export const music: Bit[] = [
  f(BAND, 0, 0.05, 0.05 + AT.bang, -22, { out: 0.02 }), f(BAND, CUTS.dyno, 0.05 + AT.bang, 0.05 + AT.bang + CUTS.gabi - CUTS.dyno, -22, { in: 0.01, out: 0.03 }),
  f(BAND, CUTS.pansin, 8, 8 + CUTS.ngiti + 1.9 - CUTS.pansin, -22, { in: 0.01, out: 0.03 }),
];
