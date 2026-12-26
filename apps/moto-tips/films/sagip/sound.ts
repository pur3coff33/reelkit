// What each sound is and where it falls (picture times come from cues.ts). Recordings only, and few: this one is quiet. The band waits until help is being called.
import { band, type Bit, cluck, f, idle, klik, pop, skid, swish, thud } from "../../lib/foley";
import { AT, BAWAL, BOMBA, CUTS, SECONDS } from "./cues"; import { W } from "./timing.gen";

export const sfx: Bit[] = [
  skid(0.1, -20), idle(0.4, CUTS.lapit, -28), f("2205", 0.9, 0.1, 1.2, -32), f("0155", 0, 3, 3 + CUTS.ligtas, -33, { in: 0.2, out: 0.3 }), swish(AT.kamay - 0.2, -25),
  ...[0, 0.55, 1.05, 1.5].map((a) => f("0307", CUTS.anim + 0.25 + a, 0, 0.4, -26)), klik(AT.baba + 0.27, -20), cluck(AT.baba + 0.5, -23),
  pop(AT.tatsulok, -18), pop(AT.tatsulok + 0.2, -21), pop(AT.tatsulok + 0.35, -21), skid(AT.para - 0.2, -20), f("2721", AT.para + 0.7, 0, 0.35, -29),
  swish(AT.turo - 0.12, -19), klik(AT.ikaw + 0.05, -21), klik(AT.tenga + 0.3, -20), f("1484", CUTS.numero + 0.05, 0.05, 0.7, -21), pop(CUTS.numero + 0.05, -20), f("1484", W.tawag[4], 0.05, 1.2, -22), pop(W.tawag[4], -20),
  ...BAWAL.flatMap((a) => [f("1685", a + 0.6, 0, 0.5, -22), thud(a + 0.6, -3, 0.5)]),
  f("1588", AT.bukas + 0.3, 0, 0.25, -18), f("0170", W.visor[2] + 0.1, 4.4, 5.8, -21), cluck(AT.sagotNiya + 0.2, -25), f("1682", W.sagot[1], 0, 0.5, -24), klik(AT.hawak + 0.35, -25),
  f("0596", AT.alis + 0.3, 23.5, 24.1, -28), thud(AT.labas + 0.05, -6, 0.4), ...Array.from({ length: Math.floor((CUTS.kausap - CUTS.cpr) * BOMBA) }, (_, i) => thud(CUTS.cpr + (i + 0.25) / BOMBA, -7, 0.4)),
  f("1373", AT.sirena - 0.2, 0.25, 1.55, -27, { in: 0.4, out: 0.5 }), f("1147", AT.sirena, 1, 2.6, -28, { in: 0.4, out: 0.4 }), pop(AT.kit + 0.05, -18), klik(AT.kit + 0.35, -19), cluck(W.follow[4] + 0.4, -22),
];
export const music: Bit[] = band("FeelGoodFeel", [[W.tawag[1], CUTS.visor], [CUTS.sagot, SECONDS - 0.6]], -31);
