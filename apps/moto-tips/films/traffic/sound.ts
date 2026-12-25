// "Busybody" by Jason Shaw (Audionautix, CC BY 4.0). It stops dead when the ring jams, when the last car stands still, for the ghost, for the jeepney in the middle, and at the red light.
import { BELT, type Bit, f, GAS, inside, thud, TIPS } from "../../lib/sound";
import { AT, CUTS, SECONDS } from "./cues";
import { W } from "./timing.gen";

const G = (n: string) => GAS + n, C = CUTS, hen = (at: number, lv = -20) => f(G("hen.ogg"), at, 0.9, 1.7, lv), no = (at: number, lv = -17) => f("1685", at, 0, 0.55, lv, { out: 0.1 }), pop = (at: number, lv = -19) => f("1074", at, 0.17, 0.4, lv, { out: 0.08 });
const horn = (at: number, lv = -18, d = 0.6, fx = "") => f("0258", at, 0, d, lv, { out: 0.08, fx }), truck = (at: number, lv = -19, d = 0.9) => f("2721", at, 0, d, lv, { out: 0.15 }), beepbeep = (at: number, lv = -18) => [f("1832", at, 0, 0.22, lv, { out: 0.04 }), f("1832", at + 0.27, 0, 0.5, lv, { out: 0.1 })];
const swish = (at: number, lv = -20) => f("1797", at, 0.05, 0.5, lv), whoosh = (at: number, lv = -20) => f("1795", at, 0.1, 0.8, lv), bell = (at: number, lv = -20) => f("2844", at, 0.05, 1.0, lv, { out: 0.4 }), tick = (at: number, d: number, lv = -24) => f("2816", at, 0.1, 0.1 + d, lv, { in: 0.05, out: 0.15 });
/** A car's tyres; `d` seconds that end at the loudest part. */
const skid = (at: number, lv = -19, d = 0.5) => f("2371", at, 5.7, 5.7 + d, lv, { in: 0.03, out: 0.12 }), idle = (at: number, to: number, lv = -27) => f(G("0281.mp3"), at, 2, 2 + to - at, lv, { fx: inside, in: 0.12, out: 0.2 }), wind = (at: number, to: number, lv = -23) => f("0155", at, 17, 17 + to - at, lv, { in: 0.25, out: 0.4 });

