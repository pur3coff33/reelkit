// "Funky Junky" by Jason Shaw (Audionautix, CC BY 4.0). It stops for the hole in the wallet, the queue behind the taho, and the bill.
import { BELT, type Bit, f, GAS, inside, thud, TIPS } from "../../lib/sound";
import { AT, CUTS, FALLS, SECONDS } from "./cues";

const G = (n: string) => GAS + n;
export const sfx: Bit[] = [
  f(G("0603.mp3"), 0, 1.2, 1.2 + CUTS.congrats, -14, { in: 0.03, out: 0.05 }), f("3523", AT.bell, 0.6, 1.4, -18, { out: 0.2 }), f("1926", AT.bell, 0, 0.9, -17, { out: 0.2 }), f("0193", CUTS.bisyo + 0.3, 12.2, 13.6, -17), f("0103", CUTS.bisyo + 1.5, 1.7, 2.3, -16, { out: 0.2 }),
  f("1776", CUTS.gym + 0.05, 0, 0.7, -20, { out: 0.2 }), f(G("0281.mp3"), AT.bore, 1.8, 1.8 + CUTS.butas - AT.bore, -19, { fx: "asetrate=64000,aresample=48000,highpass=f=500,", in: 0.05, out: 0.05 }), thud(AT.swap, 0, 0.7), f(G("hen.ogg"), AT.swap + 0.05, 0.9, 1.7, -19), f("0667", AT.lift, 0, 0.5, -20), f("1926", AT.lift + 0.55, 0, 0.9, -20, { out: 0.3 }),
  thud(CUTS.small + 0.2, -4), f("1242", CUTS.small + 0.7, 0.4, 2.1, -20), thud(AT.drop59, 1, 0.65), f("1242", AT.drop59 + 0.3, 0.4, 2.1, -20), thud(AT.cc, -3), f("1244", CUTS.higop + 0.15, 0.2, 1.9, -17), f(G("0603.mp3"), CUTS.malakas, 2.0, 2.0 + CUTS.kain - CUTS.malakas, -19, { fx: inside, in: 0.05, out: 0.05 }),
  f("1430", CUTS.kain + 0.4, 0.2, 1.7, -17), f("1102", AT.rice1, 0, 0.9, -16), f("1102", AT.rice2, 0, 0.9, -14), thud(AT.rice2 + 0.2, -6, 1), thud(AT.rice2 + 0.4, -6, 1.1), f("1430", AT.rice2 + 0.7, 2, 3.4, -17),
  f("0144", CUTS.apoy, 5.5, 5.5 + CUTS.sahod - CUTS.apoy, -23, { out: 0.1 }), f("0149", CUTS.sahod, 1, 1 + CUTS.domino - CUTS.sahod, -22, { in: 0.05, out: 0.1 }), f("2816", CUTS.sahod + 0.8, 0.5, 2.6, -26),
  f("0573", AT.fall, 0.1, 0.5, -20), ...FALLS.map((t, i) => thud(t + 0.05, 0, 0.95 - i * 0.08)), f("0667", FALLS[3] + 0.18, 0, 0.6, -15),
  f(G("0281.mp3"), AT.drill, 1.8, 1.8 + AT.hole - AT.drill + 0.6, -14, { fx: "asetrate=70000,aresample=48000,highpass=f=600,", in: 0.04, out: 0.1 }), f("0193", AT.hole + 0.25, 12.2, 13.8, -13, { out: 0.2 }), f(G("hen2.ogg"), AT.hole + 1.0, 2.95, 4.0, -22, { in: 0.05, out: 0.3 }),
  f(BELT + "0533.mp3", CUTS.bilis, 1, 1 + CUTS.preno - CUTS.bilis + 0.1, -18, { in: 0.05, out: 0.1 }), f("2371", AT.brake, 4, 5.3, -21, { in: 0.03, out: 0.2 }), f("1797", AT.luck, 0.1, 0.6, -14), f(G("rooster.ogg"), AT.luck + 0.7, 2.72, 3.9, -16, { in: 0.03, out: 0.2 }),
  f(G("0281.mp3"), CUTS.traffic, 0.5, 0.5 + CUTS.lto - CUTS.traffic, -28, { fx: inside, in: 0.1, out: 0.2 }), f("2721", AT.honk, 0, 0.9, -20), f("1102", AT.honk + 0.55, 0, 0.9, -23), f("1102", CUTS.taho + 0.5, 0, 1.2, -14), f("2721", CUTS.taho + 1.6, 0, 0.7, -19),
  thud(AT.stamp, 3, 0.75), f("1588", AT.stamp, 0, 0.2, -13), f("0103", AT.tow, 1.7, 2.4, -12, { out: 0.2 }), f("0667", AT.tow + 0.12, 0, 0.6, -18),
  f("0573", CUTS.track + 0.1, 0.1, 0.7, -19), f("1102", AT.ok, 0, 0.9, -19), f(G("0603.mp3"), CUTS.track, 2.4, 2.4 + CUTS.gastos - CUTS.track, -26, { in: 0.1, out: 0.1 }), f("0270", AT.bill, 0, 0.6, -14), f("0164", AT.bill + 0.55, 0.1, 1.1, -14),
  f("1020", CUTS.sundo + 0.1, 1, 1 + CUTS.teka - CUTS.sundo, -27, { in: 0.2, out: 0.2 }), f("1102", AT.stock, 0, 0.9, -18), f("1020", CUTS.teka + 0.9, 3, 4.6, -19, { in: 0.1, out: 0.1 }), f("2284", AT.hopOn, 0, 0.9, -14), f("0433", AT.hopOn + 0.75, 0, Math.max(0.6, Math.min(2.4, SECONDS - AT.hopOn - 0.8)), -14, { out: 0.4 }),
];
const BAND = TIPS + "FunkyJunky.mp3";
export const music: Bit[] = [
  f(BAND, 0, 0.05, 0.05 + AT.hole, -22, { out: 0.02 }), f(BAND, CUTS.bilis, 0.05 + AT.hole, 0.05 + AT.hole + AT.luck - CUTS.bilis, -22, { in: 0.01, out: 0.02 }),
  f(BAND, CUTS.traffic, 50, 50 + CUTS.teka - CUTS.traffic, -22, { in: 0.02, out: 0.02 }),
];
