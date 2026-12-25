// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

const a = 0.12;
export const CUTS = {
  plaza: 0, beyond: W.hook[1] - a, sino: W.hook[2] - a, flip: W.hook[3] - a, glory: W.uwi[0] - 1.0, low: W.uwi[0] + 0.95, porma: W.uwi[1] - a, led: W.uwi[2] - a, uturn: W.uwi[3] - a,
  c399: W.kulang[0] - a, isa: W.kulang[2] - a, kutsara: W.kulang[3] - a, nmaxin: W.nmax[0] - a, shut: W.nmax[2] - a, korte: W.korte[0] - a, martilyo: W.korte[1] - a, bata: W.korte[2] - a, iba: W.korte[3] - a,
  basura: W.void[0] - a, cape: W.void[2] - a, balik: W.void[3] - a, dice: W.bakit[0] - a, hanap: W.bakit[2] - a, wala: W.bakit[4] - a, japan: W.bansa[0] - a, malay: W.bansa[2] - a, viet: W.bansa[5] - a,
  listahan: W.cebu[0] - a, tulay: W.cebu[2] - a, pasok: W.cebu[3] - a, cavitex: W.ligaw[0] - a, dami: W.ligaw[1] - a, pct: W.ligaw[3] - a, ligaw: W.ligaw[4] - a, papel: W.papel[0] - a, sticker: W.papel[2] - a,
  hoy: W.hoy[0] - a, takbo: W.hoy[3] - a, dulo: W.hoy[3] + 1.75,
};
export const AT = {
  arm: W.hook[0] + 0.45, flip: W.hook[3] + 0.05, clank: W.hook[4] + 0.08, red: W.uwi[2] + 0.12, out: W.kulang[1] + 0.02, drip: W.kulang[3] + 0.5, sip: W.kulang[3] + 1.75, l155: W.nmax[1] + 0.05, slam: W.nmax[2] + 0.62, poke: W.nmax[2] + 1.5,
  bang1: W.korte[1] + 0.42, bang2: W.korte[1] + 0.74, neq: W.korte[3] + 0.2, moto: W.korte[4] + 0.35, kotse: W.korte[4] + 0.98, topple: W.korte[4] + 1.42,
  void: W.void[0] + 0.12, squash: W.void[1] - 0.05, dunk: W.void[1] + 0.85, zap: W.void[2] + 0.5, limp: W.void[2] + 1.05, shake: W.void[3] - 0.05, spring: W.void[3] + 0.42, mask: W.void[4] + 0.1,
  roll: W.bakit[1] + 0.3, open: W.bakit[3] + 0.45, moth: W.bakit[4] + 0.15, jp: W.bansa[1] + 0.1, my: W.bansa[3] + 0.02, coins: W.bansa[4] + 0.02, vn: W.bansa[6] + 0.03, one: W.cebu[1] + 0.35, c110: W.cebu[3] + 0.05, pasok: W.cebu[4] - 0.05,
  n273: W.ligaw[1] + 0.05, cal: W.ligaw[2] + 0.05, p83: W.ligaw[3] + 0.05, nose: W.ligaw[4] + 0.55, lens: W.papel[1] + 0.05, peel: W.papel[2] + 0.35, zero: W.hoy[2] + 0.05, up: W.hoy[2] + 0.35, uwi: W.hoy[3] + 2.75,
};
export { SECONDS };
