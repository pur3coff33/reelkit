// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

export const CUTS = {
  oras: 0, tulog: W.hook[1] - 0.12, tapos: W.hook[2] - 0.12, tilaok: 5.12, lipad: 6.5,
  bakit: W.bakit[0] - 0.12, araw: W.bakit[1] - 0.12, hindi: W.bakit[2] - 0.12, dilim: W.bakit[3] - 0.12,
  loob: W.orasan[0] - 0.12, japan: W.orasan[1] - 0.12, lab: W.orasan[2] - 0.04, parin: W.orasan[4] - 0.12, ikot: W.orasan[5] - 0.12,
  una: W.duty[0] - 0.12, bundy: W.duty[2] - 0.12, duty: W.duty[4] - 0.12,
  para: W.lupa[0] - 0.12, akin: W.lupa[1] - 0.12, titulo: W.lupa[3] - 0.12, sigaw: W.lupa[4] - 0.12,
  ranggo: W.boss[0] - 0.12, boss: W.boss[1] - 0.12, pila: W.boss[2] - 0.12, opisina: W.boss[4] - 0.12,
  absent: W.promo[0] - 0.12, kapalit: W.promo[1] - 0.12, promo: W.promo[2] - 0.12,
  lakas: W.lakas[0] - 0.12, metro: W.lakas[2] - 0.12, lagari: W.lakas[3] - 0.12,
  bingi: W.tenga[0] - 0.12, tuka: W.tenga[1] - 0.12, plugs: W.tenga[3] - 0.12, ikaw: W.tenga[4] - 0.12,
  uwi: W.ilaw[0] - 0.12, ilaw: W.ilaw[2] - 0.12, sala: W.ilaw[3] - 0.12,
  milyon: W.dami[0] - 0.12, dagat: W.dami[1] - 0.12, dalawa: W.dami[2] - 0.12, sayo: W.dami[4] - 0.12,
  gising: W.trabaho[0] - 0.12, trabaho: W.trabaho[2] - 0.12,
  teka: W.teka[0] - 0.1, linggo: W.teka[1] - 0.08, dayoff: W.teka[2] - 0.08, hoy: W.teka[3] - 0.05, wakas: 88.75,
};
export const AT = {
  sikat: 4.35, crow: 5.28, crow2: 6.62, x: W.bakit[2] + 0.02, pinto: W.orasan[0] + 0.75, dim: W.orasan[3] + 0.1, chorus: W.orasan[4] + 0.05, oras24: W.orasan[5] + 1.25,
  gap: W.duty[1] + 0.05, tres: W.duty[2] + 0.35, kuwatro: W.duty[3] + 0.05, on: W.duty[4] + 0.25,
  sign: W.lupa[1] + 0.1, blow: W.lupa[2] + 0.1, tatak: W.lupa[3] + 0.6, yell: W.lupa[4] + 0.3, korona: W.boss[0] + 0.75, bossCrow: W.boss[1] + 0.35, desk: W.boss[4] + 0.25,
  sign2: W.promo[0] + 0.45, upo: W.promo[1] + 0.35, promoted: W.promo[2] + 0.12, db: W.lakas[1] + 0.1, tape: W.lakas[2] + 0.05, cut: W.lakas[3] + 0.75,
  shout: W.tenga[0] + 0.35, open: W.tenga[1] + 0.35, close: W.tenga[2] + 0.35, plug: W.tenga[3] + 0.35, wala: W.tenga[5] + 0.02,
  doce: W.ilaw[1] + 0.1, stop: W.ilaw[1] + 0.75, sing: W.ilaw[2] + 0.75, flash: W.ilaw[4] + 0.1, m1: W.dami[0] + 0.02, m2: W.dami[0] + 0.45, m3: W.dami[0] + 0.95, m4: W.dami[0] + 1.45, two: W.dami[3] + 0.05, look: W.dami[4] + 0.95,
  baba: W.trabaho[1] + 0.25, buwan: W.trabaho[2] + 0.2, dayoff: W.teka[2] + 0.1, inhale: W.teka[3] + 0.35, blast: 88.95,
};
export { SECONDS };
