// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

const a = 0.12;
export const CUTS = {
  oras: 0, banggaan: W.hook[1] - a, sira: W.hook[2] - a, bakit: W.hook[3] - a,
  japan: W.ring[0] - 0.7, paikot: W.ring[2] - a, tatlo: W.ring[5] - a,
  tawid: W.preno[0] - a, diin1: W.preno[2] - a, diin2: W.preno[4] - a, dulo: W.preno[6] - a,
  phantom: W.multo[0] - 0.45, multo: W.multo[2] - a, atras: W.atras[0] - 0.4, veinte: W.atras[2] - a, sayo: W.atras[3] - a,
  ganda: W.isa[0] - 0.2, isang: W.isa[1] - a, singit: W.isa[3] - a, kalma: W.isa[4] - a, gas: W.isa[5] - a,
  siyempre: W.edsa[0] - 0.3, sobra: W.edsa[2] - a, para: W.edsa[3] - a,
  maynila: W.davao[0] - 0.4, tomtom: W.davao[2] - a, davao: W.davao[5] - a,
  ambag: W.ambag[0] - 0.3, tutok: W.ambag[1] - a, espasyo: W.ambag[2] - a, siksik: W.ambag[3] - a,
  busina: W.busina[0] - 0.4, pader: W.busina[2] - a, tuloy: W.buhay[0] - 0.4, sss: W.buhay[2] - a,
  teka: W.teka[0] - 0.4, gising: W.teka[2] - a, pula: W.teka[3] + 0.85,
};
export const AT = {
  web: W.hook[0] + 0.7, noCrash: W.hook[1] + 0.42, noBreak: W.hook[2] + 0.42, throw: W.hook[4] - 0.05,
  n22: W.ring[1] + 0.02, bar: W.ring[3] + 0.02, barX: W.ring[3] + 0.5, light: W.ring[4] + 0.02, lightX: W.ring[4] + 0.52, clock: W.ring[5], jam: W.ring[6] + 0.05,
  tap: W.preno[1] + 0.1, tap1: W.preno[3] + 0.02, tap2: W.preno[5] + 0.02, stop: W.preno[7] - 0.05, last: W.preno[7] + 0.6,
  ghost: W.multo[1] - 0.05, boo: W.multo[2] + 0.05, back: W.atras[1] - 0.05, kph: W.atras[2] + 0.05, pass: W.atras[3] + 0.55, zero: W.atras[4],
  shine: W.isa[0] + 0.55, steady: W.isa[2], stuck: W.isa[3] + 0.3, calm: W.isa[4] + 0.05, bye: W.isa[4] + 1.0, pct: W.isa[5] + 0.05, coins: W.isa[5] + 1.15,
  wall: W.edsa[0] + 0.55, rain: W.edsa[2] + 0.05, para: W.edsa[4] - 0.35, halt: W.edsa[4] + 0.1, off: W.edsa[5] - 0.02,
  crown: W.davao[0] + 0.35, year: W.davao[3], mnl: W.davao[3] + 0.45, dvo: W.davao[4] + 0.05, thud: W.davao[5] + 0.1,
  can: W.ambag[0] + 0.3, kiss: W.ambag[1] + 0.25, gap: W.ambag[2] + 0.1, in1: W.ambag[3] - 0.02, in2: W.ambag[3] + 0.36, in3: W.ambag[4] + 0.02, mat: W.ambag[4] + 0.3,
  honk: W.busina[0] - 0.02, still: W.busina[1] + 0.5, wallHonk: W.busina[2] + 0.12, crow: W.busina[3] + 0.18, coin: W.buhay[3],
  green: W.teka[0] - 0.1, hoy: W.teka[2], go: W.teka[3] + 0.05, red: W.teka[3] + 1.55, halt2: W.teka[3] + 2.05, web2: W.teka[3] + 2.75,
};
export { SECONDS };
