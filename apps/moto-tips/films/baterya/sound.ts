// What each sound is and where it falls (picture times come from cues.ts). Recordings only; the band stops dead when the automatic says no.
import { band, type Bit, cluck, crow, f, idle, klik, pop, swish, thud } from "../../lib/foley";
import { AT, CUTS, SECONDS } from "./cues"; import { W } from "./timing.gen";

export const sfx: Bit[] = [
  klik(AT.pindot, -18), klik(AT.pindot + 0.48, -18), klik(AT.pindot + 0.96, -18), cluck(W.hook[2] + 0.4, -21), klik(W.klik[0], -12), klik(W.klik[1], -12), klik(W.klik[2], -12), thud(AT.bago + 0.28, 1, 0.6), pop(W.klik[4], -19), thud(AT.teka, 3, 0.6), crow(AT.teka + 0.05, -20),
  f("1430", CUTS.kain + 0.1, 25.1, 25.6, -20), f("1430", CUTS.kain + 0.65, 25.1, 25.6, -20), klik(AT.ilaw, -12), cluck(AT.ilaw + 0.2, -17), pop(AT.butas, -20), f("1242", AT.butas + 0.05, 0.45, 2.0, -21, { in: 0.05, out: 0.2 }), swish(AT.silip, -23), cluck(AT.silip + 0.6, -21),
  pop(W.higop[0]), pop(W.higop[1]), pop(W.higop[2]), f("1244", W.higop[3], 0.2, 1.15, -19), f("1244", W.higop[3] + 1.0, 0.2, 1.15, -20), f("1244", AT.ikot + 0.5, 0.2, 1.15, -19), f("0208", W.tulak[0] + 0.2, 2.3, 3.6, -21, { out: 0.2 }), f("0170", AT.bulacan + 0.35, 4.4, 5.8, -20), klik(AT.klik, -12), klik(AT.klik + 0.35, -12), cluck(AT.iling + 0.15, -20),
  klik(AT.alis, -15), swish(AT.alis + 0.05, -22), pop(AT.una, -18), klik(AT.una + 0.45, -18), pop(AT.huli, -18), klik(AT.huli + 0.45, -15), klik(AT.kabit + 0.35, -13), idle(CUTS.takbo, CUTS.garahe, -23), swish(W.takbo[1] + 0.35, -22), swish(W.takbo[1] + 0.9, -23), idle(CUTS.garahe, AT.ekis, -21), thud(AT.ekis, 3, 0.8), idle(CUTS.dulo, SECONDS - 0.4, -26), f("0208", AT.tropa + 1.0, 2.3, 3.6, -23, { in: 0.1, out: 0.2 }),
];
export const music: Bit[] = band("OkeyDokeySmokey", [[0.02, AT.ilaw - 0.02], [CUTS.timba, AT.klik - 0.02], [CUTS.negative, SECONDS - 0.8]]);
