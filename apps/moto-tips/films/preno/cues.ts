// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

// The brake test runs in real time: 50 km/h, both brakes 16.84 m (2.43 s), rear only 27.78 m (4.00 s).
export const V0 = 50 / 3.6, STOP = [16.84, 27.78] as const, TIME = STOP.map((d) => (2 * d) / V0);
export const CUTS = {
  harap: 0, likod: W.hook[1] - 0.12, sabi: W.hook[2] - 0.12, lang: W.hook[3] - 0.12, semplang: W.hook[4] - 0.12, eksperto: W.tropa[0] - 0.12, chat: W.tropa[1] - 0.12, ligo: W.tropa[3] - 0.12,
  dive: W.bigat[0] - 0.12, jeep: W.bigat[3] - 0.12, gulong: W.dikit[0] - 0.12, dikit: W.dikit[1] - 0.12, timbang: W.dikit[2] - 0.12, nandiyan: W.dikit[3] - 0.12, higit: W.dikit[4] - 0.12,
  malaysia: W.test[0] - 0.12, takbo: W.test[1] - 0.12, hinto: W.test[2] - 0.12, layo: W.test[4] - 0.12, metro: W.jeep[0] - 0.12, dalawa: W.jeep[1] - 0.12,
  bigla: W.piga[0] - 0.12, piga: W.piga[1] - 0.12, calamansi: W.piga[2] - 0.12, hampas: W.piga[3] - 0.12, lipad: W.piga[4] + 0.62, sabay: W.sabay[0] - 0.12, kamay: W.sabay[1] - 0.12, paa: W.sabay[1] + 0.68, diin: W.sabay[2] - 0.12,
  kurbada: W.ingat[0] - 0.12, buhangin: W.ingat[1] - 0.12, basa: W.ingat[2] - 0.12, pasok: W.ingat[3] - 0.12, utak: W.utak[0] - 0.12, late: W.utak[2] - 0.12, habol: W.utak[4] - 0.12,
  lote: W.lote[0] - 0.12, truck: W.lote[2] - 0.12, teka: W.teka[0] - 0.12, palit: W.teka[1] - 0.12, pad: W.teka[2] - 0.12, naku: W.teka[3] - 0.12, chips: W.teka[4] - 0.12, yapak: W.teka[5] + 2.2,
};
export const AT = {
  wag: W.hook[3] + 0.05, flip: W.hook[4] + 0.05, medal: W.tropa[0] + 0.65, msg: W.tropa[2] + 0.02, tub: W.tropa[3] + 0.5, pour: W.tropa[3] + 1.35, brake1: W.bigat[0] + 0.75, sack: W.bigat[1] + 0.05, stop: W.bigat[3] + 0.3,
  kapit: W.dikit[1] + 0.4, drop70: W.dikit[2] + 0.18, plus: W.dikit[4] + 0.02, land: W.dikit[4] + 0.72, go: W.test[5] - TIME[1] - 0.02, tape: W.jeep[0] + 0.3, m11: W.jeep[0] + 0.05, jeep1: W.jeep[1] + 0.42, jeep2: W.jeep[1] + 0.95,
  grab: W.piga[0] + 1.25, slap: W.piga[3] + 0.35, dodge: W.piga[4] + 0.1, wings: W.piga[4] + 0.72, firm: W.sabay[3] + 0.02, ring: W.utak[1] + 0.02, m14: W.utak[3] + 0.12, home: W.utak[4] + 0.62, stop2: W.lote[1] + 0.3, truck: W.lote[3] + 0.05,
  look: W.teka[0] + 0.05, chip: W.teka[5] + 0.02, bite: W.teka[5] + 1.35, halt: SECONDS - 0.75,
};
export { SECONDS };
