// Part 05-answers (rework 2026-12-04), the sound: cold and spare, the strings for the families.
//   the dead, the owner (e1–e2)      a cello and bass on C under the card, the street at night far off
//   the first verdict (e6–e8)        the piano, slow, a cello under "too light"
//   the money (e9–e13)               a stamp and a bass drum on "bankrupt"; a falling piano figure to ₱20,000; one low note
//                                    under ₱13,000
//   the graft verdict (e15–e18)      a tick like a clock; a plainer chord under "slapdash"
//   luck, City Hall (e19–e20)        the piano's three notes from chapter 1's "good luck", now low
//   Jhunie (e22–e24)                 the music drops out before "No one was jailed."; one low note after "…went to prison."
//   the building (h1–y10)            a high cello harmonic for the haunted years; the demolition (real machines) in 2015
//   Abunda (y11–y13)                 the cello and piano together, softly, onto C
import { readFileSync } from "node:fs";
import { leanBack } from "../../../../src/kit/music/narration";
import { svf, writeWav } from "../../../../src/kit/music/synth";
import { outDir } from "../../../../src/kit/paths";
import { checkFresh, demolition, fades, loadHits, loadInstruments, narrate, street, finish, partSession, RING, titleSwell } from "../../sound";
import { LAYOUT } from "./layout.gen";
import { SCRIPT } from "./script";
import { events } from "./times";

export async function writeMusic(file: string) {
  const L = LAYOUT, l = L.lines, S = L.spoken, e = events(L);
  checkFresh(SCRIPT, L, JSON.parse(readFileSync(outDir("ozone", "parts", SCRIPT.id, "voice.json"), "utf8")).lines);
  const { upright, cellos, contra } = await loadInstruments();
  const hits = await loadHits();
  const s = partSession(L, 31);
  const lines = narrate(s, SCRIPT, L);

  const strings = s.stem("strings", { lufs: -25, low: 40, high: 3600, warmth: 0.3, hall: { seconds: 4.8, mix: 0.55, gap: 0.03 }, loose: { time: 0.06, velocity: 0.05 } });
  titleSwell(strings, cellos, contra, SCRIPT.intro, "C");
  const piano = s.stem("piano", { lufs: -25, low: 50, high: 5000, hall: { seconds: 4.6, mix: 0.5, gap: 0.045 }, loose: { time: 0.02, velocity: 0.07 } });
  const P = (n: string, at: number, v = 0.2, len = 3.5) => piano.note(upright, n, at, len, v, { attack: 0.003, release: 2.6 });
  const fx = s.stem("effects", { lufs: -28, high: 8000 });

  // The street at night, far off, under the first lines and again under the empty years.
  const town = s.stem("street", { lufs: -37, high: 2600 });
  const bed = (from: number, to: number, seed: number) => {
    const [sl, sr] = street(to - from, seed);
    fades(sl, 2, 2);
    fades(sr, 2, 2);
    town.add([sl, sr], from);
  };
  bed(0.5, l.e6, 3);
  bed(e.years - 0.5, e.down + 1, 5);

  // The dead, the owner.
  strings.note(contra, "C1", l.e1, l.e6 - l.e1, 0.22, { attack: 2.5, release: 1.5 });
  strings.note(cellos, "G2", l.e2, l.e6 - l.e2, 0.2, { attack: 2.5, release: 1.5, swell: 0.3 });
  // The first verdict: slow piano, a cello under "too light".
  for (const [dt, n] of [[0.4, "E3"], [3.0, "G3"], [5.8, "C3"]] as const) if (l.e6 + dt < l.e8) P(n, l.e6 + dt, 0.17);
  strings.note(cellos, "C2", l.e8, e.money - l.e8 + 1, 0.28, { attack: 1.5, release: 1.5, swell: 0.3 });
  // The money.
  fx.add(hits.stamps[2], e.bankrupt - 0.002, 0.9);
  fx.add(svf(hits.booms[0], 200, 0.7, "low"), e.bankrupt, 0.4);
  for (const [dt, n] of [[0, "G3"], [0.7, "E3"], [1.4, "C3"], [2.4, "G2"]] as const) P(n, e.paid + dt, 0.18);
  strings.note(contra, "C1", e.life, l.e15 - e.life, 0.2, { attack: 2.5, release: 1.5 });
  P("C2", e.insurance + 0.4, 0.26, 5);
  // The graft verdict: a clock, then a plainer chord.
  for (let t = l.e15 + 0.3; t < l.e17 - 0.3; t += 1.0) fx.add(hits.tick, t, 0.35);
  strings.note(cellos, "F2", l.e17, l.e19 - l.e17, 0.26, { attack: 2, release: 1.2, swell: 0.3 });
  strings.note(contra, "F1", l.e17 + 0.6, l.e19 - l.e17 - 0.6, 0.2, { attack: 2.5, release: 1.2 });
  // Luck: chapter 1's three notes after "good luck", an octave lower.
  for (const [dt, n] of [[0.3, "A2"], [1.2, "F2"], [2.3, "D2"]] as const) P(n, e.luck + dt, 0.2);
  strings.note(cellos, "D2", l.e20, l.e22 - l.e20, 0.22, { attack: 2, release: 1.5 });
  // Jhunie: the strings drop out before "Nothing happened. No one was jailed."; one low note after "…went to prison."
  strings.note(contra, "C1", l.e22, l.e23 - l.e22 - 0.8, 0.18, { attack: 1.5, release: 0.8 });
  P("C2", l.e24 + S.e24 + 0.3, 0.28, 6);
  P("G2", l.e24 + S.e24 + 0.32, 0.18, 6);
  strings.ride(leanBack(lines, 0.7));
  // The haunted years: a high, thin cello over a low C.
  strings.note(cellos, "G3", e.years, e.down - e.years, 0.14, { attack: 4, release: 2, swell: 0.4 });
  strings.note(contra, "C1", e.years + 1, e.down - e.years, 0.18, { attack: 4, release: 2 });
  // The demolition, real machines, far off.
  const site = s.stem("demolition", { lufs: -32, high: 4500 });
  const [dl, dr] = demolition(e.shop - e.down + 0.5, 12);
  fades(dl, 1.2, 1.5);
  fades(dr, 1.2, 1.5);
  site.add([dl, dr], e.down);
  // Abunda: cello and piano together, onto C, a long tail.
  strings.note(cellos, "E2", l.y11, e.forgive - l.y11, 0.24, { attack: 2, release: 1.5, swell: 0.3 });
  strings.note(cellos, "C2", e.forgive, L.seconds + RING - e.forgive, 0.3, { attack: 2, release: 2.5, swell: 0.4 });
  strings.note(contra, "C1", e.forgive + 0.6, L.seconds + RING - e.forgive - 0.6, 0.2, { attack: 2.5, release: 2.5 });
  for (const [dt, n] of [[1.0, "E3"], [2.4, "D3"], [3.8, "C3"]] as const) P(n, e.forgive + S.y13 + dt, 0.17, 5);

  const { L: left, R: right, reduced, loudness } = finish(s, 2.0);
  writeWav(file, left, right);
  console.log(`  ${SCRIPT.id}: ${L.seconds.toFixed(1)} s, ${loudness.toFixed(1)} LUFS, limiter took ${reduced.toFixed(1)} dB`);
}
