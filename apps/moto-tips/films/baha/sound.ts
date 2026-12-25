// "Sideways Samba" by Jason Shaw (Audionautix, CC BY 4.0). It stops for the jeepney, the bonk, the rod, the slipper, the rat and the latte.
import { type Bit, f, GAS, inside, thud, TIPS } from "../../lib/sound";
import { AT, CUTS, SECONDS } from "./cues";
import { W } from "./timing.gen";

const G = (n: string) => GAS + n, SLAP = [0.15, 1.15, 2.05, 2.95, 3.85, 4.75, 5.65, 6.55, 7.45];
/** Rain on the street from one cut to another. */
const rain = (a: number, b: number, from: number, lv = -29): Bit => f("1290", a, from, from + b - a, lv, { in: 0.12, out: 0.12 });
export const sfx: Bit[] = [
  rain(0, CUTS.ilong, 2), rain(CUTS.patay, CUTS.huwag, 14), rain(CUTS.tulak, CUTS.tiyan, 20, -31), rain(CUTS.daga, CUTS.lepto, 34, -32), rain(CUTS.ahon, CUTS.langis, 38), rain(CUTS.diskarte, SECONDS, 42, -30),
  // Hook.
  f("1521", 0.02, 0.1, 1.9, -15, { out: 0.5 }), f(G("0281.mp3"), 0, 1.8, 3.2, -23, { fx: inside, in: 0.05, out: 0.3 }), f("0183", CUTS.kaya + 0.15, 2.1, 3.4, -22), f(G("hen2.ogg"), CUTS.kaya + 0.45, 2.95, 3.9, -21, { in: 0.04, out: 0.2 }), f("0573", AT.thumb - 0.15, 0.1, 0.6, -22), f("1102", AT.thumb + 0.05, 0.12, 1.0, -16, { out: 0.3 }),
  f("1797", CUTS.jeep, 0.1, 0.5, -19), f("2721", W.hook[4] + 0.62, 0, 0.9, -15, { out: 0.2 }),
  // The nose, the air, the tea.
  f("1521", CUTS.paa, 0.2, 1.3, -25, { out: 0.4 }), f("1685", AT.no, 0, 0.5, -16), f("1797", AT.nose - 0.1, 0.1, 0.5, -18), f("0028", AT.nose + 0.12, 0.05, 1.1, -18, { out: 0.4 }),
  f("0170", CUTS.hinga + 0.05, 4.4, 5.8, -19, { in: 0.05, out: 0.15 }), f("0170", CUTS.hinga + 1.1, 8.6, 9.6, -20, { in: 0.05, out: 0.15 }),
  f("1242", CUTS.abot + 0.1, 0.4, 1.7, -19, { out: 0.15 }), f("1244", AT.suck, 0.2, 1.15, -15, { out: 0.1 }), f("1244", AT.sip + 0.05, 1.0, 2.2, -21, { out: 0.1 }), f("0508", AT.sip + 1.2, 6.2, 7.1, -18, { out: 0.15 }),
  // Air gives, water doesn't.
  f("0573", AT.squeeze - 0.3, 1.35, 1.7, -23), f("1031", AT.squeeze, 0.35, 1.15, -16), f(G("hen.ogg"), AT.squeeze + 0.35, 0.65, 1.3, -20), f("1795", AT.bonk - 0.45, 0.1, 0.5, -20), f("3589", AT.bonk, 0.16, 0.5, -24, { out: 0.35 }), thud(AT.bonk, -7, 0.6), f("2284", AT.bonk + 0.84, 0, 0.8, -21),
  f("1796", AT.head - 0.26, 0.1, 0.4, -18), thud(AT.head, 6, 0.85), f(G("knock2.ogg"), AT.head, 0.46, 0.68, -10), f("0667", AT.head + 0.62, 0.05, 0.7, -17, { out: 0.2 }),
  // The rod.
  f(G("0603.mp3"), CUTS.ikot, 1.6, 1.6 + AT.jam - CUTS.ikot, -21, { fx: inside, in: 0.03, out: 0.02 }), f("1776", AT.jam, 0.02, 0.9, -15, { out: 0.3 }), thud(AT.jam, 4, 0.5), f("0596", AT.jam + 0.42, 2.35, 2.75, -20),
  f("3205", AT.bend - 0.05, 0.9, 1.75, -13, { in: 0.03, out: 0.1 }), f("1801", AT.bend + 0.25, 0.1, 0.7, -21), thud(AT.twin + 0.12, 2, 1.1), f("2284", AT.twin + 0.16, 0, 0.7, -20), f(G("hen.ogg"), AT.twin + 0.75, 0.15, 0.6, -21),
  // START.
  f(G("0281.mp3"), CUTS.patay, 2.5, 2.5 + AT.die - CUTS.patay, -20, { fx: inside, in: 0.04, out: 0.03 }), f("1031", AT.die, 0.35, 1.15, -15), f("0043", AT.die + 0.15, 0.1, 1.2, -27, { out: 0.5 }), f("3113", AT.die + 0.72, 3.55, 5.0, -17, { in: 0.03, out: 0.5 }),
  f("2816", CUTS.huwag, 0.05, AT.slap1 - CUTS.huwag, -21), f("0597", AT.slap1, SLAP[0], SLAP[0] + 0.5, -10, { out: 0.15 }), f(G("hen.ogg"), AT.slap1 + 0.25, 0.15, 0.6, -21), f("1797", AT.slap2 - 0.22, 0.1, 0.4, -19), f("0597", AT.slap2, SLAP[1], SLAP[1] + 0.5, -10, { out: 0.15 }),
  f("2816", CUTS.testing, 1.0, 1.0 + AT.slap3 - CUTS.testing, -20), ...SLAP.map((s, i) => f("0597", AT.slap3 + i * 0.09, s, s + 0.3, i ? -14 : -10, { out: 0.12 })), f(G("rooster.ogg"), AT.slap3 + 0.95, 1.35, 1.95, -21, { in: 0.03, out: 0.1 }),
  // Leg day.
  f("0208", CUTS.tulak + 0.05, 2.3, 3.6, -20), f("1529", CUTS.tulak + 0.55, 0.05, 0.9, -21, { out: 0.3 }), f("1017", AT.coach, 0.05, 0.5, -17), f("1776", AT.coach + 0.2, 0.05, 0.8, -14, { out: 0.3 }), thud(AT.coach + 0.2, 3, 0.55), f("1529", AT.coach + 0.75, 0.05, 0.9, -21, { out: 0.3 }),
  // The gauge.
  f("0507", CUTS.gauge + 0.6, 3, 3 + AT.g8 - CUTS.gauge - 0.4, -27, { in: 0.3, out: 0.2 }), f("1102", AT.g8 + 0.05, 0.12, 0.9, -18, { out: 0.3 }), f("0507", CUTS.tuhod, 12, 12 + AT.g19 - CUTS.tuhod + 0.1, -23, { in: 0.1, out: 0.2 }), f("1102", AT.g19 + 0.05, 0.12, 0.8, -17, { out: 0.3 }), f("1102", AT.g19 + 0.2, 0.12, 0.8, -18, { out: 0.3 }),
  f("1520", CUTS.bawal, 0.05, 1.8, -21, { out: 0.6 }), f("1685", AT.ban, 0, 0.55, -21), thud(AT.ban, -4, 0.8), f("2721", CUTS.bawal + 1.3, 0, 0.5, -23, { fx: inside }), f(G("hen2.ogg"), CUTS.bawal + 1.75, 0.35, 1.4, -21, { out: 0.2 }),
  // The belly.
  f("1795", CUTS.tiyan + 0.5, 0.05, 0.8, -21), f("0270", AT.cm - 0.1, 0.05, 0.4, -19), thud(AT.cm + 0.55, 0, 1), f("0275", AT.cm + 0.58, 0.05, 0.9, -19, { out: 0.3 }), f("1242", CUTS.pusod + 0.1, 0.4, 1.5, -20, { out: 0.2 }), f("0150", AT.wet, 5.45, 6.6, -17, { out: 0.2 }), f("2284", AT.wet + 0.05, 0, 0.8, -19),
  // The rat, the germs, the doctor.
  f("0183", CUTS.daga + 0.05, 4.4, 5.6, -24), f("2125", CUTS.daga + 0.35, 0.05, 0.5, -21), f("1242", AT.pee, 0.45, 2.0, -17, { out: 0.3 }), f("1796", CUTS.lepto, 0.1, 0.7, -20), f("1074", CUTS.lepto + 0.35, 0.15, 0.4, -20), f("1074", CUTS.lepto + 0.65, 1.45, 1.75, -21), f("0028", AT.zero - 0.1, 0.05, 1.0, -19, { out: 0.4 }),
  f(G("hen.ogg"), CUTS.doh + 0.35, 0.15, 0.6, -21), thud(AT.check + 0.3, 2, 1.2), f("1797", AT.check + 0.36, 0.08, 0.5, -17), f("3211", AT.check + 0.5, 1.4, 2.0, -21, { in: 0.04, out: 0.1 }),
  // The oil.
  f("1521", CUTS.ahon, 0.15, 1.2, -17, { out: 0.4 }), f("0270", CUTS.langis + 0.2, 0.05, 0.6, -20), f("1074", AT.drip, 0.15, 0.45, -17), f("1189", CUTS.latte + 0.05, 0.45, 1.0, -20), f("1244", CUTS.latte + 0.95, 0.2, 0.9, -23, { out: 0.1 }), thud(AT.not, 6, 0.7), f("1588", AT.not, 0, 0.28, -10), f(G("hen.ogg"), AT.not + 0.3, 0.9, 1.7, -19),
  // Goto.
  f("2371", CUTS.diskarte + 0.05, 4.4, 5.0, -26, { in: 0.03, out: 0.15 }), f("1017", AT.stop, 2.15, 2.75, -17), thud(AT.stop, 1, 0.9), f(G("hen2.ogg"), AT.stop + 0.5, 0.95, 1.7, -22, { out: 0.1 }), f("1193", CUTS.goto + 0.1, 8.9, 10.4, -21, { in: 0.04, out: 0.3 }), f("0144", CUTS.goto, 5.5, 7.2, -30, { in: 0.1, out: 0.2 }), f("1244", CUTS.goto + 0.9, 0.2, 0.85, -21, { out: 0.1 }),
  // Cavite.
  f("1521", CUTS.hoy + 0.5, 0.15, 1.3, -21, { out: 0.5 }), f("1529", CUTS.hoy + 1.15, 0.05, 1.0, -22, { out: 0.3 }), f("0028", AT.cavite + 0.3, 0.05, 1.0, -16, { out: 0.4 }), f("0028", AT.cavite + 0.62, 0.05, 1.0, -17, { out: 0.4 }), f(G("rooster.ogg"), AT.crow, 2.72, 3.95, -13, { in: 0.03, out: 0.2 }), f("1520", AT.crow + 1.35, 0.05, 1.2, -20, { out: 0.6 }),
];
const BAND = TIPS + "SidewaysSamba.mp3";
/** The band from `a` to `b`, taken up where it left off. */
const play = (parts: [number, number][]): Bit[] => { let from = 0.05; return parts.map(([a, b], i) => { const x = f(BAND, a, from, from + b - a, -22, { in: i ? 0.015 : 0.005, out: 0.02 }); from += b - a; return x; }); };
export const music: Bit[] = play([[0, W.hook[4] + 0.02], [CUTS.paa, AT.bonk], [CUTS.ikot, AT.bend - 0.05], [CUTS.huwag, AT.slap3], [CUTS.tulak, AT.pee], [CUTS.doh, AT.not], [CUTS.diskarte, AT.stop], [CUTS.goto, W.hoy[0] - 0.05], [W.hoy[1], SECONDS]]);
