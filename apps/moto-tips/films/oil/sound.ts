// "Boxcar Rag" by Jason Shaw (Audionautix, CC BY 4.0). It stops dead when the bulb bursts; the wind has the winter to itself.
import { type Bit, f, GAS, inside, muffled, thud, TIPS } from "../../lib/sound";
import { AT, CUTS, SECONDS } from "./cues";

const T = (n: string) => `${TIPS}${n}.mp3`, G = (n: string) => GAS + n;
export const sfx: Bit[] = [
  thud(AT.b10, -2, 0.9), thud(AT.b20, -1, 0.9),
  { src: T("2118"), at: AT.lit, from: 1, to: 1 + AT.pop - AT.lit, db: -25, in: 0.05, out: 0.01 }, // the bulb hums
  { src: T("2039"), at: AT.pop, from: 0, to: 0.75, db: -5, out: 0.2 }, { src: T("2042"), at: AT.pop + 0.02, from: 0, to: 1.6, db: -1, out: 0.4 },
  { src: G("hen.ogg"), at: AT.pop + 0.06, from: 0.9, to: 1.9, db: -9 },
  { src: T("0155"), at: CUTS.snow, from: 3, to: 3 + CUTS.race - CUTS.snow + 0.4, db: -11, in: 0.15, out: 0.5 },
  { src: T("2205"), at: AT.tip - 0.55, from: 0.25, to: 1.5, db: -6, out: 0.2 }, thud(AT.tip + 0.36, 4, 0.55), { src: T("2207"), at: AT.tip + 0.36, from: 0.05, to: 0.7, db: -7, out: 0.2 },
  { src: G("hen2.ogg"), at: AT.pour + 1.8, from: 2.95, to: 4.2, db: -21, in: 0.05, out: 0.3 },
  thud(CUTS.race + 0.4, -8, 1), thud(CUTS.race + 0.75, -8, 1), thud(AT.d25, -4), { src: T("1797"), at: CUTS.ice + 3.95, from: 0.1, to: 0.5, db: -9 }, thud(AT.d15, -4), { src: T("2207"), at: AT.d25, from: 0.05, to: 0.5, db: -16, out: 0.2 }, { src: T("2207"), at: AT.d15, from: 0.05, to: 0.5, db: -16, out: 0.2 },
  thud(AT.d6, -4), thud(AT.plus + 0.05, -5, 1), { src: G("rooster.ogg"), at: AT.plus + 0.1, from: 2.72, to: 3.7, db: -19, in: 0.03, out: 0.2 },
  { src: G("0603.mp3"), at: CUTS.jacket, from: 2.4, to: 3.85, db: -21, in: 0.1, out: 0.2 },
  { src: G("0281.mp3"), at: CUTS.egg, from: 1.8, to: 1.8 + CUTS.same - CUTS.egg, db: -25, fx: muffled, in: 0.1, out: 0.1 }, { src: T("2125"), at: AT.crack - 0.1, from: 0.05, to: 0.4, db: -8, fx: inside, out: 0.1 },
  { src: T("0144"), at: AT.crack + 0.3, from: 5.5, to: 5.5 + CUTS.same - AT.crack - 0.3, db: 12, in: 0.03, out: 0.05 }, { src: G("hen.ogg"), at: AT.crack + 0.45, from: 0.2, to: 0.95, db: -14 }, thud(AT.faint + 0.4, 0, 0.6),
  thud(AT.tie, -3),
  thud(AT.p10, -4), thud(AT.p20, -4), f(G("rooster.ogg"), AT.crow, 2.72, 3.7, -17, { in: 0.03, out: 0.2 }), f("1797", AT.top10 - 0.2, 0.1, 0.5, -20), thud(AT.top10, -4, 0.8), thud(AT.top20, -4, 0.8), f("2284", AT.konti, 0, 0.9, -21),
  f("1588", AT.no, 0, 0.2, -12), f(G("0281.mp3"), CUTS.labor, 1.8, 1.8 + CUTS.gas - CUTS.labor, -20, { fx: "asetrate=26000,aresample=48000,lowpass=f=800,", in: 0.1, out: 0.1 }), f("0193", CUTS.gas + 0.25, 12.2, 13.6, -20),
  f("0573", AT.lens - 0.3, 0.1, 0.6, -21), f("1588", AT.lever, 0, 0.2, -15), thud(AT.sign, -4), f("0164", AT.open, 0.1, 1.1, -16), f("0667", AT.clang, 0, 0.6, -13), f(G("hen.ogg"), AT.clang + 0.35, 0.2, 0.95, -20),
  f("1242", CUTS.drain + 0.3, 0.4, 2.3, -18, { fx: inside }), f("1529", AT.dip, 0, 0.9, -12), f("1430", AT.dip + 0.75, 0.2, 1.1, -20), f("1529", AT.again, 0, 0.9, -11), f("0433", AT.again + 0.65, 0, 2.2, -16, { out: 0.4 }),
];
const BAND = T("BoxcarRag"), P = 0.12, stop = AT.pop;
export const music: Bit[] = [
  { src: BAND, at: 0, from: P, to: P + stop, db: -12, out: 0.02 },
  { src: BAND, at: CUTS.race - 0.05, from: P + stop, to: P + stop + (SECONDS - CUTS.race), db: -13, in: 0.01, out: 1.2 },
];
