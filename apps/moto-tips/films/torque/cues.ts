// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

export const CUTS = {
  hook: 0, kalabawK: W.sulok[0] - 0.12, kabayoK: W.sulok[2] - 0.12, kariton: W.sulok[4] - 0.12, takbo: W.takbo[0] - 0.12, layo: W.takbo[2] - 0.12, hinto: W.hinto[0] - 0.12, daan: W.kalabaw[0] - 0.12, tulak: W.torque[0] - 0.12, dami: W.torque[2] - 0.12,
  panalo: W.panalo[0] - 0.12, sapatos: W.sapatos[0] - 0.12, hakbang: W.sapatos[2] - 0.12, lipad: W.lipad[0] - 0.3, sagot: W.sagot[0] - 0.12, gear: W.gear[0] - 0.12, kuwarta: W.gear[3] - 0.12, gawin: W.gawin[0] - 0.12, huli: W.gawin[3] - 0.12, dulo: W.follow[0] - 0.12,
};
export const AT = {
  hingal: W.hook[1] + 0.4, sombrero: W.sulok[1] + 0.1, numero: W.sulok[3] + 0.1, higop: W.sulok[5] - 0.1, go: W.takbo[0] + 0.3, tirik: W.hinto[1] - 0.1, dulas: W.hinto[1] + 0.35, tapat: W.kalabaw[1] - 0.2, tulak: W.torque[1] + 0.05, dami: W.torque[3] - 0.35, korona: W.panalo[0] + 0.55, bawi: W.panalo[1] - 0.05,
  tanggal: W.sapatos[0] + 0.45, suot: W.sapatos[1] + 0.2, lingon: W.lipad[0] + 0.55, tapon: W.lipad[0] + 0.95, tanong: W.sagot[0] + 0.5, kambyo: W.sagot[2] - 0.05, angat: W.gear[1] - 0.05, angat2: W.gear[3] + 0.1, baba: W.gawin[1] + 0.25, bitin: W.gawin[3] + 0.15, dating: W.follow[1] - 0.2, tingin: W.follow[3] + 0.15,
};
export { SECONDS };
