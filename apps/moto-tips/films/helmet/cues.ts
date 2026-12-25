// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

export const CUTS = {
  tinda: 0, pwede: W.hook[1] - 0.12, depende: W.hook[2] - 0.12, ulo: W.hook[3] - 0.12, takip: W.takip[0] - 0.12, kaldero: W.takip[1] - 0.12, balde: W.takip[3] - 0.12, pakwan: W.takip[5] - 0.12,
  batas: W.sticker[0] - 0.12, hanap: W.sticker[2] - 0.12, marka: W.sticker[4] - 0.12, peke: W.peke[0] - 0.12, scan: W.peke[1] - 0.12, app: W.peke[2] - 0.12, wala: W.peke[3] - 0.12, multo: W.peke[4] - 0.12,
  multa: W.multa[0] - 0.12, bagsak: W.multa[2] - 0.12, doble: W.multa[4] - 0.1, mahal: W.multa[5] - 0.12, siko: W.siko[0] - 0.12, hinto: W.siko[1] - 0.12, ligtas: W.siko[2] - 0.12,
  sakay: W.ulam[0] - 0.12, ulam: W.ulam[1] - 0.12, nahuli: W.ulam[2] - 0.12, kinse: W.ulam[3] - 0.12, ulit: W.ulam[4] - 0.12, suot: W.strap[0] - 0.12, sombrero: W.strap[2] - 0.12, daliri: W.strap[3] - 0.12,
  foam: W.foam[0] - 0.12, isa: W.foam[1] - 0.12, tapal: W.foam[2] - 0.12, palit: W.foam[3] - 0.12, dati: W.foam[4] - 0.12, aral: W.pag[0] - 0.12, uwi: W.pag[4] - 0.12, gastos: W.renta[0] - 0.12, bahay: W.renta[2] - 0.12, teka: W.teka[0] - 0.12, ikaw: W.teka[3] - 0.12, hanapin: W.teka[3] + 0.95,
};
export const AT = {
  tag: W.hook[1] + 0.05, scale: W.hook[4] + 0.02, pot: W.takip[1] + 0.12, tong: W.takip[1] + 0.62, no1: W.takip[2] + 0.02, pail: W.takip[3] + 0.12, no2: W.takip[4] + 0.02, melon: W.takip[5] + 0.12, no3: W.takip[6] + 0.45,
  price: W.sticker[1] + 0.95, back: W.sticker[3] - 0.25, ps: W.sticker[4] + 0.03, icc: W.sticker[5] + 0.1, off: W.peke[0] + 0.62, beam: W.peke[1] + 0.45, red: W.peke[3] + 0.22, puff: W.peke[4] + 0.1,
  fine1: W.multa[1] + 0.05, fine2: W.multa[3] + 0.03, twice: W.multa[4] + 0.12, sum: W.multa[6] - 0.05, stop: W.siko[1] + 0.05, safe: W.siko[2] + 0.42, halo: W.siko[3] + 0.05, caught: W.ulam[2] + 0.05, again: W.ulam[4] + 0.05,
  lift: W.strap[1] + 0.35, brim: W.strap[2] + 0.08, finger: W.strap[3] + 0.42, ok: W.strap[4] + 0.3, nut1: W.foam[1] + 0.42, nut2: W.foam[1] + 1.22, bin: W.foam[3] + 0.28, fresh: W.foam[3] + 0.72, no: W.foam[4] + 0.75,
  pct: W.pag[2] + 0.05, home: W.pag[4] + 0.05, cross: W.renta[1] + 0.12, lamp: W.renta[2] + 0.1, brain: W.renta[3] + 0.0, look: W.teka[1] + 0.05, face: W.teka[3] + 0.02, pat: W.teka[3] + 1.1, pat2: W.teka[3] + 1.6, elbow: W.teka[3] + 2.25,
};
export { SECONDS };
