// What each sound is and where it falls (picture times come from cues.ts). Recordings only. The band stops when their eyes meet: that is the gap for a love song, put on in Facebook.
import { band, type Bit, cluck, crash, crow, f, idle, klik, pop, swish, thud } from "../../lib/foley";
import { AT, CUTS, SECONDS } from "./cues"; import { W } from "./timing.gen";

export const sfx: Bit[] = [
  idle(0, CUTS.lapad, -24), swish(W.hook[1], -21), thud(AT.tama, 4, 0.7), crow(AT.tama + 0.1, -17), thud(AT.tama + 0.82, 1, 0.6), cluck(AT.tama + 0.95, -19), idle(CUTS.lapad, CUTS.tingin, -28), cluck(W.lapad[1] + 0.9, -22),
  f("2284", AT.lingon + 0.2, 0, 0.9, -20), f("2284", AT.kindat, 0, 0.9, -21), f("1031", AT.kindat + 0.4, 0.35, 0.8, -24), cluck(CUTS.lapit + 0.4, -20), cluck(CUTS.lapit + 1.2, -18), swish(AT.bangga - 0.3, -16), crash(AT.bangga, -13), thud(AT.bangga, 5, 0.7), crow(AT.bangga + 0.15, -18),
  f("0359", CUTS.aray + 0.15, 2.85, 3.6, -25), f("3527", W.ex[0] + 0.25, 0, 0.2, -16), f("1417", W.ex[1] + 0.05, 0, 0.2, -18), klik(AT.balik, -13), f("3527", AT.balik + 0.08, 0, 0.2, -17),
  idle(CUTS.sagot, CUTS.gawin, -26), swish(AT.kaliwa, -20), swish(AT.kaliwa + 0.4, -23), swish(AT.kanan, -20), swish(AT.kanan + 0.4, -23), pop(W.sunod[0] + 0.25, -20), pop(W.sunod[1] + 0.05, -20), pop(W.sunod[2] + 0.05, -20), idle(CUTS.gawin, CUTS.dulo, -25), swish(AT.daan, -19), f("1021", AT.daan + 0.75, 0.045, 0.17, -24), cluck(AT.daan + 0.5, -21),
  idle(CUTS.dulo, SECONDS - 0.3, -28), thud(AT.pangalan + 0.1, 0, 0.6), pop(AT.pangalan, -17), f("2284", AT.kindat2, 0, 0.9, -21), f("1031", AT.kindat2 + 0.25, 0.35, 0.8, -25),
];
export const music: Bit[] = band("SlimAndNone", [[0.02, AT.lingon], [CUTS.sagot, SECONDS - 0.7]]);
