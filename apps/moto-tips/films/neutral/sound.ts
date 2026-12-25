// "Jumpin' Boogie Woogie" by Jason Shaw (Audionautix, CC BY 4.0). It stops for the stare, the shots, the two coins, the tipped scale, the snapped rope, the brake pad, the isaw, the runaway bike, the key and the kitchen.
import { BELT, type Bit, f, GAS, inside, muffled, thud, TIPS } from "../../lib/sound";
import { AT, CUTS, SECONDS } from "./cues";
import { W } from "./timing.gen";

const G = (n: string) => GAS + n, len = (a: keyof typeof CUTS, b: keyof typeof CUTS) => CUTS[b] - CUTS[a];
/** The gear lever; the lamp's beep. */
const clack = (at: number, lv = -15) => f("0009", at - 0.02, 0.98, 1.25, lv), beep = (at: number, lv = -18) => f("1417", at, 0, 0.2, lv);
/** Air rushing past a bike that rolls without its engine; an engine heard from the seat. */
const air = (at: number, d: number, lv = -24, from = 10) => f("0595", at, from, from + d, lv, { in: 0.12, out: Math.min(0.25, d / 3) }), motor = (at: number, d: number, from: number, lv = -25) => f(G("0281.mp3"), at, from, from + d, lv, { fx: inside, in: 0.08, out: 0.15 });
const cluck = (at: number, from: number, d: number, lv = -19) => f(G("hen.ogg"), at, from, from + d, lv, { out: 0.12 }), swish = (at: number, lv = -20) => f("1797", at, 0.1, 0.5, lv);
const squeal = (at: number, d: number, lv: number, from = 2.95) => f("2371", at, from, from + d, lv, { in: 0.04, out: Math.min(0.25, d * 0.4) });