export const sfx: Bit[] = [
  // an hour, standing still
  tick(0, C.banggaan, -20), idle(0, C.bakit, -27), f("0170", 0.35, 4.5, 6.3, -22, { in: 0.05, out: 0.3 }), swish(AT.web, -22), horn(1.75, -23, 0.35, inside),
  thud(AT.noCrash, 0, 0.8), no(AT.noCrash, -18), thud(AT.noBreak, 0, 0.75), no(AT.noBreak, -18), whoosh(AT.throw, -17), f("1776", AT.throw + 0.62, 0.05, 0.7, -21, { out: 0.3 }), truck(AT.throw + 0.75, -20, 0.8),
  // the ring
  bell(C.japan + 0.15), idle(C.japan, AT.jam, -26), pop(AT.n22, -17), thud(AT.bar, 0, 0.9), no(AT.barX, -18), thud(AT.light, -2, 0.9), no(AT.lightX, -20), tick(AT.clock, AT.jam - AT.clock, -19), skid(AT.jam - 0.3, -19, 0.4), ...beepbeep(AT.jam + 0.4, -24), horn(AT.jam + 0.7, -26, 0.4),
  // one tap of the brake
  hen(C.tawid + 0.15, -19), hen(C.tawid + 0.95, -21), f("2284", AT.tap, 0, 0.5, -23, { out: 0.2 }), skid(AT.tap1, -21, 0.4), thud(AT.tap1 + 0.1, -4, 0.9), skid(AT.tap2, -17, 0.6), thud(AT.tap2 + 0.12, -1, 0.75), f(G("0603.mp3"), C.dulo, 3.4, 3.4 + AT.stop - C.dulo, -20, { in: 0.05, out: 0.08 }), skid(AT.stop - 0.45, -14, 0.75), f("1020", AT.last - 0.1, 1.2, 1.2 + C.phantom - AT.last + 0.05, -20, { in: 0.05, out: 0.1 }), hen(AT.last + 0.75, -19),
  // the ghost
  wind(C.phantom, C.veinte, -21), f("0936", C.phantom + 0.05, 0.35, 1.5, -20, { out: 0.3 }), f("3205", AT.ghost - 0.1, 1.0, 2.4, -19, { in: 0.1, out: 0.3 }), f("2143", AT.ghost, 0.02, 0.45, -20), whoosh(AT.boo - 0.1, -16), f(G("rooster2.ogg"), AT.boo + 0.35, 2.68, 3.5, -17, { in: 0.03, out: 0.15 }), f("1484", AT.boo, 0.05, 1.6, -22, { out: 0.8 }),
  // backwards, with the beeper on
  ...[0, 1, 2, 3].map((i) => f("1298", C.atras + 0.1 + i, 0, 0.55, i < 2 ? -20 : -23, { out: 0.05 })), pop(AT.kph, -17), whoosh(AT.pass - 0.05, -18), pop(AT.zero, -17), f("2284", AT.zero + 0.32, 0.05, 0.9, -21, { fx: "asetrate=33000,aresample=48000,", out: 0.4 }),
  // one steady driver
  bell(AT.shine, -19), f("3523", AT.shine + 0.1, 0.4, 1.5, -24, { in: 0.05, out: 0.5 }), f(BELT + "0533.mp3", C.isang, 1.0, 3.2, -21, { in: 0.1, out: 0.5 }), f("0339", AT.steady + 0.25, 0, 0.6, -23, { out: 0.2 }), horn(AT.stuck - 0.12, -18, 0.3), f("0596", AT.stuck, 0.65, 1.1, -17, { out: 0.1 }), hen(AT.stuck + 0.4, -19),
  whoosh(AT.calm, -22), f("0936", AT.bye - 0.1, 6.05, 7.1, -25, { out: 0.4 }), f("2844", AT.pct, 0.05, 1.0, -18, { out: 0.4 }), f("0193", AT.coins, 12.1, 13.5, -17, { out: 0.3 }),
  // the real road
  horn(C.siyempre + 0.1, -21, 0.5, inside), thud(AT.wall, 1, 0.65), truck(AT.wall + 0.15, -20, 1.0), ...[0, 0.3, 0.62, 0.9, 1.15].map((d, i) => thud(AT.rain + 0.15 + d, i % 2 ? -1 : 1, 0.65 + 0.07 * i)), horn(AT.rain + 0.5, -22, 0.4), f("1776", AT.rain + 0.95, 0.05, 0.6, -21, { out: 0.2 }),
  f("1147", C.para, 5.6, 5.6 + AT.para - C.para, -25, { in: 0.05, out: 0.1 }), f("0339", AT.para, 0, 0.5, -17), f("0339", AT.para + 0.16, 0, 0.5, -18), skid(AT.halt - 0.05, -14, 0.65), hen(AT.off + 0.3, -17), truck(AT.off + 0.5, -21, 0.7),
  // the crown
  f("2402", C.maynila, 0.05, AT.crown - C.maynila + 1.4, -23, { out: 0.3 }), bell(AT.crown, -20), f("0785", C.tomtom + 0.1, 1.35, 2.1, -20, { out: 0.2 }), pop(AT.mnl, -18), pop(AT.dvo, -18), thud(AT.thud, 4, 0.6), f("1484", AT.thud, 0.05, 0.9, -20, { out: 0.4 }), f("2363", AT.thud + 0.12, 3, 3.6, -22, { in: 0.04, out: 0.3 }),
  // your share
  f("0193", AT.can, 0.15, 1.0, -17, { out: 0.2 }), f(BELT + "0533.mp3", C.tutok, 1.4, 2.3, -22, { in: 0.05, out: 0.1 }), skid(AT.kiss, -19, 0.35), f("2284", AT.kiss + 0.2, 0, 0.4, -23, { out: 0.15 }), whoosh(AT.gap, -18), bell(AT.gap + 0.45, -21), swish(AT.in1, -17), thud(AT.in1 + 0.12, -1, 0.9), swish(AT.in2, -17), thud(AT.in2 + 0.12, -1, 0.85), whoosh(AT.in3, -16), thud(AT.in3 + 0.12, 1, 0.7), f("0785", AT.mat, 13.6, 14.2, -20, { out: 0.2 }), f("0433", AT.mat + 0.42, 0, 1.15, -17, { out: 0.35 }), hen(AT.mat + 0.95, -21),
  // honking
  ...beepbeep(AT.honk, -19), horn(AT.honk + 0.2, -22, 0.9), truck(AT.honk + 0.45, -21, 0.75), horn(AT.honk + 0.95, -21, 0.35, "asetrate=36000,aresample=48000,"), f("1020", AT.still + 0.05, 1.2, 1.2 + C.pader - AT.still - 0.1, -19, { in: 0.05, out: 0.05 }), ...beepbeep(AT.wallHonk, -23), f(G("rooster.ogg"), AT.crow, 2.72, 3.75, -21, { in: 0.03, out: 0.15 }),
  // slowly, but on and on
  f(BELT + "0533.mp3", C.tuloy, 0.8, 3.0, -24, { in: 0.2, out: 0.4 }), f("0339", AT.coin, 0, 0.8, -16, { out: 0.2 }), ...[0.42, 0.72, 0.98, 1.18].map((d) => f("0339", AT.coin + d, 0, 0.45, -21, { out: 0.15 })), tick(AT.coin, 1.4, -23), f("0164", AT.coin + 0.55, 0.05, 0.55, -21), f("0164", AT.coin + 0.95, 0.05, 0.55, -21), f("0339", AT.coin + 1.58, 0, 0.6, -20, { out: 0.25 }), idle(AT.coin + 1.5, C.teka + 0.9, -25),
  // green
  f("0170", C.teka + 1.05, 8.6, 10.2, -23, { in: 0.1, out: 0.15 }), pop(AT.green, -22), horn(C.teka + 1.0, -26, 0.3, inside), f("2284", AT.hoy + 0.02, 0, 0.8, -17, { out: 0.3 }), swish(AT.hoy, -16), hen(AT.hoy + 0.25, -18), f(G("0603.mp3"), AT.go, 0.2, 0.2 + 1.35, -19, { in: 0.03, out: 0.2 }), whoosh(AT.go + 0.1, -20),
  thud(AT.red, 1, 0.75), no(AT.red, -17), skid(AT.halt2 - 0.42, -15, 0.55), swish(AT.web2, -20), tick(AT.halt2 + 0.3, Math.max(0.3, SECONDS - AT.halt2 - 0.45), -17), f("0170", AT.web2 + 0.05, 4.5, 4.5 + Math.min(1.2, SECONDS - AT.web2 - 0.15), -21, { in: 0.05, out: 0.2 }),
];
const BAND = TIPS + "Busybody.mp3";
// The band plays on from where it stopped: [from, to] on the film's clock.
const parts: [number, number][] = [[C.banggaan, AT.noBreak], [C.bakit, AT.throw + 0.6], [C.japan, AT.jam], [C.tawid, AT.stop], [C.veinte, AT.zero], [C.ganda, AT.stuck], [C.kalma, C.siyempre - 0.15], [C.sobra, AT.halt], [C.maynila, AT.thud], [C.ambag, AT.in3], [C.tuloy, C.teka - 0.25], [AT.hoy + 0.02, AT.red]];
let at = 0.05; export const music: Bit[] = parts.map(([a, b]) => { const x = f(BAND, a, at, at + b - a, -22, { in: 0.01, out: 0.02 }); at += b - a; return x; });
