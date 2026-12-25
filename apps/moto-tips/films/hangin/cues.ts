// What happens when, in seconds; read by the picture (scene.ts) and the sound (sound.ts). Hung on the narrator's phrases (W).
import { SECONDS, W } from "./timing.gen";

export const CUTS = {
  dating: 0, sosyal: W.hook[1] - 0.12, iyak: W.hook[2] - 0.12, hinga: W.libre[0] - 0.12, grid: W.libre[1] - 0.12, libre: W.libre[2] - 0.12, sub: W.libre[3] - 0.12, saan: W.plane[0] - 0.12, eroplano: W.plane[1] - 0.12, takeoff: W.plane[2] - 0.12,
  singaw: W.claim[0] - 0.12, totoo: W.claim[1] - 0.12, tambay: W.claim[3] - 0.5, nums: W.nums[0] - 0.12, lamang: W.diff[0] - 0.12, chicharon: W.diff[3] - 0.12, flat: W.prob[0] - 0.12, ubos: W.prob[2] - 0.12, kelan: W.mangga[0] - 0.12, pisil: W.mangga[2] - 0.12, mangga: W.mangga[3] - 0.1,
  kulang: W.kulang[0] - 0.12, liko: W.kulang[1] - 0.12, pudpod: W.kulang[2] - 0.1, gas: W.kulang[3] - 0.1, linggo: W.gawin[0] - 0.12, check: W.gawin[1] - 0.1, lamig: W.gawin[2] - 0.05, manual: W.gawin[3] - 0.12, paypay: W.gawin[5] - 0.12, go: W.sulit[0] - 0.12, fishball: W.sulit[2] - 0.12, teka: W.teka[0] - 0.12, hoy: W.teka[3] - 0.12,
};
export const AT = {
  hat: W.hook[1] + 0.05, tissue: W.hook[3] + 0.1, n78: W.libre[1] + 0.1, tag: W.libre[2] + 0.05, bell: W.libre[3] + 0.45, land: W.plane[1] + 0.35, lift: W.plane[3] - 0.1, true: W.claim[1] + 0.05, drop1: W.nums[1] + 0.1, drop2: W.nums[3] - 0.1, psi: W.diff[1] + 0.05, year: W.diff[2] + 0.05, bend: W.diff[4] - 0.35, burp: W.prob[2] + 0.1, dead: W.prob[3] + 0.05,
  squeeze: W.mangga[2] + 0.35, fruit: W.mangga[3] + 0.05, gauge: W.gawin[1] + 0.1, ice: W.gawin[2] + 0.35, open: W.gawin[4] - 0.15, fan: W.gawin[6] - 0.2, green: W.sulit[1] - 0.05, dip: W.sulit[3] + 0.15, look: W.teka[0] + 0.1, toot: W.teka[1] + 0.12, toot2: W.teka[2] + 0.15, hoy: W.teka[3] + 0.02, fly: W.teka[4] - 0.2, pop: W.teka[4] + 1.35,
};
export { SECONDS };
