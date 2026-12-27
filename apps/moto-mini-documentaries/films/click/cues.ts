// What happens when, in seconds; read by the picture and the sound. Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";
export const CUTS = {
  order: 0, lunch: W.hook[1] - 0.1, rider: W.hook[2] - 0.1, click: W.hook[3] - 0.1, kanino: W.kanino[0] - 0.12, mapa: W.kanino[1] - 0.12,
  biro: W.biro[0] - 0.14, pamb: W.biro[1] - 0.12, paano: W.biro[3] - 0.12,
  y15: W.y15[0] - 0.14, y15b: W.y15[1] - 0.08, cool: W.y15[2] - 0.12, inj: W.y15[3] - 0.1,
  bagay: W.iss[0] - 0.14, tulog: W.iss[1] - 0.12, pihit: W.iss[3] - 0.12, andar: W.iss[4] - 0.08, tatlo: W.tanda[0] - 0.14, mak: W.tanda[1] - 0.12, pawis: W.tanda[2] - 0.1,
  upuan: W.box[0] - 0.14, helmet: W.box[2] - 0.12, pizza: W.box[3] - 0.1, likod: W.box[4] - 0.12,
  y18: W.y18[0] - 0.14, porma: W.y18[1] - 0.1, kapatid: W.y18[2] - 0.1, i150: W.y18[3] - 0.1, mura: W.mura[0] - 0.14, mas: W.mura[2] - 0.12,
  y20: W.y20[0] - 0.14, lock: W.y20[1] - 0.06, angkas: W.y20[2] - 0.1, lipat: W.y20[3] + 0.5, hpi: W.hpi[0] - 0.14, marami: W.hpi[1] + 0.3,
  cebu: W.cebu[0] - 0.14, grupo: W.cebu[2] - 0.1, hatid: W.cebu[3] - 0.1, fee: W.cebu[4] - 0.14,
  y22: W.y22[0] - 0.14, y22b: W.y22[1] - 0.05, valves: W.y22[2] - 0.12, v3: W.v3[0] - 0.14, usb: W.v3[1] - 0.12, bat: W.v3[2] - 0.12,
  y26: W.y26[0] - 0.14, mak26: W.y26[1] - 0.12, may: W.export[0] - 0.14, camb: W.export[2] - 0.12, camb2: W.export[2] + 1.05, street: W.bago[0] - 0.14, n160: W.bago[1] - 0.12, n160b: W.bago[1] + 0.85,
  teka: W.teka[0] - 0.14, dito: W.teka[1] - 0.12, para: W.teka[3] - 0.12, kanya: W.kanya[0] - 0.14, pamilya: W.kanya[1] - 0.12, iba: W.kanya[2] - 0.12, ngayon: W.kanya[3] - 0.1,
  wakas: W.pahinga[0] - 0.14, segundo: W.pahinga[2] - 0.12, ting: W.tanong[0] - 1.25, ikaw: W.tanong[0] - 0.14, kumain: W.tanong[2] - 0.12,
};
/** `off`: the engine has been still for three seconds; `rest`: the rider hasn't, quite. */
export const AT = {
  ping: 0.12, drop: CUTS.lunch + 0.42, box: W.biro[2] - 0.1, cool: CUTS.cool + 0.35, spray: CUTS.inj + 0.3, count: CUTS.tulog + 0.2, off: W.iss[2] + 0.1, twist: W.iss[3] + 0.1, green: CUTS.andar + 0.05,
  hel: CUTS.helmet + 0.42, piz: CUTS.pizza + 0.42, snap: W.box[4] + 0.5, minus: W.mura[2] + 0.35, bye: CUTS.angkas + 0.55, swap: CUTS.lipat + 0.25, libre: W.cebu[5] - 0.02, plug: W.v3[1] + 0.55, put: CUTS.mak26 + 0.75, open: CUTS.may + 0.55,
  lid: W.teka[1] + 0.35, flip: W.kanya[0] + 0.05, note: CUTS.pamilya + 0.2, rest: CUTS.segundo + 0.25, tiles: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => CUTS.ikaw - 0.05 + i * 0.16), poll: CUTS.kumain + 0.15, tap: W.tanong[2] + 1.15,
};
export { SECONDS };
