// Small sounds and music beds the shorts share, all from recordings already in assets/sound (which ones: each film's post.md).
import { type Bit, f, GAS, inside, thud, TIPS } from "./sound";

export const idle = (at: number, to: number, lv = -25): Bit => f(`${GAS}0281.mp3`, at, 2, 2 + to - at, lv, { fx: inside, in: 0.1, out: 0.15 });
export const pop = (at: number, lv = -18): Bit => f("1074", at, 0.17, 0.4, lv, { out: 0.08 });
export const swish = (at: number, lv = -20): Bit => f("1797", at, 0.05, 0.5, lv);
export const klik = (at: number, lv = -16): Bit => f("1021", at, 0.045, 0.17, lv, { out: 0.04 });
export const beep = (at: number, lv = -22): Bit => f("1832", at, 0, 0.22, lv);
export const skid = (at: number, lv = -18): Bit => f("2371", at, 5.7, 6.1, lv);
export const crash = (at: number, lv = -16): Bit => f("0339", at, 0, 0.6, lv, { out: 0.2 });
export const crow = (at: number, lv = -16): Bit => f(`${GAS}rooster2.ogg`, at, 2.5, 3.9, lv, { out: 0.2 });
export const cluck = (at: number, lv = -18): Bit => f(`${GAS}hen.ogg`, at, 0.2, 0.95, lv, { out: 0.1 });
/** A track played in pieces: it stops dead between them and picks up where it left off. */
export function band(track: string, parts: [number, number][], lv = -22): Bit[] { let at = 0.05; return parts.map(([a, b]) => { const x = f(`${TIPS}${track}.mp3`, a, at, at + b - a, lv, { in: 0.01, out: 0.02 }); at += b - a; return x; }); }
export { type Bit, f, GAS, inside, thud };
