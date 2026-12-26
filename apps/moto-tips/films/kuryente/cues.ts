// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

export const CUTS = {
  hook: 0, sulok: W.sulok[0] - 0.12, isa: W.isa[0] - 0.12, gastos: W.gastos[0] - 0.12, tumba: W.tumba[0] - 0.75, pahinga: W.sulok2[0] - 0.12, hanap: W.sulok2[2] - 0.12, dalawa: W.dalawa[0] - 0.12, bawal: W.bawal[0] - 0.12, multa: W.bawal[3] - 0.12,
  tatlo: W.tatlo[0] - 0.12, karga: W.karga[0] - 0.12, baterya: W.baterya[0] - 0.12, presyo: W.baterya[2] - 0.12, sagot: W.sagot[0] - 0.12, maikli: W.sagot[2] - 0.12, click: W.click[0] - 0.12, kanto: W.trike[0] - 0.12, baguio: W.trike[2] - 0.12, dulo: W.follow[0] - 0.12,
};
export const AT = {
  suntok: [W.hook[1] + 0.2, W.hook[2] + 0.35], pula: W.sulok[1] - 0.05, asul: W.sulok[3] - 0.05, kampana: W.sulok[4] + 0.15, layo: W.isa[1] + 0.1, barya: W.gastos[1] - 0.1, barya2: W.gastos[3] - 0.1, bagsak: W.tumba[0] - 0.42, bilang: W.tumba[0] + 0.75, gas: W.sulok2[1] + 0.35, hatak: W.sulok2[3] + 0.25, edsa: W.dalawa[1],
  hinto: W.bawal[0] + 0.45, daan: W.bawal[2] - 0.1, tiket: W.bawal[3] - 0.05, hingal: W.tatlo[1], takbo: W.karga[1] - 0.2, ubos: W.karga[4] - 0.1, hugot: W.baterya[0] + 0.35, palit: W.baterya[1] + 0.35, presyo: W.baterya[2] + 0.35, himatay: W.baterya[3] + 0.35,
  taas: [W.sagot[0] + 0.3, W.sagot[0] + 0.8], kibit: W.sagot[1] + 0.15, saksak: W.sagot[4] + 0.35, ilaw: W.sagot[5], taasClick: W.click[2] - 0.05, tirik: W.trike[3] - 0.15, dikit: W.follow[1] - 0.05, sali: W.follow[1] + 0.7, tingin: W.follow[3] + 0.1,
};
export { SECONDS };
