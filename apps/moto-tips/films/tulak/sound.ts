// What each sound is and where it falls (picture times come from cues.ts). Recordings only; the band stops dead at the water bottles and picks up after "hydrated".
import { band, type Bit, cluck, crash, crow, f, idle, klik, pop, skid, swish, thud } from "../../lib/foley";
import { AT, CUTS, SECONDS } from "./cues"; import { W } from "./timing.gen";

export const sfx: Bit[] = [
  idle(0, CUTS.mali, -24), cluck(1.4, -22), klik(AT.tama, -15), pop(AT.mali, -14), thud(AT.mali, 2, 0.6), cluck(AT.mali + 0.3, -20), idle(CUTS.pusta, AT.bangga, -24), swish(AT.bitaw, -21), swish(W.hilig[0], -23), swish(W.hilig[1], -22), swish(W.hilig[2], -21),
  crash(AT.bangga - 0.02, -13), thud(AT.bangga, 5, 0.7), f("1529", AT.bangga + 0.12, 0.1, 0.9, -15), pop(AT.bangga + 0.3, -18), pop(AT.bangga + 0.52, -20), f("1242", AT.bangga + 0.55, 0.4, 1.7, -20, { out: 0.2 }), f("1242", CUTS.tubig, 0.45, 2.0, -21, { in: 0.1, out: 0.3 }),
  idle(CUTS.manok, CUTS.saan, -24), klik(AT.tulak, -14), swish(AT.tulak + 0.25, -17), crow(AT.iwas + 0.35, -19), cluck(W.saan[1] + 0.2, -20), swish(AT.palad, -18), pop(AT.bagsak, -16), cluck(AT.bagsak + 0.1, -16), swish(AT.kanan, -21), swish(AT.kaliwa, -19),
  klik(AT.itulak, -13), swish(AT.itulak + 0.3, -20), klik(AT.itulak2, -13), swish(AT.itulak2 + 0.3, -20), idle(CUTS.alam, CUTS.ensayo, -24), swish(AT.baboy - 0.5, -16), skid(AT.baboy - 0.4, -23), cluck(AT.baboy + 0.3, -18), idle(CUTS.ensayo, SECONDS - 0.4, -26), klik(AT.ulit, -18), swish(AT.ulit + 0.2, -22),
];
export const music: Bit[] = band("FatCaps", [[0.02, AT.bangga - 0.03], [CUTS.manok, SECONDS - 0.8]]);
