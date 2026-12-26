// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

export const CUTS = { hook: 0, kape: W.kape[0] - 0.12, preno: W.preno[0] - 0.12, lampas: W.lampas[0] - 0.12, tabo: W.tabo[0] - 0.12, sagot: W.sagot[0] - 0.12, layo: W.layo[0] - 0.12, gawin: W.gawin[0] - 0.12, metro: W.gawin[2] - 0.12, dulo: W.follow[0] - 0.12 };
/** He brakes at `preno`, from 22 m/s, and is standing still 4.2 s and 46 m later. */
export const V = 22, BAGAL = 5.24, HINTO = W.preno[1] + V / BAGAL;
export const AT = { preno: W.preno[1], daan: W.preno[1] + 0.75, kwek: W.lampas[0] + 0.35, court: W.lampas[1] + 0.35, brgy: W.lampas[2] + 0.4, tasa: HINTO + 0.55, buhos: W.tabo[1] - 0.05, sampu: W.tabo[3] - 0.1, antok: W.sagot[2], disc: W.sagot[3] - 0.05, iling: W.sagot[4], isa: W.layo[0] + 0.15, tawid: W.layo[2] - 0.62, dalawa: W.layo[2] - 0.1, tuka: W.gawin[2] + 0.35, itlog: W.follow[2] + 0.35 };
/** How fast he is going, and how far he has gone since the brakes. */
export const bilis = (t: number) => (t < AT.preno ? V : Math.max(0, V - BAGAL * (t - AT.preno)));
export const layo = (t: number) => { const s = Math.min(Math.max(t - AT.preno, -9), V / BAGAL); return V * s - (s > 0 ? (BAGAL * s * s) / 2 : 0); };
/** Metres covered `u` seconds after seeing the cat, at `v` m/s, standing still at `d`: 1.5 s of reaction, then even braking. */
export const takbo = (u: number, v: number, d: number) => { if (u < 1.5) return v * Math.max(0, u); const b = d - 1.5 * v, a = (v * v) / (2 * b), s = Math.min(u - 1.5, v / a); return 1.5 * v + v * s - (a * s * s) / 2; };
/** The two test runs play this much faster than life. */
export const BILIS2 = 2.2;
export { SECONDS };
