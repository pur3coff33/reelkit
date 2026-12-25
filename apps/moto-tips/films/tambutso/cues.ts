// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

export const CUTS = {
  pipe: 0, bilis: W.hook[1] - 0.1, videoke: W.hook[2] - 0.1, baguio: W.hook[4] - 0.1, line: W.race[0] - 0.12, go: W.race[4] - 0.02, tie: W.ayan[0] - 0.9, dyno: W.dyno[0] - 0.12, swap: W.dyno[2] - 0.12, wala: W.dyno[4] - 0.12,
  dagdag: W.dagdag[0] - 0.12, ingay: W.dagdag[3] - 0.12, lakas: W.nanay[0] - 0.12, nanay: W.nanay[2] - 0.12, hagis: W.aray[0] + 1.0, lto: W.lto[0] - 0.12, huli: W.lto[2] - 0.12, tenga: W.tenga[0] - 0.12, orasan: W.tenga[2] - 0.12,
  gabi: W.manok[0] - 0.12, manok: W.manok[2] - 0.12, pansin: W.pansin[0] - 0.12, ngiti: W.pansin[1] - 0.12, helmet: W.helmet[0] - 0.12,
};
export const AT = {
  blast: 0.3, launch: W.hook[3] + 0.7, bang: W.race[4], stockS: W.race[1], openS: W.race[2], ingay: W.ayan[1] + 0.1, off1: W.dyno[2] + 0.35, off2: W.dyno[3] + 0.35, zero: W.dyno[4] + 0.35, hp: W.dagdag[1], tuner: W.dagdag[2], full: W.dagdag[4], poof: W.nanay[1] + 0.1, fly: W.nanay[3] - 0.15, smack: W.aray[0] - 0.14, reply: W.aray[0] + 1.85, db: W.lto[1], pasa: W.lto[2] + 0.75, huli: W.lto[3] + 0.4, ring: W.tenga[1], min: W.tenga[2], lights: W.manok[1] + 0.15, letter: W.manok[3], walk: W.manok[3] + 1.0, mura: W.pansin[1], smile: W.pansin[2] + 0.15, turn: W.helmet[1] + 0.1, tap: W.helmet[1] + 1.1,
};
/** The race: both cross the line together at `end`. */
export const RACE = { start: AT.bang, end: CUTS.tie + 0.25 };
export { SECONDS };
