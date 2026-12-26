// What each sound is and where it falls (picture times come from cues.ts). Recordings only; the ukulele stops dead twice: at the ditch and at the fish.
import { band, type Bit, cluck, crash, crow, f, GAS, idle, inside, klik, pop, skid, swish, thud } from "../../lib/foley";
import { AT, CUTS, SECONDS } from "./cues";

export const sfx: Bit[] = [
  idle(0, CUTS.karga, -27), thud(AT.bigas, 3, 0.5), f("3211", AT.bigas + 0.1, 1.0, 1.7, -23, { in: 0.05, out: 0.2 }), pop(AT.buko), pop(AT.buko + 0.1, -21), swish(AT.tuyo - 0.3, -23),
  skid(AT.fall - 0.15), crash(AT.fall + 0.45), cluck(AT.fall + 1.0), idle(CUTS.bigat, CUTS.likod, -28), swish(AT.press - 0.25), thud(AT.press, 5, 0.5), pop(AT.press + 0.04, -20), idle(CUTS.harap, CUTS.wheelie, -27),
  f(`${GAS}0281.mp3`, AT.go - 0.05, 6, 7.9, -19, { fx: inside, in: 0.05, out: 0.3 }), crow(AT.go + 0.75, -19), swish(AT.fly, -18), swish(AT.fly + 0.6, -20), f("0597", AT.slap - 0.01, 0.18, 0.6, -12), cluck(AT.slap + 0.95, -20),
  thud(AT.low + 0.1, 2, 0.5), pop(AT.light + 0.15), klik(AT.shut + 0.18), f("1417", AT.red, 0, 0.2, -18), f("1417", AT.red + 0.3, 0, 0.2, -18), idle(CUTS.dulo, SECONDS - 0.4, -27),
];
/** This track's channels are out of phase: a phone's single speaker would cancel it, so the right one is turned over. */
export const music: Bit[] = band("HappyUkulele", [[0.02, AT.fall], [CUTS.bigat, AT.slap - 0.02], [CUTS.puwesto, SECONDS - 0.8]]).map((b) => ({ ...b, fx: `pan=stereo|c0=c0|c1=-1*c1,${b.fx ?? ""}` }));
