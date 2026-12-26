// What each sound is and where it falls (picture times come from cues.ts). Recordings only; the band stops dead for the barangay's camera.
import { band, type Bit, cluck, crow, f, idle, klik, pop, swish, thud } from "../../lib/foley";
import { AT, CUTS, SECONDS } from "./cues"; import { W } from "./timing.gen";

export const sfx: Bit[] = [
  idle(0, CUTS.ayaw, -24), f("0339", AT.nginig, 0, 0.6, -24, { out: 0.1 }), pop(AT.labo), cluck(AT.labo + 0.3, -21), f("0785", AT.presyo + 0.1, 3.5, 4.1, -20), pop(AT.presyo), f("0339", AT.alog, 0, 0.6, -26, { out: 0.1 }), swish(CUTS.weyter, -22),
  idle(CUTS.makina, CUTS.apple, -20), f("1242", AT.sabog, 0.45, 1.6, -18, { out: 0.2 }), f("0597", AT.itlog + 0.4, 0.18, 0.6, -15), cluck(AT.itlog + 0.55, -17), pop(AT.basag + 0.3), cluck(AT.basag + 0.55, -22), klik(W.selfie[1], -15), swish(W.selfie[2] - 0.05, -21), klik(AT.cctv, -14), f("1588", AT.wanted, 0, 0.25, -13), cluck(AT.wanted + 0.5, -21),
  klik(AT.pindot, -18), klik(AT.pindot + 0.45, -18), pop(AT.ticket - 0.35), f("0785", AT.ticket, 3.5, 4.1, -18), crow(AT.ticket + 0.1, -21), swish(AT.laki, -17), thud(AT.laki + 0.3, 2, 0.7), pop(AT.laki + 0.45), swish(AT.liit, -20), f("0339", AT.buga, 0, 0.6, -25, { out: 0.1 }), f("0573", AT.bulsa + 0.2, 0.05, 0.5, -17), idle(CUTS.dulo, SECONDS - 0.4, -26), pop(AT.tray),
];
export const music: Bit[] = band("FatCaps", [[0.02, AT.cctv - 0.02], [CUTS.mahal, SECONDS - 0.8]]);
