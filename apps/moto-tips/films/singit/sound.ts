// What each sound is and where it falls (picture times come from cues.ts). Recordings only; the band stops dead for the folded scooter.
import { band, type Bit, cluck, crash, crow, f, idle, klik, pop, swish, thud } from "../../lib/foley";
import { AT, CUTS, SECONDS } from "./cues"; import { W } from "./timing.gen";

export const sfx: Bit[] = [
  idle(0, CUTS.salamin, -24), f("0111", 0.5, 0, 0.9, -23, { out: 0.2 }), cluck(1.5, -22), klik(AT.okM, -15), klik(AT.okB, -15), cluck(W.kasya[2] + 0.4, -22), cluck(AT.wala + 0.35, -20), swish(AT.abot, -23), thud(AT.hep, 3, 0.6), crow(AT.hep + 0.05, -20),
  ...[2, 3, 4, 5].map((i) => thud(W.taguan[i], 1, 0.7)), ...[0, 1, 2, 3, 4].map((i) => klik(W.laro[0] + 0.5 * i, -21)), f("0111", AT.busina, 0, 1.4, -13, { out: 0.2 }), cluck(AT.busina + 0.25, -17), f("3211", AT.liko + 0.6, 1.0, 2.0, -20), crash(AT.ipit - 0.05, -20),
  idle(CUTS.fold, AT.alis + 0.6, -20), pop(AT.fold, -13), klik(AT.fold + 0.12, -16), cluck(AT.fold + 1.2, -20), swish(AT.bukas, -16), pop(AT.kaway + 0.1, -21), swish(AT.yuko, -21), cluck(AT.yuko + 0.75, -20), f("3523", CUTS.multo, 0.4, 1.85, -18, { in: 0.05, out: 0.15 }),
  idle(CUTS.likod, SECONDS - 0.4, -26), swish(AT.atras + 0.1, -22), f("0111", AT.sikip + 0.2, 0, 0.9, -20, { out: 0.2 }), cluck(AT.sikip + 0.9, -21),
];
export const music: Bit[] = band("SneakySnooper", [[0.02, AT.alis], [CUTS.mukha, CUTS.multo], [CUTS.likod, SECONDS - 0.8]]);
