// "90 Seconds of Funk" by Jason Shaw (Audionautix, CC BY 4.0). It stops for the patient, and for the search that finds nothing.
import { type Bit, f, GAS, inside, muffled, thud, TIPS } from "../../lib/sound";
import { AT, CUTS } from "./cues";

const G = (n: string) => GAS + n;
export const sfx: Bit[] = [
  thud(AT.land, 0, 0.6), f(G("hen.ogg"), AT.land + 0.1, 0.9, 1.9, -20), f("1147", CUTS.truck, 1, 1 + CUTS.tito - CUTS.truck, -24, { in: 0.1, out: 0.2 }), f("2721", AT.horn, 0, 0.9, -11), f("1102", CUTS.ten + 1.1, 0, 1.2, -15),
  f(G("0281.mp3"), CUTS.tito + 0.1, 1.8, 1.8 + AT.cough - CUTS.tito, -27, { fx: muffled, in: 0.2 }), f("0884", AT.cough, 0.5, 1.6, -20, { out: 0.2 }), f("0884", CUTS.oxy + 0.1, 0.5, 1.3, -22, { out: 0.2 }), f("1373", AT.die, 0.3, 0.5, -24), f("0884", AT.die + 0.5, 0.5, 1.4, -14, { fx: inside, out: 0.3 }),
  thud(AT.ok, -4), f(TIPS + "3523.mp3", AT.halo, 0.6, 1.6, -26, { in: 0.2, out: 0.4 }), f("1588", AT.pull, 0, 0.2, -16), f("1588", AT.pull + 0.5, 0, 0.2, -17),
  f("1519", AT.splash, 0.1, 1.5, -13, { out: 0.3 }), f("1242", AT.tabo, 0.4, 1.9, -17), f(G("hen2.ogg"), AT.tabo + 1.0, 2.95, 4.0, -23, { in: 0.05, out: 0.3 }), f("0321", CUTS.sipag, 0, 1, -30), thud(AT.faint + 0.4, 0, 0.6), f(G("hen.ogg"), AT.faint, 0.2, 0.95, -17),
  f("1588", AT.grip, 0, 0.2, -13), f("0573", CUTS.ex + 0.2, 0.1, 0.7, -22), thud(AT.stamp, 1, 0.8), thud(AT.pasado, 1, 0.8), f("1102", AT.pasado + 0.05, 0, 0.9, -20), f("0573", AT.turn, 0.1, 0.7, -19),
  f("0155", CUTS.wala - 0.1, 3, 3 + CUTS.slip - CUTS.wala, -18, { in: 0.2, out: 0.3 }), f("1020", CUTS.wala + 0.6, 1, 1 + CUTS.slip - CUTS.wala - 0.7, -22, { in: 0.1, out: 0.1 }),
  f(G("0603.mp3"), CUTS.sigaw, 1.2, 1.2 + CUTS.muni - CUTS.sigaw + 0.05, -16, { in: 0.05, out: 0.03 }), f("1020", CUTS.muni + 0.1, 3, 3 + CUTS.pwede - CUTS.muni - 0.15, -20, { in: 0.05, out: 0.05 }), f(G("rooster2.ogg"), CUTS.muni + 1.6, 2.5, 3.4, -24, { in: 0.05, out: 0.2 }),
  f("1102", AT.check, 0, 0.9, -19), thud(AT.ma2, 1, 0.8), f("2402", CUTS.sugal, 0.2, 0.2 + AT.dice - CUTS.sugal, -20, { out: 0.03 }), thud(AT.dice, -2, 1), thud(AT.dice + 0.18, -6, 1.1), f("0078", CUTS.tuyo, 1, 1 + CUTS.manual - CUTS.tuyo, -31, { in: 0.2, out: 0.2 }), f("0164", AT.open, 0.1, 1.1, -16),
  f("0270", CUTS.tipid + 0.3, 0, 0.6, -20), f("1244", CUTS.hoy - 1.2, 0.2, 1.2, -19), f(G("hen.ogg"), AT.hoy, 0.9, 1.9, -13), f("2143", AT.hoy + 0.5, 0, 0.8, -26), f("2284", AT.pop, 0, 0.9, -12), f("2284", AT.pop + 0.42, 0, 0.9, -17), f("2284", AT.pop + 0.75, 0, 0.9, -21), f(G("hen2.ogg"), AT.pop + 0.9, 2.95, 4.0, -22, { in: 0.05, out: 0.3 }),
];
const BAND = TIPS + "90SecondsOfFunk.mp3";
export const music: Bit[] = [
  f(BAND, 0, 0, CUTS.oxy, -22, { out: 0.02 }), f(BAND, CUTS.halo, CUTS.oxy, CUTS.oxy + CUTS.wala - CUTS.halo, -22, { in: 0.01, out: 0.02 }),
  f(BAND, CUTS.slip, 2, 2 + CUTS.muni - CUTS.slip, -22, { in: 0.01, out: 0.02 }), f(BAND, CUTS.pwede, 6, 6 + AT.hoy - CUTS.pwede, -22, { in: 0.01, out: 0.02 }),
];
