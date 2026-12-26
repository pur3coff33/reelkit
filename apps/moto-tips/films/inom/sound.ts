// What each sound is and where it falls (picture times come from cues.ts). Recordings only; the band stops dead twice: while he loads, and when the light turns red.
import { band, type Bit, cluck, crash, crow, f, idle, klik, pop, skid, swish, thud } from "../../lib/foley";
import { AT, CUTS, SECONDS } from "./cues"; import { W } from "./timing.gen";

export const sfx: Bit[] = [
  f("1244", 0.1, 0.2, 0.9, -21, { out: 0.1 }), cluck(AT.iling + 0.05), pop(AT.kotse), swish(W.bilang[2], -21), pop(AT.motor), cluck(AT.bulong + 0.1, -23), swish(AT.tumba + 0.35), thud(AT.tumba + 0.62, 6, 0.5), crash(AT.tumba + 0.64, -18), cluck(AT.tumba + 0.9, -20),
  idle(CUTS.ping, AT.load, -27), pop(W.ping[1], -20), skid(AT.preno, -17), klik(AT.load + 0.25), cluck(AT.load + 1.0, -17), idle(CUTS.track, CUTS.lakad, -26), skid(AT.harang - 0.85, -22), crash(AT.harang, -15), thud(AT.harang, 5, 0.6), skid(AT.harang + 0.15, -20), pop(AT.pasado),
  pop(AT.labs, -20), klik(AT.pula, -13), cluck(AT.pula + 0.5, -21), pop(AT.k05), thud(AT.k0, 6, 0.6), klik(AT.k0, -15), thud(AT.huli, 3, 0.8), crow(AT.huli + 0.12, -21), thud(AT.rehas, 7, 0.9), crash(AT.rehas + 0.02, -18), f("0785", AT.ticket, 3.5, 4.1, -20), f("0170", CUTS.sahig + 0.3, 4.4, 5.8, -21, { in: 0.05, out: 0.15 }), f("0170", CUTS.sahig + 1.8, 8.6, 9.6, -21, { in: 0.05, out: 0.15 }), idle(CUTS.dulo, SECONDS - 0.4, -27),
];
export const music: Bit[] = band("ClowningAround", [[0.02, AT.load], [CUTS.track, AT.pula - 0.02], [CUTS.zero, SECONDS - 0.8]]);
