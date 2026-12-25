// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

const by = (t: number) => t - 0.12;
export const CUTS = {
  baha: 0, kaya: by(W.hook[1]), sabi: by(W.hook[2]), jeep: by(W.hook[4]),
  paa: by(W.ilong[0]), ilong: by(W.ilong[2]),
  hinga: by(W.higop[0]), abot: by(W.higop[2]), tea: by(W.higop[4]),
  hangin: by(W.piga[0]), tubig: by(W.piga[2]), ulo: by(W.piga[4]),
  ikot: by(W.rod[0]), susuko: by(W.rod[1]), baluktot: by(W.rod[3]),
  patay: by(W.start[0]), huwag: by(W.start[1]), testing: by(W.start[3]),
  tulak: by(W.tulak[0]), legday: by(W.tulak[1]),
  gauge: by(W.gauge[0]), tuhod: by(W.gauge[3]), bawal: by(W.gauge[5]),
  tiyan: by(W.tiyan[0]), pusod: by(W.tiyan[3]),
  daga: by(W.daga[0]), lepto: by(W.daga[2]), sugat: by(W.daga[3]), doh: by(W.daga[4]),
  ahon: by(W.latte[0]), langis: by(W.latte[1]), latte: by(W.latte[3]),
  diskarte: by(W.goto[0]), goto: by(W.goto[2]), hoy: by(W.hoy[0]),
};
export const AT = {
  thumb: W.hook[3] - 0.05, // up goes the tropa's thumb
  no: W.ilong[0] + 0.32, nose: W.ilong[2] + 0.12, // the X on the feet; the arrow on the airbox
  suck: W.higop[3] - 0.05, sip: W.higop[4] + 0.12,
  squeeze: W.piga[1] - 0.05, bonk: W.piga[3] - 0.1, head: W.piga[5] + 0.12,
  jam: W.rod[0] + 0.85, bend: W.rod[2] + 0.1, twin: W.rod[3] + 0.05,
  die: W.start[0] + 0.42, slap1: W.start[1] + 0.42, slap2: W.start[2] + 0.5, slap3: W.start[4] + 0.52,
  coach: W.tulak[1] + 0.02, w8: W.gauge[1], g8: W.gauge[2] + 0.02, w19: W.gauge[3], g19: W.gauge[4] + 0.02, ban: W.gauge[5] + 0.05,
  cm: W.tiyan[1] + 0.08, wet: W.tiyan[4] + 0.02, pee: W.daga[1] + 0.42, zero: W.daga[3] + 0.32, check: W.daga[5] + 0.02,
  drip: W.latte[2] + 0.1, not: W.latte[4] + 0.2, stop: W.goto[1] + 0.05, egg: W.goto[2] + 0.4, shout: W.hoy[0] + 0.02, cavite: W.hoy[3] + 0.0, crow: W.hoy[3] + 1.0,
};
export { SECONDS };
