// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

export const CUTS = {
  jug: 0, truck: W.hook[1] - 0.12, ten: W.hook[2] - 0.12, tito: W.tito[0] - 0.12, oxy: W.tito[3] - 0.12, halo: W.twist[0] - 0.12, para: W.twist[3] - 0.12, lever: W.clutch[0] - 0.12, iisa: W.clutch[3] - 0.12,
  ligo: W.ligo[0] - 0.12, sipag: W.ligo[3] - 0.12, kapit: W.kapit[0] - 0.12, ex: W.kapit[2] - 0.12, jaso: W.jaso[0] - 0.12, test: W.jaso[1] - 0.12, delo: W.delo[0] - 0.12, wala: W.delo[2] - 0.12,
  slip: W.slip[0] - 0.12, sigaw: W.slip[1] - 0.12, muni: W.slip[2] - 0.12, pwede: W.pwede[0] - 0.12, sugal: W.pwede[3] - 0.12, tuyo: W.scooter[0] - 0.12, manual: W.scooter[3] - 0.14, tipid: W.tipid[0] - 0.12, tea: W.tipid[2] - 0.12, hoy: W.hoy[0] - 0.7,
};
export const AT = {
  land: 0.32, horn: W.hook[1] + 0.35, cough: W.tito[2] + 0.1, die: W.tito[3] + 0.9, ok: W.twist[1] + 0.35, halo: W.twist[2] + 0.1, pull: W.clutch[1] + 0.1, splash: W.ligo[1] + 0.35, tabo: W.ligo[2] - 0.1, faint: W.ligo[3] + 0.75,
  grip: W.kapit[1] + 0.35, stamp: W.jaso[0] + 1.75, pasado: W.jaso[3] + 0.45, turn: W.delo[1] - 0.25, ma2: W.pwede[2] + 0.45, check: W.pwede[1] + 0.05, dice: W.pwede[4] + 0.15, open: W.scooter[3] - 0.05, hoy: W.hoy[0] - 0.02, pop: W.hoy[2] + 1.0,
};
export { SECONDS };
