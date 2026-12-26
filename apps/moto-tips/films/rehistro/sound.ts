// What each sound is and where it falls (picture times come from cues.ts). Recordings only; the band stops dead for the diagnosis.
import { band, type Bit, cluck, crow, f, idle, klik, pop, skid, swish, thud } from "../../lib/foley";
import { AT, CUTS, SECONDS } from "./cues"; import { W } from "./timing.gen";

export const sfx: Bit[] = [
  idle(0, CUTS.multa, -27), pop(AT.one, -14), thud(AT.ikaw, 2, 0.7), cluck(AT.ikaw + 0.2, -21), skid(AT.hinto - 0.55, -20), f("0785", AT.ticket, 3.5, 4.1, -18), swish(AT.lipad, -18), swish(AT.lipad + 0.3, -20), swish(AT.lipad + 0.6, -22), pop(AT.hiya, -20), pop(AT.hiya + 0.25), cluck(AT.hiya + 0.45, -22),
  f("0170", AT.inhale, 4.4, 5.0, -15, { in: 0.05, out: 0.1 }), f("0170", AT.exhale, 8.6, 9.4, -14, { in: 0.03, out: 0.15 }), cluck(AT.exhale + 0.35, -21), swish(AT.puno, -21), pop(AT.salaan), cluck(AT.salaan + 0.65, -18), f("0111", AT.utot, 0, 0.5, -15, { out: 0.12 }), cluck(AT.utot + 0.4, -20),
  pop(W.buwan[1]), klik(AT.d1), klik(AT.d2), klik(AT.d0), pop(W.linggo[0] + 0.3, -20), pop(W.linggo[1]), pop(W.linggo[2]), pop(W.linggo[3]), pop(W.linggo[4]), crow(AT.sakto, -22), idle(CUTS.dulo, SECONDS - 0.4, -27),
];
export const music: Bit[] = band("90SecondsOfFunk", [[0.02, AT.utot - 0.45], [CUTS.buwan, SECONDS - 0.8]]);
