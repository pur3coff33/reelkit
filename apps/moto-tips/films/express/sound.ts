// "Slim and None" by Jason Shaw (Audionautix, CC BY 4.0). It stops dead whenever somebody is sent home, for the empty drawer, and for the rooster at the gate.
import { BELT, type Bit, f, GAS, inside, thud, TIPS } from "../../lib/sound";
import { AT, CUTS, SECONDS } from "./cues";
import { W } from "./timing.gen";

const G = (n: string) => GAS + n, hen = (at: number, lv = -20) => f(G("hen.ogg"), at, 0.9, 1.7, lv), beep = (at: number, lv = -16) => f("3527", at, 0, 0.22, lv, { out: 0.02 }), no = (at: number, lv = -16) => f("1685", at, 0, 0.55, lv, { out: 0.1 }), down = (at: number, lv = -14) => f("2359", at - 0.14, 1.06, 2.0, lv, { in: 0.02, out: 0.3 }), up = (at: number, lv = -16) => f("2355", at - 0.05, 0.35, 1.4, lv, { out: 0.3 });
/** Short numbers: ffmpeg takes every piece in one command, and Windows allows it 32,767 characters. */
const tidy = (b: Bit): Bit => ({ ...b, from: Math.round(b.from * 1000) / 1000, to: Math.round(b.to * 1000) / 1000 });
const all: Bit[] = [
  f(G("0603.mp3"), 0, 0.2, 0.2 + AT.arm, -19, { in: 0.03, out: 0.15 }), down(AT.arm, -13), thud(AT.arm, 1, 0.8), f(BELT + "0533.mp3", CUTS.beyond + 0.1, 1.5, 2.7, -23, { in: 0.2, out: 0.3 }), hen(CUTS.sino + 0.5, -21),
  f("1797", AT.flip, 0.05, 0.5, -18), f("1776", AT.clank, 0.05, 0.9, -16, { out: 0.3 }), thud(AT.clank, 0, 0.8), f("3523", AT.clank + 0.4, 0.4, 1.8, -21, { in: 0.05, out: 0.4 }),
  f(G("0603.mp3"), CUTS.glory, 1.8, 1.8 + CUTS.led - CUTS.glory, -21, { in: 0.08, out: 0.06 }), f("2844", CUTS.glory + 1.0, 0.05, 1.0, -21, { out: 0.4 }), f("1801", CUTS.porma, 0.1, 0.7, -19),
  beep(AT.red), no(AT.red + 0.45, -19), no(W.uwi[3] - 0.03, -15), f(G("0603.mp3"), CUTS.uturn + 0.35, 0, 1.1, -25, { fx: inside, in: 0.1, out: 0.4 }),
  beep(CUTS.c399 + 0.18), no(AT.out, -17), f("1242", CUTS.isa, 0.5, 1.7, -23, { out: 0.3 }), thud(W.kulang[2] + 0.05, -2, 0.9), f("1529", AT.drip, 0.05, 0.8, -16, { out: 0.3 }), thud(AT.drip + 0.14, -5, 1), f("1244", AT.sip + 0.18, 0.3, 1.1, -17, { out: 0.1 }),
  f(BELT + "0533.mp3", CUTS.nmaxin, 1.0, 2.3, -19, { in: 0.08, out: 0.4 }), beep(AT.l155), no(AT.l155 + 0.42, -19), f("0103", AT.slam - 0.06, 1.94, 2.8, -14, { out: 0.3 }), f("1776", AT.slam, 0.05, 0.9, -18, { out: 0.3 }), thud(AT.slam, 0, 0.65), no(AT.poke + 0.05, -18),
  f("1484", CUTS.korte + 0.1, 0.05, 1.7, -21, { out: 0.6 }), f("1588", AT.bang1, 0, 0.28, -11), thud(AT.bang1, 0), f("1588", AT.bang2, 0, 0.28, -10), thud(AT.bang2, 1), f("2284", CUTS.bata + 0.25, 0, 0.8, -20, { out: 0.3 }), thud(AT.neq, -1, 0.9), thud(AT.moto + 0.12, -3, 1), thud(AT.kotse + 0.12, -3, 0.9), f("1102", AT.kotse + 0.1, 0.1, 0.7, -21, { out: 0.2 }), f("0667", AT.topple + 0.36, 0, 0.7, -13, { out: 0.2 }), thud(AT.topple + 0.38, 0, 0.8),
  thud(AT.void, 3, 0.75), f("1588", AT.void, 0, 0.2, -15), f("0670", AT.squash, 4.05, 4.75, -14, { out: 0.1 }), f("1797", AT.squash + 0.32, 0.05, 0.5, -19), f("0670", AT.dunk, 11.45, 12.0, -16),
  f("0078", CUTS.cape, 3, 3 + AT.limp - CUTS.cape, -25, { in: 0.08, out: 0.5 }), f("1795", CUTS.cape + 0.1, 0.1, 0.8, -20), f("2143", AT.zap, 0.02, 0.45, -14), f("2284", AT.limp + 0.05, 0.05, 0.9, -18, { fx: "asetrate=33000,aresample=48000,", out: 0.4 }),
  f("0670", AT.shake, 5.1, 5.55, -17), f("2284", AT.spring, 0, 0.9, -14, { out: 0.3 }), f("0785", AT.spring + 0.18, 13.6, 14.3, -18, { out: 0.2 }), thud(AT.mask + 0.1, 0, 0.95), hen(AT.mask + 0.75, -20),
  ...[0, 2].map((i) => thud(CUTS.dice + 0.36 + i * 0.09, -1, 0.9 + i * 0.08)), ...[0, 1, 2].map((i) => thud(AT.roll + 0.3 + i * 0.09, 0, 0.85 + i * 0.08)), f("2844", W.bakit[0] + 0.66, 0.05, 0.9, -21, { out: 0.3 }), ...[0.2, 0.7, 1.2].map((d, i) => f("2355", CUTS.hanap + d, 0.36, 0.8, -20 - (i % 2) * 2, { out: 0.1 })),
  f("3211", AT.open + 0.45, 1.1, 1.9, -17, { in: 0.08, out: 0.2 }), f("1020", AT.moth, 1.2, 1.2 + CUTS.japan - AT.moth, -18, { in: 0.05, out: 0.15 }), hen(AT.moth + 1.2, -20),
  f(BELT + "0533.mp3", CUTS.japan, 1.0, 1.9, -22, { in: 0.1, out: 0.4 }), up(AT.jp), beep(AT.jp, -17), f(G("0603.mp3"), CUTS.malay, 0.2, 1.1, -23, { in: 0.05, out: 0.3 }), up(AT.my), beep(AT.my, -17), f("0193", AT.coins, 12.1, 13.6, -15, { out: 0.3 }), down(AT.vn, -12), no(AT.vn + 0.12, -15),
  ...[0, 2, 4].map((i) => thud(CUTS.listahan + 0.2 + i * 0.1, -4, 0.85 + i * 0.05)), beep(AT.one, -15), f("1926", AT.one + 0.3, 0, 0.9, -20, { out: 0.3 }), f(G("0281.mp3"), CUTS.tulay, 2, 2 + CUTS.cavitex - CUTS.tulay, -26, { fx: inside, in: 0.1, out: 0.2 }), beep(AT.c110, -16), f("1102", AT.pasok, 0.1, 1.1, -17, { out: 0.3 }), hen(AT.pasok + 0.3, -21),
  f(G("0281.mp3"), CUTS.cavitex, 4, 4 + CUTS.ligaw - CUTS.cavitex, -27, { fx: inside, in: 0.1, out: 0.3 }), f("1102", CUTS.cavitex + 1.0, 0.1, 0.9, -21, { out: 0.2 }), f("0164", W.ligaw[0] + 1.5, 0.05, 0.55, -16), f("2721", CUTS.cavitex + 2.4, 0, 0.7, -23, { out: 0.2 }), thud(AT.n273, 2, 0.75), f("0258", AT.cal - 0.3, 0, 0.5, -24), f("1102", AT.cal + 0.1, 0.1, 0.8, -22), thud(AT.p83, 2, 0.8), f("1074", AT.p83 + 0.12, 0.12, 0.34, -18), f("1074", AT.p83 + 0.28, 1.42, 1.64, -19),
  f("3205", AT.nose, 1.3, 2.35, -15, { in: 0.05, out: 0.15 }), f("0785", CUTS.papel + 0.05, 1.35, 2.1, -18, { out: 0.2 }), f("1797", AT.lens - 0.2, 0.05, 0.5, -20), hen(AT.lens + 0.3, -21), f("0629", AT.peel, 3.12, 3.85, -13, { out: 0.1 }), 
  f(G("hen2.ogg"), CUTS.hoy + 0.15, 0.05, 1.1, -19, { out: 0.1 }), beep(AT.zero, -14), up(AT.up, -14), f(G("rooster.ogg"), W.hoy[3] + 1.2, 2.72, 3.9, -15, { in: 0.03, out: 0.2 }), f(G("hen.ogg"), CUTS.dulo + 0.42, 0.15, 1.0, -17, { out: 0.1 }), beep(AT.uwi, -15), no(AT.uwi + 0.12, -14), f("0433", AT.uwi + 0.42, 0, SECONDS - AT.uwi - 0.42, -15, { out: 0.12 }),
];
export const sfx = all.map(tidy);
const BAND = TIPS + "SlimAndNone.mp3";
// The band plays on from where it stopped: [from, to] on the film's clock.
const parts: [number, number][] = [[0, W.uwi[3] - 0.03], [CUTS.c399, AT.out - 0.02], [CUTS.isa, AT.slam], [CUTS.korte, AT.topple + 0.36], [CUTS.basura, AT.open + 0.45], [CUTS.japan, AT.vn], [CUTS.listahan, AT.nose], [CUTS.papel, CUTS.hoy], [CUTS.takbo, AT.uwi]];
let at = 0.05; export const music: Bit[] = parts.map(([a, b]) => { const x = f(BAND, a, at, at + b - a, -22, { in: 0.01, out: 0.02 }); at += b - a; return tidy(x); });
