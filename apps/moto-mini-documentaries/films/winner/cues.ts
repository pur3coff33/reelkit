// What happens when, in seconds; read by the picture and the sound. Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";
export const CUTS = {
  h1: 0, h2: W.hook[1] - 0.1, h3: W.hook[2] - 0.1, h4: W.hook[3] - 0.1,
  apat: W.twist[0] - 0.14, iisa: W.twist[2] - 0.14, isa: W.twist[4] - 0.14, hula: W.hula[0] - 0.14,
  y15: W.y15[0] - 0.14, y15b: W.y15[1] + 0.35, liquid: W.y15[2] - 0.12, six: W.y15[3] - 0.12, cams: W.y15[4] - 0.12, rr: W.y15[5] - 0.12, rrr: W.y15[6] - 0.12,
  mapa: W.y16[0] - 0.14, vn: W.y16[3] - 0.14, indo: W.y16[4] - 0.12, my: W.y16[5] - 0.12, mydecal: W.y16[6] - 0.12,
  teka: W.teka[0] - 0.14, meron: W.teka[2] - 0.12, tandaan: W.teka[3] - 0.12,
  y19: W.y19[0] - 0.14, y19b: W.y19[1] + 0.75, gag: W.y19[2] - 0.12, honda: W.y19[4] - 0.12, under: W.y19[5] - 0.1,
  clue: W.gulong[0] - 0.14, t80: W.gulong[2] - 0.12, t120: W.gulong[3] - 0.1,
  vn19: W.huli[0] - 0.14, vn19b: W.huli[1] - 0.05, tayo: W.huli[2] - 0.14, hintay: W.huli[3] - 0.1,
  y24: W.y24[0] - 0.14, y24b: W.y24[1] - 0.12, key: W.y24[2] - 0.12, abs: W.y24[3] - 0.12, slipper: W.y24[4] - 0.12,
  down: W.slip[0] - 0.14, dulas: W.slip[1] - 0.12, kapit: W.slip[2] - 0.12,
  champ: W.champ[0] - 0.14, tropeo: W.champ[1] - 0.12, nga: W.champ[3] - 0.14,
  y26: W.y26[0] - 0.14, wr: W.y26[1] - 0.12, fair: W.y26[2] - 0.12, fair2: W.y26[2] + 0.95, led: W.y26[3] - 0.12, disc: W.y26[4] - 0.12, wavy: W.y26[4] + 0.72,
  sino: W.sino[0] - 0.14, una: W.una[0] - 0.12, sonic: W.una[2] - 0.12, sonic2: W.una[2] + 1.2,
  web: W.file[0] - 0.14, fname: W.file[1] + 0.3, huli: W.file[3] - 0.1,
  pareho: W.pareho[0] - 0.14, iba: W.iba[0] - 0.14,
  buksan: W.loob[0] - 0.14, quad: W.loob[1] - 0.14,
  pinoy: W.joke[0] - 0.14, birth: W.joke[1] - 0.12, boyet: W.joke[2] - 0.12, nanay: W.joke[3] - 0.12, tsin: W.joke[5] - 0.1,
  ikaw: W.tanong[0] - 0.14, tanong: W.tanong[1] - 0.12, ulit: SECONDS - 0.62,
};
export const AT = {
  four: [0, 1, 2, 3].map((i) => CUTS.apat - 0.12 + i * 0.36), slaps: [0, 1, 2, 3].map((i) => W.twist[2] + 0.35 + i * ((W.twist[4] - W.twist[2] - 0.75) / 3)),
  r: W.y15[6] - 0.1, pin: { VN: W.y16[3] + 0.05, ID: W.y16[4] + 0.6, MY: W.y16[5] + 0.3 }, cool: W.y15[2] - 0.05,
  wing: W.y19[2] + 0.12, lamps: W.y19[3] + 0.12, off: W.y19[4] - 0.18,
  w80: W.gulong[2] + 1.1, w120: W.gulong[3] + 0.75, months: [W.huli[2] + 0.1, W.huli[3] + 0.9],
  slide: W.slip[0] + 0.35, cup: CUTS.tropeo - 0.24, tatak: W.champ[3] - 0.02,
  spot: [0, 1, 2, 3].map((i) => W.sino[0] + i * ((W.una[0] - W.sino[0] - 0.25) / 4)), wheel: W.una[0] - 0.3,
  type: W.file[1] + 0.35, mark: W.file[2] - 0.05, stampHuli: W.file[3] - 0.02,
  split: [W.pareho[0], W.pareho[1]], same: W.pareho[2], diff: W.pareho[3], link: [W.iba[0] + 0.1, W.iba[1]], not: W.iba[2], eq: W.iba[3],
  tops: W.loob[3] - 0.1, pips: W.loob[4] - 0.05, tag1: W.joke[1], tag2: W.joke[2] + 0.35, shout: W.joke[4] - 0.05, throw: W.joke[5] + 0.35, write: W.tanong[2] - 0.1,
};
/** Crank angle of the engines, turning together. */
export const crank = (t: number) => t * 5.2;
export { SECONDS };