export const sfx: Bit[] = [
  air(0, len("pababa", "neutral"), -22), motor(0, len("pababa", "neutral"), 2, -24), clack(AT.n, -14), beep(AT.n + 0.14), air(CUTS.tipid, len("tipid", "talaga"), -20, 24), swish(AT.wings), f(G("rooster.ogg"), AT.wings + 0.25, 2.72, 3.6, -24, { in: 0.03, out: 0.2 }),
  squeal(CUTS.talaga + 0.1, 0.8, -24, 4.45), f("1020", AT.stare - 0.05, 0.15, 1.5, -20, { in: 0.05, out: 0.15 }), cluck(AT.stare + 0.92, 1.35, 0.4, -20),
  motor(CUTS.naka, len("naka", "andar"), 1, -27), beep(AT.n2), f(G("0281.mp3"), CUTS.andar, 3, 3 + len("andar", "inom"), -24, { in: 0.05, out: 0.1 }),
  f("1244", AT.sip, 0.4, 0.4 + CUTS.shot - AT.sip, -18, { in: 0.05, out: 0.05 }), motor(CUTS.inom, len("inom", "shot"), 6, -27),
  ...Array.from({ length: 9 }, (_, i) => f("2125", AT.shot + i * 0.19, 0.1, 0.4, -19 + (i % 2), { out: 0.1 })), f("1031", AT.shot + 1.82, 0.35, 1.0, -21, { fx: "asetrate=30000,aresample=48000," }), cluck(AT.shot + 2.35, 1.35, 0.35, -21),
  f("0043", CUTS.fi, 0.3, 0.3 + len("fi", "baliktad"), -27, { in: 0.1, out: 0.1 }), f("2284", W.putol[0] + 0.5, 0, 0.7, -21), f("1801", AT.flip - 0.05, 0.1, 0.8, -16, { out: 0.2 }), cluck(AT.flip + 0.35, 0.2, 0.7, -18), motor(CUTS.baliktad, len("baliktad", "gear"), 8),
  clack(AT.click1), beep(AT.click1 + 0.12, -20), f("3205", AT.shut - 0.05, 1.6, 1.95, -22), f("0321", AT.shut + 0.26, 0.1, 0.5, -16),
  f("0043", CUTS.gupit, 2.3, 2.3 + AT.snip - CUTS.gupit, -23, { in: 0.03, out: 0.02 }), f("0009", AT.snip - 0.03, 3.15, 3.5, -12), f("1529", AT.snip + 0.1, 0.1, 0.9, -21, { out: 0.3 }), f("0183", AT.snip + 0.7, 5.6, 6.8, -22, { out: 0.2 }),
  cluck(AT.cake - 0.42, 0.2, 0.4, -21), f("1682", AT.cake + 0.12, 0, 0.55, -20), cluck(AT.cake + 0.85, 0.9, 0.7, -21),
  swish(AT.tag), f("3527", AT.tag + 0.25, 0, 0.2, -16), f("2816", CUTS.sampu, 0.05, 0.05 + len("sampu", "dalawa"), -19, { fx: "atempo=1.8,", out: 0.05 }), f("1242", CUTS.sampu + 0.2, 0.7, 1.7, -25, { in: 0.05, out: 0.2 }),
  f("0339", AT.coin1, 0.02, 0.8, -13, { out: 0.2 }), f("0339", AT.coin2, 0.02, 0.85, -13, { fx: "asetrate=47000,aresample=48000,", out: 0.25 }),
  f("3523", AT.rich, 0.4, 2.4, -20, { in: 0.03, out: 0.4 }), f("1926", AT.rich, 0, 1.0, -20, { out: 0.4 }), cluck(AT.rich + 0.9, 0.9, 0.9, -20),
  thud(AT.candy + 0.2, 0, 0.9), f("1484", AT.candy + 0.12, 0.05, 1.6, -21, { out: 0.7 }), f("0785", AT.bet - 0.25, 3.5, 4.1, -20), f("0193", AT.bet + 0.1, 5.6, 6.1, -21),
  thud(AT.tip, 6, 0.45), f("3589", AT.tip, 0.15, 1.1, -17, { out: 0.4 }), f("1795", AT.tip + 0.05, 0.1, 0.7, -20), f("1430", AT.tip + 0.6, 25.1, 25.6, -15, { out: 0.12 }), cluck(AT.tip + 1.05, 1.35, 0.35, -21),
  beep(CUTS.takbo + 0.15), air(CUTS.takbo, len("takbo", "lubid"), -20, 26), f("3205", CUTS.lubid, 1.2, 1.2 + AT.snap - CUTS.lubid, -19, { in: 0.05, out: 0.02 }), f(BELT + "2949.mp3", AT.snap - 0.15, 0.05, 0.9, -12, { out: 0.3 }), f("1801", AT.snap + 0.1, 0.1, 0.8, -18), cluck(AT.snap + 0.15, 0.2, 0.6, -17),
  thud(AT.load1, 2, 0.6), ...[AT.load2, AT.load3].flatMap((a) => [thud(a, 5, 0.5), f("0785", a, 3.55, 4.0, -21)]), f("3211", AT.load2 + 0.1, 1.0, 1.0 + AT.last - AT.load2 - 0.12, -20, { in: 0.1, out: 0.05 }), thud(AT.last, 4, 0.6), cluck(AT.last + 0.05, 1.35, 0.4, -17), f("0596", AT.last + 0.12, 23.5, 24.2, -18),
  air(CUTS.haba, len("haba", "preno"), -22, 14), squeal(CUTS.preno + 0.1, 1.4, -24, 2.95), f("0144", AT.hot - 0.1, 2, 2 + CUTS.sobra - AT.hot, -23, { in: 0.25, out: 0.3 }), ...[0, 1, 2, 3, 4, 5].map((i) => f("1189", CUTS.isaw + 0.33 + i * 0.13, 0.48, 0.75, -25)), f("0145", AT.isaw - 0.05, 1.9, 3.2, -19, { out: 0.4 }), cluck(AT.isaw + 0.05, 0.2, 1.0, -17),
  squeal(CUTS.sobra, 1.6, -25, 4.45), f("3211", AT.weak, 0.9, 1.8, -21, { fx: "asetrate=33000,aresample=48000,", in: 0.05, out: 0.2 }),
  ...[AT.pull1, AT.pull2, AT.pull3].map((a, i) => f("3205", a - 0.06, 1.55, 1.85, -18 + i)), air(CUTS.ayaw, len("ayaw", "manual"), -17, 26), f(G("rooster.ogg"), AT.gone + 0.75, 2.72, 3.9, -18, { in: 0.03, out: 0.2 }), swish(AT.gone + 0.3, -18), swish(AT.gone + 1.72, -18),
  f("0164", AT.open, 0.1, 0.5, -16), f("0164", AT.page - 0.2, 0.1, 0.5, -17), cluck(AT.open + 0.5, 1.35, 0.35, -23), ...[AT.down1, AT.down2].flatMap((a) => [clack(a), beep(a + 0.1, -21)]), f(G("0603.mp3"), AT.down1, 1.0, 1.0 + CUTS.pigil - AT.down1, -24, { fx: muffled, in: 0.1, out: 0.1 }),
  motor(CUTS.pigil, len("pigil", "susi"), 9.2, -22), f("1017", AT.hold - 0.1, 0.1, 0.65, -21), f("0208", CUTS.pigil + 0.3, 3.4, 4.6, -23),
  f(G("0281.mp3"), CUTS.susi, 5, 5 + AT.off - CUTS.susi, -22, { fx: inside, in: 0.03, out: 0.02 }), f("0321", AT.off - 0.12, 0.1, 0.5, -13), f("0507", CUTS.gearbox, 15, 15 + AT.dry + 0.2 - CUTS.gearbox, -24, { in: 0.05, out: 0.15 }),
  f("3211", CUTS.tuyo - 0.1, 0.7, 1.9, -20, { in: 0.05, out: 0.1 }), f("3205", CUTS.tuyo + 1.1, 1.2, 2.5, -20, { in: 0.05, out: 0.2 }), thud(AT.tuyo + 0.24, 1, 0.8), f("0597", AT.tuyo + 0.22, 0.18, 0.6, -17), f("1588", AT.tuyo + 0.34, 0, 0.2, -18),
  motor(CUTS.kaya, len("kaya", "low"), 1.5), clack(AT.low, -14), beep(AT.low + 0.1, -20), f("3205", AT.shut2 - 0.05, 1.6, 1.95, -22), f("0321", AT.shut2 + 0.24, 0.1, 0.5, -16), motor(CUTS.chill, len("chill", "ilaw"), 7.5, -26), f("1102", AT.chill + 0.05, 0.1, 1.1, -20, { out: 0.4 }),
  beep(W.teka[0] + 0.42), f("0321", AT.red, 0.1, 0.4, -18), motor(CUTS.ilaw, len("ilaw", "away"), 3, -28),
  f("0597", AT.pan, 1.18, 1.6, -18), f("1776", AT.pan + 0.02, 0.05, 0.9, -21, { out: 0.4 }), ...[0, 1, 2].map((i) => swish(AT.pan + 0.25 + i * 0.55, -19)), f("1643", CUTS.away + 0.05, 0.05, 1.0, -21, { out: 0.3 }), f("1643", W.teka[3] + 1.35, 0.05, 1.2, -16, { out: 0.4 }), beep(AT.n3 - 0.5), f("3527", AT.n4, 0, 0.2, -15),
  f("2816", AT.n4 + 0.3, 1.0, 1.0 + SECONDS - AT.n4 - 0.3, -20, { in: 0.1, out: 0.1 }), f("3205", AT.sink, 1.0, 2.4, -20, { in: 0.1, out: 0.2 }),
];
const BAND = TIPS + "JumpinBoogieWoogie.mp3", part = (at: number, to: number, from: number, o: Partial<Bit> = {}) => f(BAND, at, from, from + to - at, -22, { in: 0.015, out: 0.03, ...o });
export const music: Bit[] = [
  part(0.02, AT.stare - 0.1, 0.05), part(CUTS.naka, AT.shot - 0.1, CUTS.naka), part(CUTS.fi, AT.snip, CUTS.fi - 2), part(CUTS.diet, AT.coin1 - 0.1, CUTS.diet - 3), part(AT.rich, CUTS.kendi, AT.rich - 4), part(CUTS.sugal, AT.tip - 0.05, CUTS.sugal - 4),
  part(CUTS.takbo, AT.snap, CUTS.takbo - 5), part(CUTS.pasan, AT.last, CUTS.pasan - 5), part(CUTS.haba, AT.isaw - 0.05, CUTS.haba - 6), part(CUTS.sobra, AT.gone, CUTS.sobra - 7), part(CUTS.manual, AT.off - 0.1, CUTS.manual - 8), part(CUTS.kaya, AT.n4, CUTS.kaya - 10),
];
