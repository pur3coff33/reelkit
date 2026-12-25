// "I Like Peanuts" by Jason Shaw (Audionautix, CC BY 4.0), stopping dead for the hazards, the seen and our own budots (lib/budots.ts). The winkers click with a real relay, on the flash.
import { type Bit, f, GAS, inside, thud, TIPS } from "../../lib/sound";
import { AT, CUTS, SECONDS } from "./cues";
import { W } from "./timing.gen";

const C = CUTS, G = (n: string) => GAS + n, click = (at: number, to: number, lv = -17) => f("1021", at, 0.075, Math.min(11.5, 0.075 + to - at), lv, { out: 0.03 }), idle = (at: number, to: number, lv = -25) => f(G("0281.mp3"), at, 2, 2 + to - at, lv, { fx: inside, in: 0.1, out: 0.15 }), pop = (at: number, lv = -18) => f("1074", at, 0.17, 0.4, lv, { out: 0.08 }), swish = (at: number, lv = -20) => f("1797", at, 0.05, 0.5, lv);
export const sfx: Bit[] = [
  idle(0, C.ilaw, -23), click(AT.on, C.bagal), idle(C.ilaw, C.bagal, -27),
  f("2371", AT.stop - 0.4, 5.7, 6.1, -25, { in: 0.03, out: 0.12 }), idle(AT.pass - 1.3, AT.pass + 1.2, -20), f(G("rooster2.ogg"), AT.pass + 0.05, 2.5, 3.9, -18, { in: 0.05, out: 0.3 }), f("1832", AT.pass - 0.5, 0, 0.22, -20, { out: 0.04 }),
  click(AT.left, C.labas), click(AT.right, C.kailan), pop(W.kailan[2] - 0.05), click(AT.past + 0.1, C.agad), click(AT.early, C.hazard), idle(C.agad, C.hazard, -26),
  click(AT.hazard, C.lampas, -14), pop(W.hazard[1] + 0.08, -16), f("1832", W.hazard[2] + 0.75, 0, 0.22, -19, { out: 0.04 }), swish(AT.miss - 0.1, -18), click(C.lampas, AT.miss + 0.5, -20),
  f(G("hen.ogg"), C.budots + 1.75, 0.2, 0.95, -18), click(C.patay, AT.off), thud(AT.off, -3, 0.9), thud(AT.fall + 0.42, 1, 0.8), f("0339", AT.fall + 0.45, 0, 0.6, -20, { out: 0.2 }),
  click(C.crush, C.wala), f(G("knock2.ogg"), AT.msg[0], 0.212, 0.42, -18), f(G("knock2.ogg"), AT.msg[1], 0.212, 0.42, -18), thud(AT.msg[2], -1, 0.75), f("3523", AT.msg[2] + 0.25, 0.4, 1.9, -24, { in: 0.05, out: 0.5 }), idle(C.dulo, SECONDS, -23),
];
const BAND = TIPS + "ILikePeanuts.mp3", parts: [number, number][] = [[0, C.hazard], [C.lampas, C.budots], [C.patay, AT.msg[2]], [C.dulo, SECONDS]];
let at = 0.05; export const music: Bit[] = [...parts.map(([a, b]) => { const x = f(BAND, a, at, at + b - a, -22, { in: 0.01, out: 0.02 }); at += b - a; return x; }), f("budots", C.budots, 0.03, 0.03 + C.patay - C.budots, -15, { out: 0.01 })];
