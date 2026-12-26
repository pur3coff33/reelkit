// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

export const CUTS = { hook: 0, manok: W.manok[0] - 0.75, sticker: W.sticker[0] - 0.12, bakal: W.bakal[0] - 0.12, hindi: W.hindi[0] - 0.12, cbs: W.cbs[0] - 0.12, dulas: W.dulas[0] - 0.12, abs: W.abs[0] - 0.12, sagot: W.sagot[0] - 0.12, liko: W.sagot[2] - 0.12, panel: W.panel[0] - 0.12, wala: W.wala[0] - 0.12, dulo: W.follow[0] - 0.12 };
export const AT = { flex: W.manok[0] - 0.1, dikit: W.sticker[1] + 0.35, preno: W.bakal[2] + 0.15, tumba: W.bakal[2] + 0.5, lapag: W.hindi[1] + 0.75, hila: W.cbs[3] + 0.1, dulas: W.dulas[0] + 0.75, pitik: W.abs[1] + 0.3, iwas: W.sagot[3] - 0.2, susi: W.panel[1] + 0.25, turo: W.panel[2] + 0.35, a: W.wala[1] + 0.1, b: W.wala[2] + 0.1, dagdag: W.follow[1] + 0.5 };
/** The ABS lets go and grabs again: brake pressure 0..1 at `t`. The first two are slow, for the words; the rest are quick. */
export const TAPS = [W.abs[2] + 0.02, W.abs[3] + 0.02];
export const kapit = (t: number) => (t < TAPS[0] ? 0 : t < W.abs[4] ? (TAPS.some((a) => t >= a && t < a + 0.42) ? 1 : 0) : 0.5 + 0.5 * Math.sign(Math.sin((t - W.abs[4]) * 6.283 * 6)));
export { SECONDS };
