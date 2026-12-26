// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

export const CUTS = {
  hook: 0, krimen: W.krimen[0] - 0.12, wala: W.krimen[3] - 0.12, sino: W.sino[0] - 0.12, suspek: W.suspek[0] - 0.12, noon: W.noon[0] - 0.12, noon2: W.noon[2] + 1.9, lakas: W.lakas[0] - 0.12, ngayon: W.lakas[1] - 0.12, siya: W.lakas[4] - 0.12,
  usok: W.usok[0] - 0.12, halo: W.usok[1] - 0.12, ulap: W.usok[4] - 0.12, alibi: W.alibi[0] - 0.12, gas: W.gas[0] - 0.12, sabay: W.gas[1] - 0.12, jeep: W.jeep[0] - 0.12, lampas: W.jeep[3] - 0.12, batas: W.batas[0] - 0.12, higpit: W.batas[1] - 0.12,
  bilang: W.bilang[0] - 0.12, sagot: W.sagot[0] - 0.12, huli: W.sagot[3] - 0.12, paalam: W.paalam[0] - 0.12, buhay: W.buhay[0] - 0.12, dulo: W.follow[0] - 0.12,
};
export const AT = {
  labas: 0.3, liit: W.krimen[0], ingay: W.krimen[1] - 0.05, bilis: W.krimen[2] + 0.1, tanda: W.krimen[4], lente: W.sino[1] + 0.2, s1: W.suspek[1] - 0.02, s2: W.suspek[2] - 0.02, s3: W.suspek[3] - 0.02, litrato: W.suspek[3] + 0.85,
  hila: W.lakas[0] + 0.15, ikot: W.lakas[1] + 0.35, ikot2: CUTS.siya + 0.15, buhos: W.usok[1] + 0.1, sindi: W.usok[3] + 0.05, utak: W.alibi[1] - 0.1, pawis: W.gas[0] + 0.3, talon: W.jeep[3] + 0.55, libro: W.batas[0] + 0.25,
  higpit1: W.batas[1] + 0.15, higpit2: W.batas[2] + 0.1, ilaw: W.bilang[1] + 0.1, bunyag: W.sagot[1] - 0.05, tagas: W.sagot[1] + 0.75, rehas: W.sagot[3] + 0.45, martilyo: W.sagot[3] + 0.95, ubo: W.buhay[0] - 0.72, andar: W.buhay[1] - 0.05, tapos: SECONDS - 1.7,
};
/** Turns of the crank, for the picture and for the pops: how many since the shot's start. */
export const IKOT = 1.42, IKOT2 = 2.05;
export { SECONDS };
