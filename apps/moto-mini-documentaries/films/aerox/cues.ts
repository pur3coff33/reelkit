// What happens when, in seconds; read by the picture and the sound. Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";
export const CUTS = {
  btn: 0, pindot0: W.hook[1] - 0.1, teka: W.hook[2] - 0.08, clutch: W.tanong[0] - 0.14, kambyo: W.tanong[1] - 0.1, gears: W.tanong[2] - 0.1, ano: W.tanong[3] - 0.12,
  flick: W.lolo[0] - 0.14, y97: W.y97[0] - 0.14, una: W.y97[1] - 0.1, dos: W.y97[2] - 0.1, gp: W.porma[0] - 0.14, limit: W.porma[1] - 0.1, d97: W.disc97[0] - 0.14, d97b: W.disc97[1] - 0.1,
  later: W.y17[0] - 0.14, m17: W.y17[1] - 0.12, m17b: W.y17[2] + 0.2, cc155: W.spec[0] - 0.14, liq: W.spec[1] - 0.1, gulong: W.spec[2] - 0.1, mio: W.spec[3] - 0.12, piga: W.ugali[0] - 0.14, takbo: W.ugali[1] + 0.1,
  loob: W.cvt[0] - 0.14, belt: W.cvt[2] - 0.12, ikot: W.bola[0] - 0.14, fly: W.bola[1] - 0.12, sikip: W.bola[2] - 0.1, akyat: W.bola[3] - 0.1, hagdan: W.rampa[0] - 0.14, rampa: W.rampa[1] - 0.1, pasya: W.rampa[3] - 0.12,
  s18: W.y18[0] - 0.14, s18b: W.y18[0] + 0.85, s18c: W.y18[0] + 1.6, abs: W.y18[1] - 0.12, key: W.y18[2] - 0.1, stop: W.y18[3] - 0.1, hilera: W.ubos[0] - 0.14, sold: W.ubos[1] - 0.1,
  y21: W.y21[0] - 0.14, mukha: W.y21[1] - 0.1, tank: W.y21[2] - 0.1, fon: W.y21[3] - 0.12, fon2: W.y21[3] + 0.95, likod: W.drum[0] - 0.14, drum: W.drum[1] - 0.1, lolod: W.drum[2] - 0.12, lolod2: W.drum[3] - 0.1,
  aerial: W.clark[0] - 0.14, pista: W.clark[1] - 0.12, pistc: W.clark[2] - 0.1, bago: W.clark[3] + 0.3, bago2: W.clark[3] + 1.65, d25: W.y25[0] - 0.14, wala: W.y25[1] - 0.12, gaya: W.y25[2] + 0.15,
  sp: W.sp[0] - 0.14, tcs: W.sp[2] - 0.1, pindutan: W.sp[3] - 0.12, pindutan1: W.sp[3] + 1.05, pindutan2: W.sp[4] - 0.12, y26: W.y26[0] - 0.14, purple: W.y26[1] - 0.12, balik: W.balik[0] - 0.14,
  ysp: W.motor[0] - 0.14, wbola: W.motor[1] - 0.1, motor: W.motor[2] - 0.12, motor2: W.motor[3] - 0.08, pindot1: W.pindot[0] - 0.12, buka: W.pindot[1] - 0.12, baba: W.pindot[2] - 0.1, hatak: W.pindot[4] - 0.12, wgear: W.sagot[0] - 0.14, baitang: W.sagot[2] - 0.1,
  tayo: W.joke[0] - 0.14, tapon: W.joke[2] - 0.1, dagdag: W.joke[3] - 0.12, ulit: W.joke[4] - 0.1, ikaw: W.ikaw[0] - 0.14, pindot2: W.ikaw[2] - 0.12,
};
const P = W.pindot[0];
export const AT = {
  press0: [W.hook[1] + 0.3, W.hook[1] + 0.62, W.hook[1] + 0.94], lever: W.tanong[0] + 0.45, x: W.tanong[1] + 0.25, off: W.tanong[2] + 0.15,
  flips: [0, 1, 2, 3, 4, 5].map((i) => CUTS.flick + 0.12 + i * 0.36), stuck: W.porma[2] + 0.1, front: W.disc97[1] + 0.02, rear: W.disc97[1] + 0.45, count: CUTS.later + 0.1,
  tagP: W.cvt[1] + 0.05, tagB: W.cvt[2] + 0.05, throwOut: W.bola[1] + 0.35, close: W.bola[2] + 0.1, climb: W.bola[3] + 0.05, hops: [0, 1, 2, 3].map((i) => CUTS.hagdan + 0.3 + i * 0.27), hindi: W.rampa[4] - 0.02,
  sold: W.ubos[2] + 0.55, tank: W.y21[2] + 0.35, flash: CUTS.bago, fall: W.y25[1] + 0.75, press1: W.sp[3] + 1.75, press1b: W.sp[4] + 0.6, bolaOff: W.motor[1] + 0.3, slide: W.motor[2] + 0.05, push: W.motor[2] + 0.55,
  press: P + 0.35, open: W.pindot[1] + 0.05, drop: W.pindot[2] + 0.02, rpm: W.pindot[3] - 0.05, steps: [0, 1, 2].map((i) => W.sagot[2] + 0.05 + i * 0.32), down: [0, 1, 2].map((i) => W.sagot[3] + 0.25 + i * 0.32),
  toss: W.joke[2] + 0.25, tag: W.joke[3] + 0.9, rise: W.joke[4] + 0.15, press2: W.ikaw[2] + 0.35,
};
export { SECONDS };
