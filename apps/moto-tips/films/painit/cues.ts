// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

export const CUTS = {
  singko: 0, kalan: W.hook[1] - 0.12, sinaing: W.hook[2] - 0.12, titig: W.titig[0] - 0.12, sorry: W.titig[2] - 0.12, tulala: W.titig[3] + 1.25, carb: W.dati[0] - 0.12, lunes: W.dati[3] - 0.12, ecu: W.fi[0] - 0.12, minuto: W.minuto[0] - 0.12, dahan: W.minuto[2] - 0.12,
  birit: W.birahin[0] - 0.12, takbo: W.birahin[1] - 0.12, likod: W.birahin[3] - 0.12, idle: W.idle[0] - 0.12, init: W.idle[2] - 0.12, gulong: W.idle[3] - 0.12, zero: W.zero[0] - 0.12, usok: W.usok[0] - 0.12,
  start: W.bukas[0] - 0.12, helmet: W.bukas[2] - 0.12, gloves: W.bukas[3] - 0.12, alis: W.bukas[4] - 0.12, tapos: W.bukas[5] - 0.12, tulog: W.tulog[0] - 0.12, welcome: W.welcome[0] - 0.12,
};
export const AT = {
  ring: 0.12, flame: W.hook[1] + 0.35, lid: W.hook[3] + 0.05, clock: W.titig[0] + 0.2, puff: W.titig[3] + 2.35, cough: W.dati[1] + 0.35, wake: W.dati[2] + 0.35, snooze: W.dati[4] + 0.35, bowl: W.fi[1], pour: W.fi[2] + 0.1, ding: W.minuto[1] - 0.05, whistle: W.birahin[0] + 0.1, up: W.birahin[2], back: W.birahin[3] + 0.15,
  fanoff: W.idle[1], hot: W.idle[2], heart: W.idle[4] + 0.1, zero: W.zero[2], key: W.bukas[1], helmet: W.bukas[2] + 0.02, gloves: W.bukas[3] + 0.02, go: W.bukas[4] + 0.02, done: W.bukas[5] + 0.7, bed: W.tulog[0] + 0.1, off: W.welcome[0] + 1.55,
};
export { SECONDS };
