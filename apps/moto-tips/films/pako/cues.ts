// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

const by = (t: number) => t - 0.12;
const bunot = W.manok[0] + 0.95;
export const CUTS = {
  pako: 0, tanong: by(W.hook[1]), hila: by(W.manok[0]), lipad: bunot,
  lobo: by(W.lobo[1]) - 0.2,
  kasi: by(W.timba[0]), takip: by(W.timba[1]), timba: by(W.timba[2]), ubos: by(W.timba[3]),
  ex: by(W.ex[0]), baon: by(W.ex[1]), hugot: by(W.ex[2]),
  tubeless: by(W.tubeless[0]), matigas: by(W.tubeless[1]), iwan: by(W.tubeless[2]), sakay: by(W.tubeless[3]),
  oo: by(W.lolo[0]), lolo: by(W.lolo[1]), pagong: by(W.lolo[2]),
  interior: by(W.tubo[0]), putok: by(W.tubo[2]), baba: by(W.tubo[3]), tulak: by(W.tubo[4]), gym: by(W.tubo[5]),
  butas: by(W.bula[0]), sabon: by(W.bula[1]), bula: by(W.bula[2]), tsismis: by(W.bula[4]),
  shop: by(W.loob[0]), loob: by(W.loob[1]), saksak: by(W.loob[2]), pansa: by(W.loob[3]), diet: by(W.loob[4]), enero: by(W.loob[5]),
  dalawa: by(W.tapal[0]), kumot: by(W.tapal[2]),
  gilid: by(W.gilid[0]), anim: by(W.gilid[1]), hindi: by(W.gilid[2]), palit: by(W.gilid[3]), move: by(W.gilid[4]),
  likod: by(W.likod[0]), tayo: by(W.likod[1]), ate: by(W.likod[3]), bunso: by(W.likod[4]),
  teka: by(W.teka[0]), layo: by(W.teka[1]), agad: by(W.teka[2]), kanino: by(W.teka[3]), hulog: W.teka[3] + 1.25, ulit: SECONDS - 1.05,
};
export const AT = {
  bunot, bagsak: W.lobo[0] - 0.4, // the nail comes out; the empty rooster lands
  sundot: W.timba[1] + 0.75, tanggal: W.timba[3] + 0.2, // TAKIP; out comes the plug of the pail
  ping1: W.ex[0] + 0.25, ping2: W.ex[0] + 0.62, tusok: W.ex[1] + 0.25, hugot: W.ex[3] + 0.35, // two messages; the nail in the heart, and out
  katok: W.tubeless[1] + 0.3, huwag: W.tubeless[2] + 0.12, bell: W.lolo[1] - 0.1,
  putok: W.tubo[2] + 0.75, pito: W.tubo[5] + 0.15,
  splash: W.bula[1] + 0.2, bula: W.bula[2] + 0.05, bulong: W.bula[4] + 0.05,
  tusokLabas: W.loob[2] + 0.75, tatak: W.loob[3] + 0.15, bigay: W.loob[5] + 0.4,
  una: W.tapal[0] + 0.3, dalawa: W.tapal[0] + 0.75, hilik: W.tapal[3] + 0.1,
  laglag: W.gilid[0] + 0.6, straw: W.gilid[1] + 1.05, ekis: W.gilid[2] + 0.5, langit: W.gilid[3] + 0.1, sino: W.gilid[4] + 0.2,
  tama: W.likod[1] + 0.55, salo: W.likod[2] + 0.55, palo: W.likod[4] + 0.75, // the front wheel meets the nail; the back one; the slipper
  metro: W.teka[1] + 0.35, sulat: W.teka[3] + 0.2, hulog: W.teka[3] + 1.6, gulong: SECONDS - 0.62,
};
export { SECONDS };
