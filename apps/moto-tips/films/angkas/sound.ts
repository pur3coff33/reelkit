// What each sound is and where it falls (picture times come from cues.ts). Recordings only; the band stops dead when the bus does, and at the label.
import { band, type Bit, cluck, crash, f, idle, klik, pop, skid, swish, thud } from "../../lib/foley";
import { AT, CUTS, SECONDS } from "./cues"; import { W } from "./timing.gen";

export const sfx: Bit[] = [
  swish(AT.lundag), thud(AT.lundag + 0.42, 3, 0.6), cluck(AT.lundag + 0.6, -21), f("0785", AT.ticket, 3.5, 4.1, -18), pop(AT.ampao), cluck(W.multa[3] + 0.8, -20), thud(AT.ekis, 3, 0.8), pop(AT.tanong), pop(AT.tanong + 0.16), pop(AT.tanong + 0.32),
  skid(AT.preno, -15), swish(AT.lipad, -14), thud(AT.lipad + 0.45, 7, 0.6), crash(AT.lipad + 0.47, -17), cluck(AT.lipad + 0.85, -20), idle(CUTS.tuloy, AT.hinto, -27), skid(AT.hinto, -18), f("1588", AT.untog, 0, 0.25, -14), cluck(AT.untog + 0.35, -21), pop(AT.kapit + 0.1), pop(AT.kapit + 0.4), skid(AT.hinto2, -22),
  thud(AT.airbag, 4, 0.8), cluck(AT.airbag + 1.4, -21), pop(W.tatlo[0], -20), pop(W.tatlo[0] + 0.15, -20), pop(W.tatlo[0] + 0.3, -20), klik(AT.paa + 0.4), klik(AT.yakap + 0.55), f("0596", AT.luwag, 23.5, 24.1, -21), pop(AT.kasya, -14), klik(AT.kasya + 0.12), f("0111", AT.dating + 0.1, 0, 0.7, -21, { out: 0.1 }), skid(AT.dating + 0.3, -20), idle(CUTS.dulo, SECONDS - 0.4, -26),
];
export const music: Bit[] = band("PlumbersRag", [[0.02, AT.lipad], [CUTS.tuloy, AT.airbag - 0.02], [CUTS.tatlo, SECONDS - 0.8]]);
