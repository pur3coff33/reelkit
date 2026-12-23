// Part 03-morning (rework 2026-12-04), the sound: mournful strings.
//   the roof, the firefighters (m1–m4)  a cello and bass on D under the card; the street far off; a few slow piano notes
//   the carry, the hospitals (m4–m6)    the cello opening a step, the bass under it
//   the table (m7–m9)                   the cello thinning toward the shoes; everything stops on "her daughter's shoes"
//   the guard (m10–m11)                 the bass alone, one low note on "only by his shoes"
//   Ramos (m12–m14)                     a plainer chord under the faults, a step up on the inward doors
//   the third silence                   no voice: the street at dawn, a slow cello line rising and falling, the piano
//                                       once on the one pair of shoes
//   the vigil (m15)                     cello and piano resolving onto D, a long tail
import { readFileSync } from "node:fs";
import { leanBack } from "../../../../src/kit/music/narration";
import { SR, writeWav } from "../../../../src/kit/music/synth";
import { outDir } from "../../../../src/kit/paths";
import { checkFresh, loadInstruments, narrate, street, finish, partSession, RING, titleSwell } from "../../sound";
import { LAYOUT } from "./layout.gen";
import { SCRIPT } from "./script";
import { events } from "./times";

export async function writeMusic(file: string) {
  const L = LAYOUT, l = L.lines, S = L.spoken, e = events(L);
  checkFresh(SCRIPT, L, JSON.parse(readFileSync(outDir("ozone", "parts", SCRIPT.id, "voice.json"), "utf8")).lines);
  const { upright, cellos, contra } = await loadInstruments();
  const s = partSession(L, 29);
  const lines = narrate(s, SCRIPT, L);

  const strings = s.stem("strings", { lufs: -24, low: 40, high: 3600, warmth: 0.3, hall: { seconds: 4.8, mix: 0.55, gap: 0.03 }, loose: { time: 0.06, velocity: 0.05 } });
  titleSwell(strings, cellos, contra, SCRIPT.intro, "D");
  const piano = s.stem("piano", { lufs: -25, low: 50, high: 5000, hall: { seconds: 4.6, mix: 0.5, gap: 0.045 }, loose: { time: 0.02, velocity: 0.07 } });
  const P = (n: string, at: number, v = 0.22, len = 3.5) => piano.note(upright, n, at, len, v, { attack: 0.003, release: 2.6 });

  // The street, far off: under the roof and the carry, and again at dawn in the silence.
  const town = s.stem("street", { lufs: -36, high: 2600 });
  const bed = (from: number, to: number, seed: number) => {
    const [sl, sr] = street(to - from, seed), n = sl.length;
    for (let i = 0; i < n; i++) {
      const t = i / SR, g = Math.min(1, t / 2, (n / SR - t) / 2);
      sl[i] *= g;
      sr[i] *= g;
    }
    town.add([sl, sr], from);
  };
  bed(0.5, l.m7 + 1, 9);
  bed(e.silent - 1, e.vigil + 2, 11);

  // The roof, the firefighters: low D, a few slow notes.
  P("D2", 0.3, 0.24, 5);
  strings.note(contra, "D1", l.m1 - 0.5, l.m4 - l.m1 + 1.5, 0.22, { attack: 2.2, release: 1.5 });
  strings.note(cellos, "D2", l.m2, l.m4 - l.m2 + 1, 0.26, { attack: 2.5, release: 1.2, swell: 0.3 });
  for (const [dt, nn] of [[2.5, "A3"], [6.5, "F3"], [11, "E3"]] as const) if (l.m2 + dt < l.m4 - 0.5) P(nn, l.m2 + dt, 0.17);
  // The carry, the hospitals: the cello opens a step.
  strings.note(cellos, "F2", l.m4, l.m7 - l.m4 + 1, 0.3, { attack: 2.5, release: 1.5, swell: 0.3 });
  strings.note(contra, "D1", l.m4 + 0.8, l.m7 - l.m4, 0.2, { attack: 3, release: 1.5 });
  // The table: the cello thinning; everything stops on "her daughter's shoes", then the piano once.
  const daughter = l.m9 + S.m9;
  strings.note(cellos, "A2", l.m7, daughter - l.m7 - 0.6, 0.26, { attack: 1.8, release: 0.4, swell: 0.3 });
  strings.note(contra, "D1", l.m7 + 0.5, daughter - l.m7 - 1.1, 0.18, { attack: 2.5, release: 0.4 });
  for (const [dt, nn] of [[1.2, "F3"], [4.2, "E3"], [7.4, "D3"]] as const) if (l.m7 + dt < daughter - 1) P(nn, l.m7 + dt, 0.15);
  P("A3", daughter + 0.8, 0.2, 5);
  P("D3", daughter + 0.82, 0.14, 5);
  // The guard's son: the bass alone; one note on "only by his shoes".
  strings.note(contra, "A1", l.m10, l.m12 - l.m10, 0.24, { attack: 2, release: 1.4 });
  P("F2", l.m11 + S.m11 - 0.8, 0.2, 5);
  // Ramos: a plainer chord, a step up on the inward doors, held into the orders.
  const doors = l.m13 + S.m13 - 1.4;
  strings.note(cellos, "D2", l.m12, doors - l.m12, 0.26, { attack: 2, release: 0.8, swell: 0.3 });
  strings.note(cellos, "A2", l.m12 + 1, doors - l.m12 - 1, 0.2, { attack: 2, release: 0.8 });
  strings.note(cellos, "E2", doors, e.silent - doors + 1, 0.3, { attack: 0.8, release: 1.5, swell: 0.3 });
  strings.note(contra, "C1", doors, e.silent - doors + 1, 0.2, { attack: 1.2, release: 1.5 });
  strings.ride(leanBack(lines, 0.7));

  // The third silence: a slow cello line over the bass, rising with the light, falling to the one pair of shoes.
  const span = e.vigil - e.silent;
  strings.note(contra, "D1", e.silent + 1, span - 1, 0.24, { attack: 4, release: 2 });
  const line = [["D3", 0], ["E3", 0.12], ["F3", 0.24], ["A3", 0.36], ["G3", 0.5], ["F3", 0.62], ["E3", 0.75], ["D3", 0.86]] as const;
  line.forEach(([n, k], i) => {
    const at = e.silent + 1.5 + k * (span - 2), next = i + 1 < line.length ? e.silent + 1.5 + line[i + 1][1] * (span - 2) : e.vigil;
    strings.note(cellos, n, at, next - at + 0.6, 0.26 + (i === 3 ? 0.06 : 0), { attack: 1.4, release: 1.2, swell: 0.3 });
  });
  P("D4", e.alone + 1.2, 0.16, 5);
  P("A3", e.alone + 2.6, 0.13, 5);

  // The vigil: cello and piano resolving onto D, a long tail.
  strings.note(cellos, "D2", e.vigil, L.seconds + RING - e.vigil, 0.3, { attack: 2.2, release: 2.5, swell: 0.4 });
  strings.note(contra, "D1", e.vigil + 0.6, L.seconds + RING - e.vigil - 0.6, 0.2, { attack: 2.5, release: 2.5 });
  for (const [dt, nn] of [[1.0, "F3"], [2.4, "E3"], [3.8, "D3"], [5.6, "A2"]] as const) P(nn, e.vigil + dt, 0.18, 5);

  const { L: left, R: right, reduced, loudness } = finish(s, 2.5);
  writeWav(file, left, right);
  console.log(`  ${SCRIPT.id}: ${L.seconds.toFixed(1)} s, ${loudness.toFixed(1)} LUFS, limiter took ${reduced.toFixed(1)} dB (silence ${e.silent.toFixed(1)}–${e.vigil.toFixed(1)})`);
}
