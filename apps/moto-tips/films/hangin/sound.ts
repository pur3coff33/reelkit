// "Feel Good Feel" by Jason Shaw (Audionautix, CC BY 4.0). It stops for the free air, the 1.3 PSI, the empty tyre and the last fart.
import { type Bit, f, GAS, inside, thud, TIPS } from "../../lib/sound";
import { AT, CUTS, SECONDS } from "./cues";

const G = (n: string) => GAS + n, len = (a: keyof typeof CUTS, b: keyof typeof CUTS) => CUTS[b] - CUTS[a];
export const sfx: Bit[] = [
  f(G("0281.mp3"), 0, 1.8, 3.6, -20, { fx: inside, in: 0.03, out: 0.5 }), f("2371", 1.35, 4, 4.7, -24, { in: 0.03, out: 0.2 }), f("1797", CUTS.sosyal, 0.1, 0.5, -20), thud(AT.hat + 0.25, -4), f("3523", AT.hat + 0.25, 0.4, 1.2, -20, { out: 0.3 }), f("0785", AT.tissue + 0.1, 1.4, 1.9, -20), f(G("hen2.ogg"), AT.tissue + 0.7, 2.95, 3.9, -22, { in: 0.05, out: 0.3 }),
  f("0595", CUTS.hinga + 0.1, 26, 26 + len("hinga", "grid") - 0.1, -21, { in: 0.6, out: 0.3 }), f("1074", CUTS.grid, 0.1, 0.1 + len("grid", "libre"), -20, { out: 0.1 }), thud(AT.n78 + 0.55, -2), f("3527", AT.tag, 0, 0.2, -16), thud(AT.tag, 0), f("1102", AT.bell, 0.1, 1.3, -16, { out: 0.3 }),
  f("0321", CUTS.saan + 1.0, 0.1, 0.5, -20), f(G("hen.ogg"), CUTS.saan + 1.6, 0.9, 1.7, -22), f("3008", CUTS.eroplano - 0.3, 2.2, 2.5 + len("eroplano", "takeoff"), -17, { in: 0.25, out: 0.15 }), f("2371", AT.land, 4.4, 5.1, -21, { in: 0.02, out: 0.3 }),
  f(G("0603.mp3"), CUTS.takeoff, 2.4, 2.4 + len("takeoff", "singaw"), -22, { in: 0.03, out: 0.25 }), f("1801", AT.lift + 0.75, 0.1, 0.8, -17, { out: 0.2 }), f(G("rooster.ogg"), AT.lift + 0.95, 2.72, 3.9, -19, { in: 0.03, out: 0.2 }),
  f("0043", CUTS.singaw + 0.2, 0.15, 3.0, -25, { in: 0.1, out: 0.3 }), thud(AT.true, 4), f("1588", AT.true, 0, 0.2, -13), f("0425", CUTS.tambay + 0.1, 11.4, 11.4 + len("tambay", "nums"), -23, { in: 0.1, out: 0.2 }), ...[0, 1, 2, 3, 4].map((i) => f("0164", CUTS.tambay + 0.35 + i * 0.42, 0.1, 0.45, -18)),
  f("0044", AT.drop1, 1.95, 2.45, -19, { out: 0.15 }), f("0044", AT.drop2, 1.95, 2.45, -15, { out: 0.15 }), thud(AT.psi, 3), f("0339", AT.psi + 0.7, 0, 0.8, -16, { out: 0.2 }), f("0164", AT.year, 0.1, 0.5, -18),
  f("1430", CUTS.chicharon + 0.25, 25.1, 26.0, -15), f("3211", AT.bend, 1.0, 2.0, -21, { in: 0.05, out: 0.2 }),
  ...[0, 1, 2, 3, 4, 5].map((i) => thud(CUTS.flat + 0.25 + i * 0.42, -9, 0.6)), f(G("0281.mp3"), CUTS.flat, 5, 5 + len("flat", "ubos"), -25, { fx: inside, in: 0.1, out: 0.15 }), f("0043", AT.burp, 4.2, 5.1, -19, { out: 0.35 }), thud(AT.dead + 0.1, 3, 0.55),
  f("0097", CUTS.kelan, 10, 10 + len("kelan", "pisil"), -26, { in: 0.1, out: 0.1 }), f("0596", AT.squeeze, 23.5, 24.1, -22), f("0596", AT.squeeze + 0.6, 7.0, 7.4, -24), thud(AT.fruit + 0.35, 2), f(G("hen.ogg"), AT.fruit + 0.7, 0.2, 1.2, -18),
  f("0043", CUTS.kulang + 0.15, 0.15, 1.9, -20, { out: 0.3 }), f("2371", CUTS.liko, 5.4, 6.5, -20, { in: 0.03, out: 0.1 }), f("0454", CUTS.pudpod, 8, 8 + len("pudpod", "gas"), -22, { in: 0.03, out: 0.05 }), f("0508", CUTS.gas + 0.2, 5.8, 7.3, -14, { out: 0.2 }),
  ...[0, 1, 2, 3].map((i) => f("2842", CUTS.linggo + 0.47 + i * 0.32, 0.12, 0.5, -17)), f("0043", AT.gauge, 6.3, 6.6, -18, { out: 0.1 }), f("2125", AT.ice, 0, 0.5, -15), f("2125", AT.ice + 0.18, 0, 0.5, -17), f("2205", AT.ice + 0.5, 0.4, 1.3, -21), f("0785", AT.open - 0.25, 3.5, 4.2, -17), thud(AT.open + 0.35, -4),
  ...[0, 1, 2, 3].map((i) => f("1797", CUTS.paypay + 0.1 + i * 0.42, 0.1, 0.45, -19)), f(G("hen.ogg"), AT.fan + 0.5, 0.9, 1.7, -19),
  f(G("0281.mp3"), CUTS.go, 0.4, 0.4 + AT.green - CUTS.go, -26, { fx: inside, in: 0.1 }), f("1682", AT.green, 0, 0.6, -21), f(G("0603.mp3"), AT.green + 0.1, 2.2, 2.1 + CUTS.fishball - AT.green, -21, { in: 0.02, out: 0.1 }), f("0144", CUTS.fishball, 3, 3 + len("fishball", "teka"), -18, { in: 0.03, out: 0.15 }), f("0193", AT.dip, 12.2, 13.4, -18, { out: 0.3 }),
  f("0111", AT.toot, 0, 1.4, -13), f("1031", AT.toot2 + 0.75, 0.1, 1.1, -14), f("2284", AT.hoy + 0.3, 0, 0.7, -21), f(G("rooster2.ogg"), AT.fly + 0.95, 2.6, 4.2, -17, { in: 0.03, out: 0.3 }), f("0043", AT.fly + 0.8, 0.1, 1.9, -21, { in: 0.2, out: 0.4 }), f("1801", AT.fly + 0.85, 0.1, 0.8, -18), f("0240", SECONDS - 0.75, 0, 0.4, -12),
];
const BAND = TIPS + "FeelGoodFeel.mp3", part = (at: number, to: number, from: number, o: Partial<Bit> = {}) => f(BAND, at, from, from + to - at, -22, { in: 0.015, out: 0.03, ...o });
export const music: Bit[] = [
  part(0.02, CUTS.iyak, 0.05), part(CUTS.grid, AT.tag, CUTS.iyak), part(CUTS.sub, AT.psi, CUTS.iyak + AT.tag - CUTS.grid), part(CUTS.chicharon, CUTS.ubos, 34),
  part(CUTS.kelan, AT.fruit, 42), part(CUTS.kulang, AT.dip, 46), part(AT.fly + 0.85, SECONDS - 0.9, 70, { out: 0.05 }),
];
