// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

const by = (t: number) => t - 0.12;
export const CUTS = {
  bida: 0, kalawang: by(W.hook[1]), tahimik: by(W.hook[2]), iyak: by(W.hook[3]),
  lakas: by(W.kayod[0]), dito: by(W.kayod[1]), kayod: by(W.kayod[2]), pogi: by(W.kayod[3]),
  manual: by(W.kilo[0]), odo: by(W.kilo[2]), eleksyon: by(W.kilo[3]),
  ulan: by(W.ulan[0]), ulit: by(W.ulan[1]), parang: by(W.ulan[2]), kili: by(W.ulan[3]), pabaya: by(W.ulan[4]), lahat: by(W.ulan[5]),
  panlinis: by(W.gaas[0]), gasolina: by(W.gaas[1]), gaas: by(W.gaas[2]), bawal: by(W.gaas[3]),
  goma: by(W.goma[0]), sira: by(W.goma[2]),
  cleaner: by(W.brush[0]), brush: by(W.brush[1]), sipilyo: by(W.brush[2]), kapatid: by(W.brush[3]),
  lube: by(W.lube[0]), luma: by(W.lube[1]), dumi: by(W.lube[2]),
  sniper: by(W.luwag[0]), mm: by(W.luwag[2]), luwag: by(W.luwag[3]), kalas: by(W.luwag[4]), garter: by(W.luwag[5]),
  patay: by(W.daliri[0]), ospital: by(W.daliri[1]), katorse: by(W.daliri[2]), ikot: by(W.daliri[3]), siyam: by(W.daliri[4]),
  saglit: by(W.minuto[0]), filter: by(W.minuto[1]), teka: by(W.teka[0]), isa: by(W.teka[1]), leeg: by(W.teka[3]),
};
export const AT = {
  look: W.hook[2] + 0.35, drip: W.hook[3] + 0.15, plop: W.hook[4] + 0.1, // the rider looks away; the chain weeps into a tabo
  arrow: W.kayod[1] + 0.05, heave: W.kayod[2] + 0.1, wink: W.kayod[3] + 0.35,
  open: W.kilo[0] + 0.55, page: W.kilo[1] + 0.05, roll: W.kilo[2] + 0.05, tick: W.kilo[2] + 1.35, vote: W.kilo[4] + 0.45,
  spray: W.ulan[1] + 0.12, lift: W.ulan[3] + 0.3, fume: W.ulan[4] + 0.1, faint: W.ulan[5] + 0.45,
  no1: W.gaas[1] + 0.55, no2: W.gaas[2] + 0.42, ban: W.gaas[3] + 0.18, roll2: W.gaas[4] + 0.1,
  fit: W.goma[1] - 0.05, swell: W.goma[2] + 0.1, crack: W.goma[2] + 0.72,
  foam: W.brush[0] + 0.25, scrub: W.brush[1] + 0.2, no3: W.brush[2] + 0.35, gulp: W.brush[3] + 0.5,
  shine: W.lube[0] + 0.85, black: W.lube[1] + 0.3, splat: W.lube[2] + 0.3,
  ring: W.luwag[0] + 0.35, tape: W.luwag[2] + 0.1, sag: W.luwag[3] + 0.1, off: W.luwag[4] + 0.3, brief: W.luwag[5] + 0.75, bagsak: W.luwag[5] + 1.75,
  key: W.daliri[0] + 0.55, count: W.daliri[2] + 0.05, near: W.daliri[3] + 0.15, flips: W.daliri[4] + 0.05,
  gleam: W.minuto[0] + 0.2, snap: W.minuto[1] + 0.35, freeze: W.teka[0] + 0.1, neck: W.teka[1] + 0.2, bling: W.teka[3] + 0.3, cock: W.teka[3] + 0.95, clank: SECONDS - 1.35,
};
export { SECONDS };
